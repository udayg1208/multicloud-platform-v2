# Quick Start Guide

## Prerequisites

- **Node.js** 18+ and npm
- **Docker** and Docker Compose
- **Git**
- **Cloud Provider Accounts** (optional for full functionality)
  - AWS Account
  - Azure Subscription
  - Google Cloud Project

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd multicloud-platform

# Install all dependencies
npm run setup
```

### 2. Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# Edit environment variables
# Add your cloud provider credentials for full functionality
```

### 3. Start Local Development

```bash
# Start all services with Docker Compose
npm run docker:up

# Or start individual services
npm run dev
```

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **API Documentation**: http://localhost:8080/api-docs
- **MongoDB**: mongodb://localhost:27017
- **RabbitMQ Management**: http://localhost:15672 (admin/password123)

## First Steps

### 1. Create an Account

1. Navigate to http://localhost:3000
2. Click "Sign Up"
3. Create your account
4. Login with your credentials

### 2. Deploy Your First Application

```bash
# Using the API
curl -X POST http://localhost:8080/api/applications \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "my-first-app",
    "image": "nginx:latest",
    "provider": "aws",
    "region": "us-east-1",
    "port": 80
  }'
```

Or use the web interface:
1. Go to "Applications" page
2. Click "Deploy New Application"
3. Fill in the form and select a cloud provider
4. Click "Deploy"

### 3. Monitor Your Application

1. Navigate to the "Monitoring" page
2. Select your application
3. View real-time metrics and logs
4. Set up alerts for health monitoring

### 4. Try Provider Migration

```bash
# Switch from AWS to GCP
curl -X POST http://localhost:8080/api/migration/switch \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "sourceProvider": "aws",
    "targetProvider": "gcp",
    "applicationId": "your-app-id",
    "strategy": "blue-green"
  }'
```

Or use the Migration Wizard:
1. Go to "Migration" page
2. Select your application
3. Choose target provider and migration strategy
4. Follow the step-by-step process

## Development Workflow

### Adding New Cloud Providers

1. **Create Adapter Interface**:
```typescript
// cloud-adapter/src/adapters/NewProviderAdapter.ts
export class NewProviderAdapter implements ICloudProvider {
  // Implement all interface methods
}
```

2. **Update Factory**:
```typescript
// cloud-adapter/src/factory/CloudProviderFactory.ts
// Add new provider to factory
```

3. **Add Tests**:
```typescript
// cloud-adapter/src/adapters/__tests__/NewProviderAdapter.test.ts
```

### Adding New API Endpoints

1. **Create Controller**:
```typescript
// backend/src/controllers/NewFeatureController.ts
export class NewFeatureController {
  async getFeature(req: Request, res: Response) {
    // Implementation
  }
}
```

2. **Add Routes**:
```typescript
// backend/src/routes/newFeature.ts
router.get('/', newFeatureController.getFeature);
```

3. **Update Main App**:
```typescript
// backend/src/index.ts
app.use('/api/new-feature', newFeatureRoutes);
```

### Adding Frontend Components

1. **Create Component**:
```typescript
// frontend/src/components/NewFeature.tsx
export const NewFeature = () => {
  return <div>New Feature Component</div>;
};
```

2. **Add Routing**:
```typescript
// frontend/src/App.tsx
<Route path="/new-feature" element={<NewFeaturePage />} />
```

3. **Add Navigation**:
```typescript
// frontend/src/components/Layout.tsx
// Add navigation item
```

## Testing

### Run Tests

```bash
# Run all tests
npm test

# Run tests for specific package
cd backend && npm test
cd frontend && npm test
cd cloud-adapter && npm test

# Run tests with coverage
npm run test:coverage
```

### API Testing

```bash
# Import Postman collection
# Download from docs/postman-collection.json

# Or use curl examples
curl -X GET http://localhost:8080/health
```

### Load Testing

