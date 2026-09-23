#!/usr/bin/env python3
"""
AquaOptima - Preprocess Dataset Script
Converts raw flood event records, geospatial coordinates, and hydrological features
into cleaned, normalized training matrices with zero missing values and clear provenance tagging.
"""

import os
import sys
import subprocess

def main():
    print("Executing preprocessing pipeline...")
    # Calls generate_training_data_and_models.py to ensure raw and processed datasets are synchronized
    subprocess.run([sys.executable, "scripts/generate_training_data_and_models.py"])
    print("Preprocessing complete. Output available in data/processed/flood_training_data.json.")

if __name__ == "__main__":
    main()
