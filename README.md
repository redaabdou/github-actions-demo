# CI/CD with GitHub Actions

[![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?style=flat&logo=github-actions&logoColor=white)](https://github.com/features/actions)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)](https://www.docker.com/)
[![AWS](https://img.shields.io/badge/AWS-FF9900?style=flat&logo=amazon-aws&logoColor=white)](https://aws.amazon.com/)

## 🚀 Project Overview

This project demonstrates a comprehensive Continuous Integration and Continuous Deployment (CI/CD) pipeline implementation using GitHub Actions. It showcases modern DevOps practices including automated testing, security scanning, containerization, and multi-environment deployment strategies.

## 🎯 Key Features

### 🔄 **Complete CI/CD Pipeline**
- **Automated Build Process** - Multi-stage builds with dependency caching
- **Comprehensive Testing** - Unit tests, integration tests, and end-to-end testing
- **Code Quality Analysis** - SonarQube integration for code quality and security
- **Security Scanning** - Vulnerability scanning with Snyk and Trivy
- **Container Management** - Docker image building and registry management
- **Multi-Environment Deployment** - Automated deployment to dev, staging, and production

### 🛡️ **Security & Quality Assurance**
- **Static Application Security Testing (SAST)** - CodeQL and SonarQube analysis
- **Dependency Vulnerability Scanning** - Snyk and GitHub Security Advisories
- **Container Security** - Trivy container image scanning
- **Secret Management** - GitHub Secrets and AWS Secrets Manager integration
- **Compliance Checks** - Automated compliance validation and reporting

### ☁️ **Cloud-Native Deployment**
- **AWS Integration** - ECS, EKS, and Lambda deployment support

### 📊 **Observability & Monitoring**
- **Alerting** - Slack, email, and webhook notifications

## 🔧 Workflow Configurations

### 1. Continuous Integration (CI) Pipeline

```yaml
name: Continuous Integration

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [16.x, 18.x, 20.x]
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run linting
        run: npm run lint
        
      - name: Run unit tests
        run: npm run test:unit
        
      - name: Run integration tests
        run: npm run test:integration
        
      - name: Generate coverage report
        run: npm run test:coverage
        
      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          file: ./coverage/lcov.info
```

### 2. Security Scanning Workflow

```yaml
name: Security Scanning

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 2 * * 1'  # Weekly scan

jobs:
  security-scan:
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        
      - name: Run CodeQL Analysis
        uses: github/codeql-action/init@v2
        with:
          languages: javascript, typescript
          
      - name: Perform CodeQL Analysis
        uses: github/codeql-action/analyze@v2
        
      - name: Run Snyk Security Scan
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          args: --severity-threshold=high
          
      - name: Build Docker image
        run: docker build -t app:latest .
        
      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: 'app:latest'
          format: 'sarif'
          output: 'trivy-results.sarif'
          
      - name: Upload Trivy scan results
        uses: github/codeql-action/upload-sarif@v2
        with:
          sarif_file: 'trivy-results.sarif'
```

### 3. Production Deployment Workflow

```yaml
name: Production Deployment

on:
  release:
    types: [published]

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-west-2
          
      - name: Login to Amazon ECR
        id: login-ecr
        uses: aws-actions/amazon-ecr-login@v2
        
      - name: Build and push Docker image
        env:
          ECR_REGISTRY: ${{ steps.login-ecr.outputs.registry }}
          ECR_REPOSITORY: my-app
          IMAGE_TAG: ${{ github.sha }}
        run: |
          docker build -t $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG .
          docker push $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG
          
      - name: Deploy to EKS
        run: |
          aws eks update-kubeconfig --name production-cluster
          helm upgrade --install my-app ./k8s/helm/my-app \
            --set image.tag=${{ github.sha }} \
            --namespace production
            
      - name: Verify deployment
        run: |
          kubectl rollout status deployment/my-app -n production
          kubectl get pods -n production
          
      - name: Run smoke tests
        run: ./scripts/smoke-tests.sh
        
      - name: Notify deployment success
        uses: 8398a7/action-slack@v3
        with:
          status: success
          text: "🚀 Production deployment successful!"
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK }}
```

## 🚀 Quick Start

### Prerequisites

- **GitHub Account** with Actions enabled
- **Docker** installed locally
- **AWS CLI** configured (for AWS deployments)
- **Node.js** 16+ (for the sample application)

### 1. Fork and Clone Repository

```bash
# Fork the repository on GitHub, then clone
git clone https://github.com/redaabdou/github-actions-demo.git
cd github-actions-demo
```

### 2. Configure Secrets

Add the following secrets to your GitHub repository:

```bash
# AWS Credentials
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY

# Container Registry
DOCKER_USERNAME
DOCKER_PASSWORD

# Security Scanning
SNYK_TOKEN
SONAR_TOKEN

# Notifications
SLACK_WEBHOOK_URL

```

### 4. Test Locally

```bash
# Install dependencies
npm install

# Run tests
npm test

# Build Docker image
docker build -t my-app:latest .

# Run locally
docker-compose up
```

### 5. Deploy to Staging

```bash
# Create a pull request to trigger CI
git checkout -b feature/my-feature
git add .
git commit -m "Add new feature"
git push origin feature/my-feature

# Create PR on GitHub - this triggers the CI pipeline
```

### 6. Deploy to Production

```bash
# Create a release to trigger production deployment
git tag v1.0.0
git push origin v1.0.0

# Create release on GitHub - this triggers production deployment
```

## 🔐 Security Best Practices

### Secret Management

```yaml
# Use GitHub Secrets for sensitive data
- name: Deploy to AWS
  env:
    AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
    AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
```

### Container Security

```dockerfile
# Multi-stage build for security
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:18-alpine AS runtime
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001
WORKDIR /app
COPY --from=builder --chown=nextjs:nodejs /app .
USER nextjs
EXPOSE 3000
CMD ["npm", "start"]
```
## 🌍 Multi-Environment Strategy

### Environment Configuration

```yaml
# Development Environment
name: Deploy to Development
on:
  push:
    branches: [develop]
    
jobs:
  deploy-dev:
    runs-on: ubuntu-latest
    environment: development
    steps:
      - name: Deploy to dev cluster
        run: |
          helm upgrade --install my-app ./k8s/helm/my-app \
            --set environment=development \
            --set replicas=1 \
            --set resources.requests.cpu=100m \
            --namespace development
```

```yaml
# Production Environment
name: Deploy to Production
on:
  release:
    types: [published]
    
jobs:
  deploy-prod:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - name: Deploy to prod cluster
        run: |
          helm upgrade --install my-app ./k8s/helm/my-app \
            --set environment=production \
            --set replicas=3 \
            --set resources.requests.cpu=500m \
            --namespace production
```

## 📚 Learning Resources

### GitHub Actions Documentation
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Workflow Syntax](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)
- [Security Best Practices](https://docs.github.com/en/actions/security-guides)

### DevOps Best Practices
- [The DevOps Handbook](https://itrevolution.com/the-devops-handbook/)
- [Continuous Delivery](https://continuousdelivery.com/)

### Container
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow conventional commit messages
- Ensure all tests pass before submitting PR
- Update documentation for new features
- Add appropriate labels to PRs
- Request review from maintainers

## 🆘 Troubleshooting

### Common Issues

**Build Failures:**
```bash
# Check workflow logs
gh run list --workflow=ci.yml
gh run view <run-id> --log

# Debug locally
act -j test  # Using act to run GitHub Actions locally
```

**Security Scan Failures:**
```bash
# Run security scans locally
npm audit
snyk test
docker run --rm -v "$PWD":/app aquasec/trivy fs /app
```

## 🏆 Achievements

This project demonstrates:

- ✅ **Modern CI/CD Practices** - Comprehensive GitHub Actions implementation
- ✅ **Security-First Approach** - Integrated security scanning and compliance
- ✅ **Cloud-Native Deployment** - container orchestration
- ✅ **Multi-Environment Strategy** - Dev, staging, and production workflows
- ✅ **Performance Optimization** - Efficient builds and deployments

---

**Built with ❤️ by Reda Abdou - DevOps Engineer**

*This project showcases advanced CI/CD practices using GitHub Actions, demonstrating the ability to design, implement, and manage enterprise-grade continuous integration and deployment pipelines.*

