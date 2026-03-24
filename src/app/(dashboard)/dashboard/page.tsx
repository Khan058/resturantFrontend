"use client";

import { useOrders } from "@/hooks/useOrders";
import { useTables } from "@/hooks/useTables";
import { useMenuItems } from "@/hooks/useMenu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ShoppingBag,
  Table2,
  UtensilsCrossed,
  TrendingUp,
  Clock,
  CheckCircle2,
} from "lucide-react";

export default function DashboardPage() {
  const { data: orders, isLoading: ordersLoading } = useOrders();
  const { data: tables, isLoading: tablesLoading } = useTables();
  const { data: menuItems, isLoading: menuLoading } = useMenuItems();

  const activeOrders = orders?.filter((o) =>
    ["pending", "confirmed", "cooking", "ready"].includes(o.status)
  ).length ?? 0;

  const availableTables = tables?.filter((t) => t.status === "available").length ?? 0;
  const occupiedTables = tables?.filter((t) => t.status === "occupied").length ?? 0;
  const availableItems = menuItems?.filter((m) => m.is_available).length ?? 0;

  const stats = [
    {
      title: "Active Orders",
      value: activeOrders,
      icon: ShoppingBag,
      color: "text-orange-600",
      bg: "bg-orange-50",
      loading: ordersLoading,
    },
    {
      title: "Available Tables",
      value: availableTables,
      icon: Table2,
      color: "text-green-600",
      bg: "bg-green-50",
      loading: tablesLoading,
    },
    {
      title: "Occupied Tables",
      value: occupiedTables,
      icon: Table2,
      color: "text-red-600",
      bg: "bg-red-50",
      loading: tablesLoading,
    },
    {
      title: "Menu Items",
      value: availableItems,
      icon: UtensilsCrossed,
      color: "text-blue-600",
      bg: "bg-blue-50",
      loading: menuLoading,
    },
  ];

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-blue-100 text-blue-800",
    cooking: "bg-orange-100 text-orange-800",
    ready: "bg-green-100 text-green-800",
    served: "bg-gray-100 text-gray-800",
    paid: "bg-purple-100 text-purple-800",
    cancelled: "bg-red-100 text-red-800",
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back! Here&apos;s what&apos;s happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ title, value, icon: Icon, color, bg, loading }) => (
          <Card key={title}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{title}</p>
                  {loading ? (
                    <Skeleton className="h-8 w-16 mt-1" />
                  ) : (
                    <p className="text-3xl font-bold mt-1">{value}</p>
                  )}
                </div>
                <div className={`p-3 rounded-full ${bg}`}>
                  <Icon className={`h-6 w-6 ${color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">Recent Orders</CardTitle>
            <Clock className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            {ordersLoading ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            ) : orders?.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6">No orders yet</p>
            ) : (
              <div className="space-y-3">
                {orders?.slice(0, 6).map((order) => (
                  <div key={order.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="text-sm font-medium">#{order.order_number}</p>
                      <p className="text-xs text-gray-400">
                        {order.table ? `Table ${order.table.number}` : order.order_type}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge className={statusColors[order.status]}>{order.status}</Badge>
                      <p className="text-xs text-gray-500 mt-1">${order.total.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Table Status */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">Table Status</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            {tablesLoading ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {tables?.map((table) => (
                  <div
                    key={table.id}
                    className={`rounded-lg p-3 text-center border-2 ${
                      table.status === "available"
                        ? "border-green-200 bg-green-50 text-green-700"
                        : table.status === "occupied"
                        ? "border-red-200 bg-red-50 text-red-700"
                        : table.status === "reserved"
                        ? "border-blue-200 bg-blue-50 text-blue-700"
                        : "border-gray-200 bg-gray-50 text-gray-700"
                    }`}
                  >
                    <p className="font-bold text-sm">T{table.number}</p>
                    <p className="text-xs capitalize">{table.status}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <TrendingUp className="h-4 w-4" /> Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <a href="/pos" className="px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors">
            Open POS
          </a>
          <a href="/dashboard/orders" className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors">
            View Orders
          </a>
          <a href="/dashboard/menu" className="px-4 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition-colors">
            Manage Menu
          </a>
          <a href="/dashboard/tables" className="px-4 py-2 bg-purple-500 text-white rounded-lg text-sm font-medium hover:bg-purple-600 transition-colors">
            Manage Tables
          </a>
        </CardContent>
      </Card>
    </div>
  );
}

