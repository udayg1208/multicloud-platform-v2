terraform {
  required_version = ">= 1.0"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 4.0"
    }
  }
  
  backend "gcs" {
    bucket = "multicloud-platform-terraform-state"
    prefix = "gcp/terraform"
  }
}

provider "google" {
  project = var.gcp_project_id
  region  = var.gcp_region
}

# Variables
variable "environment" {
  description = "Environment name"
  type        = string
  default     = "production"
}

variable "gcp_project_id" {
  description = "GCP Project ID"
  type        = string
}

variable "gcp_region" {
  description = "GCP region"
  type        = string
  default     = "us-central1"
}

variable "project_name" {
  description = "Project name"
  type        = string
  default     = "multicloud-platform"
}

# VPC Network
resource "google_compute_network" "main" {
  name                    = "${var.project_name}-vpc"
  auto_create_subnetworks = false
  
  routing_mode = "REGIONAL"
}

# Subnets
resource "google_compute_subnetwork" "private" {
  name          = "${var.project_name}-private-subnet"
  ip_cidr_range = "10.2.1.0/24"
  region        = var.gcp_region
  network       = google_compute_network.main.id
  
  private_ip_google_access = true
}

resource "google_compute_subnetwork" "public" {
  name          = "${var.project_name}-public-subnet"
  ip_cidr_range = "10.2.2.0/24"
  region        = var.gcp_region
  network       = google_compute_network.main.id
}

# GKE Cluster
resource "google_container_cluster" "main" {
  name     = "${var.project_name}-gke"
  location = var.gcp_region
  
  remove_default_node_pool = true
  initial_node_count       = 1
  
  network    = google_compute_network.main.id
  subnetwork = google_compute_subnetwork.private.id
  
  ip_allocation_policy {
    cluster_ipv4_cidr_block  = "/16"
    services_ipv4_cidr_block = "/16"
  }
  
  private_cluster_config {
    enable_private_endpoint = false
    enable_private_nodes    = true
    master_ipv4_cidr_block  = "10.3.0.0/28"
  }
  
  master_authorized_networks_config {
    cidr_blocks {
      cidr_block   = "0.0.0.0/0"
      display_name = "all"
    }
  }
  
  addons_config {
    http_load_balancing {
      disabled = false
    }
    network_policy_config {
      disabled = false
    }
  }
  
  workload_identity_config {
    workload_pool = "${var.gcp_project_id}.svc.id.goog"
  }
}

# Node Pool
resource "google_container_node_pool" "main" {
  name       = "${var.project_name}-node-pool"
  location   = var.gcp_region
  cluster    = google_container_cluster.main.name
  
  node_count = 3
  
  node_config {
    machine_type = "e2-medium"
    
    oauth_scopes = [
      "https://www.googleapis.com/auth/cloud-platform"
    ]
    
    workload_metadata_config {
      mode = "GKE_METADATA_SERVER"
    }
  }
  
  management {
    auto_repair  = true
    auto_upgrade = true
  }
}

# Cloud SQL PostgreSQL
resource "google_sql_database_instance" "main" {
  name             = "${var.project_name}-postgres"
  database_version = "POSTGRES_15"
  region           = var.gcp_region
  
  settings {
    tier = "db-g1-small"
    
    ip_configuration {
      ipv4_enabled = true
      authorized_networks {
        name  = "allow-all"
        value = "0.0.0.0/0"
      }
    }
    
    backup_configuration {
      enabled            = true
      binary_log_enabled = true
      location           = var.gcp_region
    }
    
    database_flags {
      name  = "cloudsql_iam_authentication"
      value = "on"
    }
  }
  
  deletion_protection = false
}

resource "google_sql_database" "main" {
  name     = "multicloud"
  instance = google_sql_database_instance.main.name
}

resource "google_sql_user" "main" {
  name     = "multicloud_user"
  instance = google_sql_database_instance.main.name
  password = random_password.db_password.result
}

# Memorystore Redis
resource "google_redis_instance" "main" {
  name           = "${var.project_name}-redis"
  tier           = "STANDARD_HA"
  memory_size_gb = 1
  
  region = var.gcp_region
  
  authorized_network = google_compute_subnetwork.private.id
  
  redis_version     = "REDIS_7_0"
  display_name     = "${var.project_name} Redis Instance"
}

# Cloud Storage Bucket
resource "google_storage_bucket" "main" {
  name          = "${var.project_name}-${var.environment}-storage"
  location      = var.gcp_region
  force_destroy = true
  
  uniform_bucket_level_access = true
  
  versioning {
    enabled = true
  }
  
  lifecycle_rule {
    condition {
      age = 30
    }
    action {
      type = "Delete"
    }
  }
}

# Cloud Load Balancer
resource "google_compute_global_address" "main" {
  name = "${var.project_name}-global-ip"
}

resource "google_compute_backend_service" "main" {
  name          = "${var.project_name}-backend"
  protocol      = "HTTP"
  port_name     = "http"
  timeout_sec   = 10
  
  health_checks = [google_compute_health_check.main.id]
}

resource "google_compute_health_check" "main" {
  name               = "${var.project_name}-health-check"
  check_interval_sec = 5
  timeout_sec        = 5
  http_health_check {
    port         = 80
    request_path = "/health"
  }
}

resource "google_compute_url_map" "main" {
  name            = "${var.project_name}-url-map"
  default_service = google_compute_backend_service.main.id
}

resource "google_compute_target_http_proxy" "main" {
  name    = "${var.project_name}-http-proxy"
  url_map = google_compute_url_map.main.id
}

resource "google_compute_global_forwarding_rule" "main" {
  name       = "${var.project_name}-forwarding-rule"
  target     = google_compute_target_http_proxy.main.id
  port_range = "80"
  ip_address = google_compute_global_address.main.id
}

# Service Account for GKE
resource "google_service_account" "gke" {
  account_id   = "${var.project_name}-gke-sa"
  display_name = "GKE Service Account"
}

resource "google_project_iam_member" "gke_sql_client" {
  project = var.gcp_project_id
  role    = "roles/cloudsql.client"
  member  = "serviceAccount:${google_service_account.gke.email}"
}

resource "google_project_iam_member" "gke_storage_admin" {
  project = var.gcp_project_id
  role    = "roles/storage.admin"
  member  = "serviceAccount:${google_service_account.gke.email}"
}

# Random password for PostgreSQL
resource "random_password" "db_password" {
  length           = 32
  special          = true
  min_numeric      = 1
  min_upper        = 1
  min_lower        = 1
  min_special      = 1
  override_special = "!#$%&*()-_=+[]:<>?"
}

# Outputs
output "project_id" {
  description = "GCP Project ID"
  value       = var.gcp_project_id
}

output "gke_cluster_name" {
  description = "GKE Cluster Name"
  value       = google_container_cluster.main.name
}

output "sql_instance_connection_name" {
  description = "Cloud SQL Instance Connection Name"
  value       = google_sql_database_instance.main.connection_name
}

output "redis_host" {
  description = "Memorystore Redis Host"
  value       = google_redis_instance.main.host
}

output "load_balancer_ip" {
  description = "Load Balancer IP"
  value       = google_compute_global_address.main.address
}
