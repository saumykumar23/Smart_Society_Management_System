# 🏢 AI-Powered Smart Society Management System

A full-stack, enterprise-grade Smart Society Management System powered by Machine Learning predictive analytics, real-time security access control, automated billing, and interactive resident portals.

---

## 🌟 System Modules

| Module | Description | Key Features |
| :--- | :--- | :--- |
| 👤 **Resident Portal** | Self-service hub for apartment owners & tenants | Bill payments, complaint filing with AI auto-fill, gate visitor pre-approval, facility bookings, notice feed. |
| 🛡️ **Security Portal** | Gate access control for guards & supervisors | Live visitor check-in, QR pass scanning, vehicle entry tracking, emergency alert dispatch. |
| 🛠️ **Complaint Management** | Lifecycle tracking with SLA management | Real-time NLP category & priority auto-classification, assign staff, resolution timeline. |
| 💳 **Maintenance Billing** | Automated billing and online invoice management | Monthly dues tracking, payment receipt generator, revenue analytics. |
| 🚗 **Parking Management** | Spatial parking grid & slot allocation | Real-time slot occupancy, EV charging slot monitoring, vehicle number lookup. |
| 📢 **Notice Board** | Digital society notice communication | Pinned announcements, priority badges, category filters, attachment downloads. |
| 🏛️ **Facility Booking** | Community amenities scheduling | Clubhouse, swimming pool, gym, party hall bookings with instant slot confirmation. |
| 📈 **Admin Dashboard** | Executive analytics & community oversight | Real-time society KPIs, revenue forecasts, resident directory, ML insights center. |

---

## 🤖 Machine Learning Tech Stack

| # | ML Capability | Model Architecture | Purpose |
| :- | :--- | :--- | :--- |
| 1 | **Complaint Priority Prediction** | TF-IDF + Random Forest Classifier | Automatically estimates issue urgency (Critical, High, Medium, Low) & assigns SLA hours. |
| 2 | **Complaint Category Prediction** | TF-IDF + NLP Multi-class Classifier | Auto-categorizes issue into Plumbing, Electrical, Lift, Security, Cleanliness, Parking, etc. |
| 3 | **Maintenance Cost Forecasting** | Multi-variable Random Forest Regressor | Forecasts 1-12 month society maintenance budget considering building age, size, and monsoon/festival seasons. |
| 4 | **Electricity & Water Usage Prediction** | Regressor + Isolation Forest | Forecasts monthly kWh & kL consumption and alerts on anomalous spikes / pipe leaks. |
| 5 | **Visitor Traffic Prediction** | Hourly Volume Flow Regressor | Predicts weekend & festival gate congestion and recommends security guard staffing. |

---

## 🛠️ Complete Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Recharts
- **Backend**: Node.js, Express.js, REST API, JSON Web Tokens (JWT), Axios
- **Database**: MySQL 8.0 with relational connection pooling
- **Machine Learning**: Python 3.11, Scikit-Learn, Pandas, NumPy, Joblib, Flask REST API
- **DevOps & Deployment**: Docker, Docker Compose, Nginx, AWS (EC2/ECS + RDS), Azure (App Service + Flexible MySQL)

---

## 🚀 Quick Start Guide

### Option 1: One-Click Docker Compose (Recommended)
```bash
docker-compose up --build -d
```
- **Web App**: `http://localhost:3000`
- **Backend API**: `http://localhost:8080`
- **Python ML API**: `http://localhost:5001`
- **MySQL DB**: `localhost:3306`

### Option 2: Local Windows 1-Click Runner
Double click **`run_all.bat`** in the project root.

### Option 3: Manual Execution
```bash
# 1. Start Python ML Microservice
cd ml_service
python app.py

# 2. Start Backend API
cd smart-society-backend
npm start

# 3. Start Frontend App
cd Smart-Society-Frontend
npm run dev
```

---

## 📖 Documentation
- [Cloud Deployment Guide (AWS / Azure / Docker)](DEPLOYMENT.md)
- [Machine Learning Models & API Documentation](ml_service/README.md)

