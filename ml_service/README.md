# 🤖 Smart Society - Machine Learning Microservice

Flask REST API powered by Scikit-Learn models trained on historical society dataset for real-time predictions and anomaly detection.

---

## 📡 API Endpoints Reference

### 1. Complaint Category Prediction
- **Endpoint**: `POST /predict/complaint-category`
- **Request Body**:
  ```json
  { "text": "Water dripping continuously under kitchen sink pipe" }
  ```
- **Response**:
  ```json
  {
    "category": "Plumbing",
    "confidence": 88.5,
    "alternatives": [
      { "category": "Plumbing", "confidence": 88.5 },
      { "category": "Cleanliness", "confidence": 7.2 }
    ],
    "model_used": "TF-IDF + Random Forest Classifier"
  }
  ```

### 2. Complaint Priority Prediction
- **Endpoint**: `POST /predict/complaint-priority`
- **Request Body**:
  ```json
  { "text": "Lift stuck between 4th and 5th floor with alarm ringing" }
  ```
- **Response**:
  ```json
  {
    "priority": "Critical",
    "confidence": 92.4,
    "sla_hours": 2,
    "model_used": "TF-IDF + Random Forest Classifier"
  }
  ```

### 3. Maintenance Cost Forecasting
- **Endpoint**: `POST /predict/maintenance-cost`
- **Request Body**:
  ```json
  { "months_ahead": 6, "total_units": 240, "society_age": 5 }
  ```
- **Response**:
  ```json
  {
    "horizon_months": 6,
    "total_projected_cost": 5025000,
    "average_monthly_cost": 837500,
    "forecast_series": [ ... ],
    "budget_recommendation": 5527500
  }
  ```

### 4. Electricity & Water Usage Prediction
- **Endpoint**: `POST /predict/utility-usage`
- **Request Body**:
  ```json
  { "month": 9, "avg_temp_c": 33.0, "total_residents": 480, "recent_water_usage": 1850 }
  ```
- **Response**:
  ```json
  {
    "current_month_forecast": { "electricity_kwh": 42100, "water_kl": 1780 },
    "leak_anomaly_detected": true,
    "anomaly_details": {
      "alert": "Urgent inspection recommended in plumbing pipeline / Block C",
      "deviation_percent": 18.5
    }
  }
  ```

### 5. Visitor Traffic Prediction
- **Endpoint**: `POST /predict/visitor-traffic`
- **Request Body**:
  ```json
  { "society_flats": 250, "day_of_week": 5, "is_holiday": true }
  ```
- **Response**:
  ```json
  {
    "target_day_name": "Saturday",
    "total_predicted_visitors": 2450,
    "peak_hour": "16:00 - 17:00",
    "peak_visitors_in_hour": 145,
    "recommended_gate_guards": 3,
    "fast_track_lane_recommended": true
  }
  ```

