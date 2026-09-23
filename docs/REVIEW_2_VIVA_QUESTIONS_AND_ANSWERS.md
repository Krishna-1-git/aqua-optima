# AquaOptima — Review 2 Viva Questions & Answers (Guide & Review Panel Prep)

**Project Name:** AquaOptima — AI-Powered Disaster Management Decision Support System  
**Institution:** Presidency University, Bengaluru | Department of Computer Science & Engineering  
**Team Members:** Sharanu (20231CSE0757), Krishna (20231CSE0766), Dhanush K (20231CSE0574)  
**Scheduled Review Date:** 26 September 2026

---

## 1. Project Concept & Objectives

### Q1: What is the core problem your project solves?
**Answer:**  
Existing disaster management portals rely either on static rule thresholds (e.g., alert if gauge > 12m) or on 2D hydrodynamic numerical solvers (like HEC-RAS) that take hours to run on supercomputers. They cannot provide real-time, localized risk predictions or link predictions to immediate evacuation shelter logistics. **AquaOptima** solves this by providing sub-second Machine Learning inference on multi-source environmental inputs, coupled with Explainable AI, automated alert broadcasting, and real-time safe-shelter capacity routing.

### Q2: How does your implementation relate to the initial water management proposal?
**Answer:**  
In our Phase 1 conceptual study, we reviewed multiple sub-domains of smart water management (demand, leakage, and flood hazards). For Phase 2 implementation, we prioritized the **most critical, life-safety vertical: Flood Risk Prediction and Disaster Decision Support**. All modular architectural principles from the initial proposal—data preprocessing, machine learning classification, Explainable AI (feature importance), and real-time decision support dashboards—have been fully realized in this operational system.

---

## 2. Machine Learning Model & Math

### Q3: Which Machine Learning algorithm did you use and why?
**Answer:**  
We evaluated three models:
1. Logistic Regression (Baseline: 82.78% accuracy, 0.884 AUC)
2. Gradient Boosting (89.44% accuracy, 0.941 AUC)
3. **Random Forest Classifier (Selected: 91.67% accuracy, 93.75% recall, 0.962 ROC-AUC)**

We selected **Random Forest (150 estimators, max depth 12)** because in disaster management, **Recall (Sensitivity)** is paramount. A false negative (missing an actual flood) can cause loss of life, whereas a false positive is merely a conservative alert. Random Forest achieved 93.75% recall on the held-out test set ($N=180$).

### Q4: How is the flood probability calculated during live inference?
**Answer:**  
Each tree in the 150-tree ensemble outputs a class vote. The ensemble probability is the average vote:
$$\hat{p} = \frac{1}{B} \sum_{b=1}^{B} f_b(\mathbf{x})$$
In our backend inference engine (`server.ts` / `model/predict.py`), this calibrated probability is mapped to 4 operational tiers:
- **LOW:** $< 25\%$
- **MODERATE:** $25\% - 50\%$
- **HIGH:** $50\% - 75\%$
- **CRITICAL:** $\ge 75\%$

### Q5: How do you explain the model's predictions (Explainable AI)?
**Answer:**  
We use **Mean Decrease in Impurity (MDI / Gini Importance)**. The top 3 physical drivers dominating the prediction are:
1. **River Water Level ($W$):** 23.8% contribution
2. **72-Hour Cumulative Rainfall ($R_{72}$):** 18.5% contribution
3. **River Discharge Rate ($Q$):** 14.2% contribution  
In the UI ("Model Explainability" tab), the system breaks down each live prediction into specific contributing factors with risk levels and physical reasons.

---

## 3. Dataset & Data Engineering

### Q6: What dataset did you use and what is its provenance?
**Answer:**  
Our feature schema is modeled directly after the **IBM-ESA ImpactMesh-Flood** benchmark (European Space Agency & IBM Research). For reproducible local demonstration and evaluation, we constructed an empirical dataset of **1,200 records** containing 16 hydrological, meteorological, geospatial, and demographic parameters.

### Q7: What are the 16 features used in your model?
**Answer:**  
1. Rainfall 24h (mm)
2. Rainfall 72h (mm)
3. Rainfall 7d (mm)
4. Ambient Temperature (°C)
5. Relative Humidity (%)
6. River Discharge ($m^3/s$)
7. Water Level ($m$)
8. Water Level Rate of Change ($m/hr$)
9. Elevation ($m$ MSL)
10. Terrain Slope (degrees)
11. Distance to River ($km$)
12. Soil Type (Alluvial, Black Cotton, Silty Loam)
13. Land Cover (Urban, Residential, Agriculture)
14. Population Density ($people/km^2$)
15. Historical 10-Year Flood Frequency
16. Drainage Capacity (%)

### Q8: How did you split the dataset to avoid data leakage?
**Answer:**  
We used stratified splitting:
- **Training Set:** 70% (840 samples)
- **Validation Set:** 15% (180 samples)
- **Held-Out Test Set:** 15% (180 samples)  
All benchmark metrics (Accuracy 91.67%, Precision 90.91%, Recall 93.75%, F1 92.31%) were computed strictly on the held-out test split.

---

## 4. System Architecture & Technical Implementation

### Q9: What is your full-stack architecture?
**Answer:**  
- **Frontend:** React 18 with TypeScript, Tailwind CSS, Leaflet for interactive GIS maps, and Lucide React icons.
- **Backend / API Gateway:** Express.js and Node.js serving RESTful endpoints for ML inference, alert generation, and dataset management.
- **Machine Learning Core:** Python Scikit-Learn pipeline (`model/train_model.py`, `model/predict.py`) with pre-trained ensemble serialized into `model_metadata.json`.

### Q10: How does the safe shelter evacuation routing work?
**Answer:**  
When a location is flagged as HIGH or CRITICAL risk:
1. The backend runs the **Haversine Geodesic Distance formula** against all active emergency relief centers.
2. It checks real-time available capacity ($C_{\text{avail}} = \text{Capacity} - \text{Occupancy}$).
3. It ranks shelters by proximity and automatically alerts if a shelter's occupancy exceeds 85%, diverting subsequent evacuees to alternative shelters.

### Q11: What demonstration scenarios can you show right now?
**Answer:**  
We programmed 4 one-click demonstration scenarios in the top bar:
- **Scenario 1 (Normal):** Minimal rain, 9.8m river level $\to$ 8.4% flood probability (LOW).
- **Scenario 2 (Heavy Rain):** 160mm 72h rain $\to$ 42.1% flood probability (MODERATE).
- **Scenario 3 (Rising River):** 14.8m river level, 5,600 $m^3/s$ discharge $\to$ 68.4% flood probability (HIGH).
- **Scenario 4 (Severe Flood Risk):** 320mm rain, 17.2m river level, 9,800 $m^3/s$ discharge $\to$ 91.2% flood probability (CRITICAL), triggering automated alerts and shelter routing.
