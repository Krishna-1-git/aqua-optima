import React, { useState } from "react";
import {
  Activity,
  Play,
  MapPin,
  ShieldAlert,
  Users,
  Compass,
  Home,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ArrowRight,
  Info
} from "lucide-react";
import { PredictionResult, SafePlace } from "../types";
import { API } from "../services/api";

interface LivePredictionProps {
  onPredictionComplete: (result: PredictionResult) => void;
  onViewOnMap: (lat: number, lng: number) => void;
}

export const LivePrediction: React.FC<LivePredictionProps> = ({
  onPredictionComplete,
  onViewOnMap
}) => {
  const [formData, setFormData] = useState({
    location: "Vijayawada - Krishna River Basin",
    latitude: 16.5062,
    longitude: 80.6480,
    rainfall_24h_mm: 140.0,
    rainfall_72h_mm: 260.0,
    rainfall_7d_mm: 310.0,
    temperature_c: 25.5,
    humidity_percent: 94.0,
    river_discharge_m3s: 7800.0,
    water_level_m: 16.4,
    water_level_change_m: 1.45,
    elevation_m: 15.2,
    slope_degree: 1.5,
    distance_to_river_km: 0.35,
    soil_type: "Alluvial Clay",
    land_cover: "Urban Dense",
    population_density: 12500,
    historical_flood_frequency: 7,
    drainage_capacity: 35.0,
    infrastructure_protection: 45.0,
    urbanization_index: 0.85
  });

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const presets = [
    {
      name: "Vijayawada Flash Flood (Extreme)",
      data: {
        location: "Vijayawada - Krishna River Basin",
        latitude: 16.5062,
        longitude: 80.6480,
        rainfall_24h_mm: 180.0,
        rainfall_72h_mm: 320.0,
        rainfall_7d_mm: 380.0,
        temperature_c: 24.0,
        humidity_percent: 96.0,
        river_discharge_m3s: 9800.0,
        water_level_m: 17.2,
        water_level_change_m: 1.85,
        elevation_m: 14.2,
        slope_degree: 1.2,
        distance_to_river_km: 0.35,
        soil_type: "Alluvial Clay",
        land_cover: "Urban Dense",
        population_density: 12500,
        historical_flood_frequency: 8,
        drainage_capacity: 30.0,
        infrastructure_protection: 40.0,
        urbanization_index: 0.88
      }
    },
    {
      name: "Ibrahimpatnam High Flow",
      data: {
        location: "Ibrahimpatnam - Ferry Point",
        latitude: 16.5890,
        longitude: 80.5230,
        rainfall_24h_mm: 85.0,
        rainfall_72h_mm: 155.0,
        rainfall_7d_mm: 185.0,
        temperature_c: 26.5,
        humidity_percent: 88.0,
        river_discharge_m3s: 5800.0,
        water_level_m: 14.9,
        water_level_change_m: 0.9,
        elevation_m: 16.8,
        slope_degree: 1.8,
        distance_to_river_km: 0.2,
        soil_type: "Sandy Clay",
        land_cover: "Peri-urban",
        population_density: 5300,
        historical_flood_frequency: 6,
        drainage_capacity: 45.0,
        infrastructure_protection: 50.0,
        urbanization_index: 0.52
      }
    },
    {
      name: "Amaravati Normal Season",
      data: {
        location: "Amaravati - Capital Core Sector",
        latitude: 16.5415,
        longitude: 80.5150,
        rainfall_24h_mm: 5.0,
        rainfall_72h_mm: 15.0,
        rainfall_7d_mm: 30.0,
        temperature_c: 32.5,
        humidity_percent: 60.0,
        river_discharge_m3s: 900.0,
        water_level_m: 9.8,
        water_level_change_m: -0.05,
        elevation_m: 22.0,
        slope_degree: 1.5,
        distance_to_river_km: 1.2,
        soil_type: "Black Cotton Soil",
        land_cover: "Mixed Construction",
        population_density: 4200,
        historical_flood_frequency: 2,
        drainage_capacity: 75.0,
        infrastructure_protection: 70.0,
        urbanization_index: 0.45
      }
    }
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRunPrediction = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const pred = await API.predict(formData);
      setResult(pred);
      onPredictionComplete(pred);
    } catch (err: any) {
      setError(err.message || "Failed to execute model prediction");
    } finally {
      setIsLoading(false);
    }
  };

  const loadPreset = (presetData: any) => {
    setFormData(presetData);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Preset Row */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
            <Activity className="w-5 h-5 text-blue-600" />
            <span>Flood Risk Prediction — Environmental Input Form</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manual hydrometric entry for disaster-management officers. Connects directly to the trained Random Forest ensemble.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold text-slate-500">Quick Presets:</span>
          {presets.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => loadPreset(p.data)}
              className="text-xs px-2.5 py-1 rounded bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-medium border border-slate-200 transition-colors"
            >
              {p.name.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Form (Left) & Live ML Result (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <form onSubmit={handleRunPrediction} className="space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                1. Location &amp; Coordinates
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Location Name
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                    required
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Latitude (°N)
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={formData.latitude}
                    onChange={(e) => handleInputChange("latitude", parseFloat(e.target.value))}
                    required
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Longitude (°E)
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={formData.longitude}
                    onChange={(e) => handleInputChange("longitude", parseFloat(e.target.value))}
                    required
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                2. Meteorological Precipitatory Conditions
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Rainfall 24h (mm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.rainfall_24h_mm}
                    onChange={(e) => handleInputChange("rainfall_24h_mm", parseFloat(e.target.value))}
                    required
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1 font-semibold text-blue-700">
                    Rainfall 72h (mm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.rainfall_72h_mm}
                    onChange={(e) => handleInputChange("rainfall_72h_mm", parseFloat(e.target.value))}
                    required
                    className="w-full text-xs px-2.5 py-1.5 border border-blue-300 rounded bg-blue-50/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Rainfall 7d (mm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.rainfall_7d_mm}
                    onChange={(e) => handleInputChange("rainfall_7d_mm", parseFloat(e.target.value))}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Humidity (%)
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={formData.humidity_percent}
                    onChange={(e) => handleInputChange("humidity_percent", parseFloat(e.target.value))}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
              </div>
            </div>

            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                3. Hydrological &amp; River Hydraulics
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1 font-semibold text-blue-700">
                    Water Level (m)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.water_level_m}
                    onChange={(e) => handleInputChange("water_level_m", parseFloat(e.target.value))}
                    required
                    className="w-full text-xs px-2.5 py-1.5 border border-blue-300 rounded bg-blue-50/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Level Change (m/h)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.water_level_change_m}
                    onChange={(e) => handleInputChange("water_level_change_m", parseFloat(e.target.value))}
                    required
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Discharge (m³/s)
                  </label>
                  <input
                    type="number"
                    step="10"
                    value={formData.river_discharge_m3s}
                    onChange={(e) => handleInputChange("river_discharge_m3s", parseFloat(e.target.value))}
                    required
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Dist to River (km)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    value={formData.distance_to_river_km}
                    onChange={(e) => handleInputChange("distance_to_river_km", parseFloat(e.target.value))}
                    required
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
              </div>
            </div>

            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                4. Terrain &amp; Geospatial Morphology
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Elevation (m)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.elevation_m}
                    onChange={(e) => handleInputChange("elevation_m", parseFloat(e.target.value))}
                    required
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Slope (°)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.slope_degree}
                    onChange={(e) => handleInputChange("slope_degree", parseFloat(e.target.value))}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Soil Type
                  </label>
                  <select
                    value={formData.soil_type}
                    onChange={(e) => handleInputChange("soil_type", e.target.value)}
                    className="w-full text-xs px-2 py-1.5 border border-slate-300 rounded"
                  >
                    <option value="Alluvial Clay">Alluvial Clay</option>
                    <option value="Black Cotton Soil">Black Cotton Soil</option>
                    <option value="Silty Loam">Silty Loam</option>
                    <option value="Sandy Loam">Sandy Loam</option>
                    <option value="Heavy Clay">Heavy Clay</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Land Cover
                  </label>
                  <select
                    value={formData.land_cover}
                    onChange={(e) => handleInputChange("land_cover", e.target.value)}
                    className="w-full text-xs px-2 py-1.5 border border-slate-300 rounded"
                  >
                    <option value="Urban Dense">Urban Dense</option>
                    <option value="Residential">Residential</option>
                    <option value="Industrial">Industrial</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Paddy Fields">Paddy Fields</option>
                    <option value="Peri-urban">Peri-urban</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                5. Demographics &amp; Drainage Infrastructure
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Pop. Density (/km²)
                  </label>
                  <input
                    type="number"
                    value={formData.population_density}
                    onChange={(e) => handleInputChange("population_density", parseInt(e.target.value))}
                    required
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Hist. Floods (10y)
                  </label>
                  <input
                    type="number"
                    value={formData.historical_flood_frequency}
                    onChange={(e) => handleInputChange("historical_flood_frequency", parseInt(e.target.value))}
                    required
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Drainage Cap. (%)
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={formData.drainage_capacity}
                    onChange={(e) => handleInputChange("drainage_capacity", parseFloat(e.target.value))}
                    required
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Urban Index (0-1)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    max="1"
                    value={formData.urbanization_index}
                    onChange={(e) => handleInputChange("urbanization_index", parseFloat(e.target.value))}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                id="btn-run-prediction"
                disabled={isLoading}
                className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all duration-150 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Executing Random Forest Scoring Pipeline...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>RUN FLOOD RISK PREDICTION</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-3 p-3 rounded bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}
        </div>

        {/* Prediction Results Display (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          {result ? (
            <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
              {/* Header */}
              <div
                className={`p-4 border-b text-white ${
                  result.risk_level === "CRITICAL"
                    ? "bg-red-950"
                    : result.risk_level === "HIGH"
                    ? "bg-red-600"
                    : result.risk_level === "MODERATE"
                    ? "bg-orange-600"
                    : "bg-emerald-600"
                }`}
              >
                <div className="flex items-center justify-between text-xs opacity-90 mb-1">
                  <span>FLOOD RISK RESULT (MODEL OUTPUT)</span>
                  <span className="font-mono font-bold">Confidence: {result.confidence}%</span>
                </div>
                <div className="flex items-baseline justify-between">
                  <div>
                    <h3 className="text-xl font-black">{result.location}</h3>
                    <p className="text-xs opacity-85">
                      Lat: {result.latitude}, Lng: {result.longitude}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-extrabold">{result.probability_percent}%</div>
                    <div className="text-xs font-bold uppercase tracking-wider">{result.risk_level} RISK</div>
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-4">
                {/* Risk Factors */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Primary Risk Factors
                  </h4>
                  <div className="space-y-1.5">
                    {result.primary_factors.map((f, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-100 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-slate-800">{f.factor}: </span>
                          <span className="text-slate-500 text-[11px]">{f.detail}</span>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            f.level === "CRITICAL"
                              ? "bg-red-100 text-red-800"
                              : f.level === "HIGH"
                              ? "bg-red-50 text-red-700 border border-red-200"
                              : f.level === "MODERATE"
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          }`}
                        >
                          {f.level}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommended Response */}
                <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs">
                  <h4 className="font-bold text-blue-900 mb-1 flex items-center space-x-1.5">
                    <ShieldAlert className="w-4 h-4 text-blue-700" />
                    <span>Recommended Response</span>
                  </h4>
                  <p className="text-blue-950 leading-relaxed">{result.recommended_response}</p>
                </div>

                {/* Impact Metrics */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 text-[11px] block">Estimated Affected Pop.</span>
                    <span className="text-base font-bold text-slate-900">
                      {result.estimated_affected_population.toLocaleString()}
                    </span>
                  </div>
                  <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 text-[11px] block">Nearby Vulnerable Sectors</span>
                    <span className="text-base font-bold text-slate-900">
                      {result.nearby_high_risk_settlements.length} Wards
                    </span>
                  </div>
                </div>

                {/* Recommended Nearby Safe Places (Geographic Distance Calculation) */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center justify-between">
                    <span>Nearest Safe Places (Haversine Distance)</span>
                    <span className="text-[11px] font-normal text-slate-500">Coordinate Verified</span>
                  </h4>
                  <div className="space-y-2">
                    {result.nearest_safe_places.map((sp, idx) => (
                      <div
                        key={sp.id}
                        className="p-2.5 rounded border border-slate-200 bg-slate-50/70 hover:bg-white transition-all text-xs"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                              <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-[10px] font-bold">
                                {idx + 1}
                              </span>
                              <span>{sp.name}</span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">{sp.address}</div>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-blue-700 text-xs">
                              {sp.distance_km?.toFixed(2)} km
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-600 mt-2 pt-1.5 border-t border-slate-200/60">
                          <span>Capacity: <strong>{sp.capacity}</strong></span>
                          <span>
                            Available Beds:{" "}
                            <strong className="text-emerald-700 font-bold">
                              {sp.available_capacity ?? Math.max(0, sp.capacity - sp.current_occupancy)}
                            </strong>
                          </span>
                          <span className="text-slate-500">Contact: {sp.contact_number}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* View on Map Button */}
                <button
                  onClick={() => onViewOnMap(result.latitude, result.longitude)}
                  className="w-full flex items-center justify-center space-x-1.5 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Inspect Risk Point on Interactive Map</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-dashed border-slate-300 p-8 text-center text-slate-500">
              <Compass className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="font-bold text-slate-800 text-sm">Awaiting Prediction Execution</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Fill in the hydrological and environmental parameters on the left or select a scenario preset, then click [Run Flood Risk Prediction].
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
