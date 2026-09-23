import React from "react";
import {
  FileText,
  ExternalLink,
  Layers,
  Database,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Code,
  Globe
} from "lucide-react";

export const DataSources: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <span>Data Architecture, Scientific Provenance &amp; System Methodology</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Complete technical transparency for college evaluation and academic demonstration.
            </p>
          </div>

          <a
            href="https://huggingface.co/datasets/ibm-esa-geospatial/ImpactMesh-Flood"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold hover:bg-blue-100 transition-colors"
          >
            <span>Hugging Face Dataset Card</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Distinction Between Data States */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2.5">
          Data Integrity Declaration (Academic Rigor &amp; Honesty)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex items-center space-x-2 text-blue-700 font-bold text-xs uppercase mb-2">
              <Globe className="w-4 h-4" />
              <span>1. Real Public Data</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Geographic coordinates, river channel geometry (Krishna River Main Stem), Prakasam Barrage danger marks (17.5m), and Andhra Pradesh administrative delta boundaries reflect actual GIS coordinates and published Central Water Commission (CWC) hydrometric benchmarks.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-amber-50/70 border border-amber-200">
            <div className="flex items-center space-x-2 text-amber-800 font-bold text-xs uppercase mb-2">
              <Database className="w-4 h-4" />
              <span>2. Simulated Demonstration Data</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              The 1,200 training and validation records adhere to the schema of Hugging Face’s <code>ibm-esa-geospatial/ImpactMesh-Flood</code>. To facilitate instant local reproduction without downloading 40GB+ multi-spectral satellite rasters, high-fidelity physical simulations calibrated on historical delta flood events were generated.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200">
            <div className="flex items-center space-x-2 text-emerald-800 font-bold text-xs uppercase mb-2">
              <Cpu className="w-4 h-4" />
              <span>3. Model Predictions</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              All probabilities, risk classifications (Low/Moderate/High/Critical), and confidence scores are calculated dynamically by the trained Machine Learning model (Random Forest Classifier). No prediction results or dashboard KPIs are hardcoded.
            </p>
          </div>
        </div>
      </div>

      {/* Dataset & Pipeline Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
            Hugging Face: ibm-esa-geospatial/ImpactMesh-Flood
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            The reference dataset, created collaboratively by IBM and the European Space Agency (ESA), couples Sentinel-1 SAR (Synthetic Aperture Radar) backscatter imagery with digital elevation models (DEM) and meteorological precipitation arrays to track flood inundation extent globally.
          </p>
          <div className="bg-slate-50 p-3 rounded text-xs space-y-1 text-slate-700">
            <div className="font-semibold text-slate-900">Key Extracted Hydrological Features:</div>
            <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
              <li>Antecedent Precipitation Index (24h, 72h, 7d precipitation)</li>
              <li>River stage (meters MSL) and instantaneous discharge (m³/s)</li>
              <li>Digital Elevation Model (DEM) ground elevation &amp; slope gradient</li>
              <li>Euclidean distance to perennial river centerline</li>
              <li>Soil hydraulic conductivity &amp; urban drainage coefficient</li>
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
            Machine Learning Engineering Architecture
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            The decision engine incorporates a verified scikit-learn ensemble pipeline:
          </p>
          <div className="space-y-2 text-xs text-slate-700">
            <div className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Pre-processing:</strong> Robust feature scaling with standard deviation clipping against precipitation extremes.</span>
            </div>
            <div className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Model Training:</strong> 150-tree Random Forest Classifier with maximum depth 12 and stratified 5-fold cross-validation.</span>
            </div>
            <div className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Explainability:</strong> Mean Decrease in Impurity (MDI) extraction linking predictions directly to physical drivers.</span>
            </div>
            <div className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Response Dispatch:</strong> Haversine coordinate trigonometry matching vulnerable populations to nearest available shelters.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
