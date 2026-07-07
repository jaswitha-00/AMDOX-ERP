"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, Search, Wifi, WifiOff, RefreshCw, User } from "lucide-react";
import api, { getMockMode } from "../services/api";

export default function Navbar() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isMock, setIsMock] = useState(false);
  const [lowStockAlerts, setLowStockAlerts] = useState<string[]>([]);
  const [showAlertDropdown, setShowAlertDropdown] = useState(false);

  // Parse path for breadcrumbs
  const getPageTitle = () => {
    if (pathname === "/") return "Dashboard Overview";
    const segment = pathname.split("/")[1];
    return segment.charAt(0).toUpperCase() + segment.slice(1);
  };

  const handleToggleMock = () => {
    api.toggleMock();
    setIsMock(api.isMock());
  };

  useEffect(() => {
    setMounted(true);
    setIsMock(api.isMock());

    // Listen for custom API mode change events
    const handleConnectionChange = () => {
      setIsMock(api.isMock());
      fetchAlerts();
    };

    window.addEventListener("amdox_connection_change", handleConnectionChange);

    // Initial alert fetch
    fetchAlerts();

    return () => {
      window.removeEventListener("amdox_connection_change", handleConnectionChange);
    };
  }, []);

  const fetchAlerts = async () => {
    try {
      // Fetch products and inventory to calculate low stock
      const prodRes = await api.get("/products");
      const invRes = await api.get("/inventory");
      
      const products = Array.isArray(prodRes.data) ? prodRes.data : [];
      const inventory = Array.isArray(invRes.data) ? invRes.data : [];
      
      const alerts: string[] = [];
      inventory.forEach((inv: any) => {
        if (inv.stock_quantity <= inv.low_stock_threshold) {
          const prod = products.find((p: any) => p.id === inv.product_id);
          const name = prod ? prod.product_name : `Product #${inv.product_id}`;
          alerts.push(`${name} is low on stock (${inv.stock_quantity} remaining)`);
        }
      });
      setLowStockAlerts(alerts);
    } catch (e) {
      console.error("Error fetching alerts:", e);
    }
  };

  if (!mounted) return null;

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b bg-white px-6 shadow-sm">
      {/* Page Title / Breadcrumbs */}
      <div className="flex items-center gap-2">
        <span className="text-slate-400 text-sm font-medium">AMDOX ERP</span>
        <span className="text-slate-300 text-sm">/</span>
        <h1 className="text-lg font-semibold text-slate-800">{getPageTitle()}</h1>
      </div>

      {/* Search Bar - aesthetic */}
      <div className="hidden md:flex items-center gap-2 max-w-sm w-full bg-slate-50 border rounded-lg px-3 py-1.5 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
        <Search size={16} className="text-slate-400" />
        <input
          type="text"
          placeholder="Search ERP modules, orders..."
          className="bg-transparent text-sm w-full outline-none text-slate-700 placeholder-slate-400"
        />
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-4">
        {/* API Connection Indicator */}
        <button
          onClick={handleToggleMock}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
            isMock
              ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
              : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
          }`}
          title={isMock ? "Click to connect to Local API Server (Port 3001)" : "Click to use Local Storage Database"}
        >
          {isMock ? (
            <>
              <WifiOff size={13} className="text-amber-500" />
              <span>Offline (Mock Mode)</span>
            </>
          ) : (
            <>
              <Wifi size={13} className="text-emerald-500" />
              <span>Online (Local Server)</span>
            </>
          )}
          <RefreshCw size={11} className="ml-0.5 opacity-60 hover:opacity-100 animate-spin-slow" />
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowAlertDropdown(!showAlertDropdown)}
            className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
            aria-label="View notifications"
          >
            <Bell size={20} />
            {lowStockAlerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            )}
          </button>

          {/* Alert Dropdown */}
          {showAlertDropdown && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border bg-white py-2 shadow-lg ring-1 ring-black/5 z-50">
              <div className="px-4 py-2 border-b">
                <h3 className="font-semibold text-slate-800 text-sm">System Alerts</h3>
              </div>
              <div className="max-h-60 overflow-y-auto px-2 py-1">
                {lowStockAlerts.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-4">No critical stock warnings.</p>
                ) : (
                  lowStockAlerts.map((alert, i) => (
                    <div
                      key={i}
                      className="p-2 border-b last:border-0 hover:bg-slate-50 rounded text-xs text-red-600 font-medium"
                    >
                      ⚠️ {alert}
                    </div>
                  ))
                )}
              </div>
              <div className="border-t px-4 py-1.5 text-center">
                <button
                  onClick={() => {
                    fetchAlerts();
                    setShowAlertDropdown(false);
                  }}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
                >
                  Refresh Alerts
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar */}
        <div className="flex items-center gap-2 border-l pl-4">
          <div className="h-9 w-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold border border-indigo-200">
            <User size={18} />
          </div>
          <div className="hidden lg:flex flex-col text-left">
            <span className="text-sm font-semibold text-slate-800 leading-tight">Admin User</span>
            <span className="text-xs text-slate-400">AMDOX Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}
