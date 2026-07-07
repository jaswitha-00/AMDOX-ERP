"use client";

import { useEffect, useState } from "react";
import api from "../services/api";
import DataTable, { Column } from "../components/DataTable";
import EntityModal, { FormField } from "../components/EntityModal";

interface Product {
  id: number;
  product_name: string;
  price: number;
  supplier_id: number;
  category: string;
  created_at: string;
}

interface Supplier {
  id: number;
  name: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [prodRes, supRes] = await Promise.all([
        api.get("/products"),
        api.get("/suppliers"),
      ]);
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
      setSuppliers(Array.isArray(supRes.data) ? supRes.data : []);
    } catch (err: any) {
      setError(err.message || "Failed to load products or suppliers details.");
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
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleEdit = (prod: Product) => {
    setSelectedProduct(prod);
    setIsModalOpen(true);
  };

  const handleDelete = async (prod: Product) => {
    if (confirm(`Are you sure you want to delete product "${prod.product_name}"?`)) {
      try {
        await api.delete(`/products/${prod.id}`);
        loadData();
      } catch (err: any) {
        alert(`Failed to delete product: ${err.message}`);
      }
    }
  };

  const handleSave = async (payload: any) => {
    try {
      if (selectedProduct) {
        await api.patch(`/products/${selectedProduct.id}`, payload);
      } else {
        await api.post("/products", payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      alert(`Error saving product: ${err.message}`);
    }
  };

  const columns: Column<Product>[] = [
    { key: "id", label: "Product ID", sortable: true },
    { key: "product_name", label: "Product Name", sortable: true },
    {
      key: "price",
      label: "Unit Price",
      sortable: true,
      render: (val) => (
        <span className="font-semibold text-slate-800">
          ${parseFloat(val || 0).toFixed(2)}
        </span>
      ),
    },
    {
      key: "supplier_id",
      label: "Supplier Vendor",
      sortable: true,
      render: (supId) => {
        const sup = suppliers.find((s) => s.id === Number(supId));
        return sup ? (
          <span className="text-slate-700 font-medium">{sup.name}</span>
        ) : (
          <span className="text-slate-400">Supplier #{supId}</span>
        );
      },
    },
    {
      key: "category",
      label: "Category",
      sortable: true,
      render: (cat) => (
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
          {cat}
        </span>
      ),
    },
    {
      key: "created_at",
      label: "Created Date",
      sortable: true,
      render: (date) => (date ? new Date(date).toLocaleDateString() : "N/A"),
    },
  ];

  const fields: FormField[] = [
    {
      key: "product_name",
      label: "Product Name",
      type: "text",
      required: true,
      placeholder: "e.g. Core i9 Laptop",
    },
    {
      key: "price",
      label: "Unit Price ($)",
      type: "number",
      required: true,
      placeholder: "e.g. 1299.99",
    },
    {
      key: "supplier_id",
      label: "Supplier",
      type: "select",
      required: true,
      options: suppliers.map((sup) => ({ value: sup.id, label: sup.name })),
    },
    {
      key: "category",
      label: "Product Category",
      type: "text",
      required: true,
      placeholder: "e.g. Electronics, Office",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Product Catalog</h1>
        <p className="text-sm text-slate-500 mt-0.5 font-medium">Add, modify, and categorise products that are purchased or sold.</p>
      </div>

      <DataTable
        title="Items and Pricing"
        data={products}
        columns={columns}
        searchPlaceholder="Search products by name..."
        searchKey="product_name"
        loading={loading}
        error={error}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        addLabel="Add Item"
      />

      <EntityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        title={selectedProduct ? `Edit Product: ${selectedProduct.product_name}` : "Add New Catalog Item"}
        fields={fields}
        initialData={selectedProduct}
      />
    </div>
  );
}