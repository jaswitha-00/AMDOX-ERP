"use client";

import { useEffect, useState } from "react";
import api from "../services/api";
import DataTable, { Column } from "../components/DataTable";
import EntityModal, { FormField } from "../components/EntityModal";

interface Supplier {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  created_at: string;
}

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

  const fetchSuppliers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/suppliers");
      setSuppliers(Array.isArray(res.data) ? res.data : []);
    } catch (err: any) {
      setError(err.message || "Failed to load suppliers data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
    window.addEventListener("amdox_connection_change", fetchSuppliers);
    return () => window.removeEventListener("amdox_connection_change", fetchSuppliers);
  }, []);

  const handleAdd = () => {
    setSelectedSupplier(null);
    setIsModalOpen(true);
  };

  const handleEdit = (sup: Supplier) => {
    setSelectedSupplier(sup);
    setIsModalOpen(true);
  };

  const handleDelete = async (sup: Supplier) => {
    if (confirm(`Are you sure you want to delete supplier "${sup.name}"?`)) {
      try {
        await api.delete(`/suppliers/${sup.id}`);
        fetchSuppliers();
      } catch (err: any) {
        alert(`Failed to delete supplier: ${err.message}`);
      }
    }
  };

  const handleSave = async (payload: any) => {
    try {
      if (selectedSupplier) {
        await api.patch(`/suppliers/${selectedSupplier.id}`, payload);
      } else {
        await api.post("/suppliers", payload);
      }
      setIsModalOpen(false);
      fetchSuppliers();
    } catch (err: any) {
      alert(`Error saving supplier: ${err.message}`);
    }
  };

  const columns: Column<Supplier>[] = [
    { key: "id", label: "Supplier ID", sortable: true },
    { key: "name", label: "Supplier Name", sortable: true },
    { key: "email", label: "Email Address", sortable: true },
    { key: "phone", label: "Contact Phone", sortable: true },
    { key: "address", label: "Office Address", sortable: true },
    {
      key: "created_at",
      label: "Onboarded",
      sortable: true,
      render: (date) => (date ? new Date(date).toLocaleDateString() : "N/A"),
    },
  ];

  const fields: FormField[] = [
    {
      key: "name",
      label: "Supplier Company Name",
      type: "text",
      required: true,
      placeholder: "e.g. Acme Parts Inc",
    },
    {
      key: "email",
      label: "Sales Email Address",
      type: "email",
      required: true,
      placeholder: "e.g. sales@acmeparts.com",
    },
    {
      key: "phone",
      label: "Contact Phone Number",
      type: "text",
      required: true,
      placeholder: "e.g. +1-555-0155",
    },
    {
      key: "address",
      label: "Corporate Office Address",
      type: "text",
      required: true,
      placeholder: "e.g. San Francisco, CA",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Supplier Contacts</h1>
        <p className="text-sm text-slate-500 mt-0.5 font-medium">Record and update vendor details, contact cards, and addresses.</p>
      </div>

      <DataTable
        title="Supplier Directory"
        data={suppliers}
        columns={columns}
        searchPlaceholder="Search suppliers by name..."
        searchKey="name"
        loading={loading}
        error={error}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        addLabel="Add Supplier"
      />

      <EntityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        title={selectedSupplier ? `Edit Supplier Profile: ${selectedSupplier.name}` : "Onboard New Supplier Vendor"}
        fields={fields}
        initialData={selectedSupplier}
      />
    </div>
  );
}