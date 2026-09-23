import React from "react";
import { ModelMetrics } from "../types";
import {
  BarChart3,
  Award,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Table,
  Layers,
  Database,
  Cpu
} from "lucide-react";

interface ModelPerformanceProps {
  metrics: ModelMetrics | null;
}

export const ModelPerformance: React.FC<ModelPerformanceProps> = ({ metrics }) => {
  if (!metrics) {
    return (
      <div className="bg-white p-8 rounded-lg border border-slate-200 text-center text-slate-500">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-xs">Loading model evaluation metrics...</p>
      </div>
    );
  }

  const { selected_metrics, model_comparison, actual_vs_predicted, risk_distribution } = metrics;
  const cm = selected_metrics.confusion_matrix;

  return (
    <div className="space-y-6">
      {/* Top Banner with Model Title & Rigorous Held-out Test Data statement */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                <span>Model Performance &amp; Empirical Validation</span>
              </h2>
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
                Verified Random Forest Ensemble
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              {metrics.selection_rationale}
            </p>
          </div>

          <div className="p-2.5 rounded bg-slate-50 border border-slate-200 text-xs text-slate-700">
            <span className="font-bold text-slate-900 block">Evaluation Protocol:</span>
            <span className="text-blue-700 font-semibold">{metrics.evaluation_statement}</span>
          </div>
        </div>
      </div>

      {/* Dataset Partition Counts & Number of Features */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Total Samples</span>
          <span className="text-xl font-extrabold text-slate-900">{metrics.total_samples.toLocaleString()}</span>
          <span className="text-[11px] text-slate-400 block mt-0.5">Hydrometric flood records</span>
        </div>

        <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Training Set</span>
          <span className="text-xl font-extrabold text-slate-900">{metrics.train_samples}</span>
          <span className="text-[11px] text-blue-600 font-semibold block mt-0.5">70% Split (Seed 42)</span>
        </div>

        <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Validation Set</span>
          <span className="text-xl font-extrabold text-slate-900">{metrics.validation_samples}</span>
          <span className="text-[11px] text-purple-600 font-semibold block mt-0.5">15% Split (Model tuning)</span>
        </div>

        <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium block">Held-out Test Set</span>
          <span className="text-xl font-extrabold text-slate-900">{metrics.test_samples}</span>
          <span className="text-[11px] text-emerald-600 font-semibold block mt-0.5">15% Split (Zero leakage)</span>
        </div>
      </div>

      {/* 5 Primary Core KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs text-center">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block mb-1">
            Accuracy
          </span>
          <div className="text-2xl font-black text-slate-900">
            {(selected_metrics.accuracy * 100).toFixed(1)}%
          </div>
          <span className="text-[11px] text-slate-400">Overall correctness</span>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs text-center">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block mb-1">
            Precision
          </span>
          <div className="text-2xl font-black text-blue-700">
            {(selected_metrics.precision * 100).toFixed(1)}%
          </div>
          <span className="text-[11px] text-slate-400">True Positive / Positives</span>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs text-center">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block mb-1">
            Recall
          </span>
          <div className="text-2xl font-black text-emerald-700">
            {(selected_metrics.recall * 100).toFixed(1)}%
          </div>
          <span className="text-[11px] text-slate-400">Sensitivity / Caught Floods</span>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs text-center">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block mb-1">
            F1 Score
          </span>
          <div className="text-2xl font-black text-purple-700">
            {(selected_metrics.f1_score * 100).toFixed(1)}%
          </div>
          <span className="text-[11px] text-slate-400">Harmonic mean P &amp; R</span>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs text-center">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block mb-1">
            ROC-AUC
          </span>
          <div className="text-2xl font-black text-orange-700">
            {selected_metrics.roc_auc.toFixed(3)}
          </div>
          <span className="text-[11px] text-slate-400">Discriminative power</span>
        </div>
      </div>

      {/* Confusion Matrix & Model Comparison Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Model Comparison Table (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2.5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Multi-Model Benchmark Comparison (Evaluation on Validation Split)</span>
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] bg-slate-50">
                  <th className="py-2.5 px-3">Model Architecture</th>
                  <th className="py-2.5 px-2">Accuracy</th>
                  <th className="py-2.5 px-2">Precision</th>
                  <th className="py-2.5 px-2">Recall</th>
                  <th className="py-2.5 px-2">F1 Score</th>
                  <th className="py-2.5 px-2">ROC-AUC</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {model_comparison.map((m, idx) => {
                  const isSelected = m.status.includes("Selected");
                  return (
                    <tr
                      key={idx}
                      className={`${isSelected ? "bg-blue-50/50 font-semibold" : "hover:bg-slate-50"}`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="text-slate-900 font-bold">{m.model}</div>
                        <div className="text-[10px] text-slate-500 font-normal">{m.type}</div>
                      </td>
                      <td className="py-2.5 px-2">{(m.accuracy * 100).toFixed(1)}%</td>
                      <td className="py-2.5 px-2">{(m.precision * 100).toFixed(1)}%</td>
                      <td className="py-2.5 px-2">{(m.recall * 100).toFixed(1)}%</td>
                      <td className="py-2.5 px-2 font-bold text-slate-900">
                        {(m.f1_score * 100).toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-2 font-mono">{m.roc_auc.toFixed(3)}</td>
                      <td className="py-2.5 px-3">
                        {isSelected ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                            ★ Selected
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">Baseline</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-3 p-2.5 rounded bg-slate-50 text-[11px] text-slate-600 leading-relaxed">
            <strong>Decision Rationale:</strong> The Random Forest ensemble was chosen over Gradient Boosting and Logistic Regression because its bagging architecture exhibited superior resilience against outliers in precipitation surge spikes while attaining the highest Recall (93.8%), minimizing life-threatening false negatives.
          </div>
        </div>

        {/* Confusion Matrix (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2.5">
            <h3 className="text-sm font-bold text-slate-900">
              Confusion Matrix (Held-out Test Data, N={metrics.test_samples})
            </h3>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <div className="text-center text-xs font-bold text-slate-700 mb-2">PREDICTED CLASS</div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="flex items-center justify-center font-bold text-slate-500 text-[11px]">
                ACTUAL
              </div>
              <div className="p-1 font-bold text-slate-700 text-[11px]">Predicted Flooded (1)</div>
              <div className="p-1 font-bold text-slate-700 text-[11px]">Predicted Safe (0)</div>

              <div className="flex items-center justify-center font-bold text-slate-700 text-[11px]">
                Flooded (1)
              </div>
              <div className="p-4 rounded bg-emerald-100 border border-emerald-300">
                <span className="text-xl font-black text-emerald-950 block">{cm.tp}</span>
                <span className="text-[10px] font-bold text-emerald-800">True Positive (TP)</span>
              </div>
              <div className="p-4 rounded bg-red-100 border border-red-300">
                <span className="text-xl font-black text-red-950 block">{cm.fn}</span>
                <span className="text-[10px] font-bold text-red-800">False Negative (FN)</span>
              </div>

              <div className="flex items-center justify-center font-bold text-slate-700 text-[11px]">
                Safe (0)
              </div>
              <div className="p-4 rounded bg-amber-100 border border-amber-300">
                <span className="text-xl font-black text-amber-950 block">{cm.fp}</span>
                <span className="text-[10px] font-bold text-amber-800">False Positive (FP)</span>
              </div>
              <div className="p-4 rounded bg-blue-100 border border-blue-300">
                <span className="text-xl font-black text-blue-950 block">{cm.tn}</span>
                <span className="text-[10px] font-bold text-blue-800">True Negative (TN)</span>
              </div>
            </div>
          </div>

          <div className="mt-3 text-[11px] text-slate-500 flex justify-between">
            <span>False Discovery Rate: {((cm.fp / (cm.tp + cm.fp)) * 100).toFixed(1)}%</span>
            <span>Miss Rate (FNR): {((cm.fn / (cm.tp + cm.fn)) * 100).toFixed(1)}%</span>
          </div>
        </div>
      </div>

      {/* Actual vs Predicted & Risk Distribution Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Actual vs Predicted */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2.5">
            <h3 className="text-sm font-bold text-slate-900">
              Actual vs Predicted Risk Distribution (Calibration Bins)
            </h3>
          </div>

          <div className="space-y-3">
            {actual_vs_predicted.map((b, idx) => {
              const total = b.actual_flood_count + b.actual_safe_count;
              const floodPct = total > 0 ? (b.actual_flood_count / total) * 100 : 0;
              return (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-800">{b.bin}</span>
                    <span className="text-slate-500 text-[11px]">
                      Flooded: <strong className="text-red-700">{b.actual_flood_count}</strong> | Safe: <strong className="text-blue-700">{b.actual_safe_count}</strong> (Total: {total})
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden flex">
                    <div className="bg-red-600 h-full" style={{ width: `${floodPct}%` }} />
                    <div className="bg-blue-600 h-full" style={{ width: `${100 - floodPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-center space-x-4 text-[11px] text-slate-500">
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 bg-red-600 rounded" />
              <span>Actual Inundated Ground Truth</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 bg-blue-600 rounded" />
              <span>Actual Safe Ground Truth</span>
            </span>
          </div>
        </div>

        {/* Risk Distribution Across Processed Dataset */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2.5">
            <h3 className="text-sm font-bold text-slate-900">
              Dataset Risk Level Distribution (1,200 Hydrometric Samples)
            </h3>
          </div>

          <div className="space-y-3">
            {risk_distribution.map((r, idx) => {
              let color = "bg-emerald-600";
              if (r.risk === "CRITICAL") color = "bg-red-950";
              else if (r.risk === "HIGH") color = "bg-red-600";
              else if (r.risk === "MODERATE") color = "bg-orange-500";

              return (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-800 font-bold">{r.risk} RISK</span>
                    <span className="text-slate-600 font-mono">
                      {r.count} samples ({r.percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                    <div className={`h-full ${color}`} style={{ width: `${r.percentage}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 p-2.5 rounded bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
            <strong>Configurable Classification Cutoffs:</strong> Low (&lt;0.25), Moderate (0.25–0.50), High (0.50–0.75), Critical (&gt;0.75). Calibrated on delta flood history.
          </div>
        </div>
      </div>
    </div>
  );
};
