"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Clock,
  DollarSign,
  Package,
  Archive,
  Truck,
  ShoppingCart,
  Receipt,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Menu,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Users", href: "/users", icon: Users },
  { label: "Employees", href: "/employees", icon: Briefcase },
  { label: "Attendance", href: "/attendance", icon: Clock },
  { label: "Payroll", href: "/payroll", icon: DollarSign },
  { label: "Products", href: "/products", icon: Package },
  { label: "Inventory", href: "/inventory", icon: Archive },
  { label: "Suppliers", href: "/suppliers", icon: Truck },
  { label: "Orders", href: "/orders", icon: ShoppingCart },
  { label: "Transactions", href: "/transactions", icon: Receipt },
  { label: "Forecasts", href: "/forecasts", icon: TrendingUp },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Auto collapse sidebar on smaller screens
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (!mounted) return null;

  return (
    <aside
      className={`sticky top-0 z-30 h-screen border-r bg-slate-900 text-slate-100 transition-all duration-300 flex flex-col flex-shrink-0 ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-800">
        {!isCollapsed && (
          <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-white">
            <div className="h-8 w-8 rounded bg-indigo-600 flex items-center justify-center text-white">
              A
            </div>
            <span>AMDOX <span className="text-indigo-400">ERP</span></span>
          </Link>
        )}
        {isCollapsed && (
          <Link href="/" className="mx-auto h-8 w-8 rounded bg-indigo-600 flex items-center justify-center font-bold text-white text-lg">
            A
          </Link>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          aria-label="Toggle Sidebar"
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/20"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
              }`}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon size={20} className={isActive ? "text-white" : "text-slate-400 group-hover:text-white"} />
              {!isCollapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer / Info */}
      <div className="p-4 border-t border-slate-800 text-center text-xs text-slate-500">
        {!isCollapsed ? (
          <div>
            <p className="font-semibold text-slate-400">AMDOX Enterprise</p>
            <p className="mt-0.5">v1.0.0 Stable</p>
          </div>
        ) : (
          <span>v1.0</span>
        )}
      </div>
    </aside>
  );
}
