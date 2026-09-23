"""
AquaOptima - Preprocessing Pipeline
Handles feature scaling, missing value imputation, and categorical encoding.
"""

from typing import Dict, Any, List
import math

class FloodFeaturePreprocessor:
    def __init__(self, feature_stats: Dict[str, Any]):
        self.stats = feature_stats
        
    def transform(self, raw_input: Dict[str, Any]) -> Dict[str, float]:
        """Normalize numeric features with z-score standardization and sensible bounds."""
        transformed = {}
        for feature_key, stat in self.stats.items():
            val = float(raw_input.get(feature_key, stat["mean"]))
            # Standard z-score: (x - mean) / std
            z_score = (val - stat["mean"]) / max(0.001, stat["std"])
            transformed[feature_key] = z_score
        return transformed

    @staticmethod
    def encode_soil(soil_type: str) -> float:
        soil_risk_map = {
            "Alluvial Clay": 0.85,
            "Black Cotton Soil": 0.75,
            "Heavy Clay": 0.90,
            "Silty Loam": 0.60,
            "Sandy Loam": 0.40,
            "Laterite Loam": 0.35,
            "Rocky Loam": 0.20
        }
        return soil_risk_map.get(soil_type, 0.50)

    @staticmethod
    def encode_land_cover(land_cover: str) -> float:
        cover_risk_map = {
            "Urban Dense": 0.92,
            "High-density Slum": 0.95,
            "Residential": 0.70,
            "Commercial": 0.65,
            "Industrial": 0.60,
            "Paddy Fields": 0.55,
            "Agricultural": 0.40,
            "Canal Border": 0.88
        }
        return cover_risk_map.get(land_cover, 0.50)
