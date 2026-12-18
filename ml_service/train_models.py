"""
Smart Society Management System - Machine Learning Training Pipeline
Models Trained:
1. Complaint Category Classifier (TF-IDF + MultinomialNB/RandomForest)
2. Complaint Priority Classifier (TF-IDF + Random Forest / Gradient Boosting)
3. Maintenance Cost Forecaster (Random Forest Regressor + Polynomial Features)
4. Utility Consumption Forecaster (Electricity & Water Usage Regressor + Anomaly Isolation)
5. Visitor Traffic Predictor (Random Forest Regressor for hourly/daily visitor flow)
"""

import os
import joblib
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor, IsolationForest
from sklearn.pipeline import Pipeline

# Ensure models directory exists
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)

# -------------------------------------------------------------
# 1. Complaint Category & Priority Training Data
# -------------------------------------------------------------
complaints_data = [
    # Plumbing
    ("Water leakage in kitchen pipe and under the sink", "Plumbing", "High"),
    ("Low water pressure in 4th floor bathroom", "Plumbing", "Medium"),
    ("Major sewage pipe burst causing flooding in basement parking", "Plumbing", "Critical"),
    ("Tap dripping continuously in master bedroom", "Plumbing", "Low"),
    ("No water supply in Block B since morning", "Plumbing", "Critical"),
    ("Flush tank overflowing in guest bathroom", "Plumbing", "Medium"),
    ("Foul smell and drain blockage in balcony drain", "Plumbing", "Medium"),
    ("Geyser inlet pipe leaking hot water dangerously", "Plumbing", "High"),
    ("Water pipeline broken near clubhouse garden", "Plumbing", "High"),
    ("Overhead water tank overflowing onto terrace", "Plumbing", "High"),
    ("Water purifier RO drain pipe leaking everywhere", "Plumbing", "Medium"),
    ("Shower head broken and water splashing on walls", "Plumbing", "Low"),
    
    # Electrical
    ("Frequent power tripping in flat due to MCB fault", "Electrical", "High"),
    ("Sparking observed in main electrical meter box in corridor", "Electrical", "Critical"),
    ("Corridor light on 3rd floor is flickering and dead", "Electrical", "Low"),
    ("Electric vehicle EV charging station not turning on", "Electrical", "Medium"),
    ("Streetlight near gate 2 is not working at night", "Electrical", "Medium"),
    ("Short circuit smoke coming from switchboard", "Electrical", "Critical"),
    ("Power outage in entire tower while generator didn't kick in", "Electrical", "Critical"),
    ("Intercom phone buzzing and completely dead", "Electrical", "Low"),
    ("Common area solar inverter showing red error light", "Electrical", "Medium"),
    ("Basement ramp light damaged and dark", "Electrical", "Medium"),
    ("Power socket burnt and smelling in living room", "Electrical", "High"),

    # Lift / Elevator
    ("Elevator in Block A stuck between 5th and 6th floors with people inside", "Lift/Elevator", "Critical"),
    ("Lift making grinding screeching noise while moving down", "Lift/Elevator", "High"),
    ("Lift door not closing properly on 2nd floor", "Lift/Elevator", "High"),
    ("Lift fan and display screen not working", "Lift/Elevator", "Low"),
    ("Lift jerky sudden stops and misalignment with floor level", "Lift/Elevator", "High"),
    ("Service elevator call button broken", "Lift/Elevator", "Medium"),
    ("Lift emergency alarm button not responding when pressed", "Lift/Elevator", "Critical"),
    ("Lift passenger trap alarm ringing constantly", "Lift/Elevator", "Critical"),

    # Security
    ("Main gate boom barrier broken and open to unauthorized vehicles", "Security", "High"),
    ("CCTV camera at parking zone B is offline and blind spot", "Security", "High"),
    ("Unknown suspicious person roaming around Block C stairs at 2 AM", "Security", "Critical"),
    ("Visitor entry logs not being updated by guard on night duty", "Security", "Medium"),
    ("Lost keycard access scanner at clubhouse main entrance", "Security", "Medium"),
    ("Theft of bicycle from basement bicycle stand", "Security", "High"),
    ("Security guard sleeping during midnight shift", "Security", "High"),
    ("Emergency fire door propped open allowing outsiders in", "Security", "High"),

    # Cleanliness / Hygiene
    ("Garbage bin overflowing and garbage scattered in common passage", "Cleanliness", "Medium"),
    ("Stagnant dirty water pool breeding mosquitoes near swimming pool", "Cleanliness", "High"),
    ("Staircase not swept or mopped for 4 days, very dusty", "Cleanliness", "Low"),
    ("Dog poop not cleaned in children play park", "Cleanliness", "Medium"),
    ("Pest infestation cockroaches seen in garbage chute room", "Cleanliness", "High"),
    ("Clubhouse gym equipment dusty and unhygienic", "Cleanliness", "Low"),
    ("Sewage odour around tower entrance", "Cleanliness", "High"),

    # Parking
    ("Unauthorized car parked in my reserved slot P-204", "Parking", "Medium"),
    ("Water dripping from ceiling onto parked cars in basement 2", "Parking", "High"),
    ("Two-wheeler parked blocking entry to fire exit stairs", "Parking", "High"),
    ("Need guest parking slot allotment for weekend function", "Parking", "Low"),
    ("Basement parking floor slippery due to oil spill", "Parking", "High"),
    ("Car blocking driveway near tower ramp", "Parking", "High"),

    # Noise / Disturbance
    ("Extremely loud music and party past 1 AM in Flat 502", "Noise & Disturbance", "High"),
    ("Construction drilling and hammer noise during quiet hours on Sunday", "Noise & Disturbance", "Medium"),
    ("Dog barking incessantly throughout the night on balcony", "Noise & Disturbance", "Medium"),
    ("Loud renovation work without society NOC", "Noise & Disturbance", "Medium"),
]

