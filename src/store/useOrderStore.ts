import { create } from "zustand";
import { Order, OrderStatus } from "@/types";

interface OrderStore {
  orders: Order[];
  activeOrderId: number | null;

  setOrders: (orders: Order[]) => void;
  updateOrderStatus: (orderId: number, status: OrderStatus) => void;
  setActiveOrder: (id: number | null) => void;

  // Filtered views
  pendingOrders: () => Order[];
  cookingOrders: () => Order[];
  readyOrders: () => Order[];
}

export const useOrderStore = create<OrderStore>((set, get) => ({
  orders: [],
  activeOrderId: null,

  setOrders: (orders) => set({ orders }),

  updateOrderStatus: (orderId, status) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, status } : o
      ),
    }));
  },

  setActiveOrder: (id) => set({ activeOrderId: id }),

  pendingOrders: () =>
    get().orders.filter((o) => o.status === "pending" || o.status === "confirmed"),

  cookingOrders: () =>
    get().orders.filter((o) => o.status === "cooking"),

  readyOrders: () =>
    get().orders.filter((o) => o.status === "ready"),
}));

