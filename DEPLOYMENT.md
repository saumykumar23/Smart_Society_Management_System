# 🚀 Smart Society Management System - Deployment Guide

This guide details how to deploy the full Smart Society tech stack using **Docker**, **AWS**, and **Azure**.

---

## 🏗️ Architecture Stack Overview

| Component | Technology | Port |
| :--- | :--- | :--- |
| **Frontend** | React (Vite, Tailwind CSS, Framer Motion) | `80` / `3000` |
| **Backend API** | Node.js (Express, JWT, MySQL Pool) | `8080` |
| **ML Microservice** | Python 3.11 (Flask, Scikit-Learn, Joblib) | `5001` |
| **Database** | MySQL 8.0 (InnoDB, Persistent Storage) | `3306` |

---

## 🐳 1. Local One-Click Docker Compose Deployment

Run the entire 4-service ecosystem with one command:

```bash
docker-compose up --build -d
```

Check running containers:
```bash
docker-compose ps
```

- **Frontend App**: `http://localhost` (or `http://localhost:3000`)
- **Backend API**: `http://localhost:8080/api/v1/health`
- **ML Microservice**: `http://localhost:5001/health`
- **MySQL Database**: `localhost:3306` (User: `society_user`, DB: `smart_society`)

To stop all services:
```bash
docker-compose down
```

---

## ☁️ 2. AWS Cloud Deployment

### Architecture on AWS:
```
[Route 53 DNS] 
       ↓
[AWS ALB / CloudFront]
       ↓
[AWS ECS / EC2 Cluster]
   ├── Container: Frontend (Nginx + React)
   ├── Container: Backend (Node.js Express)
   └── Container: ML Service (Python Flask)
       ↓
[Amazon RDS MySQL 8.0 Multi-AZ]
```

### Step 1: Create Amazon RDS for MySQL
1. Open **AWS RDS Console** → **Create Database** → Select **MySQL 8.0**.
2. Set DB Instance Identifier to `smart-society-db`.
3. Set Master username (`admin`) and master password.
4. Enable Public Accessibility (or VPC Security Group allowing port `3306` from your EC2/ECS security group).
5. Run [`database/init.sql`](file:///c:/Users/spyke/OneDrive/Desktop/Smart_Society_Management_System/database/init.sql) to initialize tables and seed data.

### Step 2: Push Images to Amazon Elastic Container Registry (ECR)
```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <YOUR_AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com

# Tag & Push Backend
docker build -t smart-society-backend ./smart-society-backend
docker tag smart-society-backend:latest <YOUR_AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/smart-society-backend:latest
docker push <YOUR_AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/smart-society-backend:latest

# Tag & Push ML Service
docker build -t smart-society-ml ./ml_service
docker tag smart-society-ml:latest <YOUR_AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/smart-society-ml:latest
docker push <YOUR_AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/smart-society-ml:latest

# Tag & Push Frontend
docker build -t smart-society-frontend ./Smart-Society-Frontend
docker tag smart-society-frontend:latest <YOUR_AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/smart-society-frontend:latest
docker push <YOUR_AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/smart-society-frontend:latest
```

### Step 3: Deploy to AWS ECS (Fargate) or EC2
1. Create an **ECS Cluster** (Fargate or EC2).
2. Create Task Definitions referencing the pushed ECR image URIs and specify environment variables (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`).
3. Connect an **Application Load Balancer (ALB)** with HTTPS certificate via AWS Certificate Manager (ACM).

---

## 🔷 3. Azure Cloud Deployment

### Architecture on Azure:
```
[Azure Custom Domain / Front Door]
       ↓
[Azure Container Apps / App Service]
   ├── Container: Frontend (React SPA)
   ├── Container: Backend (Express API)
   └── Container: ML Service (Flask)
       ↓
[Azure Database for MySQL Flexible Server]
```

### Step 1: Create Azure Database for MySQL
```bash
az mysql flexible-server create \
  --location eastus \
  --resource-group rg-smartsociety \
  --name smart-society-mysql-server \
  --admin-user societyadmin \
  --admin-password 'YourStrongPassword123!' \
  --sku-name Standard_B1ms
```

### Step 2: Push Images to Azure Container Registry (ACR)
```bash
# Create ACR
az acr create --resource-group rg-smartsociety --name smartsocietyacr --sku Basic

# Build and push with ACR Build
az acr build --registry smartsocietyacr --image backend:v1 ./smart-society-backend
az acr build --registry smartsocietyacr --image ml-service:v1 ./ml_service
az acr build --registry smartsocietyacr --image frontend:v1 ./Smart-Society-Frontend
```

### Step 3: Deploy via Azure Container Apps
```bash
# Create Container App Environment
az containerapp env create --name smartsociety-env --resource-group rg-smartsociety --location eastus

# Deploy Backend App
az containerapp create \
  --name backend-api \
  --resource-group rg-smartsociety \
  --environment smartsociety-env \
  --image smartsocietyacr.azurecr.io/backend:v1 \
  --target-port 8080 \
  --ingress external \
  --env-vars DB_HOST=smart-society-mysql-server.mysql.database.azure.com DB_USER=societyadmin DB_PASSWORD='YourStrongPassword123!' DB_NAME=smart_society JWT_SECRET=super_secret

# Deploy ML Microservice
az containerapp create \
  --name ml-service \
  --resource-group rg-smartsociety \
  --environment smartsociety-env \
  --image smartsocietyacr.azurecr.io/ml-service:v1 \
  --target-port 5001 \
  --ingress internal

# Deploy Frontend Web App
az containerapp create \
  --name frontend-app \
  --resource-group rg-smartsociety \
  --environment smartsociety-env \
  --image smartsocietyacr.azurecr.io/frontend:v1 \
  --target-port 80 \
  --ingress external
```

---

## 🔐 Environment Variables Reference

| Variable | Service | Default / Sample | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | Backend | `8080` | Express HTTP server port |
| `DB_HOST` | Backend | `localhost` / `mysql-db` | MySQL database hostname |
| `DB_USER` | Backend | `root` / `society_user` | MySQL username |
| `DB_PASSWORD`| Backend | `society_password` | MySQL password |
| `DB_NAME` | Backend | `smart_society` | MySQL database name |
| `JWT_SECRET` | Backend | `smart_society_jwt_key` | Secret key for signing auth tokens |
| `ML_SERVICE_URL` | Backend | `http://localhost:5001` | URL of the Python ML microservice |
| `ML_PORT` | ML Service | `5001` | Flask server port |
| `VITE_API_URL` | Frontend | `http://localhost:8080/api/v1` | Backend API URL for React client |

