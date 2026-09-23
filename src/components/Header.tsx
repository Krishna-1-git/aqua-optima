import React from "react";
import {
  ShieldAlert,
  Activity,
  MapPin,
  Cpu,
  BarChart3,
  Database,
  Building2,
  FileText,
  Radio,
  BookOpen
} from "lucide-react";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  criticalAlertCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  criticalAlertCount
}) => {
  const tabs = [
    { id: "overview", label: "Dashboard & Live GIS", icon: MapPin },
    { id: "predict", label: "Flood Risk Prediction", icon: Activity },
    { id: "explain", label: "Model Explainability", icon: Cpu },
    { id: "performance", label: "Model Performance", icon: BarChart3 },
    { id: "explorer", label: "Data Explorer", icon: Database },
    { id: "safe_places", label: "Safe Places", icon: Building2 },
    { id: "datasources", label: "Data Sources", icon: FileText },
    { id: "paper", label: "Review 2 Paper (26 Sep)", icon: BookOpen }
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-blue-700 flex items-center justify-center text-white shadow-sm">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                AquaOptima
              </h1>
              <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 font-semibold">
                Decision Support System
              </span>
              <span className="hidden sm:inline-flex items-center space-x-1 text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
                <span>ML Pipeline Online</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              AI-Based Flood Risk Prediction, Monitoring and Disaster Response System
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <div className="hidden lg:flex items-center space-x-2 px-3 py-1.5 rounded-md bg-slate-50 border border-slate-200 text-slate-600">
            <span className="font-semibold text-slate-800">Target Region:</span>
            <span>Krishna River Basin / AP Delta</span>
          </div>

          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-md bg-slate-50 border border-slate-200 text-slate-600">
            <span className="font-semibold text-slate-800">Model:</span>
            <span>Random Forest (AUC 0.962)</span>
          </div>

          {criticalAlertCount > 0 && (
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md bg-red-50 border border-red-200 text-red-700 font-semibold animate-pulse">
              <span className="w-2 h-2 rounded-full bg-red-600" />
              <span>{criticalAlertCount} Critical Alert{criticalAlertCount > 1 ? "s" : ""}</span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-100 overflow-x-auto scrollbar-none">
        <nav className="flex space-x-1 sm:space-x-2 py-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap transition-colors duration-150 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-500"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
