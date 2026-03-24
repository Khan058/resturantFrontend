import { create } from "zustand";
import { CartItem, MenuItem } from "@/types";

interface CartStore {
  items: CartItem[];
  tableId: number | null;
  orderType: "dine_in" | "takeaway" | "delivery";
  notes: string;

  // Actions
  addItem: (menuItem: MenuItem, notes?: string) => void;
  removeItem: (menuItemId: number) => void;
  updateQuantity: (menuItemId: number, quantity: number) => void;
  setTableId: (id: number | null) => void;
  setOrderType: (type: "dine_in" | "takeaway" | "delivery") => void;
  setNotes: (notes: string) => void;
  clearCart: () => void;

  // Computed
  totalItems: () => number;
  subtotal: () => number;
  tax: () => number;
  total: () => number;
}

const TAX_RATE = 0.05; // 5%

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  tableId: null,
  orderType: "dine_in",
  notes: "",

  addItem: (menuItem, notes) => {
    const existing = get().items.find((i) => i.menu_item.id === menuItem.id);
    if (existing) {
      set((state) => ({
        items: state.items.map((i) =>
          i.menu_item.id === menuItem.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        ),
      }));
    } else {
      set((state) => ({
        items: [...state.items, { menu_item: menuItem, quantity: 1, notes }],
      }));
    }
  },

  removeItem: (menuItemId) => {
    set((state) => ({
      items: state.items.filter((i) => i.menu_item.id !== menuItemId),
    }));
  },

  updateQuantity: (menuItemId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(menuItemId);
      return;
    }
    set((state) => ({
      items: state.items.map((i) =>
        i.menu_item.id === menuItemId ? { ...i, quantity } : i
      ),
    }));
  },

  setTableId: (id) => set({ tableId: id }),
  setOrderType: (type) => set({ orderType: type }),
  setNotes: (notes) => set({ notes }),

  clearCart: () => set({ items: [], tableId: null, notes: "" }),

  totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

  subtotal: () =>
    get().items.reduce(
      (sum, i) => sum + i.menu_item.price * i.quantity,
      0
    ),

  tax: () => get().subtotal() * TAX_RATE,

  total: () => get().subtotal() + get().tax(),
}));

