"use client";

import { useEffect, useState } from "react";
import api from "../services/api";
import DataTable, { Column } from "../components/DataTable";
import EntityModal, { FormField } from "../components/EntityModal";

interface Payroll {
  id: number;
  employee_salary_id: number;
  bonus: number;
  deductions: number;
  net_salary: number;
  payment_status: string;
  pay_period_start: string;
  pay_period_end: string;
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

export default function PayrollPage() {
  const [payrollList, setPayrollList] = useState<Payroll[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState<Payroll | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [payrollRes, empRes, usersRes] = await Promise.all([
        api.get("/payroll"),
        api.get("/employees"),
        api.get("/users"),
      ]);
      setPayrollList(Array.isArray(payrollRes.data) ? payrollRes.data : []);
      setEmployees(Array.isArray(empRes.data) ? empRes.data : []);
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
    } catch (err: any) {
      setError(err.message || "Failed to load payroll details.");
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
    setSelectedPayroll(null);
    setIsModalOpen(true);
  };

  const handleEdit = (record: Payroll) => {
    setSelectedPayroll(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (record: Payroll) => {
    if (confirm(`Are you sure you want to delete payroll record #${record.id}?`)) {
      try {
        await api.delete(`/payroll/${record.id}`);
        loadData();
      } catch (err: any) {
        alert(`Failed to delete payroll record: ${err.message}`);
      }
    }
  };

  const handleSave = async (payload: any) => {
    try {
      if (selectedPayroll) {
        await api.patch(`/payroll/${selectedPayroll.id}`, payload);
      } else {
        await api.post("/payroll", payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      alert(`Error saving payroll: ${err.message}`);
    }
  };

  const columns: Column<Payroll>[] = [
    { key: "id", label: "Payslip ID", sortable: true },
    {
      key: "employee_salary_id",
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
      key: "bonus",
      label: "Bonus",
      sortable: true,
      render: (val) => `$${parseFloat(val || 0).toFixed(2)}`,
    },
    {
      key: "deductions",
      label: "Deductions",
      sortable: true,
      render: (val) => `$${parseFloat(val || 0).toFixed(2)}`,
    },
    {
      key: "net_salary",
      label: "Net Salary Paid",
      sortable: true,
      render: (val) => (
        <span className="font-bold text-slate-800">
          ${parseFloat(val || 0).toFixed(2)}
        </span>
      ),
    },
    {
      key: "pay_period_start",
      label: "Pay Period",
      sortable: true,
      render: (_, record) => {
        const start = record.pay_period_start ? new Date(record.pay_period_start).toLocaleDateString() : "N/A";
        const end = record.pay_period_end ? new Date(record.pay_period_end).toLocaleDateString() : "N/A";
        return <span className="text-xs text-slate-600 font-medium">{start} - {end}</span>;
      },
    },
    {
      key: "payment_status",
      label: "Payment Status",
      sortable: true,
      render: (status) => {
        let theme = "bg-slate-100 text-slate-600";
        if (status === "Paid") theme = "bg-emerald-50 text-emerald-700";
        if (status === "Pending") theme = "bg-amber-50 text-amber-700";
        if (status === "Failed") theme = "bg-rose-50 text-rose-700";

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
      key: "employee_salary_id",
      label: "Employee Reference",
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
    { key: "bonus", label: "Bonus Amount ($)", type: "number", required: true, placeholder: "e.g. 500" },
    { key: "deductions", label: "Deductions ($)", type: "number", required: true, placeholder: "e.g. 100" },
    { key: "net_salary", label: "Net Salary ($)", type: "number", required: true, placeholder: "e.g. 3500" },
    { key: "pay_period_start", label: "Period Start Date", type: "date", required: true },
    { key: "pay_period_end", label: "Period End Date", type: "date", required: true },
    {
      key: "payment_status",
      label: "Disbursement Status",
      type: "select",
      required: true,
      options: [
        { value: "Paid", label: "Paid" },
        { value: "Pending", label: "Pending" },
        { value: "Failed", label: "Failed" },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Payroll Disbursements</h1>
        <p className="text-sm text-slate-500 mt-0.5 font-medium">Record payroll periods, calculate employee payouts, bonuses, and tax deductions.</p>
      </div>

      <DataTable
        title="Payslip Registry"
        data={payrollList}
        columns={columns}
        searchPlaceholder="Filter payslips..."
        loading={loading}
        error={error}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        addLabel="Process Payslip"
      />

      <EntityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        title={selectedPayroll ? `Modify Payslip #${selectedPayroll.id}` : "Process New Employee Payslip"}
        fields={fields}
        initialData={selectedPayroll}
      />
    </div>
  );
}