"use client";

import { useQuery } from "@tanstack/react-query";
import { inventoryAPI } from "@/lib/api";
import { InventoryItem } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, AlertTriangle } from "lucide-react";

export default function InventoryPage() {
  const { data: items, isLoading } = useQuery<InventoryItem[]>({
    queryKey: ["inventory"],
    queryFn: async () => {
      const { data } = await inventoryAPI.getItems();
      return data.results ?? data;
    },
  });

  const lowStockItems = items?.filter((i) => i.is_low_stock) ?? [];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
        <p className="text-gray-500 text-sm mt-1">Track stock levels and supplies</p>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
          <p className="text-red-700 text-sm font-medium">
            {lowStockItems.length} item(s) are running low:{" "}
            {lowStockItems.map((i) => i.name).join(", ")}
          </p>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      ) : items?.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No inventory items found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items?.map((item) => (
            <Card key={item.id} className={item.is_low_stock ? "border-red-300" : ""}>
              <CardContent className="pt-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {item.quantity} {item.unit} in stock
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Min threshold: {item.min_threshold} {item.unit}
                    </p>
                    <p className="text-xs text-gray-400">
                      Cost: ${item.cost_per_unit.toFixed(2)} / {item.unit}
                    </p>
                  </div>
                  <Badge className={item.is_low_stock ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}>
                    {item.is_low_stock ? "Low Stock" : "In Stock"}
                  </Badge>
                </div>
                {/* Stock Bar */}
                <div className="mt-3">
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${item.is_low_stock ? "bg-red-400" : "bg-green-400"}`}
                      style={{ width: `${Math.min(100, (item.quantity / (item.min_threshold * 3)) * 100)}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

