// ─── User & Auth ────────────────────────────────────────────────────────────
export type UserRole = "admin" | "waiter" | "chef" | "cashier";

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

// ─── Menu ────────────────────────────────────────────────────────────────────
export interface Category {
  id: number;
  name: string;
  description: string;
  image?: string;
}

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: Category;
  image?: string;
  is_available: boolean;
  preparation_time: number; // minutes
}

// ─── Tables ──────────────────────────────────────────────────────────────────
export type TableStatus = "available" | "occupied" | "reserved" | "cleaning";

export interface Table {
  id: number;
  number: number;
  capacity: number;
  status: TableStatus;
  location?: string;
}

// ─── Orders ──────────────────────────────────────────────────────────────────
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "cooking"
  | "ready"
  | "served"
  | "paid"
  | "cancelled";

export type OrderType = "dine_in" | "takeaway" | "delivery";

export interface OrderItem {
  id: number;
  menu_item: MenuItem;
  quantity: number;
  unit_price: number;
  total_price: number;
  notes?: string;
}

export interface Order {
  id: number;
  order_number: string;
  table?: Table;
  waiter?: User;
  status: OrderStatus;
  order_type: OrderType;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// ─── Inventory ───────────────────────────────────────────────────────────────
export interface InventoryItem {
  id: number;
  name: string;
  quantity: number;
  unit: string;
  min_threshold: number;
  cost_per_unit: number;
  is_low_stock: boolean;
}

// ─── API Responses ───────────────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// ─── Cart (POS) ───────────────────────────────────────────────────────────────
export interface CartItem {
  menu_item: MenuItem;
  quantity: number;
  notes?: string;
}

