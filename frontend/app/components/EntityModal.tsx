"use client";

import React, { useState, useEffect } from "react";
import { X } from "lucide-react";

export interface FormField {
  key: string;
  label: string;
  type: "text" | "number" | "email" | "select" | "date" | "time" | "datetime-local";
  required?: boolean;
  placeholder?: string;
  options?: Array<{ value: any; label: string }>;
  disabled?: boolean;
}

interface EntityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  title: string;
  fields: FormField[];
  initialData?: any;
}

export default function EntityModal({
  isOpen,
  onClose,
  onSave,
  title,
  fields,
  initialData = null,
}: EntityModalProps) {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialData) {
      // Pre-fill existing data
      const data: Record<string, any> = {};
      fields.forEach((field) => {
        let val = initialData[field.key];
        // Handle dates: convert to YYYY-MM-DD
        if (field.type === "date" && val) {
          val = new Date(val).toISOString().split("T")[0];
        }
        data[field.key] = val ?? "";
      });
      setFormData(data);
    } else {
      // Clear data for create mode
      const data: Record<string, any> = {};
      fields.forEach((field) => {
        data[field.key] = "";
      });
      setFormData(data);
    }
    setErrors({});
  }, [initialData, fields, isOpen]);

  // Recalculate total amount for orders dynamically if quantity or unit_price changes
  useEffect(() => {
    if (title.toLowerCase().includes("order") && formData.quantity && formData.unit_price) {
      const total = parseFloat(formData.quantity) * parseFloat(formData.unit_price);
      if (!isNaN(total) && formData.total_amount !== total) {
        setFormData((prev) => ({ ...prev, total_amount: total }));
      }
    }
  }, [formData.quantity, formData.unit_price, title]);

  if (!isOpen) return null;

  const handleChange = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate inputs
    const newErrors: Record<string, string> = {};
    fields.forEach((field) => {
      if (field.required && !formData[field.key]) {
        newErrors[field.key] = `${field.label} is required`;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Format fields before sending
    const cleanedPayload = { ...formData };
    fields.forEach((field) => {
      if (field.type === "number") {
        cleanedPayload[field.key] = Number(cleanedPayload[field.key]);
      }
    });

    onSave(cleanedPayload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>

      {/* Modal Card */}
      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-xl border overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-bold text-slate-800">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-4 max-h-[70vh] overflow-y-auto space-y-4">
          {fields.map((field) => {
            const hasError = !!errors[field.key];
            return (
              <div key={field.key} className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">
                  {field.label} {field.required && <span className="text-red-500">*</span>}
                </label>
                
                {field.type === "select" ? (
                  <select
                    value={formData[field.key] ?? ""}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    disabled={field.disabled}
                    className={`w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition-all ${
                      hasError
                        ? "border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500/50"
                        : "border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50"
                    }`}
                  >
                    <option value="">Select option</option>
                    {field.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type}
                    value={formData[field.key] ?? ""}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    disabled={field.disabled}
                    placeholder={field.placeholder ?? `Enter ${field.label.toLowerCase()}`}
                    className={`w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition-all ${
                      hasError
                        ? "border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500/50"
                        : "border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50"
                    }`}
                  />
                )}
                
                {hasError && (
                  <span className="text-xs text-red-500 font-medium">{errors[field.key]}</span>
                )}
              </div>
            );
          })}
        </form>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 border-t px-6 py-4 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold px-4 py-2 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2 transition-colors shadow-sm"
          >
            {initialData ? "Save Changes" : "Create Record"}
          </button>
        </div>
      </div>
    </div>
  );
}
