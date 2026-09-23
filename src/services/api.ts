import {
  PredictionResult,
  ModelMetrics,
  DatasetResponse,
  SafePlace,
  GaugingStation,
  AlertItem
} from "../types";

export const API = {
  async getHealth() {
    const res = await fetch("/api/health");
    if (!res.ok) throw new Error("Backend offline");
    return res.json();
  },

  async predict(features: Record<string, any>): Promise<PredictionResult> {
    const res = await fetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(features)
    });
    if (!res.ok) throw new Error("Prediction calculation failed");
    return res.json();
  },

  async getModelMetrics(): Promise<ModelMetrics> {
    const res = await fetch("/api/model-metrics");
    if (!res.ok) throw new Error("Failed to load model metrics");
    return res.json();
  },

  async getDataset(params: {
    search?: string;
    risk?: string;
    sort_by?: string;
    order?: "asc" | "desc";
    page?: number;
    page_size?: number;
  }): Promise<DatasetResponse> {
    const query = new URLSearchParams();
    if (params.search) query.set("search", params.search);
    if (params.risk && params.risk !== "ALL") query.set("risk", params.risk);
    if (params.sort_by) query.set("sort_by", params.sort_by);
    if (params.order) query.set("order", params.order);
    if (params.page) query.set("page", String(params.page));
    if (params.page_size) query.set("page_size", String(params.page_size));

    const res = await fetch(`/api/dataset?${query.toString()}`);
    if (!res.ok) throw new Error("Failed to load dataset");
    return res.json();
  },

  async getRiskMap() {
    const res = await fetch("/api/risk-map");
    if (!res.ok) throw new Error("Failed to load risk map points");
    const data = await res.json();
    return Array.isArray(data) ? data : data.points || [];
  },

  async getAlerts(): Promise<AlertItem[]> {
    const res = await fetch("/api/alerts");
    if (!res.ok) throw new Error("Failed to fetch alerts");
    return res.json();
  },

  async getSafePlaces(): Promise<SafePlace[]> {
    const res = await fetch("/api/safe-places");
    if (!res.ok) throw new Error("Failed to fetch safe places");
    return res.json();
  },

  async addSafePlace(item: Partial<SafePlace>): Promise<SafePlace> {
    const res = await fetch("/api/safe-places", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item)
    });
    if (!res.ok) throw new Error("Failed to add safe place");
    return res.json();
  },

  async updateSafePlace(id: string, item: Partial<SafePlace>): Promise<SafePlace> {
    const res = await fetch(`/api/safe-places/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item)
    });
    if (!res.ok) throw new Error("Failed to update safe place");
    return res.json();
  },

  async deleteSafePlace(id: string): Promise<void> {
    const res = await fetch(`/api/safe-places/${id}`, {
      method: "DELETE"
    });
    if (!res.ok) throw new Error("Failed to delete safe place");
  },

  async getGaugingStations(): Promise<GaugingStation[]> {
    const res = await fetch("/api/gauging-stations");
    if (!res.ok) throw new Error("Failed to fetch gauging stations");
    return res.json();
  },

  async triggerDemoScenario(scenario: string): Promise<{
    scenario: string;
    environmental_conditions: Record<string, any>;
    prediction: PredictionResult;
  }> {
    const res = await fetch("/api/demo-scenario", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scenario })
    });
    if (!res.ok) throw new Error("Failed to trigger demo scenario");
    return res.json();
  }
};
