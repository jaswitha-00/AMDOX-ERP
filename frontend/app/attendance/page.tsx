"use client";

import { useEffect, useState } from "react";
import api from "../services/api";
import DataTable, { Column } from "../components/DataTable";
import EntityModal, { FormField } from "../components/EntityModal";

interface Attendance {
  id: number;
  employee_id: number;
  date: string;
  check_in: string;
  check_out: string;
  status: string;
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

export default function AttendancePage() {
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState<Attendance | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [attRes, empRes, usersRes] = await Promise.all([
        api.get("/attendance"),
        api.get("/employees"),
        api.get("/users"),
      ]);
      setAttendance(Array.isArray(attRes.data) ? attRes.data : []);
      setEmployees(Array.isArray(empRes.data) ? empRes.data : []);
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
    } catch (err: any) {
      setError(err.message || "Failed to load attendance records.");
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
    setSelectedAttendance(null);
    setIsModalOpen(true);
  };

  const handleEdit = (record: Attendance) => {
    setSelectedAttendance(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (record: Attendance) => {
    if (confirm(`Are you sure you want to delete attendance record #${record.id}?`)) {
      try {
        await api.delete(`/attendance/${record.id}`);
        loadData();
      } catch (err: any) {
        alert(`Failed to delete attendance record: ${err.message}`);
      }
    }
  };

  const handleSave = async (payload: any) => {
    try {
      if (selectedAttendance) {
        await api.patch(`/attendance/${selectedAttendance.id}`, payload);
      } else {
        await api.post("/attendance", payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      alert(`Error saving attendance: ${err.message}`);
    }
  };

  const columns: Column<Attendance>[] = [
    { key: "id", label: "Record ID", sortable: true },
    {
      key: "employee_id",
      label: "Employee",
      sortable: true,
      render: (empId) => {
        const emp = employees.find((e) => e.id === Number(empId));
        if (!emp) return <span className="text-slate-400">Employee #{empId}</span>;
        const u = users.find((x) => x.id === emp.user_id);
        return (
          <div>
            <p className="font-semibold text-slate-800">{u ? u.name : `User #${emp.user_id}`}</p>
            <p className="text-xs text-slate-400">Code: {emp.employee_code}</p>
          </div>
        );
      },
    },
    {
      key: "date",
      label: "Date",
      sortable: true,
      render: (d) => (d ? new Date(d).toLocaleDateString() : "N/A"),
    },
    { key: "check_in", label: "Clock In", sortable: true },
    { key: "check_out", label: "Clock Out", sortable: true },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (status) => {
        let theme = "bg-slate-100 text-slate-600";
        if (status === "Present") theme = "bg-emerald-50 text-emerald-700";
        if (status === "Absent") theme = "bg-rose-50 text-rose-700";
        if (status === "Late") theme = "bg-amber-50 text-amber-700";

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
      label: "Select Employee",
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
    { key: "date", label: "Attendance Date", type: "date", required: true },
    { key: "check_in", label: "Check In Time", type: "text", required: true, placeholder: "e.g. 09:00:00" },
    { key: "check_out", label: "Check Out Time", type: "text", required: true, placeholder: "e.g. 17:00:00 or --:--:--" },
    {
      key: "status",
      label: "Shift Status",
      type: "select",
      required: true,
      options: [
        { value: "Present", label: "Present" },
        { value: "Absent", label: "Absent" },
        { value: "Late", label: "Late" },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Time & Attendance logs</h1>
        <p className="text-sm text-slate-500 mt-0.5 font-medium">Record and update daily shifts, clock-in, and clock-out marks.</p>
      </div>

      <DataTable
        title="Daily Attendance Records"
        data={attendance}
        columns={columns}
        searchPlaceholder="Filter records..."
        loading={loading}
        error={error}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        addLabel="Clock Shift"
      />

      <EntityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        title={selectedAttendance ? `Edit Shift Log #${selectedAttendance.id}` : "Log Employee Shift Attendance"}
        fields={fields}
        initialData={selectedAttendance}
      />
    </div>
  );
}