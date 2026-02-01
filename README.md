# MultiCloud Vendor Lock-in Avoidance Platform

## Overview

This project demonstrates a comprehensive solution to vendor lock-in in cloud computing by implementing a multi-cloud architecture that allows seamless deployment, monitoring, and switching of workloads between AWS, Azure, and GCP without changing application code.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │ Cloud Abstraction│
│   (React)       │◄──►│   (Express)     │◄──►│     Layer SDK   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │                        │
                                ▼                        ▼
                       ┌─────────────────┐    ┌─────────────────┐
                       │   MongoDB       │    │  AWS/Azure/GCP  │
                       │   Database      │    │    Adapters     │
                       └─────────────────┘    └─────────────────┘
                                │                        │
                                ▼                        ▼
                       ┌─────────────────┐    ┌─────────────────┐
                       │ RabbitMQ/Kafka  │    │  Kubernetes     │
                       │   Messaging     │    │  Orchestration  │
                       └─────────────────┘    └─────────────────┘
```

## Features

1. **User Dashboard** - Intuitive interface for application deployment and management
2. **Multi-Cloud Deployment Selector** - Choose between AWS, Azure, and GCP
3. **Provider Abstraction SDK** - Unified interface hiding cloud-specific APIs
4. **Health Monitoring System** - Real-time monitoring of deployed applications
5. **Failover Mechanism** - Automatic switching between cloud providers
6. **Cost Comparison Engine** - Compare costs across providers (mocked values)
7. **Logs Viewer** - Centralized logging from all cloud providers
8. **Cloud Switching Simulation** - Test provider switching without downtime
9. **Microservice Architecture** - Modular, scalable design
10. **API Gateway Pattern** - Centralized API management

## Technology Stack

- **Frontend**: ReactJS with modern UI components
- **Backend**: NodeJS + Express with microservice architecture
- **Cloud Abstraction**: Custom SDK with provider adapters
- **Containerization**: Docker for application packaging
- **Orchestration**: Kubernetes for container management
- **Infrastructure as Code**: Terraform for multi-cloud provisioning
- **Database**: MongoDB for application data and metadata
- **Messaging**: RabbitMQ for asynchronous communication
- **API Gateway**: Express Gateway pattern implementation

## Project Structure

```
multicloud-platform/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Application pages
│   │   ├── services/       # API service layer
│   │   └── utils/          # Utility functions
│   ├── public/             # Static assets
│   └── package.json
├── backend/                 # NodeJS backend API
│   ├── src/
│   │   ├── controllers/    # API route handlers
│   │   ├── services/       # Business logic
│   │   ├── models/         # Data models
│   │   ├── middleware/     # Express middleware
│   │   └── utils/          # Backend utilities
│   ├── tests/              # Unit and integration tests
│   └── package.json
├── cloud-adapter/          # Cloud abstraction layer
│   ├── src/
│   │   ├── interfaces/     # Provider interfaces
│   │   ├── adapters/       # AWS, Azure, GCP adapters
│   │   ├── factory/        # Provider factory
│   │   └── utils/          # Cloud utilities
│   └── package.json
├── terraform/              # Infrastructure as Code
│   ├── aws/               # AWS Terraform configurations
│   ├── azure/             # Azure Terraform configurations
│   ├── gcp/               # GCP Terraform configurations
│   └── modules/           # Reusable Terraform modules
├── k8s-manifests/          # Kubernetes manifests
│   ├── deployments/       # Application deployments
│   ├── services/          # Kubernetes services
│   ├── configmaps/        # Configuration maps
│   └── secrets/           # Kubernetes secrets
├── docker/                 # Docker configurations
│   ├── frontend/          # Frontend Dockerfile
│   ├── backend/           # Backend Dockerfile
│   └── cloud-adapter/     # Cloud adapter Dockerfile
├── docs/                   # Documentation
│   ├── api/               # API documentation
│   ├── architecture/      # Architecture diagrams
│   └── deployment/        # Deployment guides
├── docker-compose.yml      # Local development setup
├── docker-compose.prod.yml # Production setup
└── package.json           # Root package configuration
```

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- kubectl and Kubernetes cluster (for production)
- Terraform (for infrastructure provisioning)
- Cloud provider accounts (AWS, Azure, GCP)

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd multicloud-platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd frontend && npm install
   cd ../backend && npm install
   cd ../cloud-adapter && npm install
   ```

