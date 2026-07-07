"use client";

import { useEffect, useState } from "react";
import api from "../services/api";
import DataTable, { Column } from "../components/DataTable";
import EntityModal, { FormField } from "../components/EntityModal";

interface Employee {
  id: number;
  user_id: number;
  employee_code: string;
  department_id: number;
  joining_date: string;
  status: string;
}

interface User {
  id: number;
  name: string;
  email: string;
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [empRes, usersRes] = await Promise.all([
        api.get("/employees"),
        api.get("/users"),
      ]);
      setEmployees(Array.isArray(empRes.data) ? empRes.data : []);
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
    } catch (err: any) {
      setError(err.message || "Failed to load employees or users metadata.");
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
    setSelectedEmployee(null);
    setIsModalOpen(true);
  };

  const handleEdit = (emp: Employee) => {
    setSelectedEmployee(emp);
    setIsModalOpen(true);
  };

  const handleDelete = async (emp: Employee) => {
    const employeeName = users.find((u) => u.id === emp.user_id)?.name || emp.employee_code;
    if (confirm(`Are you sure you want to delete employee "${employeeName}"?`)) {
      try {
        await api.delete(`/employees/${emp.id}`);
        loadData();
      } catch (err: any) {
        alert(`Failed to delete employee: ${err.message}`);
      }
    }
  };

  const handleSave = async (payload: any) => {
    try {
      if (selectedEmployee) {
        await api.patch(`/employees/${selectedEmployee.id}`, payload);
      } else {
        await api.post("/employees", payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      alert(`Error saving employee: ${err.message}`);
    }
  };

  const columns: Column<Employee>[] = [
    { key: "employee_code", label: "Employee Code", sortable: true },
    {
      key: "user_id",
      label: "Employee Name",
      sortable: true,
      render: (userId) => {
        const u = users.find((item) => item.id === Number(userId));
        return u ? (
          <div>
            <p className="font-semibold text-slate-800">{u.name}</p>
            <p className="text-xs text-slate-400">{u.email}</p>
          </div>
        ) : (
          <span className="text-slate-400 font-medium">User #{userId}</span>
        );
      },
    },
    {
      key: "department_id",
      label: "Department",
      sortable: true,
      render: (deptId) => {
        const id = Number(deptId);
        if (id === 1) return <span className="text-xs font-semibold px-2 py-0.5 rounded bg-purple-50 text-purple-700">HR</span>;
        if (id === 2) return <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700">IT & Tech</span>;
        if (id === 3) return <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700">Sales</span>;
        if (id === 4) return <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">Finance</span>;
        return <span className="text-slate-500">Other</span>;
      },
    },
    {
      key: "joining_date",
      label: "Joining Date",
      sortable: true,
      render: (date) => (date ? new Date(date).toLocaleDateString() : "N/A"),
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (status) => {
        let theme = "bg-slate-100 text-slate-600";
        if (status === "Active") theme = "bg-emerald-50 text-emerald-700";
        if (status === "On Leave") theme = "bg-amber-50 text-amber-700";
        if (status === "Resigned") theme = "bg-rose-50 text-rose-700";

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
      key: "user_id",
      label: "Associated User Profile",
      type: "select",
      required: true,
      options: users.map((u) => ({ value: u.id, label: `${u.name} (${u.email})` })),
    },
    {
      key: "employee_code",
      label: "Employee Code",
      type: "text",
      required: true,
      placeholder: "e.g. EMP-101",
    },
    {
      key: "department_id",
      label: "Department",
      type: "select",
      required: true,
      options: [
        { value: 1, label: "HR" },
        { value: 2, label: "IT & Tech" },
        { value: 3, label: "Sales" },
        { value: 4, label: "Finance" },
      ],
    },
    {
      key: "joining_date",
      label: "Joining Date",
      type: "date",
      required: true,
    },
    {
      key: "status",
      label: "Employment Status",
      type: "select",
      required: true,
      options: [
        { value: "Active", label: "Active" },
        { value: "On Leave", label: "On Leave" },
        { value: "Resigned", label: "Resigned" },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Personnel Directory</h1>
        <p className="text-sm text-slate-500 mt-0.5 font-medium">Manage corporate employee profiles, codes, and department mappings.</p>
      </div>

      <DataTable
        title="Employee Roster"
        data={employees}
        columns={columns}
        searchPlaceholder="Filter employees by code..."
        searchKey="employee_code"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
        error={error}
        addLabel="Hire Employee"
      />

      <EntityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        title={selectedEmployee ? `Modify Employee Record: ${selectedEmployee.employee_code}` : "Register New Employee Profile"}
        fields={fields}
        initialData={selectedEmployee}
      />
    </div>
  );
}