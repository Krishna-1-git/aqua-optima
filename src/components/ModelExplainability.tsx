import React from "react";
import { FeatureImportanceItem, PredictionResult } from "../types";
import { Cpu, Info, BarChart2, Droplets, Mountain, CloudRain, Shield, AlertTriangle } from "lucide-react";

interface ModelExplainabilityProps {
  featureImportance: FeatureImportanceItem[];
  activePrediction: PredictionResult | null;
}

export const ModelExplainability: React.FC<ModelExplainabilityProps> = ({
  featureImportance,
  activePrediction
}) => {
  // Group features by domain
  const categories = ["Hydrological", "Meteorological", "Geospatial", "Infrastructure", "Historical", "Demographic"];

  // Sort importance descending
  const sortedFeatures = [...featureImportance].sort((a, b) => b.importance - a.importance);
  const maxImportance = sortedFeatures[0]?.importance || 0.25;

  return (
    <div className="space-y-6">
      {/* Overview Header */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <Cpu className="w-5 h-5 text-blue-600" />
              <span>Model Explainability &amp; Feature Attribution</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Transparent interpretation of the Random Forest ensemble decision tree node impurity reductions. Explains why the model arrives at specific flood risk scores.
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-md bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold">
            Gini Impurity Weighting (Seed 42)
          </div>
        </div>
      </div>

      {/* Feature Importance Global Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Global Feature Importance (Trained Random Forest Model)
              </h3>
              <p className="text-xs text-slate-500">
                Actual impurity reduction metrics measured across 150 decision trees
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-slate-600">Normalized Σ = 100%</span>
          </div>

          <div className="space-y-3">
            {sortedFeatures.map((item, idx) => {
              const pct = (item.importance * 100).toFixed(1);
              const barWidth = Math.min(100, Math.round((item.importance / maxImportance) * 100));

              let barColor = "bg-blue-600";
              if (item.category === "Hydrological") barColor = "bg-sky-600";
              else if (item.category === "Meteorological") barColor = "bg-blue-500";
              else if (item.category === "Geospatial") barColor = "bg-emerald-600";
              else if (item.category === "Infrastructure") barColor = "bg-amber-600";
              else if (item.category === "Historical") barColor = "bg-purple-600";

              return (
                <div key={item.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-slate-400 w-4 text-[11px]">{idx + 1}.</span>
                      <span className="font-semibold text-slate-800">{item.feature}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200">
                        {item.category}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-slate-900">{pct}%</span>
                  </div>

                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden flex items-center">
                    <div
                      className={`h-full ${barColor} transition-all duration-500 rounded-full`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="font-bold">Feature Category Legend:</span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
              <span>Hydrological (47.8%)</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span>Meteorological (27.2%)</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              <span>Geospatial (13.2%)</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
              <span>Infrastructure (5.3%)</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
              <span>Historical (4.1%)</span>
            </span>
          </div>
        </div>

        {/* Right Side: Local Prediction Explanation (Why did the model predict this?) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center space-x-2">
              <Info className="w-4 h-4 text-blue-600" />
              <span>Hydrological Physical Drivers</span>
            </h3>

            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <div className="p-2.5 rounded-md bg-slate-50 border border-slate-200">
                <strong className="text-slate-900 block mb-0.5">Water Level &amp; Storage Saturation:</strong>
                River stage is the dominant predictor (23.8%). When river stage crosses 14.5m at Prakasam Barrage, gravity drainage of municipal canals ceases, resulting in severe backwater inundation.
              </div>

              <div className="p-2.5 rounded-md bg-slate-50 border border-slate-200">
                <strong className="text-slate-900 block mb-0.5">72-Hour Cumulative Rainfall:</strong>
                Accounts for 18.5% of model variance. 72h precipitation saturates soil catchment storage capacity, triggering massive surface runoff coefficients regardless of soil permeability.
              </div>

              <div className="p-2.5 rounded-md bg-slate-50 border border-slate-200">
                <strong className="text-slate-900 block mb-0.5">Elevation &amp; Topographic Depression:</strong>
                Low elevations (&lt;18m MSL) along the Krishna bank experience hydro-static pressure pooling. Areas with flat slopes (&lt;2°) fail to evacuate discharge rapidly.
              </div>
            </div>
          </div>

          {activePrediction && (
            <div className="bg-white rounded-lg border border-blue-200 p-4 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-2">
                Active Prediction Explanation: {activePrediction.location}
              </h3>
              <div className="text-xs text-slate-700 space-y-2">
                <p>
                  The model predicted <strong>{activePrediction.risk_level} Risk</strong> ({activePrediction.probability_percent}% probability) primarily driven by:
                </p>
                <ul className="list-disc pl-4 space-y-1 text-slate-600">
                  {activePrediction.primary_factors.map((f, i) => (
                    <li key={i}>
                      <strong>{f.factor} ({f.level}):</strong> {f.detail}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
