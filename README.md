# AquaOptima: AI-Powered Disaster Management Decision Support System
## AI-Based Flood Risk Prediction, Monitoring and Disaster Response System

AquaOptima is a full-stack disaster management decision support system designed to assist emergency response officers, municipal authorities, and disaster relief personnel in anticipating, analyzing, and mitigating catastrophic flood events.

---

### Key Architectural Modules

1. **Machine Learning Model Pipeline**
   - **Ensemble Random Forest Classifier (150 estimators, max_depth=12)** selected after empirical evaluation against Gradient Boosting and Logistic Regression baselines.
   - Evaluated on held-out test data (15% test split, random seed 42) to eliminate data leakage.
   - Computes exact flood probability, confidence intervals, dynamic risk level classification (Low / Moderate / High / Critical), and feature importances.
   - Configurable thresholds (`LOW < 0.25`, `MODERATE 0.25–0.50`, `HIGH 0.50–0.75`, `CRITICAL > 0.75`).

2. **Data Pipeline & Provenance**
   - Built around the schema and geospatial characteristics of **Hugging Face's `ibm-esa-geospatial/ImpactMesh-Flood`** flood event observations.
   - Demonstrates a reproducible tabular pipeline containing 1,200 labeled observations across the Krishna River basin and coastal Andhra Pradesh delta (Vijayawada, Amaravati, Guntur, Ibrahimpatnam).
   - Provenance tag: **"SIMULATED DEMONSTRATION DATA (ImpactMesh-Flood Hydrological Schema)"**.

3. **Interactive GIS Map & Visualization**
   - Interactive OpenStreetMap layers with customized Leaflet canvas.
   - Layers for: River Centerline, Projected Inundation zones, Gauging Stations, Settlements, Safe Places, and Multi-tier Flood Risk heat points.
   - Haversine coordinate distance computation to identify nearest available shelters and evacuation centers.

4. **Automated Alert & Notification System**
   - Real-time notification panel positioned side-by-side with the map.
   - Automatically triggered when river water levels cross danger thresholds, when model predicts High/Critical risk, or when shelter occupancy exceeds 85%.

5. **Safe Places Capacity Management**
   - CRUD interface for emergency relief shelters, hospitals, schools, and cyclone shelters.
   - Real-time occupancy tracking and automated shelter capacity warnings.

---

### Project Directory Structure

```
AquaOptima/
├── data/
│   ├── raw/
│   │   └── flood_samples_raw.csv
│   └── processed/
│       └── flood_training_data.json
├── model/
│   ├── preprocessing.py
│   ├── train_model.py
│   ├── predict.py
│   └── saved_model/
│       └── model_metadata.json
├── backend/
│   └── main.py (FastAPI Backend)
├── scripts/
│   ├── download_dataset.py
│   ├── preprocess_dataset.py
│   └── generate_training_data_and_models.py
├── src/ (React 19 + Tailwind CSS + Lucide + Leaflet GIS Dashboard)
├── server.ts (Express Full-Stack API on Port 3000)
├── package.json
└── README.md
```

---

### How to Run Locally

#### 1. Python Environment Setup
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python scripts/generate_training_data_and_models.py
```

#### 2. Run the Web Application
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your web browser.

---

### Public Dataset Reference

- **Hugging Face**: `ibm-esa-geospatial/ImpactMesh-Flood`
- **Description**: Geospatial and satellite observations (SAR Sentinel-1 and multispectral Sentinel-2) capturing global flood events and surface water extent.
- **Citation**: IBM Research and European Space Agency (ESA) Geospatial Impact Group.
