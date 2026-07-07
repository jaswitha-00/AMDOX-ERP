import axios from "axios";

// Standard Axios instance
const axiosInstance = axios.create({
  baseURL: "http://localhost:3001",
  timeout: 5000,
});

// Seed data generators
const SEED_DATA: Record<string, any[]> = {
  users: [
    { id: 1, name: "John Doe", email: "john@amdox.com", role_id: 1, status: "Active" },
    { id: 2, name: "Jane Smith", email: "jane@amdox.com", role_id: 2, status: "Active" },
    { id: 3, name: "Bob Johnson", email: "bob@amdox.com", role_id: 3, status: "Active" },
    { id: 4, name: "Alice Brown", email: "alice@amdox.com", role_id: 3, status: "Inactive" },
  ],
  employees: [
    { id: 1, user_id: 1, employee_code: "EMP-001", department_id: 1, joining_date: "2024-01-15", status: "Active" },
    { id: 2, user_id: 2, employee_code: "EMP-002", department_id: 2, joining_date: "2023-06-01", status: "Active" },
    { id: 3, user_id: 3, employee_code: "EMP-003", department_id: 3, joining_date: "2025-02-10", status: "Active" },
    { id: 4, user_id: 4, employee_code: "EMP-004", department_id: 4, joining_date: "2024-11-01", status: "On Leave" },
  ],
  attendance: [
    { id: 1, employee_id: 1, date: "2026-06-10", check_in: "09:00:00", check_out: "17:00:00", status: "Present" },
    { id: 2, employee_id: 2, date: "2026-06-10", check_in: "08:55:00", check_out: "17:05:00", status: "Present" },
    { id: 3, employee_id: 3, date: "2026-06-10", check_in: "09:30:00", check_out: "17:00:00", status: "Late" },
    { id: 4, employee_id: 1, date: "2026-06-11", check_in: "09:02:00", check_out: "--:--:--", status: "Present" },
    { id: 5, employee_id: 2, date: "2026-06-11", check_in: "08:45:00", check_out: "--:--:--", status: "Present" },
    { id: 6, employee_id: 4, date: "2026-06-11", check_in: "--:--:--", check_out: "--:--:--", status: "Absent" },
  ],
  payroll: [
    { id: 1, employee_salary_id: 1, bonus: 500, deductions: 100, net_salary: 4500, payment_status: "Paid", pay_period_start: "2026-05-01", pay_period_end: "2026-05-31" },
    { id: 2, employee_salary_id: 2, bonus: 300, deductions: 150, net_salary: 3850, payment_status: "Paid", pay_period_start: "2026-05-01", pay_period_end: "2026-05-31" },
    { id: 3, employee_salary_id: 3, bonus: 0, deductions: 50, net_salary: 2950, payment_status: "Pending", pay_period_start: "2026-05-01", pay_period_end: "2026-05-31" },
  ],
  products: [
    { id: 1, product_name: "AMD Ryzen 9 Processor", price: 549.99, supplier_id: 1, category: "Hardware", created_at: "2026-01-10", updated_at: "2026-01-10" },
    { id: 2, product_name: "UltraWide 34in Monitor", price: 399.99, supplier_id: 2, category: "Monitors", created_at: "2026-02-15", updated_at: "2026-02-15" },
    { id: 3, product_name: "Ergonomic Office Chair", price: 249.50, supplier_id: 3, category: "Furniture", created_at: "2026-03-20", updated_at: "2026-03-20" },
    { id: 4, product_name: "Wireless Mechanical Keyboard", price: 129.99, supplier_id: 1, category: "Accessories", created_at: "2026-04-05", updated_at: "2026-04-05" },
    { id: 5, product_name: "USB-C Hub Multiport", price: 49.99, supplier_id: 4, category: "Accessories", created_at: "2026-04-12", updated_at: "2026-04-12" },
  ],
  inventory: [
    { id: 1, product_id: 1, stock_quantity: 45, warehouse_location: "Aisle A1", low_stock_threshold: 10, created_at: "2026-01-10", updated_at: "2026-06-11" },
    { id: 2, product_id: 2, stock_quantity: 8, warehouse_location: "Aisle B3", low_stock_threshold: 15, created_at: "2026-02-15", updated_at: "2026-06-11" },
    { id: 3, product_id: 3, stock_quantity: 20, warehouse_location: "Aisle F2", low_stock_threshold: 5, created_at: "2026-03-20", updated_at: "2026-06-11" },
    { id: 4, product_id: 4, stock_quantity: 65, warehouse_location: "Aisle A4", low_stock_threshold: 20, created_at: "2026-04-05", updated_at: "2026-06-11" },
    { id: 5, product_id: 5, stock_quantity: 3, warehouse_location: "Aisle C1", low_stock_threshold: 10, created_at: "2026-04-12", updated_at: "2026-06-11" },
  ],
  suppliers: [
    { id: 1, name: "AMD Global Distribution", email: "sales@amd.com", phone: "+1-800-555-0199", address: "Santa Clara, CA", created_at: "2026-01-01", updated_at: "2026-01-01" },
    { id: 2, name: "VisionTech Displays", email: "info@visiontech.com", phone: "+1-800-555-0211", address: "Austin, TX", created_at: "2026-01-02", updated_at: "2026-01-02" },
    { id: 3, name: "Comfort Ergonomics Corp", email: "orders@comfortchair.com", phone: "+1-800-555-0322", address: "Grand Rapids, MI", created_at: "2026-01-03", updated_at: "2026-01-03" },
    { id: 4, name: "LogisticsPro Connect", email: "contact@logisticspro.com", phone: "+1-800-555-0455", address: "Chicago, IL", created_at: "2026-01-04", updated_at: "2026-01-04" },
  ],
  orders: [
    { id: 1, employee_id: 1, product_id: 1, quantity: 5, unit_price: 549.99, total_amount: 2749.95, order_date: "2026-06-01T10:00:00.000Z", status: "Completed", created_at: "2026-06-01", updated_at: "2026-06-01" },
    { id: 2, employee_id: 3, product_id: 2, quantity: 2, unit_price: 399.99, total_amount: 799.98, order_date: "2026-06-03T14:30:00.000Z", status: "Completed", created_at: "2026-06-03", updated_at: "2026-06-03" },
    { id: 3, employee_id: 3, product_id: 5, quantity: 10, unit_price: 49.99, total_amount: 499.90, order_date: "2026-06-05T09:15:00.000Z", status: "Pending", created_at: "2026-06-05", updated_at: "2026-06-05" },
    { id: 4, employee_id: 2, product_id: 3, quantity: 1, unit_price: 249.50, total_amount: 249.50, order_date: "2026-06-08T11:00:00.000Z", status: "Completed", created_at: "2026-06-08", updated_at: "2026-06-08" },
    { id: 5, employee_id: 1, product_id: 4, quantity: 3, unit_price: 129.99, total_amount: 389.97, order_date: "2026-06-10T16:45:00.000Z", status: "Cancelled", created_at: "2026-06-10", updated_at: "2026-06-10" },
  ],
  transactions: [
    { id: 1, employee_id: 1, order_id: 1, amount: 2749.95, transaction_type: "Income", transaction_date: "2026-06-01T10:05:00.000Z", created_at: "2026-06-01", updated_at: "2026-06-01" },
    { id: 2, employee_id: 3, order_id: 2, amount: 799.98, transaction_type: "Income", transaction_date: "2026-06-03T14:35:00.000Z", created_at: "2026-06-03", updated_at: "2026-06-03" },
    { id: 3, employee_id: 2, order_id: 4, amount: 249.50, transaction_type: "Income", transaction_date: "2026-06-08T11:05:00.000Z", created_at: "2026-06-08", updated_at: "2026-06-08" },
    { id: 4, employee_id: 2, order_id: 0, amount: 4500.00, transaction_type: "Expense", transaction_date: "2026-05-31T23:59:00.000Z", created_at: "2026-05-31", updated_at: "2026-05-31" },
    { id: 5, employee_id: 1, order_id: 0, amount: 3850.00, transaction_type: "Expense", transaction_date: "2026-05-31T23:59:00.000Z", created_at: "2026-05-31", updated_at: "2026-05-31" },
  ],
  forecasts: [
    { id: 1, product_id: 1, generated_at: "2026-06-11T11:00:00.000Z", predicted_demand: 55, confidence_score: 0.92, model_used: "Prophet v1.4" },
    { id: 2, product_id: 2, generated_at: "2026-06-11T11:00:00.000Z", predicted_demand: 12, confidence_score: 0.88, model_used: "ARIMA (1,1,0)" },
    { id: 3, product_id: 3, generated_at: "2026-06-11T11:00:00.000Z", predicted_demand: 18, confidence_score: 0.85, model_used: "LSTM Neural" },
    { id: 4, product_id: 4, generated_at: "2026-06-11T11:00:00.000Z", predicted_demand: 80, confidence_score: 0.94, model_used: "Prophet v1.4" },
    { id: 5, product_id: 5, generated_at: "2026-06-11T11:00:00.000Z", predicted_demand: 15, confidence_score: 0.79, model_used: "XGBoost Regressor" },
  ],
};

