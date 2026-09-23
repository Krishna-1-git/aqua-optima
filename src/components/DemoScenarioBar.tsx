import React from "react";
import { PlayCircle, ShieldCheck, CloudRain, Waves, AlertOctagon, Sparkles } from "lucide-react";

interface DemoScenarioBarProps {
  currentScenario: string;
  onSelectScenario: (scenario: string) => void;
  isLoading: boolean;
}

export const DemoScenarioBar: React.FC<DemoScenarioBarProps> = ({
  currentScenario,
  onSelectScenario,
  isLoading
}) => {
  const scenarios = [
    {
      id: "NORMAL CONDITIONS",
      label: "Normal Conditions",
      desc: "Dry riverbed, minimal rain (18mm 72h), nominal water stage 9.8m",
      icon: ShieldCheck,
      color: "hover:border-emerald-400 text-emerald-700 bg-emerald-50/70 border-emerald-200",
      activeColor: "bg-emerald-600 text-white border-emerald-600 shadow-sm"
    },
    {
      id: "HEAVY RAINFALL",
      label: "Heavy Rainfall Event",
      desc: "Monsoon deluge (160mm 72h), localized urban drainage stress",
      icon: CloudRain,
      color: "hover:border-amber-400 text-amber-800 bg-amber-50/70 border-amber-200",
      activeColor: "bg-amber-600 text-white border-amber-600 shadow-sm"
    },
    {
      id: "RISING RIVER",
      label: "Rising River Stage",
      desc: "Upstream inflow surge (14.8m water level, 5,600 m³/s discharge)",
      icon: Waves,
      color: "hover:border-orange-400 text-orange-800 bg-orange-50/70 border-orange-200",
      activeColor: "bg-orange-600 text-white border-orange-600 shadow-sm"
    },
    {
      id: "SEVERE FLOOD RISK",
      label: "Severe Flood Emergency",
      desc: "Extreme cloudburst (320mm 72h, 17.2m water level, 9,800 m³/s flow)",
      icon: AlertOctagon,
      color: "hover:border-red-400 text-red-800 bg-red-50/70 border-red-200",
      activeColor: "bg-red-600 text-white border-red-600 shadow-sm"
    }
  ];

  return (
    <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-700">
          <div className="p-1 rounded bg-blue-100 text-blue-700">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-bold text-slate-900">Project Demonstration Mode:</span>{" "}
            <span className="text-slate-500 font-normal hidden sm:inline">
              Simulate verified environmental conditions to evaluate live ML inference
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {scenarios.map((sc) => {
            const Icon = sc.icon;
            const isSelected = currentScenario === sc.id;
            return (
              <button
                key={sc.id}
                id={`demo-scenario-${sc.id.toLowerCase().replace(/\s+/g, "-")}`}
                disabled={isLoading}
                onClick={() => onSelectScenario(sc.id)}
                title={sc.desc}
                className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-all duration-150 ${
                  isSelected ? sc.activeColor : `bg-white ${sc.color}`
                } ${isLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? "text-white" : ""}`} />
                <span>{sc.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
