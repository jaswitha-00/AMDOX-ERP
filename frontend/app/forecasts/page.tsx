"use client";

import { useEffect, useState } from "react";
import { 
  TrendingUp,
  Cpu,
  RefreshCw
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell
} from "recharts";
import api from "../services/api";
import DataTable, { Column } from "../components/DataTable";
import EntityModal, { FormField } from "../components/EntityModal";

interface Forecast {
  id: number;
  product_id: number;
  generated_at: string;
  predicted_demand: number;
  confidence_score: number;
  model_used: string;
}

interface Product {
  id: number;
  product_name: string;
}

export default function ForecastsPage() {
  const [forecasts, setForecasts] = useState<Forecast[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedForecast, setSelectedForecast] = useState<Forecast | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [foreRes, prodRes] = await Promise.all([
        api.get("/forecasts"),
        api.get("/products"),
      ]);
      setForecasts(Array.isArray(foreRes.data) ? foreRes.data : []);
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
    } catch (err: any) {
      setError(err.message || "Failed to load forecasting metrics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    loadData();
    window.addEventListener("amdox_connection_change", loadData);
    return () => window.removeEventListener("amdox_connection_change", loadData);
  }, []);

  const handleAdd = () => {
    setSelectedForecast(null);
    setIsModalOpen(true);
  };

  const handleEdit = (fore: Forecast) => {
    setSelectedForecast(fore);
    setIsModalOpen(true);
  };

  const handleDelete = async (fore: Forecast) => {
    if (confirm(`Are you sure you want to delete this forecast record?`)) {
      try {
        await api.delete(`/forecasts/${fore.id}`);
        loadData();
      } catch (err: any) {
        alert(`Failed to delete forecast: ${err.message}`);
      }
    }
  };

  const handleSave = async (payload: any) => {
    try {
      if (selectedForecast) {
        await api.patch(`/forecasts/${selectedForecast.id}`, payload);
      } else {
        await api.post("/forecasts", payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      alert(`Error saving forecast: ${err.message}`);
    }
  };

  // Compile data for Recharts
  const chartData = forecasts.map((fore) => {
    const prodName = products.find((p) => p.id === fore.product_id)?.product_name || `P#${fore.product_id}`;
    return {
      name: prodName.split(" ")[0] + "..",
      Demand: fore.predicted_demand,
      Confidence: Math.round(fore.confidence_score * 100),
    };
  });

  const columns: Column<Forecast>[] = [
    { key: "id", label: "Forecast ID", sortable: true },
    {
      key: "product_id",
      label: "Target Product",
      sortable: true,
      render: (prodId) => {
        const prod = products.find((p) => p.id === Number(prodId));
        return prod ? (
          <span className="font-semibold text-slate-800">{prod.product_name}</span>
        ) : (
          <span className="text-slate-400">Product #{prodId}</span>
        );
      },
    },
    { key: "predicted_demand", label: "Predicted Demand (Units)", sortable: true },
    {
      key: "confidence_score",
      label: "AI Confidence",
      sortable: true,
      render: (val) => {
        const pct = Math.round(parseFloat(val || 0) * 100);
        let color = "bg-rose-500";
        if (pct >= 85) color = "bg-emerald-500";
        else if (pct >= 75) color = "bg-amber-500";

        return (
          <div className="flex items-center gap-3 w-40">
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden border">
              <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }}></div>
            </div>
            <span className="text-xs font-bold text-slate-700">{pct}%</span>
          </div>
        );
      },
    },
    {
      key: "model_used",
      label: "ML Model Framework",
      sortable: true,
      render: (val) => (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
          <Cpu size={12} className="text-indigo-600" />
          <span>{val}</span>
        </span>
      ),
    },
    {
      key: "generated_at",
      label: "Generated Time",
      sortable: true,
      render: (date) => (date ? new Date(date).toLocaleString() : "N/A"),
    },
  ];

  const fields: FormField[] = [
    {
      key: "product_id",
      label: "Target Product Catalog",
      type: "select",
      required: true,
      options: products.map((prod) => ({ value: prod.id, label: prod.product_name })),
    },
    { key: "predicted_demand", label: "Predicted Demand (Units)", type: "number", required: true, placeholder: "e.g. 50" },
    { key: "confidence_score", label: "Confidence Ratio (0.0 to 1.0)", type: "number", required: true, placeholder: "e.g. 0.92" },
    { key: "model_used", label: "AI Model Framework Name", type: "text", required: true, placeholder: "e.g. Prophet Regression, LSTM Model" },
    { key: "generated_at", label: "Prediction Log Date", type: "datetime-local", required: true },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">AI Demand Forecasts</h1>
          <p className="text-sm text-slate-500 mt-0.5 font-medium">Predict product inventory demand using integrated machine learning regression models.</p>
        </div>
        
        <button
          onClick={loadData}
          className="flex items-center gap-1.5 border hover:bg-slate-50 text-slate-700 text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors shadow-sm"
        >
          <RefreshCw size={15} />
          <span>Re-train Models</span>
        </button>
      </div>

      {/* Analytics Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="text-indigo-600" size={18} />
            <h2 className="text-sm font-bold text-slate-800">Forecast Predictions Comparison</h2>
          </div>
          
          <div className="h-64">
            {mounted && chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Bar dataKey="Demand" name="Predicted Demand (Units)" fill="#6366f1" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.Confidence >= 85 ? "#6366f1" : "#f59e0b"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">Loading chart data...</div>
            )}
          </div>
        </div>

        {/* Model info panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm text-slate-100 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white text-sm">Model Analysis Insights</h3>
            <p className="text-[11px] text-slate-400 mt-1">Our ML service runs predictions nightly.</p>
            
            <div className="space-y-4 mt-6">
              <div className="flex gap-2">
                <div className="h-6 w-6 rounded bg-slate-800 flex items-center justify-center text-[10px] font-bold text-indigo-400">1</div>
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Confidence Scoring</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Green indicators mark predictions with &gt;85% reliability based on historical variances.</p>
                </div>
              </div>
              <div className="flex gap-2">
                <div className="h-6 w-6 rounded bg-slate-800 flex items-center justify-center text-[10px] font-bold text-indigo-400">2</div>
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Prophet v1.4 Regression</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Used primarily on long-term seasonal accessories and processor units.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 text-center">
            <span className="text-[10px] text-slate-500">ML Engine v2.0 • Active</span>
          </div>
        </div>
      </div>

      {/* Predictions Table */}
      <DataTable
        title="ML Demand Projections"
        data={forecasts}
        columns={columns}
        searchPlaceholder="Filter forecasts..."
        loading={loading}
        error={error}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        addLabel="Add Forecast"
      />

      <EntityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        title={selectedForecast ? `Edit Prediction Log #${selectedForecast.id}` : "Log Custom AI Forecast Prediction"}
        fields={fields}
        initialData={selectedForecast}
      />
    </div>
  );
}