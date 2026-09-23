"""
AquaOptima - FastAPI Disaster Management Backend
Provides REST endpoints for ML inference, metrics, safe place management, and real-time alerts.
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMouter, CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import json
import os
import sys

sys.path.append(os.path.abspath("."))
from model.predict import FloodRiskPredictor, haversine_distance_km

app = FastAPI(
    title="AquaOptima Disaster Management Decision Support API",
    description="AI-Based Flood Risk Prediction, Monitoring and Disaster Response System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

predictor = FloodRiskPredictor()

# Load initial data
with open("data/processed/flood_training_data.json", "r") as f:
    DATASET = json.load(f)

with open("model/saved_model/model_metadata.json", "r") as f:
    MODEL_METRICS = json.load(f)

# In-memory storage for safe places
SAFE_PLACES = [
    {
        "id": "SP-001",
        "name": "Government Community Hall & Cyclone Shelter",
        "type": "Community Hall",
        "address": "Bhavanipuram Main Road, Near Municipal Water Tank, Vijayawada",
        "latitude": 16.5185,
        "longitude": 80.6080,
        "capacity": 500,
        "current_occupancy": 230,
        "contact_person": "V. R. Krishna, Deputy Tahsildar",
        "contact_number": "+91 866 245 8812",
        "facilities": ["Food", "Water", "Medical", "Toilets", "Electricity", "First Aid", "Sleeping Area"],
        "status": "Active"
    },
    {
        "id": "SP-002",
        "name": "Sri Krishna Municipal High School & Relief Camp",
        "type": "School",
        "address": "Gandhinagar 3rd Line, High-Ground Sector, Vijayawada",
        "latitude": 16.5120,
        "longitude": 80.6280,
        "capacity": 350,
        "current_occupancy": 170,
        "contact_person": "P. Lakshmi, Headmistress",
        "contact_number": "+91 866 257 1944",
        "facilities": ["Food", "Water", "Toilets", "Electricity", "Sleeping Area"],
        "status": "Active"
    },
    {
        "id": "SP-003",
        "name": "District General Hospital Emergency Annex",
        "type": "Hospital",
        "address": "Old Government Hospital Road, Governorpet",
        "latitude": 16.5090,
        "longitude": 80.6350,
        "capacity": 250,
        "current_occupancy": 185,
        "contact_person": "Dr. S. N. Rao, Chief Medical Superintendent",
        "contact_number": "+91 866 257 3200",
        "facilities": ["Medical", "Water", "Electricity", "First Aid", "Food", "Toilets"],
        "status": "Active"
    },
    {
        "id": "SP-004",
        "name": "Amaravati Central Relief & Rehabilitation Center",
        "type": "Relief Center",
        "address": "Core Capital Sector 4, High Elevation Ridge, Amaravati",
        "latitude": 16.5450,
        "longitude": 80.5220,
        "capacity": 700,
        "current_occupancy": 280,
        "contact_person": "K. Venkatesh, Disaster Response Officer",
        "contact_number": "+91 863 223 9901",
        "facilities": ["Food", "Water", "Medical", "Toilets", "Electricity", "First Aid", "Sleeping Area"],
        "status": "Active"
    },
    {
        "id": "SP-005",
        "name": "Revenue Divisional Multi-Purpose Cyclone Shelter",
        "type": "Government Building",
        "address": "Ibrahimpatnam Hillock Campus",
        "latitude": 16.5920,
        "longitude": 80.5280,
        "capacity": 400,
        "current_occupancy": 110,
        "contact_person": "M. Suresh, Revenue Inspector",
        "contact_number": "+91 866 288 4110",
        "facilities": ["Food", "Water", "Toilets", "Electricity", "First Aid"],
        "status": "Active"
    }
]

# Gauging stations
GAUGING_STATIONS = [
    {
        "id": "GS-01",
        "name": "Prakasam Barrage - Krishna Gauge 01",
        "river": "Krishna River",
        "latitude": 16.5065,
        "longitude": 80.6050,
        "warning_level_m": 12.0,
        "danger_level_m": 14.5,
        "current_water_level_m": 13.8,
        "water_level_change_m": 0.45,
        "discharge_m3s": 4200.0,
        "status": "Warning Stage",
        "last_updated": "5 min ago"
    },
    {
        "id": "GS-02",
        "name": "Ibrahimpatnam Ferry Station - Krishna Gauge 02",
        "river": "Krishna River",
        "latitude": 16.5895,
        "longitude": 80.5240,
        "warning_level_m": 14.0,
        "danger_level_m": 16.2,
        "current_water_level_m": 15.1,
        "water_level_change_m": 0.65,
        "discharge_m3s": 5100.0,
        "status": "Alert Stage",
        "last_updated": "8 min ago"
    },
    {
        "id": "GS-03",
        "name": "Munneru River Confluence Gauge",
        "river": "Munneru Tributary",
        "latitude": 16.7680,
        "longitude": 80.3010,
        "warning_level_m": 11.5,
        "danger_level_m": 13.5,
        "current_water_level_m": 10.2,
        "water_level_change_m": -0.10,
        "discharge_m3s": 1400.0,
        "status": "Normal Stage",
        "last_updated": "12 min ago"
    },
    {
        "id": "GS-04",
        "name": "Ryves Canal Sluice Gauge",
        "river": "Krishna Irrigation Delta",
        "latitude": 16.4420,
        "longitude": 80.9900,
        "warning_level_m": 6.5,
        "danger_level_m": 8.0,
        "current_water_level_m": 7.3,
        "water_level_change_m": 0.35,
        "discharge_m3s": 850.0,
        "status": "Warning Stage",
        "last_updated": "15 min ago"
    }
]

class PredictionRequest(BaseModel):
    location: Optional[str] = "Krishna Basin Observation Point"
    latitude: Optional[float] = 16.5062
    longitude: Optional[float] = 80.6480
    rainfall_24h_mm: float
    rainfall_72h_mm: float
    rainfall_7d_mm: Optional[float] = 80.0
    temperature_c: Optional[float] = 27.5
    humidity_percent: Optional[float] = 85.0
    river_discharge_m3s: float
    water_level_m: float
    water_level_change_m: float
    elevation_m: float
    slope_degree: Optional[float] = 2.0
    distance_to_river_km: float
    soil_type: Optional[str] = "Alluvial Clay"
    land_cover: Optional[str] = "Urban Dense"
    population_density: float
    historical_flood_frequency: float
    drainage_capacity: float
    infrastructure_protection: Optional[float] = 50.0
    urbanization_index: Optional[float] = 0.7

class SafePlaceItem(BaseModel):
    id: Optional[str] = None
    name: str
    type: str
    address: str
    latitude: float
    longitude: float
    capacity: int
    current_occupancy: int
    contact_person: str
    contact_number: str
    facilities: List[str]
    status: Optional[str] = "Active"

@app.post("/predict")
def predict_flood_risk(req: PredictionRequest):
    features = req.dict()
    result = predictor.predict(features, SAFE_PLACES)
    return result

@app.get("/model-metrics")
def get_model_metrics():
    return MODEL_METRICS

@app.get("/dataset")
def get_dataset(
    search: Optional[str] = None,
    risk: Optional[str] = None,
    sort_by: Optional[str] = "flood_probability",
    order: Optional[str] = "desc",
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100)
):
    filtered = DATASET
    if search:
        s = search.lower()
        filtered = [d for d in filtered if s in d["location"].lower() or s in d["soil_type"].lower()]
    if risk and risk != "ALL":
        filtered = [d for d in filtered if d["risk_level"] == risk]

    if sort_by in filtered[0]:
        filtered = sorted(filtered, key=lambda x: x.get(sort_by, 0), reverse=(order == "desc"))

    total = len(filtered)
    start = (page - 1) * page_size
    end = start + page_size
    items = filtered[start:end]

    return {
        "total_records": total,
        "page": page,
        "page_size": page_size,
        "total_pages": math.ceil(total / page_size),
        "data_provenance": "SIMULATED DEMONSTRATION DATA (ImpactMesh-Flood Schema, 1,200 records)",
        "items": items
    }

@app.get("/risk-map")
def get_risk_map():
    points = []
    # Pull representative spread of geographic coordinates with model predictions
    for row in DATASET[:150]:
        points.append({
            "id": row["id"],
            "location": row["location"],
            "latitude": row["latitude"],
            "longitude": row["longitude"],
            "flood_probability": row["flood_probability"],
            "risk_level": row["risk_level"],
            "water_level_m": row["water_level_m"],
            "rainfall_72h_mm": row["rainfall_72h_mm"],
            "population_density": row["population_density"]
        })
    return {
        "center": [16.5062, 80.6480],
        "zoom": 11,
        "points": points
    }

@app.get("/alerts")
def get_alerts():
    alerts = []
    # Dynamic alert generation from gauging stations and safe place capacities
    for gs in GAUGING_STATIONS:
        if gs["current_water_level_m"] >= gs["danger_level_m"]:
            alerts.append({
                "id": f"ALT-GS-{gs['id']}",
                "level": "CRITICAL",
                "title": f"Danger water level exceeded at {gs['name']}",
                "location": gs["name"],
                "latitude": gs["latitude"],
                "longitude": gs["longitude"],
                "time_ago": "4 min ago",
                "message": f"Water level reached {gs['current_water_level_m']}m exceeding danger mark of {gs['danger_level_m']}m."
            })
        elif gs["current_water_level_m"] >= gs["warning_level_m"]:
            alerts.append({
                "id": f"ALT-GS-{gs['id']}",
                "level": "WARNING",
                "title": f"River water level rising at {gs['name']}",
                "location": gs["name"],
                "latitude": gs["latitude"],
                "longitude": gs["longitude"],
                "time_ago": "15 min ago",
                "message": f"River gauge height at {gs['current_water_level_m']}m. Discharge rate is {gs['discharge_m3s']} m³/s."
            })

    for sp in SAFE_PLACES:
        occ_ratio = sp["current_occupancy"] / max(1, sp["capacity"])
        if occ_ratio >= 0.85:
            alerts.append({
                "id": f"ALT-SP-{sp['id']}",
                "level": "WARNING",
                "title": "Safe-place capacity warning",
                "location": sp["name"],
                "latitude": sp["latitude"],
                "longitude": sp["longitude"],
                "time_ago": "22 min ago",
                "message": f"Shelter occupancy at {int(occ_ratio*100)}% ({sp['current_occupancy']}/{sp['capacity']} evacuees)."
            })
            
    alerts.append({
        "id": "ALT-INFO-01",
        "level": "INFO",
        "title": "Disaster Response Force Standby",
        "location": "Vijayawada Central Command",
        "latitude": 16.5120,
        "longitude": 80.6280,
        "time_ago": "35 min ago",
        "message": "SDRF flood rescue speedboats deployed to Krishna Barrage upstream basin."
    })
    return alerts

@app.get("/safe-places")
def get_safe_places():
    return SAFE_PLACES

@app.post("/safe-places")
def add_safe_place(place: SafePlaceItem):
    new_id = f"SP-{len(SAFE_PLACES) + 1:03d}"
    item = place.dict()
    item["id"] = new_id
    SAFE_PLACES.append(item)
    return item

@app.put("/safe-places/{place_id}")
def update_safe_place(place_id: str, place: SafePlaceItem):
    for i, sp in enumerate(SAFE_PLACES):
        if sp["id"] == place_id:
            updated = place.dict()
            updated["id"] = place_id
            SAFE_PLACES[i] = updated
            return updated
    raise HTTPException(status_code=44, detail="Safe place not found")

@app.delete("/safe-places/{place_id}")
def delete_safe_place(place_id: str):
    global SAFE_PLACES
    SAFE_PLACES = [sp for sp in SAFE_PLACES if sp["id"] != place_id]
    return {"status": "deleted", "id": place_id}

@app.get("/gauging-stations")
def get_gauging_stations():
    return GAUGING_STATIONS