// Initialize local storage database
const initMockDB = () => {
  if (typeof window === "undefined") return;
  Object.keys(SEED_DATA).forEach((key) => {
    if (!localStorage.getItem(`amdox_${key}`)) {
      localStorage.setItem(`amdox_${key}`, JSON.stringify(SEED_DATA[key]));
    }
  });
};

initMockDB();

// Mock database operations helper
const mockDB = {
  get: (resource: string) => {
    initMockDB();
    const data = localStorage.getItem(`amdox_${resource}`);
    return data ? JSON.parse(data) : [];
  },
  getOne: (resource: string, id: number) => {
    const list = mockDB.get(resource);
    return list.find((item: any) => item.id === id);
  },
  save: (resource: string, data: any[]) => {
    localStorage.setItem(`amdox_${resource}`, JSON.stringify(data));
  },
  create: (resource: string, payload: any) => {
    const list = mockDB.get(resource);
    const nextId = list.reduce((max: number, item: any) => (item.id > max ? item.id : max), 0) + 1;
    const newRecord = { ...payload, id: nextId };
    
    // Add timestamps if appropriate
    if (["products", "inventory", "suppliers", "orders", "transactions"].includes(resource)) {
      const nowStr = new Date().toISOString().split("T")[0];
      newRecord.created_at = nowStr;
      newRecord.updated_at = nowStr;
    }
    
    list.push(newRecord);
    mockDB.save(resource, list);
    return newRecord;
  },
  update: (resource: string, id: number, payload: any) => {
    const list = mockDB.get(resource);
    const index = list.findIndex((item: any) => item.id === id);
    if (index === -1) throw new Error("Record not found");
    
    const updatedRecord = { ...list[index], ...payload };
    if (["products", "inventory", "suppliers", "orders", "transactions"].includes(resource)) {
      updatedRecord.updated_at = new Date().toISOString().split("T")[0];
    }
    
    list[index] = updatedRecord;
    mockDB.save(resource, list);
    return updatedRecord;
  },
  delete: (resource: string, id: number) => {
    const list = mockDB.get(resource);
    const filtered = list.filter((item: any) => item.id !== id);
    mockDB.save(resource, filtered);
    return { success: true };
  },
};

