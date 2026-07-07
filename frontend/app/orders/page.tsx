"use client";

import { useEffect, useState } from "react";
import api from "../services/api";
import DataTable, { Column } from "../components/DataTable";
import EntityModal, { FormField } from "../components/EntityModal";

interface Order {
  id: number;
  employee_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  total_amount: number;
  order_date: string;
  status: string;
}

interface Product {
  id: number;
  product_name: string;
  price: number;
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

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [orderRes, prodRes, empRes, usersRes] = await Promise.all([
        api.get("/orders"),
        api.get("/products"),
        api.get("/employees"),
        api.get("/users"),
      ]);
      setOrders(Array.isArray(orderRes.data) ? orderRes.data : []);
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
      setEmployees(Array.isArray(empRes.data) ? empRes.data : []);
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
    } catch (err: any) {
      setError(err.message || "Failed to load orders datasets.");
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
    setSelectedOrder(null);
    setIsModalOpen(true);
  };

  const handleEdit = (ord: Order) => {
    setSelectedOrder(ord);
    setIsModalOpen(true);
  };

  const handleDelete = async (ord: Order) => {
    if (confirm(`Are you sure you want to delete order #${ord.id}?`)) {
      try {
        await api.delete(`/orders/${ord.id}`);
        loadData();
      } catch (err: any) {
        alert(`Failed to delete order: ${err.message}`);
      }
    }
  };

  const handleSave = async (payload: any) => {
    try {
      // Set calculation details
      payload.total_amount = payload.quantity * payload.unit_price;
      
      if (selectedOrder) {
        await api.patch(`/orders/${selectedOrder.id}`, payload);
      } else {
        await api.post("/orders", payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      alert(`Error saving order: ${err.message}`);
    }
  };

  const columns: Column<Order>[] = [
    { key: "id", label: "Order ID", sortable: true },
    {
      key: "employee_id",
      label: "Purchased By",
      sortable: true,
      render: (empId) => {
        const emp = employees.find((e) => e.id === Number(empId));
        if (!emp) return <span className="text-slate-400">Staff #{empId}</span>;
        const u = users.find((x) => x.id === emp.user_id);
        return <span className="font-semibold text-slate-800">{u ? u.name : `EMP-${emp.employee_code}`}</span>;
      },
    },
    {
      key: "product_id",
      label: "Product Item",
      sortable: true,
      render: (prodId) => {
        const prod = products.find((p) => p.id === Number(prodId));
        return prod ? (
          <span className="font-semibold text-slate-700">{prod.product_name}</span>
        ) : (
          <span className="text-slate-400">Product #{prodId}</span>
        );
      },
    },
    { key: "quantity", label: "Qty", sortable: true },
    {
      key: "unit_price",
      label: "Unit Price",
      sortable: true,
      render: (val) => `$${parseFloat(val || 0).toFixed(2)}`,
    },
    {
      key: "total_amount",
      label: "Total Amount",
      sortable: true,
      render: (val) => (
        <span className="font-bold text-slate-800">
          ${parseFloat(val || 0).toFixed(2)}
        </span>
      ),
    },
    {
      key: "order_date",
      label: "Order Date",
      sortable: true,
      render: (date) => (date ? new Date(date).toLocaleDateString() : "N/A"),
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (status) => {
        let theme = "bg-slate-100 text-slate-600";
        if (status === "Completed") theme = "bg-emerald-50 text-emerald-700";
        if (status === "Pending") theme = "bg-amber-50 text-amber-700";
        if (status === "Cancelled") theme = "bg-rose-50 text-rose-700";

        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${theme}`}>
            {status}
          </span>
        );
      },
    },
  ];

  const fields: FormField[] = [
    {
      key: "employee_id",
      label: "Purchaser Employee",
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
      key: "product_id",
      label: "Select Product",
      type: "select",
      required: true,
      options: products.map((prod) => ({ value: prod.id, label: prod.product_name })),
    },
    { key: "quantity", label: "Order Quantity", type: "number", required: true, placeholder: "e.g. 5" },
    { key: "unit_price", label: "Unit Price ($)", type: "number", required: true, placeholder: "e.g. 199.99" },
    { key: "total_amount", label: "Total Amount ($) [Auto calculated]", type: "number", disabled: true, placeholder: "Quantity * Unit Price" },
    { key: "order_date", label: "Order Placement Date", type: "date", required: true },
    {
      key: "status",
      label: "Fulfillment Status",
      type: "select",
      required: true,
      options: [
        { value: "Pending", label: "Pending" },
        { value: "Completed", label: "Completed" },
        { value: "Cancelled", label: "Cancelled" },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Sales & Purchase Orders</h1>
        <p className="text-sm text-slate-500 mt-0.5 font-medium">Record commercial product orders, map order counts, and trace dispatch status.</p>
      </div>

      <DataTable
        title="Commercial Order Ledger"
        data={orders}
        columns={columns}
        searchPlaceholder="Filter orders..."
        loading={loading}
        error={error}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        addLabel="Place Order"
      />

      <EntityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        title={selectedOrder ? `Edit Order #${selectedOrder.id}` : "Log New Sales Order"}
        fields={fields}
        initialData={selectedOrder}
      />
    </div>
  );
}