```bash
# Install artillery for load testing
npm install -g artillery

# Run load test
artillery run load-test-config.yml
```

## Troubleshooting

### Common Issues

1. **Port Conflicts**:
   ```bash
   # Check what's using ports
   netstat -tulpn | grep :3000
   netstat -tulpn | grep :8080
   
   # Kill processes if needed
   kill -9 <PID>
   ```

2. **Docker Issues**:
   ```bash
   # Clean up Docker
   docker system prune -a
   
   # Rebuild images
   docker-compose build --no-cache
   ```

3. **Database Connection**:
   ```bash
   # Check MongoDB connection
   docker exec -it multicloud-mongodb mongosh
   
   # Check logs
   docker logs multicloud-backend
   ```

4. **Cloud Provider Authentication**:
   ```bash
   # Verify AWS credentials
   aws sts get-caller-identity
   
   # Verify Azure credentials
   az account show
   
   # Verify GCP credentials
   gcloud auth list
   ```

### Debug Mode

```bash
# Enable debug logging
export LOG_LEVEL=debug

# Run with debug
npm run dev

# Check logs
tail -f logs/backend.log
tail -f logs/cloud-adapter.log
```

### Performance Issues

1. **Check Resource Usage**:
   ```bash
   # Docker stats
   docker stats
   
   # System resources
   htop
   ```

2. **Database Performance**:
   ```bash
   # MongoDB stats
   docker exec -it multicloud-mongodb mongosh --eval "db.stats()"
   ```

3. **API Performance**:
   ```bash
   # Test API response time
   time curl -w "@curl-format.txt" http://localhost:8080/health
   ```

## Production Deployment

### Docker Production

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Deploy to production
docker-compose -f docker-compose.prod.yml up -d
```

### Kubernetes Deployment

```bash
# Apply Kubernetes manifests
kubectl apply -f k8s-manifests/

# Check deployment status
kubectl get pods -n multicloud-platform
kubectl get services -n multicloud-platform
```

### Terraform Infrastructure

```bash
# Initialize Terraform
cd terraform/aws
terraform init

# Plan deployment
terraform plan

# Apply infrastructure
terraform apply
```

## Environment Variables

### Required for Basic Functionality
```bash
NODE_ENV=development
PORT=8080
MONGODB_URI=mongodb://admin:password123@localhost:27017/multicloud-platform
JWT_SECRET=your-secret-key
```

### Cloud Provider Credentials (Optional)
```bash
# AWS
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret

# Azure
AZURE_CLIENT_ID=your-azure-client-id
AZURE_CLIENT_SECRET=your-azure-client-secret
AZURE_TENANT_ID=your-azure-tenant-id

# GCP
GCP_PROJECT_ID=your-gcp-project-id
GCP_CREDENTIALS_PATH=path/to/credentials.json
```

### Optional Services
```bash
# Redis
REDIS_URL=redis://localhost:6379

# Email
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## Support Resources

### Documentation
- [Full Documentation](./docs/README.md)
- [API Reference](./docs/API_DOCUMENTATION.md)
- [Architecture Guide](./docs/ARCHITECTURE.md)
- [Development Plan](./docs/DEVELOPMENT_PLAN.md)

### Community
- GitHub Issues: Report bugs and request features
- Discussions: Ask questions and share ideas
- Wiki: Community-contributed guides

### Getting Help
1. Check the [troubleshooting section](#troubleshooting)
2. Search existing [GitHub issues](https://github.com/multicloud/platform/issues)
3. Create a new issue with detailed information
4. Join our [Discord community](https://discord.gg/multicloud)

## Next Steps

1. **Explore the Features**: Try deploying applications and migrating between providers
2. **Read the Documentation**: Understand the architecture and capabilities
3. **Contribute**: Check the development plan and pick a feature to implement
4. **Deploy to Production**: Use the Terraform configurations for cloud deployment
5. **Join the Community**: Share your experience and help improve the platform

Happy coding! 🚀
