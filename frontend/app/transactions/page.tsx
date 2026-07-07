"use client";

import { useEffect, useState } from "react";
import api from "../services/api";
import DataTable, { Column } from "../components/DataTable";
import EntityModal, { FormField } from "../components/EntityModal";

interface Transaction {
  id: number;
  employee_id: number;
  order_id: number;
  amount: number;
  transaction_type: string;
  transaction_date: string;
}

interface Employee {
  id: number;
  user_id: number;
  employee_code: string;
}

interface User {
  id: number;
  name: string;
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [txRes, empRes, usersRes] = await Promise.all([
        api.get("/transactions"),
        api.get("/employees"),
        api.get("/users"),
      ]);
      setTransactions(Array.isArray(txRes.data) ? txRes.data : []);
      setEmployees(Array.isArray(empRes.data) ? empRes.data : []);
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
    } catch (err: any) {
      setError(err.message || "Failed to load transactions history.");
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
    setSelectedTx(null);
    setIsModalOpen(true);
  };

  const handleEdit = (tx: Transaction) => {
    setSelectedTx(tx);
    setIsModalOpen(true);
  };

  const handleDelete = async (tx: Transaction) => {
    if (confirm(`Are you sure you want to delete transaction record #${tx.id}?`)) {
      try {
        await api.delete(`/transactions/${tx.id}`);
        loadData();
      } catch (err: any) {
        alert(`Failed to delete transaction: ${err.message}`);
      }
    }
  };

  const handleSave = async (payload: any) => {
    try {
      if (selectedTx) {
        await api.patch(`/transactions/${selectedTx.id}`, payload);
      } else {
        await api.post("/transactions", payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      alert(`Error saving transaction: ${err.message}`);
    }
  };

  const columns: Column<Transaction>[] = [
    { key: "id", label: "Ledger Ref", sortable: true },
    {
      key: "employee_id",
      label: "Authorized By",
      sortable: true,
      render: (empId) => {
        const emp = employees.find((e) => e.id === Number(empId));
        if (!emp) return <span className="text-slate-400">EMP #{empId}</span>;
        const u = users.find((x) => x.id === emp.user_id);
        return <span className="font-semibold text-slate-800">{u ? u.name : `EMP-${emp.employee_code}`}</span>;
      },
    },
    {
      key: "order_id",
      label: "Linked Order",
      sortable: true,
      render: (orderId) => (Number(orderId) > 0 ? `#${orderId}` : <span className="text-slate-400">Direct Entry</span>),
    },
    {
      key: "amount",
      label: "Amount ($)",
      sortable: true,
      render: (val, item) => {
        const isIncome = item.transaction_type === "Income";
        return (
          <span className={`font-bold ${isIncome ? "text-emerald-600" : "text-rose-600"}`}>
            {isIncome ? "+" : "-"}${parseFloat(val || 0).toFixed(2)}
          </span>
        );
      },
    },
    {
      key: "transaction_type",
      label: "Ledger Type",
      sortable: true,
      render: (type) => {
        const isIncome = type === "Income";
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
            isIncome ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
          }`}>
            {type}
          </span>
        );
      },
    },
    {
      key: "transaction_date",
      label: "Entry Date",
      sortable: true,
      render: (date) => (date ? new Date(date).toLocaleDateString() : "N/A"),
    },
  ];

  const fields: FormField[] = [
    {
      key: "employee_id",
      label: "Authorized Employee",
      type: "select",
      required: true,
      options: employees.map((emp) => {
        const u = users.find((x) => x.id === emp.user_id);
        return {
          value: emp.id,
          label: `${u ? u.name : "Employee"} (${emp.employee_code})`,
        };
      }),
    },
    {
      key: "order_id",
      label: "Linked Order ID (0 if none)",
      type: "number",
      required: false,
      placeholder: "e.g. 101 or 0",
    },
    { key: "amount", label: "Transaction Amount ($)", type: "number", required: true, placeholder: "e.g. 250" },
    {
      key: "transaction_type",
      label: "Ledger Type",
      type: "select",
      required: true,
      options: [
        { value: "Income", label: "Income" },
        { value: "Expense", label: "Expense" },
      ],
    },
    { key: "transaction_date", label: "Ledger Entry Date", type: "date", required: true },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Ledger & Financial Transactions</h1>
        <p className="text-sm text-slate-500 mt-0.5 font-medium">Review double-entry ledgers, trace cash flows, and log operational expenses.</p>
      </div>

      <DataTable
        title="Double-Entry Financial Logs"
        data={transactions}
        columns={columns}
        searchPlaceholder="Filter transactions..."
        loading={loading}
        error={error}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        addLabel="Log Transaction"
      />

      <EntityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        title={selectedTx ? `Edit Transaction Log #${selectedTx.id}` : "Record Ledger Entry"}
        fields={fields}
        initialData={selectedTx}
      />
    </div>
  );
}