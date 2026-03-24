import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ordersAPI } from "@/lib/api";
import { Order, OrderStatus } from "@/types";

export const ORDER_KEYS = {
  all: ["orders"] as const,
  list: (params?: object) => [...ORDER_KEYS.all, "list", params] as const,
  detail: (id: number) => [...ORDER_KEYS.all, "detail", id] as const,
};

export function useOrders(params?: object) {
  return useQuery<Order[]>({
    queryKey: ORDER_KEYS.list(params),
    queryFn: async () => {
      const { data } = await ordersAPI.getOrders(params);
      return data.results ?? data;
    },
    refetchInterval: 1000 * 30, // auto-refresh every 30 seconds
  });
}

export function useOrder(id: number) {
  return useQuery<Order>({
    queryKey: ORDER_KEYS.detail(id),
    queryFn: async () => {
      const { data } = await ordersAPI.getOrder(id);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderData: object) => ordersAPI.createOrder(orderData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ORDER_KEYS.all }),
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
      ordersAPI.updateOrderStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ORDER_KEYS.all }),
  });
}