// Track connection status
let isMocking = false;

export const setMockMode = (mode: boolean) => {
  isMocking = mode;
  if (typeof window !== "undefined") {
    localStorage.setItem("amdox_mock_mode", mode ? "true" : "false");
    window.dispatchEvent(new Event("amdox_connection_change"));
  }
};

export const getMockMode = (): boolean => {
  return false;
};

// Main API wrapper
const api = {
  // Generic handler to try API and fallback
  request: async (method: string, url: string, data?: any) => {
    const parts = url.replace(/^\//, "").split("/");
    const resource = parts[0];
    const id = parts[1] ? parseInt(parts[1], 10) : null;

    // If explicit mock mode is set, run immediately from local storage
    if (false) {
      return executeMock(method, resource, id, data);
    }

    try {
      // Try backend call
      let response;
      if (method === "GET") {
        response = await axiosInstance.get(url);
      } else if (method === "POST") {
        response = await axiosInstance.post(url, data);
      } else if (method === "PATCH") {
        response = await axiosInstance.patch(url, data);
      } else if (method === "DELETE") {
        response = await axiosInstance.delete(url);
      } else {
        throw new Error("Method not supported");
      }
      return response;
    } catch (error: any) {
        console.error(error);
        throw error;
      }
  },

  get: (url: string) => api.request("GET", url),
  post: (url: string, data: any) => api.request("POST", url, data),
  patch: (url: string, data: any) => api.request("PATCH", url, data),
  delete: (url: string) => api.request("DELETE", url),
  
  isMock: () => getMockMode(),
  toggleMock: () => setMockMode(!getMockMode()),
};

// Execute operations on the mock local database
function executeMock(method: string, resource: string, id: number | null, data?: any) {
  if (!SEED_DATA[resource]) {
    // If not a recognized database collection, return generic success
    return { data: { message: "Mock resource success" }, status: 200 };
  }

  let resultData;
  if (method === "GET") {
    if (id !== null) {
      resultData = mockDB.getOne(resource, id);
    } else {
      resultData = mockDB.get(resource);
    }
  } else if (method === "POST") {
    resultData = mockDB.create(resource, data);
  } else if (method === "PATCH") {
    if (id === null) throw new Error("ID required for patch");
    resultData = mockDB.update(resource, id, data);
  } else if (method === "DELETE") {
    if (id === null) throw new Error("ID required for delete");
    resultData = mockDB.delete(resource, id);
  }

  return {
    data: resultData,
    status: 200,
    headers: {},
    config: {},
    statusText: "OK",
  };
}

export default api;