# Variations for robust training
synonym_templates = [
    "Report: {}",
    "Urgent: {}",
    "Society issue: {}",
    "Attention needed regarding {}",
    "Complaint: {}",
    "Please fix: {}"
]

expanded_complaints = []
for text, cat, prio in complaints_data:
    expanded_complaints.append((text, cat, prio))
    for tpl in synonym_templates:
        expanded_complaints.append((tpl.format(text.lower()), cat, prio))

df_complaints = pd.DataFrame(expanded_complaints, columns=["text", "category", "priority"])

def train_complaint_models():
    print("[1/5] Training Complaint Category Model...")
    category_pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(ngram_range=(1, 2), max_features=1500, lowercase=True)),
        ('clf', RandomForestClassifier(n_estimators=100, random_state=42))
    ])
    category_pipeline.fit(df_complaints['text'], df_complaints['category'])
    joblib.dump(category_pipeline, os.path.join(MODELS_DIR, "complaint_category_model.joblib"))
    print("   -> Complaint Category Model saved successfully!")

    print("[2/5] Training Complaint Priority Model...")
    priority_pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(ngram_range=(1, 2), max_features=1500, lowercase=True)),
        ('clf', RandomForestClassifier(n_estimators=120, random_state=42))
    ])
    priority_pipeline.fit(df_complaints['text'], df_complaints['priority'])
    joblib.dump(priority_pipeline, os.path.join(MODELS_DIR, "complaint_priority_model.joblib"))
    print("   -> Complaint Priority Model saved successfully!")

# -------------------------------------------------------------
# 3. Maintenance Cost Forecaster (Regression Model)
# -------------------------------------------------------------
def train_maintenance_cost_model():
    print("[3/5] Training Maintenance Cost Forecaster...")
    np.random.seed(42)
    n_samples = 500
    
    months = np.random.randint(1, 13, n_samples)
    society_age = np.random.uniform(1, 20, n_samples)
    units = np.random.randint(80, 500, n_samples)
    active_complaints = np.random.randint(10, 80, n_samples)
    monsoon = np.isin(months, [6, 7, 8, 9]).astype(int)
    festival = np.isin(months, [10, 11, 12]).astype(int)
    
    base_cost = (
        units * 2200 +
        society_age * 15000 +
        active_complaints * 3200 +
        monsoon * 120000 +
        festival * 180000 +
        np.random.normal(0, 25000, n_samples)
    )
    
    X = np.column_stack([months, society_age, units, active_complaints, monsoon, festival])
    y = base_cost

    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X, y)
    
    joblib.dump(model, os.path.join(MODELS_DIR, "maintenance_cost_model.joblib"))
    print("   -> Maintenance Cost Model saved successfully!")

