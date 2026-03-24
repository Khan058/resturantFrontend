"use client";

import { useState } from "react";
import { useOrders, useUpdateOrderStatus } from "@/hooks/useOrders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShoppingBag, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Order, OrderStatus } from "@/types";

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending:   "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  cooking:   "bg-orange-100 text-orange-800 border-orange-200",
  ready:     "bg-green-100 text-green-800 border-green-200",
  served:    "bg-gray-100 text-gray-700 border-gray-200",
  paid:      "bg-purple-100 text-purple-800 border-purple-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending:   "confirmed",
  confirmed: "cooking",
  cooking:   "ready",
  ready:     "served",
  served:    "paid",
};

export default function OrdersPage() {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const { data: orders, isLoading, refetch } = useOrders();
  const { mutate: updateStatus } = useUpdateOrderStatus();

  const filtered = filterStatus === "all"
    ? orders
    : orders?.filter((o) => o.status === filterStatus);

  const handleAdvance = (order: Order) => {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    updateStatus(
      { id: order.id, status: next },
      {
        onSuccess: () => toast.success(`Order #${order.order_number} → ${next}`),
        onError: () => toast.error("Failed to update order"),
      }
    );
  };

  const handleCancel = (order: Order) => {
    if (!confirm("Cancel this order?")) return;
    updateStatus(
      { id: order.id, status: "cancelled" },
      {
        onSuccess: () => toast.success("Order cancelled"),
        onError: () => toast.error("Failed to cancel"),
      }
    );
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-500 text-sm mt-1">Track and manage all orders in real-time</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-2">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="flex gap-2 flex-wrap">
        {["all", "pending", "confirmed", "cooking", "ready", "served", "paid", "cancelled"].map((s) => (
          <Button
            key={s}
            variant={filterStatus === s ? "default" : "outline"}
            size="sm"
            className="capitalize"
            onClick={() => setFilterStatus(s)}
          >
            {s}
          </Button>
        ))}
      </div>

      {/* Orders Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-52 rounded-xl" />)}
        </div>
      ) : filtered?.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <ShoppingBag className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No orders found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered?.map((order) => (
            <Card key={order.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-bold">#{order.order_number}</CardTitle>
                  <Badge className={STATUS_COLORS[order.status]}>{order.status}</Badge>
                </div>
                <p className="text-xs text-gray-400">
                  {order.table ? `Table ${order.table.number}` : order.order_type.replace("_", " ")}
                  {" · "}
                  {new Date(order.created_at).toLocaleTimeString()}
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Order Items */}
                <div className="space-y-1">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-600">{item.quantity}× {item.menu_item.name}</span>
                      <span className="font-medium">${item.total_price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-2 flex justify-between font-bold text-sm">
                  <span>Total</span>
                  <span className="text-orange-600">${order.total.toFixed(2)}</span>
                </div>
                {/* Actions */}
                <div className="flex gap-2 pt-1">
                  {NEXT_STATUS[order.status] && (
                    <Button
                      size="sm"
                      className="flex-1 bg-orange-500 hover:bg-orange-600 capitalize"
                      onClick={() => handleAdvance(order)}
                    >
                      → {NEXT_STATUS[order.status]}
                    </Button>
                  )}
                  {!["paid", "cancelled", "served"].includes(order.status) && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => handleCancel(order)}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

