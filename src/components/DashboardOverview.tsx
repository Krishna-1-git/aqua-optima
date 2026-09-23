import React from "react";
import { GisMap } from "./GisMap";
import { NotificationPanel } from "./NotificationPanel";
import {
  AlertTriangle,
  Flame,
  Users,
  Home,
  Gauge,
  Droplets,
  Activity,
  ArrowUpRight,
  ShieldCheck,
  Building
} from "lucide-react";
import { SafePlace, GaugingStation, AlertItem, RiskLevel } from "../types";

interface DashboardOverviewProps {
  points: any[];
  safePlaces: SafePlace[];
  gaugingStations: GaugingStation[];
  alerts: AlertItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAlerts: () => void;
  focusedCoord: [number, number] | null;
  onFocusLocation: (lat: number, lng: number) => void;
  onNavigateToPredict: () => void;
  activePrediction?: any;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  points,
  safePlaces,
  gaugingStations,
  alerts,
  onMarkRead,
  onMarkAllRead,
  onClearAlerts,
  focusedCoord,
  onFocusLocation,
  onNavigateToPredict,
  activePrediction
}) => {
  // Dynamically calculate KPIs
  const activeAlertCount = alerts.filter((a) => !a.read).length;
  const criticalAlertCount = alerts.filter((a) => a.level === "CRITICAL" && !a.read).length;

  const highRiskPointsCount = points.filter((p) => p.risk_level === "HIGH").length;
  const criticalRiskPointsCount = points.filter((p) => p.risk_level === "CRITICAL").length;

  // Calculate estimated total people currently exposed to high/critical risk
  const peopleAtRisk = points
    .filter((p) => p.risk_level === "HIGH" || p.risk_level === "CRITICAL")
    .reduce((acc, p) => acc + (p.population_density ? Math.round(p.population_density * 1.6) : 4500), 0);

  // Affected settlements count
  const affectedSettlementsCount = points.filter(
    (p) => p.risk_level === "HIGH" || p.risk_level === "CRITICAL"
  ).length;

  // Safe places totals
  const totalShelterCapacity = safePlaces.reduce((acc, sp) => acc + sp.capacity, 0);
  const totalCurrentOccupancy = safePlaces.reduce((acc, sp) => acc + sp.current_occupancy, 0);
  const totalBedsAvailable = Math.max(0, totalShelterCapacity - totalCurrentOccupancy);

  // Gauging stations in warning/danger
  const stationsAboveWarning = gaugingStations.filter(
    (gs) => gs.current_water_level_m >= gs.warning_level_m
  ).length;

  return (
    <div className="space-y-6">
      {/* Dynamic KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {/* KPI 1: Active Alerts */}
        <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Alerts</span>
            <AlertTriangle className={`w-4 h-4 ${criticalAlertCount > 0 ? "text-red-600 animate-pulse" : "text-amber-500"}`} />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{activeAlertCount}</div>
          <div className="text-[11px] text-slate-500 font-medium mt-0.5">
            <span className="text-red-600 font-bold">{criticalAlertCount} Critical</span> priority
          </div>
        </div>

        {/* KPI 2: Critical Risk Areas */}
        <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Critical Areas</span>
            <Flame className="w-4 h-4 text-red-900" />
          </div>
          <div className="text-2xl font-extrabold text-red-950">{criticalRiskPointsCount}</div>
          <div className="text-[11px] text-slate-500 font-medium mt-0.5">
            Probability &gt; 75%
          </div>
        </div>

        {/* KPI 3: High Risk Areas */}
        <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">High Risk Areas</span>
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl font-extrabold text-red-700">{highRiskPointsCount}</div>
          <div className="text-[11px] text-slate-500 font-medium mt-0.5">
            Probability 50–75%
          </div>
        </div>

        {/* KPI 4: Affected Settlements */}
        <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Affected Sectors</span>
            <Building className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{affectedSettlementsCount}</div>
          <div className="text-[11px] text-slate-500 font-medium mt-0.5">
            Krishna Basin wards
          </div>
        </div>

        {/* KPI 5: People at Risk */}
        <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">People at Risk</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {peopleAtRisk.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 font-medium mt-0.5">
            Estimated vulnerable
          </div>
        </div>

        {/* KPI 6: Safe Places */}
        <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Safe Shelters</span>
            <Home className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-800">{safePlaces.length}</div>
          <div className="text-[11px] text-slate-500 font-medium mt-0.5">
            <strong className="text-emerald-700">{totalBedsAvailable}</strong> beds free
          </div>
        </div>

        {/* KPI 7: Gauging Stations */}
        <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">River Gauges</span>
            <Gauge className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{gaugingStations.length}</div>
          <div className="text-[11px] text-slate-500 font-medium mt-0.5">
            <span className="text-amber-600 font-bold">{stationsAboveWarning}</span> in warning
          </div>
        </div>
      </div>

      {/* Main Grid: LIVE MAP beside NOTIFICATIONS PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Live GIS Map (8 Cols on Desktop) */}
        <div className="lg:col-span-8 flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Interactive Hydrological GIS Map
              </h2>
              <span className="text-xs text-slate-500 font-medium">
                (Real-time Inundation &amp; ML Flood Risk Points)
              </span>
            </div>
            <button
              onClick={onNavigateToPredict}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Run Custom Prediction</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <GisMap
            points={points}
            safePlaces={safePlaces}
            gaugingStations={gaugingStations}
            focusedCoord={focusedCoord}
            activePrediction={activePrediction}
          />
        </div>

        {/* Notifications Panel (4 Cols on Desktop - BESIDE the map) */}
        <div className="lg:col-span-4 flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Live Alert Stream
            </h2>
            <span className="text-xs text-slate-500 font-medium">Auto-generated</span>
          </div>

          <NotificationPanel
            alerts={alerts}
            onMarkRead={onMarkRead}
            onMarkAllRead={onMarkAllRead}
            onClear={onClearAlerts}
            onFocusLocation={onFocusLocation}
          />
        </div>
      </div>

      {/* River Gauges Real-Time Hydrometric Telemetry */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2.5">
          <div className="flex items-center space-x-2">
            <Droplets className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              River Hydrometry &amp; Gauging Telemetry Stations
            </h3>
          </div>
          <span className="text-xs text-slate-500">Telemetry interval: 15 minutes</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {gaugingStations.map((gs) => {
            const isDanger = gs.current_water_level_m >= gs.danger_level_m;
            const isWarning = gs.current_water_level_m >= gs.warning_level_m;
            const waterPercent = Math.min(100, Math.round((gs.current_water_level_m / gs.danger_level_m) * 100));

            return (
              <div
                key={gs.id}
                className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-blue-200 transition-all"
              >
                <div className="flex items-start justify-between mb-1.5">
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">{gs.name}</h4>
                    <p className="text-[11px] text-slate-500">{gs.river}</p>
                  </div>
                  <button
                    onClick={() => onFocusLocation(gs.latitude, gs.longitude)}
                    title="Focus on map"
                    className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5 text-xs mt-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 text-[11px]">Water Stage:</span>
                    <span className={`font-bold ${isDanger ? "text-red-700" : isWarning ? "text-amber-700" : "text-slate-900"}`}>
                      {gs.current_water_level_m} m
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${isDanger ? "bg-red-600" : isWarning ? "bg-amber-500" : "bg-blue-600"}`}
                      style={{ width: `${waterPercent}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1">
                    <span>Discharge: {gs.discharge_m3s} m³/s</span>
                    <span>Danger: {gs.danger_level_m}m</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
