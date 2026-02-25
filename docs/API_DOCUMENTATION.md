# MultiCloud Platform API Documentation

## Overview
The MultiCloud Platform REST API provides comprehensive functionality for managing applications across multiple cloud providers, enabling seamless deployment, monitoring, and migration without vendor lock-in.

## Base URL
- **Development**: `http://localhost:8080/api`
- **Production**: `https://multicloud.yourdomain.com/api`

## Authentication
All API endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Authentication Endpoints

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2024-01-15T10:30:00Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

#### Get Profile
```http
GET /auth/me
Authorization: Bearer <token>
```

---

## Application Management

### Create Application
```http
POST /applications
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "web-app-1",
  "image": "nginx:latest",
  "provider": "aws",
  "region": "us-east-1",
  "port": 80,
  "environment": {
    "NODE_ENV": "production",
    "API_KEY": "secret-key"
  },
  "resources": {
    "cpu": "1",
    "memory": "2Gi"
  },
  "tags": {
    "environment": "production",
    "team": "frontend"
  }
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "app_123",
    "name": "web-app-1",
    "image": "nginx:latest",
    "provider": "aws",
    "status": "pending",
    "endpoint": "http://ec2-52-23-45-67.compute-1.amazonaws.com",
    "createdAt": "2024-01-15T10:35:00Z"
  }
}
```

### List Applications
```http
GET /applications
Authorization: Bearer <token>
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "app_123",
      "name": "web-app-1",
      "provider": "aws",
      "status": "running",
      "endpoint": "http://ec2-52-23-45-67.compute-1.amazonaws.com",
      "createdAt": "2024-01-15T10:35:00Z"
    }
  ]
}
```

### Get Application Details
```http
GET /applications/{applicationId}
Authorization: Bearer <token>
```

### Update Application
```http
PUT /applications/{applicationId}
Authorization: Bearer <token>
Content-Type: application/json

{
  "environment": {
    "NODE_ENV": "staging"
  },
  "resources": {
    "cpu": "2",
    "memory": "4Gi"
  }
}
```

### Start Application
```http
POST /applications/{applicationId}/start
Authorization: Bearer <token>
```

### Stop Application
```http
POST /applications/{applicationId}/stop
Authorization: Bearer <token>
```

### Delete Application
```http
DELETE /applications/{applicationId}
Authorization: Bearer <token>
```

---

## Cloud Provider Management

### Get Available Providers
```http
GET /providers
Authorization: Bearer <token>
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "name": "aws",
      "supportedRegions": ["us-east-1", "us-west-2", "eu-west-1"],
      "status": "available",
      "instanceTypes": ["t2.micro", "t2.small", "t2.medium"]
    },
    {
      "name": "azure",
      "supportedRegions": ["eastus", "westus2", "westeurope"],
      "status": "available",
      "instanceTypes": ["Standard_B1s", "Standard_B2s", "Standard_D2s_v3"]
    },
    {
      "name": "gcp",
      "supportedRegions": ["us-central1", "us-east1", "europe-west1"],
      "status": "available",
      "instanceTypes": ["e2-micro", "e2-small", "e2-medium"]
    }
  ]
}
```

### Get Provider Regions
```http
GET /providers/{provider}/regions
Authorization: Bearer <token>
```

### Get Instance Types
```http
GET /providers/{provider}/instance-types?region=us-east-1
Authorization: Bearer <token>
```

### Compare Costs
```http
POST /providers/costs
Authorization: Bearer <token>
Content-Type: application/json

{
  "config": {
    "resources": {
      "cpu": "1",
      "memory": "2Gi"
    },
    "region": "us-east-1"
  }
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "aws": {
      "instanceType": "t2.micro",
      "hourlyCost": 0.0116,
      "monthlyEstimate": 8.35,
      "currency": "USD",
      "breakdown": {
        "compute": 6.68,
        "storage": 0.84,
        "network": 0.42,
        "other": 0.42
      }
    },
    "azure": {
      "instanceType": "Standard_B1s",
      "hourlyCost": 0.0105,
      "monthlyEstimate": 7.56,
      "currency": "USD",
      "breakdown": {
        "compute": 5.67,
        "storage": 1.13,
        "network": 0.53,
        "other": 0.23
      }
    },
    "gcp": {
      "instanceType": "e2-micro",
      "hourlyCost": 0.0048,
      "monthlyEstimate": 3.46,
      "currency": "USD",
      "breakdown": {
        "compute": 2.94,
        "storage": 0.28,
        "network": 0.17,
        "other": 0.07
      }
    }
  }
}
```

### Check Provider Health
```http
GET /providers/health
Authorization: Bearer <token>
```

---

## Monitoring and Metrics

### Get Application Health
```http
GET /monitoring/health/{applicationId}
Authorization: Bearer <token>
```

**Response**:
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "responseTime": 45.2,
    "lastChecked": "2024-01-15T10:40:00Z",
    "details": {
      "instanceState": "running",
      "provider": "aws"
    }
  }
}
```

### Get Application Metrics
```http
GET /monitoring/metrics/{applicationId}?startTime=2024-01-15T09:00:00Z&endTime=2024-01-15T10:00:00Z&interval=5m
Authorization: Bearer <token>
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "cpuUtilization": 25.5,
      "memoryUtilization": 60.2,
      "networkIn": 1024000,
      "networkOut": 512000,
      "diskUsage": 15.3,
      "timestamp": "2024-01-15T09:00:00Z"
    }
  ]
}
```

### Get Application Logs
```http
GET /monitoring/logs/{applicationId}?startTime=2024-01-15T09:00:00Z&endTime=2024-01-15T10:00:00Z&level=ERROR&limit=100
Authorization: Bearer <token>
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "timestamp": "2024-01-15T09:15:30Z",
      "level": "ERROR",
      "message": "Database connection failed",
      "source": "aws-instance-i-123456789",
      "metadata": {
        "instanceId": "i-123456789",
        "region": "us-east-1"
      }
    }
  ]
}
```

### Get Alerts
```http
GET /monitoring/alerts?severity=high&status=active
Authorization: Bearer <token>
```

### Get Monitoring Summary
```http
GET /monitoring/summary
Authorization: Bearer <token>
```

---

## Migration Management

### Switch Provider
```http
POST /migration/switch
Authorization: Bearer <token>
Content-Type: application/json

