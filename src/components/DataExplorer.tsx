import React, { useState, useEffect } from "react";
import { DatasetResponse, DatasetRow } from "../types";
import { API } from "../services/api";
import {
  Database,
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  AlertCircle
} from "lucide-react";

export const DataExplorer: React.FC = () => {
  const [data, setData] = useState<DatasetResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("id");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const pageSize = 25;

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await API.getDataset({
        search,
        risk: riskFilter,
        sort_by: sortBy,
        order,
        page,
        page_size: pageSize
      });
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, riskFilter, sortBy, order, page]);

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setOrder(order === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setOrder("asc");
    }
    setPage(1);
  };

  const handleExportCSV = () => {
    const rows = data?.items || data?.rows;
    if (!rows || rows.length === 0) return;
    const headers = [
      "ID",
      "Location",
      "Lat",
      "Lng",
      "Rainfall_24h",
      "Rainfall_72h",
      "Water_Level",
      "Discharge",
      "Elevation",
      "Soil",
      "Historical_Floods",
      "Flood_Probability",
      "Risk_Level"
    ];
    const csvRows = rows.map((r) => [
      r.id,
      `"${r.location}"`,
      r.latitude,
      r.longitude,
      r.rainfall_24h_mm,
      r.rainfall_72h_mm,
      r.water_level_m,
      r.river_discharge_m3s,
      r.elevation_m,
      `"${r.soil_type}"`,
      r.historical_flood_frequency,
      r.flood_probability,
      r.risk_level
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...csvRows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `aquaoptima_flood_dataset_page_${page}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Title and Mandatory Banner */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <Database className="w-5 h-5 text-blue-600" />
                <span>Hydrological Training &amp; Validation Dataset Explorer</span>
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Explore the multi-variate observations used to train, cross-validate, and evaluate the ML decision engine.
            </p>
          </div>

          <div className="px-3 py-1.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>SIMULATED DEMONSTRATION DATA (ImpactMesh-Flood Hydrological Schema)</span>
          </div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by location or soil type..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full text-xs pl-9 pr-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Risk Filter */}
          <div className="flex items-center space-x-2 text-xs">
            <Filter className="w-4 h-4 text-slate-500" />
            <span className="text-slate-600 font-medium">Risk Filter:</span>
            <select
              value={riskFilter}
              onChange={(e) => {
                setRiskFilter(e.target.value);
                setPage(1);
              }}
              className="text-xs px-2.5 py-1.5 border border-slate-300 rounded bg-white"
            >
              <option value="ALL">All Risk Classes</option>
              <option value="LOW">Low (&lt; 25%)</option>
              <option value="MODERATE">Moderate (25–50%)</option>
              <option value="HIGH">High (50–75%)</option>
              <option value="CRITICAL">Critical (&gt; 75%)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportCSV}
            disabled={!data?.rows?.length}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase tracking-wider text-[11px]">
              <tr>
                <th
                  onClick={() => handleSort("id")}
                  className="py-3 px-3 cursor-pointer hover:bg-slate-100"
                >
                  <div className="flex items-center space-x-1">
                    <span>ID</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("location")}
                  className="py-3 px-3 cursor-pointer hover:bg-slate-100"
                >
                  <div className="flex items-center space-x-1">
                    <span>Location</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("rainfall_24h_mm")}
                  className="py-3 px-2 cursor-pointer hover:bg-slate-100 text-right"
                >
                  Rain 24h
                </th>
                <th
                  onClick={() => handleSort("rainfall_72h_mm")}
                  className="py-3 px-2 cursor-pointer hover:bg-slate-100 text-right font-bold text-slate-700"
                >
                  Rain 72h
                </th>
                <th
                  onClick={() => handleSort("water_level_m")}
                  className="py-3 px-2 cursor-pointer hover:bg-slate-100 text-right font-bold text-slate-700"
                >
                  Water Level
                </th>
                <th
                  onClick={() => handleSort("river_discharge_m3s")}
                  className="py-3 px-2 cursor-pointer hover:bg-slate-100 text-right"
                >
                  Discharge
                </th>
                <th
                  onClick={() => handleSort("elevation_m")}
                  className="py-3 px-2 cursor-pointer hover:bg-slate-100 text-right"
                >
                  Elevation
                </th>
                <th className="py-3 px-3">Soil / Cover</th>
                <th
                  onClick={() => handleSort("flood_probability")}
                  className="py-3 px-3 cursor-pointer hover:bg-slate-100 text-right font-bold text-slate-900"
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>Flood Prob.</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-3 px-3">Risk Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-500">
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Loading dataset records...
                  </td>
                </tr>
              ) : !data || (!data.items && !data.rows) || (data.items || data.rows)!.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-500">
                    No records found matching current criteria.
                  </td>
                </tr>
              ) : (
                (data.items || data.rows)!.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-3 font-mono text-slate-400">{row.id}</td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900">{row.location}</div>
                      <div className="text-[10px] text-slate-400">
                        {row.latitude.toFixed(3)}°N, {row.longitude.toFixed(3)}°E
                      </div>
                    </td>
                    <td className="py-2.5 px-2 text-right">{row.rainfall_24h_mm} mm</td>
                    <td className="py-2.5 px-2 text-right font-bold text-blue-900 bg-blue-50/40">
                      {row.rainfall_72h_mm} mm
                    </td>
                    <td className="py-2.5 px-2 text-right font-bold text-slate-900">
                      {row.water_level_m} m
                    </td>
                    <td className="py-2.5 px-2 text-right text-slate-600">
                      {row.river_discharge_m3s} m³/s
                    </td>
                    <td className="py-2.5 px-2 text-right text-slate-600">{row.elevation_m} m</td>
                    <td className="py-2.5 px-3">
                      <div className="text-slate-800">{row.soil_type}</div>
                      <div className="text-[10px] text-slate-400">{row.land_cover}</div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                      {(row.flood_probability * 100).toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          row.risk_level === "CRITICAL"
                            ? "bg-red-950 text-white"
                            : row.risk_level === "HIGH"
                            ? "bg-red-600 text-white"
                            : row.risk_level === "MODERATE"
                            ? "bg-orange-500 text-white"
                            : "bg-emerald-600 text-white"
                        }`}
                      >
                        {row.risk_level}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {data && (
          <div className="p-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-600">
            <div>
              Showing <span className="font-bold">{(data.items || data.rows || []).length}</span> of{" "}
              <span className="font-bold">{data.total_records ?? (data as any).total_count ?? 0}</span> total records (Page {data.page} of {data.total_pages})
            </div>

            <div className="flex items-center space-x-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1 rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-mono font-bold">
                {page} / {data.total_pages}
              </span>
              <button
                disabled={page >= data.total_pages}
                onClick={() => setPage((p) => Math.min(data.total_pages, p + 1))}
                className="p-1 rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
