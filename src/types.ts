export type RiskLevel = "LOW" | "MODERATE" | "HIGH" | "CRITICAL";

export interface RiskFactor {
  factor: string;
  level: "LOW" | "MODERATE" | "HIGH" | "CRITICAL";
  detail: string;
}

export interface NearbySettlement {
  name: string;
  population: number;
  distance_km: number;
  status?: string;
}

export interface SafePlace {
  id: string;
  name: string;
  type: "Emergency Shelter" | "School" | "Hospital" | "Community Hall" | "Relief Center" | "Government Building" | string;
  address: string;
  latitude: number;
  longitude: number;
  capacity: number;
  current_occupancy: number;
  contact_person: string;
  contact_number: string;
  facilities: string[];
  status: string;
  distance_km?: number;
  available_capacity?: number;
}

export interface PredictionResult {
  location: string;
  latitude: number;
  longitude: number;
  flood_probability: number;
  probability_percent: number;
  risk_level: RiskLevel;
  confidence: number;
  primary_factors: RiskFactor[];
  recommended_response: string;
  estimated_affected_population: number;
  nearby_high_risk_settlements: NearbySettlement[];
  nearest_safe_places: SafePlace[];
}

export interface GaugingStation {
  id: string;
  name: string;
  river: string;
  latitude: number;
  longitude: number;
  warning_level_m: number;
  danger_level_m: number;
  current_water_level_m: number;
  water_level_change_m: number;
  discharge_m3s: number;
  status: string;
  last_updated: string;
}

export interface AlertItem {
  id: string;
  level: "CRITICAL" | "WARNING" | "INFO";
  title: string;
  location: string;
  latitude?: number;
  longitude?: number;
  time_ago: string;
  timestamp?: string;
  message: string;
  read?: boolean;
}

export interface ModelComparisonItem {
  model: string;
  type: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  status: string;
}

export interface FeatureImportanceItem {
  feature: string;
  key: string;
  importance: number;
  category: string;
}

export interface ModelMetrics {
  model_name: string;
  selected_model: string;
  selection_rationale: string;
  random_seed: number;
  total_samples: number;
  train_samples: number;
  validation_samples: number;
  test_samples: number;
  features_count: number;
  thresholds: {
    low_max: number;
    moderate_max: number;
    high_max: number;
    critical_min: number;
  };
  model_comparison: ModelComparisonItem[];
  selected_metrics: {
    accuracy: number;
    precision: number;
    recall: number;
    f1_score: number;
    roc_auc: number;
    confusion_matrix: {
      tp: number;
      tn: number;
      fp: number;
      fn: number;
    };
  };
  feature_importance: FeatureImportanceItem[];
  actual_vs_predicted: Array<{
    bin: string;
    actual_flood_count: number;
    actual_safe_count: number;
  }>;
  risk_distribution: Array<{
    risk: RiskLevel;
    count: number;
    percentage: number;
  }>;
  evaluation_statement: string;
}

export interface DatasetItem {
  id: string;
  location: string;
  latitude: number;
  longitude: number;
  rainfall_24h_mm: number;
  rainfall_72h_mm: number;
  rainfall_7d_mm: number;
  temperature_c: number;
  humidity_percent: number;
  river_discharge_m3s: number;
  water_level_m: number;
  water_level_change_m: number;
  elevation_m: number;
  slope_degree: number;
  distance_to_river_km: number;
  soil_type: string;
  land_cover: string;
  population_density: number;
  historical_flood_frequency: number;
  drainage_capacity: number;
  infrastructure_protection: number;
  urbanization_index: number;
  flood_probability: number;
  risk_level: RiskLevel;
  actual_flooded: number;
  data_provenance: string;
}

export type DatasetRow = DatasetItem;

export interface DatasetResponse {
  total_records: number;
  dataset_total: number;
  page: number;
  page_size: number;
  total_pages: number;
  data_provenance: string;
  items: DatasetItem[];
  rows?: DatasetItem[];
}