3. **Start local development environment**
   ```bash
   docker-compose up -d
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8080
   - API Documentation: http://localhost:8080/docs

### Production Deployment

1. **Configure cloud credentials**
   ```bash
   # Set up environment variables for each cloud provider
   export AWS_ACCESS_KEY_ID=your_aws_key
   export AWS_SECRET_ACCESS_KEY=your_aws_secret
   export AZURE_CLIENT_ID=your_azure_client_id
   export AZURE_CLIENT_SECRET=your_azure_client_secret
   export GCP_PROJECT_ID=your_gcp_project_id
   export GCP_CREDENTIALS_PATH=path/to/gcp-credentials.json
   ```

2. **Deploy infrastructure**
   ```bash
   cd terraform
   terraform init
   terraform apply -var-file="production.tfvars"
   ```

3. **Deploy to Kubernetes**
   ```bash
   cd k8s-manifests
   kubectl apply -f .
   ```

## API Documentation

### Authentication

All API endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Core Endpoints

#### Application Management
- `POST /api/applications` - Deploy new application
- `GET /api/applications` - List all applications
- `GET /api/applications/:id` - Get application details
- `PUT /api/applications/:id` - Update application configuration
- `DELETE /api/applications/:id` - Remove application

#### Cloud Provider Operations
- `GET /api/providers` - List available cloud providers
- `POST /api/providers/switch` - Switch application provider
- `GET /api/providers/costs` - Compare costs across providers
- `GET /api/providers/health` - Check provider health status

#### Monitoring and Logs
- `GET /api/monitoring/health/:appId` - Get application health
- `GET /api/monitoring/logs/:appId` - Get application logs
- `GET /api/monitoring/metrics/:appId` - Get application metrics

## Cloud Switching Example

```javascript
// Switch application from AWS to GCP
const switchResult = await switchProvider('aws', 'gcp', {
  applicationId: 'app-123',
  targetRegion: 'us-central1',
  migrationStrategy: 'blue-green'
});

console.log('Migration status:', switchResult.status);
console.log('New endpoint:', switchResult.newEndpoint);
```

## Development Plan

This project is designed to be developed in phases with 15 logical commits:

1. **Project Foundation** - Setup project structure and base configuration
2. **Cloud Abstraction Interface** - Define provider interfaces and contracts
3. **AWS Adapter Implementation** - Implement AWS-specific cloud operations
4. **Azure Adapter Implementation** - Implement Azure-specific cloud operations
5. **GCP Adapter Implementation** - Implement GCP-specific cloud operations
6. **Provider Factory** - Create factory for provider instantiation
7. **Backend API Foundation** - Setup Express server and basic routing
8. **Application Management API** - Implement CRUD operations for applications
9. **Cloud Provider API** - Implement provider switching and comparison
10. **Monitoring and Health API** - Add monitoring and health check endpoints
11. **Frontend Foundation** - Setup React application and routing
12. **Dashboard UI** - Implement main dashboard and application listing
13. **Deployment UI** - Create deployment and provider selection interface
14. **Monitoring UI** - Add health monitoring and logs viewer
15. **Containerization and Deployment** - Docker setup and Kubernetes manifests

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For questions and support, please open an issue in the repository or contact the development team.

---

**Note**: This is an academic project designed to demonstrate multi-cloud architecture patterns. Cloud costs and billing integrations are mocked for educational purposes.