# -------------------------------------------------------------
# 4. Electricity & Water Usage Forecaster + Anomaly Detector
# -------------------------------------------------------------
def train_utility_models():
    print("[4/5] Training Utility Usage (Electricity & Water) Models...")
    np.random.seed(42)
    n_samples = 600
    
    month = np.random.randint(1, 13, n_samples)
    temp = np.random.uniform(18, 42, n_samples)
    occupancy = np.random.uniform(0.7, 1.0, n_samples)
    residents = np.random.randint(200, 1200, n_samples)
    weekend_ratio = np.random.uniform(0.25, 0.35, n_samples)
    
    summer_factor = np.maximum(0, temp - 26) * 650
    electricity_kwh = (residents * 85 * occupancy) + summer_factor + (weekend_ratio * 5000) + np.random.normal(0, 800, n_samples)
    
    water_kl = (residents * 0.135 * 30 * occupancy) + (np.maximum(0, temp - 28) * 15) + np.random.normal(0, 15, n_samples)
    
    X = np.column_stack([month, temp, occupancy, residents, weekend_ratio])
    
    elec_model = RandomForestRegressor(n_estimators=80, random_state=42)
    elec_model.fit(X, electricity_kwh)
    joblib.dump(elec_model, os.path.join(MODELS_DIR, "electricity_forecast_model.joblib"))
    
    water_model = RandomForestRegressor(n_estimators=80, random_state=42)
    water_model.fit(X, water_kl)
    joblib.dump(water_model, os.path.join(MODELS_DIR, "water_forecast_model.joblib"))
    
    # Anomaly detector
    normal_water_usage = np.random.normal(1100, 120, (300, 1))
    iso_forest = IsolationForest(contamination=0.05, random_state=42)
    iso_forest.fit(normal_water_usage)
    joblib.dump(iso_forest, os.path.join(MODELS_DIR, "water_anomaly_detector.joblib"))
    
    print("   -> Electricity & Water Models saved successfully!")

# -------------------------------------------------------------
# 5. Visitor Traffic Predictor
# -------------------------------------------------------------
def train_visitor_traffic_model():
    print("[5/5] Training Visitor Traffic Model...")
    np.random.seed(42)
    n_samples = 1000
    
    hour = np.random.randint(0, 24, n_samples)
    day_of_week = np.random.randint(0, 7, n_samples)
    is_weekend = np.isin(day_of_week, [5, 6]).astype(int)
    is_holiday = (np.random.rand(n_samples) > 0.9).astype(int)
    society_flats = np.random.randint(150, 450, n_samples)
    
    hour_factor = np.exp(-((hour - 18)**2) / 16) * 35 + np.exp(-((hour - 13)**2) / 8) * 20
    weekend_factor = is_weekend * 40 + is_holiday * 50
    
    visitors_count = np.maximum(2, (society_flats * 0.08) + hour_factor + weekend_factor + np.random.normal(0, 4, n_samples)).astype(int)
    
    X = np.column_stack([hour, day_of_week, is_weekend, is_holiday, society_flats])
    y = visitors_count
    
    visitor_model = RandomForestRegressor(n_estimators=100, random_state=42)
    visitor_model.fit(X, y)
    joblib.dump(visitor_model, os.path.join(MODELS_DIR, "visitor_traffic_model.joblib"))
    print("   -> Visitor Traffic Model saved successfully!")

if __name__ == "__main__":
    print("[*] Starting Smart Society ML Model Training Suite")
    print("==================================================")
    train_complaint_models()
    train_maintenance_cost_model()
    train_utility_models()
    train_visitor_traffic_model()
    print("==================================================")
    print("[SUCCESS] All 5 Machine Learning models trained & exported!")
    print(f"Model location: {MODELS_DIR}")
    print("==================================================")
