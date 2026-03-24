"use client";

import { useTables, useUpdateTableStatus } from "@/hooks/useTables";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Table2 } from "lucide-react";
import { TableStatus } from "@/types";

const STATUS_STYLES: Record<TableStatus, string> = {
  available: "border-green-400 bg-green-50 text-green-800",
  occupied:  "border-red-400 bg-red-50 text-red-800",
  reserved:  "border-blue-400 bg-blue-50 text-blue-800",
  cleaning:  "border-yellow-400 bg-yellow-50 text-yellow-800",
};

export default function TablesPage() {
  const { data: tables, isLoading } = useTables();
  const { mutate: updateStatus } = useUpdateTableStatus();

  const handleStatusChange = (id: number, status: TableStatus) => {
    updateStatus(
      { id, status },
      {
        onSuccess: () => toast.success("Table status updated"),
        onError: () => toast.error("Failed to update table"),
      }
    );
  };

  const summary = {
    available: tables?.filter((t) => t.status === "available").length ?? 0,
    occupied:  tables?.filter((t) => t.status === "occupied").length ?? 0,
    reserved:  tables?.filter((t) => t.status === "reserved").length ?? 0,
    cleaning:  tables?.filter((t) => t.status === "cleaning").length ?? 0,
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Table Management</h1>
        <p className="text-gray-500 text-sm mt-1">Monitor and update table status</p>
      </div>

      {/* Summary Row */}
      <div className="flex gap-4 flex-wrap">
        {Object.entries(summary).map(([status, count]) => (
          <div key={status} className={`px-4 py-2 rounded-lg border-2 text-sm font-medium capitalize ${STATUS_STYLES[status as TableStatus]}`}>
            {count} {status}
          </div>
        ))}
      </div>

      {/* Tables Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...Array(12)].map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      ) : tables?.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Table2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No tables found</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {tables?.map((table) => (
            <div
              key={table.id}
              className={`rounded-xl border-2 p-4 flex flex-col gap-3 ${STATUS_STYLES[table.status]}`}
            >
              <div className="text-center">
                <p className="text-lg font-bold">Table {table.number}</p>
                <p className="text-xs opacity-70">{table.capacity} seats</p>
                {table.location && <p className="text-xs opacity-60">{table.location}</p>}
              </div>
              <Badge className={`text-center justify-center capitalize ${STATUS_STYLES[table.status]}`}>
                {table.status}
              </Badge>
              <Select
                value={table.status}
                onValueChange={(val: string | null) => val && handleStatusChange(table.id, val as TableStatus)}
              >
                <SelectTrigger className="h-7 text-xs bg-white/70">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="occupied">Occupied</SelectItem>
                  <SelectItem value="reserved">Reserved</SelectItem>
                  <SelectItem value="cleaning">Cleaning</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