{
  "sourceProvider": "aws",
  "targetProvider": "gcp",
  "applicationId": "app_123",
  "strategy": "blue-green",
  "timeout": 1800000,
  "rollbackOnFailure": true
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "sourceProvider": "aws",
    "targetProvider": "gcp",
    "migratedInstanceId": "gcp-instance-456",
    "newEndpoint": "http://34.123.45.67",
    "migrationTime": 245000,
    "errors": []
  }
}
```

### Validate Migration
```http
POST /migration/validate
Authorization: Bearer <token>
Content-Type: application/json

{
  "sourceProvider": "aws",
  "targetProvider": "gcp",
  "applicationId": "app_123"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "canMigrate": true,
    "issues": []
  }
}
```

### Estimate Migration Costs
```http
POST /migration/cost-estimate
Authorization: Bearer <token>
Content-Type: application/json

{
  "sourceProvider": "aws",
  "targetProvider": "gcp",
  "config": {
    "resources": {
      "cpu": "1",
      "memory": "2Gi"
    },
    "region": "us-east-1"
  },
  "durationHours": 24
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "sourceCost": 8.35,
    "targetCost": 3.46,
    "savings": 4.89,
    "currency": "USD"
  }
}
```

### Get Migration History
```http
GET /migration/history?applicationId=app_123&limit=10&status=success
Authorization: Bearer <token>
```

### Get Migration Status
```http
GET /migration/status/{migrationId}
Authorization: Bearer <token>
```

---

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": {
    "message": "Application not found",
    "code": "APP_NOT_FOUND",
    "details": {
      "applicationId": "app_123"
    }
  },
  "timestamp": "2024-01-15T10:45:00Z"
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `500` - Internal Server Error

### Error Codes

- `AUTH_REQUIRED` - Authentication required
- `INVALID_TOKEN` - Invalid or expired token
- `VALIDATION_ERROR` - Input validation failed
- `APP_NOT_FOUND` - Application not found
- `PROVIDER_ERROR` - Cloud provider error
- `MIGRATION_FAILED` - Migration operation failed
- `INSUFFICIENT_PERMISSIONS` - User lacks permissions

---

## Rate Limiting

API endpoints are rate-limited to prevent abuse:

- **Default**: 100 requests per 15 minutes per user
- **Authentication endpoints**: 10 requests per minute per IP
- **Migration endpoints**: 5 requests per hour per user

Rate limit headers are included in responses:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642248600
```

---

## Pagination

List endpoints support pagination using query parameters:

```
GET /applications?page=1&limit=20&sort=createdAt&order=desc
```

**Response**:
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

---

## Webhooks

The platform supports webhooks for real-time notifications:

### Register Webhook
```http
POST /webhooks
Authorization: Bearer <token>
Content-Type: application/json

{
  "url": "https://your-app.com/webhook",
  "events": ["application.deployed", "migration.completed"],
  "secret": "webhook-secret"
}
```

### Webhook Events

- `application.deployed` - Application successfully deployed
- `application.failed` - Application deployment failed
- `migration.started` - Migration process started
- `migration.completed` - Migration completed successfully
- `migration.failed` - Migration failed
- `health.alert` - Health status change detected

### Webhook Payload Example
```json
{
  "event": "migration.completed",
  "timestamp": "2024-01-15T10:50:00Z",
  "data": {
    "migrationId": "mig_123",
    "applicationId": "app_123",
    "sourceProvider": "aws",
    "targetProvider": "gcp",
    "status": "success"
  }
}
```

---

## SDK Integration

### JavaScript/TypeScript SDK

```javascript
import { MultiCloudClient } from '@multicloud/sdk';

const client = new MultiCloudClient({
  baseURL: 'https://api.multicloud.com',
  token: 'your-jwt-token'
});

// Deploy application
const app = await client.applications.create({
  name: 'my-app',
  image: 'nginx:latest',
  provider: 'aws',
  region: 'us-east-1'
});

// Switch provider
const migration = await client.migration.switch({
  applicationId: app.id,
  sourceProvider: 'aws',
  targetProvider: 'gcp',
  strategy: 'blue-green'
});
```

### Python SDK

```python
from multicloud_sdk import MultiCloudClient

client = MultiCloudClient(
    base_url='https://api.multicloud.com',
    token='your-jwt-token'
)

# Deploy application
app = client.applications.create(
    name='my-app',
    image='nginx:latest',
    provider='aws',
    region='us-east-1'
)

# Switch provider
migration = client.migration.switch(
    application_id=app.id,
    source_provider='aws',
    target_provider='gcp',
    strategy='blue-green'
)
```

---

## Testing

### API Testing Examples

#### Using curl
```bash
# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Create application
curl -X POST http://localhost:8080/api/applications \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"test-app","image":"nginx:latest","provider":"aws"}'
```

#### Using Postman
Import the provided Postman collection for comprehensive API testing with pre-configured environments and authentication.

---

## Support

For API support and questions:
- Documentation: https://docs.multicloud.com
- Support Email: support@multicloud.com
- Status Page: https://status.multicloud.com
- GitHub Issues: https://github.com/multicloud/platform/issues
