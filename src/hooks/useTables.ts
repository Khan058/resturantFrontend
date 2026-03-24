import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { tablesAPI } from "@/lib/api";
import { Table, TableStatus } from "@/types";

export const TABLE_KEYS = {
  all: ["tables"] as const,
  list: () => [...TABLE_KEYS.all, "list"] as const,
};

export function useTables() {
  return useQuery<Table[]>({
    queryKey: TABLE_KEYS.list(),
    queryFn: async () => {
      const { data } = await tablesAPI.getTables();
      return data.results ?? data;
    },
    refetchInterval: 1000 * 15, // refresh every 15 seconds
  });
}

export function useUpdateTableStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: TableStatus }) =>
      tablesAPI.updateTableStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TABLE_KEYS.all }),
  });
}

