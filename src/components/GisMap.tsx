import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Layers, Eye, EyeOff, Navigation, Maximize2, Shield, AlertTriangle } from "lucide-react";
import { SafePlace, GaugingStation } from "../types";

interface MapPoint {
  id: string;
  location: string;
  latitude: number;
  longitude: number;
  flood_probability: number;
  risk_level: "LOW" | "MODERATE" | "HIGH" | "CRITICAL";
  water_level_m: number;
  rainfall_72h_mm: number;
  population_density: number;
  elevation_m?: number;
  distance_to_river_km?: number;
}

interface GisMapProps {
  points: MapPoint[];
  safePlaces: SafePlace[];
  gaugingStations: GaugingStation[];
  focusedCoord: [number, number] | null;
  activePrediction?: {
    location: string;
    latitude: number;
    longitude: number;
    flood_probability: number;
    risk_level: string;
    recommended_response?: string;
  } | null;
}

export const GisMap: React.FC<GisMapProps> = ({
  points,
  safePlaces,
  gaugingStations,
  focusedCoord,
  activePrediction
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupsRef = useRef<{ [key: string]: L.LayerGroup }>({});

  const [visibleLayers, setVisibleLayers] = useState<{ [key: string]: boolean }>({
    river: true,
    inundation: true,
    critical: true,
    high: true,
    moderate: true,
    low: true,
    gauges: true,
    safe_places: true,
    settlements: true
  });

  const toggleLayer = (layerKey: string) => {
    setVisibleLayers((prev) => ({ ...prev, [layerKey]: !prev[layerKey] }));
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Center on Krishna River Basin / Vijayawada
    const map = L.map(mapContainerRef.current, {
      center: [16.515, 80.62],
      zoom: 11,
      zoomControl: false
    });

    L.control.zoom({ position: "topright" }).addTo(map);

    // OpenStreetMap Clean Base Layer
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | AquaOptima GIS',
      maxZoom: 18,
      minZoom: 7
    }).addTo(map);

    // Initialize Layer Groups
    layerGroupsRef.current = {
      river: L.layerGroup().addTo(map),
      inundation: L.layerGroup().addTo(map),
      critical: L.layerGroup().addTo(map),
      high: L.layerGroup().addTo(map),
      moderate: L.layerGroup().addTo(map),
      low: L.layerGroup().addTo(map),
      gauges: L.layerGroup().addTo(map),
      safe_places: L.layerGroup().addTo(map),
      settlements: L.layerGroup().addTo(map),
      prediction_overlay: L.layerGroup().addTo(map)
    };

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update Layers & Features
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const layers = layerGroupsRef.current;
    if (!layers.river) return;

    // 1. Draw River Centerline (Krishna River through Andhra Pradesh)
    layers.river.clearLayers();
    if (visibleLayers.river) {
      const riverCoordinates: [number, number][] = [
        [16.892, 80.098],
        [16.782, 80.245],
        [16.654, 80.412],
        [16.592, 80.528], // Ibrahimpatnam
        [16.541, 80.515], // Amaravati upstream
        [16.518, 80.582],
        [16.5065, 80.605], // Prakasam Barrage
        [16.501, 80.655], // Vijayawada canal bank
        [16.482, 80.612], // Tadepalli
        [16.415, 80.755],
        [16.320, 80.852],
        [16.145, 80.895],
        [16.021, 80.918]  // Avanigadda Delta Estuary
      ];

      L.polyline(riverCoordinates, {
        color: "#1d4ed8",
        weight: 6,
        opacity: 0.85,
        lineJoin: "round"
      })
        .bindTooltip("Krishna River Main Stem (River Discharge: 4,200 - 9,800 m³/s)", { sticky: true })
        .addTo(layers.river);
    }

    // 2. Draw Projected Inundation Hazard Polygon
    layers.inundation.clearLayers();
    if (visibleLayers.inundation) {
      const inundationPolygon: [number, number][] = [
        [16.525, 80.595],
        [16.538, 80.622],
        [16.512, 80.665],
        [16.488, 80.638],
        [16.475, 80.605],
        [16.502, 80.578]
      ];

      L.polygon(inundationPolygon, {
        color: "#b91c1c",
        weight: 2,
        fillColor: "#ef4444",
        fillOpacity: 0.22,
        dashArray: "4, 6"
      })
        .bindTooltip("Projected High Inundation Hazard Zone (Krishna Canal Spillway)", { sticky: true })
        .addTo(layers.inundation);
    }

    // 3. Render Gauging Stations
    layers.gauges.clearLayers();
    if (visibleLayers.gauges) {
      gaugingStations.forEach((gs) => {
        const isDanger = gs.current_water_level_m >= gs.danger_level_m;
        const isWarning = gs.current_water_level_m >= gs.warning_level_m;
        const color = isDanger ? "#dc2626" : isWarning ? "#ea580c" : "#0284c7";

        const icon = L.divIcon({
          className: "custom-gis-marker",
          html: `<div style="background-color: ${color}; width: 26px; height: 26px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 11px;">G</div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 13]
        });

        const popupContent = `
          <div style="font-family: system-ui, sans-serif; min-width: 220px; font-size: 12px;">
            <div style="font-weight: 700; color: #0f172a; font-size: 13px; margin-bottom: 4px;">${gs.name}</div>
            <div style="color: #64748b; margin-bottom: 8px;">${gs.river}</div>
            <div style="background: #f8fafc; padding: 6px; border-radius: 4px; border: 1px solid #e2e8f0; margin-bottom: 6px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
                <span>Current Stage:</span> <strong>${gs.current_water_level_m} m</strong>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
                <span>Discharge Rate:</span> <strong>${gs.discharge_m3s} m³/s</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span>Danger Mark:</span> <strong style="color: #b91c1c;">${gs.danger_level_m} m</strong>
              </div>
            </div>
            <div style="display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 600; background-color: ${
              isDanger ? "#fef2f2" : isWarning ? "#fff7ed" : "#f0f9ff"
            }; color: ${color};">
              Status: ${gs.status}
            </div>
          </div>
        `;

        L.marker([gs.latitude, gs.longitude], { icon })
          .bindPopup(popupContent)
          .addTo(layers.gauges);
      });
    }

    // 4. Render Safe Places (Green Shields)
    layers.safe_places.clearLayers();
    if (visibleLayers.safe_places) {
      safePlaces.forEach((sp) => {
        const occRatio = sp.current_occupancy / Math.max(1, sp.capacity);
        const isNearFull = occRatio >= 0.85;
        const color = isNearFull ? "#ea580c" : "#16a34a";

        const icon = L.divIcon({
          className: "custom-gis-marker",
          html: `<div style="background-color: ${color}; width: 28px; height: 28px; border-radius: 6px; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 11px;">⌂</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });

        const available = Math.max(0, sp.capacity - sp.current_occupancy);

        const popupContent = `
          <div style="font-family: system-ui, sans-serif; min-width: 240px; font-size: 12px;">
            <div style="display: inline-block; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #16a34a; background: #f0fdf4; padding: 1px 6px; border-radius: 4px; margin-bottom: 4px;">
              ${sp.type}
            </div>
            <div style="font-weight: 700; color: #0f172a; font-size: 13px; margin-bottom: 2px;">${sp.name}</div>
            <div style="color: #64748b; font-size: 11px; margin-bottom: 8px;">${sp.address}</div>
            <div style="background: #f8fafc; padding: 6px; border-radius: 4px; border: 1px solid #e2e8f0; margin-bottom: 6px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
                <span>Total Capacity:</span> <strong>${sp.capacity}</strong>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
                <span>Current Evacuees:</span> <strong>${sp.current_occupancy}</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span>Beds Available:</span> <strong style="color: #16a34a;">${available}</strong>
              </div>
            </div>
            <div style="font-size: 11px; color: #475569;">
              Contact: <strong>${sp.contact_person}</strong> (${sp.contact_number})
            </div>
          </div>
        `;

        L.marker([sp.latitude, sp.longitude], { icon })
          .bindPopup(popupContent)
          .addTo(layers.safe_places);
      });
    }

    // 5. Render Risk Points from Model
    layers.critical.clearLayers();
    layers.high.clearLayers();
    layers.moderate.clearLayers();
    layers.low.clearLayers();

    points.forEach((p) => {
      let targetLayer: L.LayerGroup | null = null;
      let fillColor = "#16a34a"; // Green (Safe/Low)
      let radius = 7;

      if (p.risk_level === "CRITICAL") {
        targetLayer = layers.critical;
        fillColor = "#7f1d1d"; // Dark Red
        radius = 11;
      } else if (p.risk_level === "HIGH") {
        targetLayer = layers.high;
        fillColor = "#dc2626"; // Red
        radius = 9;
      } else if (p.risk_level === "MODERATE") {
        targetLayer = layers.moderate;
        fillColor = "#ea580c"; // Orange
        radius = 8;
      } else {
        targetLayer = layers.low;
        fillColor = "#16a34a"; // Green
        radius = 6;
      }

      // Check layer toggle
      const isVisible =
        (p.risk_level === "CRITICAL" && visibleLayers.critical) ||
        (p.risk_level === "HIGH" && visibleLayers.high) ||
        (p.risk_level === "MODERATE" && visibleLayers.moderate) ||
        (p.risk_level === "LOW" && visibleLayers.low);

      if (!isVisible || !targetLayer) return;

      const marker = L.circleMarker([p.latitude, p.longitude], {
        radius,
        fillColor,
        fillOpacity: 0.85,
        color: "#ffffff",
        weight: 1.5
      });

      const popupHtml = `
        <div style="font-family: system-ui, sans-serif; min-width: 220px; font-size: 12px;">
          <div style="font-weight: 700; color: #0f172a; font-size: 13px; margin-bottom: 4px;">${p.location}</div>
          <div style="margin-bottom: 6px;">
            <span style="display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; background-color: ${
              p.risk_level === "CRITICAL"
                ? "#fee2e2; color: #991b1b"
                : p.risk_level === "HIGH"
                ? "#fee2e2; color: #dc2626"
                : p.risk_level === "MODERATE"
                ? "#ffedd5; color: #c2410c"
                : "#dcfce7; color: #166534"
            };">
              Risk: ${p.risk_level} (${(p.flood_probability * 100).toFixed(1)}%)
            </span>
          </div>
          <div style="background: #f8fafc; padding: 6px; border-radius: 4px; border: 1px solid #e2e8f0; font-size: 11px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
              <span>Water Level:</span> <strong>${p.water_level_m} m</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
              <span>72h Rainfall:</span> <strong>${p.rainfall_72h_mm} mm</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
              <span>Population Density:</span> <strong>${p.population_density.toLocaleString()} /km²</strong>
            </div>
            ${
              p.elevation_m
                ? `<div style="display: flex; justify-content: space-between;"><span>Elevation:</span> <strong>${p.elevation_m} m</strong></div>`
                : ""
            }
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.addTo(targetLayer);
    });

    // 6. Active Prediction Highlight
    layers.prediction_overlay.clearLayers();
    if (activePrediction) {
      const isHighOrCrit = activePrediction.risk_level === "HIGH" || activePrediction.risk_level === "CRITICAL";
      const predCircle = L.circle([activePrediction.latitude, activePrediction.longitude], {
        radius: isHighOrCrit ? 1500 : 800,
        color: isHighOrCrit ? "#dc2626" : "#2563eb",
        fillColor: isHighOrCrit ? "#ef4444" : "#3b82f6",
        fillOpacity: 0.35,
        weight: 3
      });

      const icon = L.divIcon({
        className: "custom-gis-pulse",
        html: `<div style="background-color: ${isHighOrCrit ? "#b91c1c" : "#1d4ed8"}; width: 34px; height: 34px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px rgba(220,38,38,0.7); display: flex; align-items: center; justify-content: center; color: white; font-weight: 800; font-size: 12px;">★</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17]
      });

      const predMarker = L.marker([activePrediction.latitude, activePrediction.longitude], { icon })
        .bindPopup(`
          <div style="font-family: system-ui, sans-serif; font-size: 12px; min-width: 220px;">
            <div style="color: #b91c1c; font-weight: 700; font-size: 11px; text-transform: uppercase;">Current Model Prediction</div>
            <div style="font-weight: 800; font-size: 14px; margin: 2px 0 6px 0;">${activePrediction.location}</div>
            <div style="font-size: 12px; margin-bottom: 6px;">
              Probability: <strong>${(activePrediction.flood_probability * 100).toFixed(1)}%</strong> (${activePrediction.risk_level})
            </div>
            ${
              activePrediction.recommended_response
                ? `<div style="font-size: 11px; color: #475569; background: #fef2f2; padding: 6px; border-radius: 4px;">${activePrediction.recommended_response}</div>`
                : ""
            }
          </div>
        `)
        .openPopup();

      predCircle.addTo(layers.prediction_overlay);
      predMarker.addTo(layers.prediction_overlay);
    }
  }, [points, safePlaces, gaugingStations, visibleLayers, activePrediction]);

  // Handle focusedCoord centering
  useEffect(() => {
    if (!mapRef.current || !focusedCoord) return;
    mapRef.current.flyTo(focusedCoord, 14, { duration: 1.2 });
  }, [focusedCoord]);

  const resetView = () => {
    if (!mapRef.current) return;
    mapRef.current.flyTo([16.515, 80.62], 11);
  };

  return (
    <div className="relative w-full h-full min-h-[520px] rounded-lg border border-slate-200 overflow-hidden bg-slate-100 flex flex-col">
      {/* Top Map Toolbar */}
      <div className="absolute top-3 left-3 z-[1000] bg-white/95 backdrop-blur-xs border border-slate-200 rounded-md shadow-sm p-2 flex items-center space-x-2 text-xs">
        <span className="font-bold text-slate-800 flex items-center space-x-1.5">
          <Layers className="w-4 h-4 text-blue-600" />
          <span>GIS Layers:</span>
        </span>

        <button
          onClick={() => toggleLayer("river")}
          className={`px-2 py-1 rounded font-medium transition-colors ${
            visibleLayers.river ? "bg-blue-100 text-blue-800 border border-blue-200" : "bg-slate-100 text-slate-500"
          }`}
        >
          River (Blue)
        </button>

        <button
          onClick={() => toggleLayer("inundation")}
          className={`px-2 py-1 rounded font-medium transition-colors ${
            visibleLayers.inundation ? "bg-red-100 text-red-800 border border-red-200" : "bg-slate-100 text-slate-500"
          }`}
        >
          Inundation Poly
        </button>

        <button
          onClick={() => toggleLayer("critical")}
          className={`px-2 py-1 rounded font-medium transition-colors ${
            visibleLayers.critical ? "bg-red-950 text-white" : "bg-slate-100 text-slate-500"
          }`}
        >
          Critical
        </button>

        <button
          onClick={() => toggleLayer("high")}
          className={`px-2 py-1 rounded font-medium transition-colors ${
            visibleLayers.high ? "bg-red-600 text-white" : "bg-slate-100 text-slate-500"
          }`}
        >
          High
        </button>

        <button
          onClick={() => toggleLayer("moderate")}
          className={`px-2 py-1 rounded font-medium transition-colors ${
            visibleLayers.moderate ? "bg-orange-500 text-white" : "bg-slate-100 text-slate-500"
          }`}
        >
          Moderate
        </button>

        <button
          onClick={() => toggleLayer("safe_places")}
          className={`px-2 py-1 rounded font-medium transition-colors ${
            visibleLayers.safe_places ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
          }`}
        >
          Safe Places (Green)
        </button>

        <button
          onClick={() => toggleLayer("gauges")}
          className={`px-2 py-1 rounded font-medium transition-colors ${
            visibleLayers.gauges ? "bg-sky-600 text-white" : "bg-slate-100 text-slate-500"
          }`}
        >
          Gauges (G)
        </button>

        <button
          onClick={resetView}
          title="Reset Basin View"
          className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700"
        >
          <Navigation className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Map Element */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[520px] flex-1 z-0" />

      {/* Bottom Map Legend */}
      <div className="absolute bottom-3 left-3 z-[1000] bg-white/95 backdrop-blur-xs border border-slate-200 rounded-md shadow-sm px-3 py-2 text-xs flex flex-wrap items-center gap-3">
        <span className="font-bold text-slate-700">Classification:</span>
        <div className="flex items-center space-x-1">
          <span className="w-3 h-3 rounded-full bg-emerald-600 border border-white" />
          <span className="text-slate-600">Low (&lt;25%)</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-3 h-3 rounded-full bg-orange-500 border border-white" />
          <span className="text-slate-600">Moderate (25–50%)</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-3 h-3 rounded-full bg-red-600 border border-white" />
          <span className="text-slate-600">High (50–75%)</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-3 h-3 rounded-full bg-red-950 border border-white" />
          <span className="text-slate-600 font-semibold">Critical (&gt;75%)</span>
        </div>
        <div className="flex items-center space-x-1 pl-2 border-l border-slate-200">
          <span className="w-3 h-3 rounded bg-emerald-600 text-white text-[9px] flex items-center justify-center font-bold">⌂</span>
          <span className="text-slate-600">Safe Place</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-3 h-3 rounded-full bg-sky-600 text-white text-[9px] flex items-center justify-center font-bold">G</span>
          <span className="text-slate-600">Gauging Station</span>
        </div>
      </div>
    </div>
  );
};
