"use client";

import { useEffect, useState } from "react";
import api from "../services/api";
import DataTable, { Column } from "../components/DataTable";
import EntityModal, { FormField } from "../components/EntityModal";

interface Inventory {
  id: number;
  product_id: number;
  stock_quantity: number;
  warehouse_location: string;
  low_stock_threshold: number;
  updated_at: string;
}

interface Product {
  id: number;
  product_name: string;
}

export default function InventoryPage() {
  const [inventoryList, setInventoryList] = useState<Inventory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInventory, setSelectedInventory] = useState<Inventory | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [invRes, prodRes] = await Promise.all([
        api.get("/inventory"),
        api.get("/products"),
      ]);
      setInventoryList(Array.isArray(invRes.data) ? invRes.data : []);
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
    } catch (err: any) {
      setError(err.message || "Failed to load inventory details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    window.addEventListener("amdox_connection_change", loadData);
    return () => window.removeEventListener("amdox_connection_change", loadData);
  }, []);

  const handleAdd = () => {
    setSelectedInventory(null);
    setIsModalOpen(true);
  };

  const handleEdit = (inv: Inventory) => {
    setSelectedInventory(inv);
    setIsModalOpen(true);
  };

  const handleDelete = async (inv: Inventory) => {
    const productName = products.find((p) => p.id === inv.product_id)?.product_name || `Product #${inv.product_id}`;
    if (confirm(`Are you sure you want to delete inventory logs for "${productName}"?`)) {
      try {
        await api.delete(`/inventory/${inv.id}`);
        loadData();
      } catch (err: any) {
        alert(`Failed to delete inventory log: ${err.message}`);
      }
    }
  };

  const handleSave = async (payload: any) => {
    try {
      if (selectedInventory) {
        await api.patch(`/inventory/${selectedInventory.id}`, payload);
      } else {
        await api.post("/inventory", payload);
      }
      setIsModalOpen(false);
      loadData();
      
      // Dispatch event to recalculate low stock warnings in Navbar
      window.dispatchEvent(new Event("amdox_connection_change"));
    } catch (err: any) {
      alert(`Error saving inventory: ${err.message}`);
    }
  };

  const columns: Column<Inventory>[] = [
    { key: "id", label: "Stock ID", sortable: true },
    {
      key: "product_id",
      label: "Product",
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
    {
      key: "stock_quantity",
      label: "Stock Quantity",
      sortable: true,
      render: (qty, item) => {
        const isLow = qty <= item.low_stock_threshold;
        return (
          <div className="flex items-center gap-2">
            <span className={`font-bold ${isLow ? "text-red-600" : "text-slate-800"}`}>
              {qty}
            </span>
            {isLow && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-50 text-red-600 animate-pulse">
                Low Stock
              </span>
            )}
          </div>
        );
      },
    },
    { key: "warehouse_location", label: "Warehouse Location", sortable: true },
    { key: "low_stock_threshold", label: "Warning Threshold", sortable: true },
    {
      key: "updated_at",
      label: "Last Audited",
      sortable: true,
      render: (date) => (date ? new Date(date).toLocaleDateString() : "N/A"),
    },
  ];

  const fields: FormField[] = [
    {
      key: "product_id",
      label: "Product Name",
      type: "select",
      required: true,
      options: products.map((prod) => ({ value: prod.id, label: prod.product_name })),
    },
    {
      key: "stock_quantity",
      label: "Stock Level Quantity",
      type: "number",
      required: true,
      placeholder: "e.g. 50",
    },
    {
      key: "warehouse_location",
      label: "Warehouse Location / Aisle",
      type: "text",
      required: true,
      placeholder: "e.g. Aisle B-12",
    },
    {
      key: "low_stock_threshold",
      label: "Low Stock Alert Threshold",
      type: "number",
      required: true,
      placeholder: "e.g. 10",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Warehouse & Inventory</h1>
        <p className="text-sm text-slate-500 mt-0.5 font-medium">Monitor stock volumes, set alert levels, and assign warehouse compartments.</p>
      </div>

      <DataTable
        title="Stock Registry Ledger"
        data={inventoryList}
        columns={columns}
        searchPlaceholder="Filter inventory..."
        loading={loading}
        error={error}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        addLabel="Assign Stock"
      />

      <EntityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        title={selectedInventory ? "Edit Stock Level Info" : "Log Stock Registry Assignment"}
        fields={fields}
        initialData={selectedInventory}
      />
    </div>
  );
}