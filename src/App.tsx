import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { DemoScenarioBar } from "./components/DemoScenarioBar";
import { DashboardOverview } from "./components/DashboardOverview";
import { LivePrediction } from "./components/LivePrediction";
import { ModelExplainability } from "./components/ModelExplainability";
import { ModelPerformance } from "./components/ModelPerformance";
import { DataExplorer } from "./components/DataExplorer";
import { SafePlacesManager } from "./components/SafePlacesManager";
import { DataSources } from "./components/DataSources";
import { LoginPage, AuthUser } from "./components/LoginPage";

import { API } from "./services/api";
import {
  PredictionResult,
  ModelMetrics,
  SafePlace,
  GaugingStation,
  AlertItem
} from "./types";

export default function App() {
  // Authentication State: Normal User (no password) or Admin (admin / abc)
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem("aquaoptima_auth_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState<string>("overview");
  const [currentScenario, setCurrentScenario] = useState<string>("NORMAL CONDITIONS");
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  // Application Data States
  const [riskPoints, setRiskPoints] = useState<any[]>([]);
  const [safePlaces, setSafePlaces] = useState<SafePlace[]>([]);
  const [gaugingStations, setGaugingStations] = useState<GaugingStation[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [modelMetrics, setModelMetrics] = useState<ModelMetrics | null>(null);

  // Active prediction and Map Focus
  const [activePrediction, setActivePrediction] = useState<PredictionResult | null>(null);
  const [focusedCoord, setFocusedCoord] = useState<[number, number] | null>(null);

  const handleLogin = (user: AuthUser) => {
    setCurrentUser(user);
    try {
      localStorage.setItem("aquaoptima_auth_user", JSON.stringify(user));
    } catch (e) {
      console.error("Storage error", e);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem("aquaoptima_auth_user");
    } catch (e) {
      console.error("Storage error", e);
    }
  };

  // Initial Data Load
  const loadInitialData = async () => {
    try {
      const [pts, sp, gs, al, mm] = await Promise.all([
        API.getRiskMap(),
        API.getSafePlaces(),
        API.getGaugingStations(),
        API.getAlerts(),
        API.getModelMetrics()
      ]);

      setRiskPoints(pts);
      setSafePlaces(sp);
      setGaugingStations(gs);
      setAlerts(al);
      setModelMetrics(mm);
    } catch (err) {
      console.error("Failed to load initial data", err);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Demo Scenario Selector Handler
  const handleSelectScenario = async (scenario: string) => {
    setIsDemoLoading(true);
    setCurrentScenario(scenario);
    try {
      const result = await API.triggerDemoScenario(scenario);
      setActivePrediction(result.prediction);

      // Focus map on scenario target
      setFocusedCoord([result.prediction.latitude, result.prediction.longitude]);

      // Refresh alerts and risk points
      const updatedAlerts = await API.getAlerts();
      setAlerts(updatedAlerts);

      const updatedPoints = await API.getRiskMap();
      setRiskPoints(updatedPoints);

      // If user is not on overview or predict, bring them to overview so they see map & alerts update
      if (activeTab !== "overview" && activeTab !== "predict") {
        setActiveTab("overview");
      }
    } catch (err) {
      console.error("Failed to run demo scenario", err);
    } finally {
      setIsDemoLoading(false);
    }
  };

  // Safe Places Refresh
  const handleRefreshSafePlaces = async () => {
    try {
      const sp = await API.getSafePlaces();
      setSafePlaces(sp);
    } catch (err) {
      console.error("Failed to refresh safe places", err);
    }
  };

  // Notification actions
  const handleMarkRead = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  };

  const handleMarkAllRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  };

  const handleClearAlerts = () => {
    setAlerts([]);
  };

  const handleFocusLocation = (lat: number, lng: number) => {
    setFocusedCoord([lat, lng]);
    setActiveTab("overview");
  };

  const handlePredictionComplete = (pred: PredictionResult) => {
    setActivePrediction(pred);
    setFocusedCoord([pred.latitude, pred.longitude]);

    // Automatically generate notification if HIGH or CRITICAL
    if (pred.risk_level === "HIGH" || pred.risk_level === "CRITICAL") {
      const newAlert: AlertItem = {
        id: "alert-pred-" + Date.now(),
        level: pred.risk_level === "CRITICAL" ? "CRITICAL" : "WARNING",
        title: `${pred.risk_level} Flood Risk Detected`,
        location: pred.location,
        latitude: pred.latitude,
        longitude: pred.longitude,
        time_ago: "Just now",
        timestamp: new Date().toISOString(),
        message: `${pred.location}: ${(pred.flood_probability * 100).toFixed(1)}% flood probability. ${pred.recommended_response}`,
        read: false
      };
      setAlerts((prev) => [newAlert, ...prev]);
    }
  };

  // If user is not authenticated, render Login Page
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const criticalAlertCount = alerts.filter((a) => a.level === "CRITICAL" && !a.read).length;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans">
      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        criticalAlertCount={criticalAlertCount}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* College Project Demo Scenario Bar */}
      <DemoScenarioBar
        currentScenario={currentScenario}
        onSelectScenario={handleSelectScenario}
        isLoading={isDemoLoading}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === "overview" && (
          <DashboardOverview
            points={riskPoints}
            safePlaces={safePlaces}
            gaugingStations={gaugingStations}
            alerts={alerts}
            onMarkRead={handleMarkRead}
            onMarkAllRead={handleMarkAllRead}
            onClearAlerts={handleClearAlerts}
            focusedCoord={focusedCoord}
            onFocusLocation={handleFocusLocation}
            onNavigateToPredict={() => setActiveTab("predict")}
            activePrediction={activePrediction}
          />
        )}

        {activeTab === "predict" && (
          <LivePrediction
            onPredictionComplete={handlePredictionComplete}
            onViewOnMap={(lat, lng) => {
              setFocusedCoord([lat, lng]);
              setActiveTab("overview");
            }}
          />
        )}

        {activeTab === "explain" && (
          <ModelExplainability
            featureImportance={modelMetrics?.feature_importance || []}
            activePrediction={activePrediction}
          />
        )}

        {activeTab === "performance" && (
          <ModelPerformance metrics={modelMetrics} />
        )}

        {activeTab === "explorer" && <DataExplorer />}

        {activeTab === "safe_places" && (
          <SafePlacesManager
            safePlaces={safePlaces}
            onRefresh={handleRefreshSafePlaces}
            onFocusLocation={handleFocusLocation}
            userRole={currentUser.role}
          />
        )}

        {activeTab === "datasources" && <DataSources />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-3.5 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-800">AquaOptima</span>
            <span>—</span>
            <span>Disaster Management Decision Support System</span>
          </div>
          <div className="flex items-center space-x-4">
            <span>Machine Learning: Random Forest (Scikit-Learn 150-Tree Ensemble)</span>
            <span className="hidden sm:inline">|</span>
            <span>Region: Krishna River Basin, AP</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
