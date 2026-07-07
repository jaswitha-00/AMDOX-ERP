"use client";

import { useEffect, useState } from "react";
import api from "../services/api";
import DataTable, { Column } from "../components/DataTable";
import EntityModal, { FormField } from "../components/EntityModal";

interface User {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role_id: number;
  status: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/users");
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err: any) {
      setError(err.message || "Failed to load users data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    window.addEventListener("amdox_connection_change", fetchUsers);
    return () => window.removeEventListener("amdox_connection_change", fetchUsers);
  }, []);

  const handleAdd = () => {
    setSelectedUser(null);
    setIsModalOpen(true);
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleDelete = async (user: User) => {
    if (confirm(`Are you sure you want to delete user "${user.name}"?`)) {
      try {
        await api.delete(`/users/${user.id}`);
        fetchUsers();
      } catch (err: any) {
        alert(`Failed to delete user: ${err.message}`);
      }
    }
  };

  const handleSave = async (payload: any) => {
    try {
      if (selectedUser) {
        // Edit Mode
        await api.patch(`/users/${selectedUser.id}`, payload);
      } else {
        // Create Mode
        if (!payload.password_hash) {
          payload.password_hash = "mock_hashed_pw";
        }
        await api.post("/users", payload);
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      alert(`Error saving user: ${err.message}`);
    }
  };

  const columns: Column<User>[] = [
    { key: "id", label: "User ID", sortable: true },
    { key: "name", label: "Name", sortable: true },
    { key: "email", label: "Email", sortable: true },
    {
      key: "role_id",
      label: "Role",
      sortable: true,
      render: (roleId) => {
        const id = Number(roleId);
        if (id === 1) return <span className="font-semibold text-indigo-700">Administrator</span>;
        if (id === 2) return <span className="font-medium text-sky-700">Manager</span>;
        return <span className="text-slate-600">Staff</span>;
      },
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (status) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
            status === "Active"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {status}
        </span>
      ),
    },
  ];

  const fields: FormField[] = [
    { key: "name", label: "Full Name", type: "text", required: true, placeholder: "e.g. John Doe" },
    { key: "email", label: "Email Address", type: "email", required: true, placeholder: "e.g. john@amdox.com" },
    { 
      key: "role_id", 
      label: "User Role", 
      type: "select", 
      required: true,
      options: [
        { value: 1, label: "Administrator" },
        { value: 2, label: "Manager" },
        { value: 3, label: "Staff Member" },
      ]
    },
    {
      key: "status",
      label: "Account Status",
      type: "select",
      required: true,
      options: [
        { value: "Active", label: "Active" },
        { value: "Inactive", label: "Inactive" },
      ]
    }
  ];

  if (!selectedUser) {
    fields.push({
      key: "password_hash",
      label: "Access Password",
      type: "text",
      required: true,
      placeholder: "Enter user login password",
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">System Access Users</h1>
        <p className="text-sm text-slate-500 mt-0.5 font-medium">Control credential roles and account accessibility.</p>
      </div>

      <DataTable
        title="Active System Accounts"
        data={users}
        columns={columns}
        searchPlaceholder="Filter users by name or email..."
        searchKey="name"
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
        error={error}
        addLabel="Add User"
      />

      <EntityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        title={selectedUser ? `Modify Account: ${selectedUser.name}` : "Provision New System Account"}
        fields={fields}
        initialData={selectedUser}
      />
    </div>
  );
}