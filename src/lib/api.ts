import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ─── Request Interceptor: attach JWT access token ────────────────────────────
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor: auto-refresh token on 401 ─────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem("refresh_token");
        const { data } = await axios.post(
          `${API_URL}/token/refresh/`,
          { refresh: refreshToken }
        );
        localStorage.setItem("access_token", data.access);
        originalRequest.headers.Authorization = `Bearer ${data.access}`;
        return api(originalRequest);
      } catch {
        // Refresh failed — clear tokens and redirect to login
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

// ─── API Service Functions ────────────────────────────────────────────────────

// Auth
export const authAPI = {
  login: (username: string, password: string) =>
    api.post("/token/", { username, password }),
  refreshToken: (refresh: string) =>
    api.post("/token/refresh/", { refresh }),
};

// Menu
export const menuAPI = {
  getCategories: () => api.get("/menu/categories/"),
  getItems: (params?: object) => api.get("/menu/items/", { params }),
  getItem: (id: number) => api.get(`/menu/items/${id}/`),
  createItem: (data: FormData) =>
    api.post("/menu/items/", data, { headers: { "Content-Type": "multipart/form-data" } }),
  updateItem: (id: number, data: FormData) =>
    api.patch(`/menu/items/${id}/`, data, { headers: { "Content-Type": "multipart/form-data" } }),
  deleteItem: (id: number) => api.delete(`/menu/items/${id}/`),
};

// Orders
export const ordersAPI = {
  getOrders: (params?: object) => api.get("/orders/", { params }),
  getOrder: (id: number) => api.get(`/orders/${id}/`),
  createOrder: (data: object) => api.post("/orders/", data),
  updateOrderStatus: (id: number, status: string) =>
    api.patch(`/orders/${id}/`, { status }),
  deleteOrder: (id: number) => api.delete(`/orders/${id}/`),
};

// Tables
export const tablesAPI = {
  getTables: () => api.get("/tables/"),
  getTable: (id: number) => api.get(`/tables/${id}/`),
  updateTableStatus: (id: number, status: string) =>
    api.patch(`/tables/${id}/`, { status }),
};

// Inventory
export const inventoryAPI = {
  getItems: () => api.get("/inventory/"),
  updateItem: (id: number, data: object) => api.patch(`/inventory/${id}/`, data),
};

// Analytics
export const analyticsAPI = {
  getDailySummary: () => api.get("/analytics/daily/"),
  getWeeklySales: () => api.get("/analytics/weekly/"),
  getTopItems: () => api.get("/analytics/top-items/"),
};

export default api;

