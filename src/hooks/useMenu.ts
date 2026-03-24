import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { menuAPI } from "@/lib/api";
import { MenuItem, Category } from "@/types";

export const MENU_KEYS = {
  all: ["menu"] as const,
  categories: () => [...MENU_KEYS.all, "categories"] as const,
  items: (params?: object) => [...MENU_KEYS.all, "items", params] as const,
  item: (id: number) => [...MENU_KEYS.all, "item", id] as const,
};

// ─── Categories ───────────────────────────────────────────────────────────────
export function useCategories() {
  return useQuery<Category[]>({
    queryKey: MENU_KEYS.categories(),
    queryFn: async () => {
      const { data } = await menuAPI.getCategories();
      return data.results ?? data;
    },
  });
}

// ─── Menu Items ───────────────────────────────────────────────────────────────
export function useMenuItems(params?: object) {
  return useQuery<MenuItem[]>({
    queryKey: MENU_KEYS.items(params),
    queryFn: async () => {
      const { data } = await menuAPI.getItems(params);
      return data.results ?? data;
    },
  });
}

export function useMenuItem(id: number) {
  return useQuery<MenuItem>({
    queryKey: MENU_KEYS.item(id),
    queryFn: async () => {
      const { data } = await menuAPI.getItem(id);
      return data;
    },
    enabled: !!id,
  });
}

// ─── Mutations ───────────────────────────────────────────────────────────────
export function useCreateMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) => menuAPI.createItem(formData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MENU_KEYS.items() }),
  });
}

export function useUpdateMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, formData }: { id: number; formData: FormData }) =>
      menuAPI.updateItem(id, formData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MENU_KEYS.all }),
  });
}

export function useDeleteMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => menuAPI.deleteItem(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MENU_KEYS.items() }),
  });
}

