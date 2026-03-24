"use client";

import { useQuery } from "@tanstack/react-query";
import { analyticsAPI } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { ValueType } from "recharts/types/component/DefaultTooltipContent";

const formatCurrency = (val: ValueType | undefined) =>
  [`$${Number(val ?? 0).toFixed(2)}`, "Revenue"] as [string, string];
import { TrendingUp, DollarSign, ShoppingBag, Star } from "lucide-react";

const COLORS = ["#f97316", "#3b82f6", "#10b981", "#8b5cf6", "#f59e0b"];

export default function AnalyticsPage() {
  const { data: daily, isLoading: dailyLoading } = useQuery({
    queryKey: ["analytics", "daily"],
    queryFn: async () => {
      const { data } = await analyticsAPI.getDailySummary();
      return data;
    },
  });

  const { data: weekly, isLoading: weeklyLoading } = useQuery({
    queryKey: ["analytics", "weekly"],
    queryFn: async () => {
      const { data } = await analyticsAPI.getWeeklySales();
      return data;
    },
  });

  const { data: topItems, isLoading: topLoading } = useQuery({
    queryKey: ["analytics", "top-items"],
    queryFn: async () => {
      const { data } = await analyticsAPI.getTopItems();
      return data;
    },
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Sales and performance overview</p>
      </div>

      {/* Daily Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {dailyLoading ? (
          [...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
        ) : (
          <>
            <Card>
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="bg-orange-50 p-3 rounded-full"><DollarSign className="h-5 w-5 text-orange-600" /></div>
                <div>
                  <p className="text-sm text-gray-500">Today&apos;s Revenue</p>
                  <p className="text-2xl font-bold">${daily?.total_revenue?.toFixed(2) ?? "0.00"}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="bg-blue-50 p-3 rounded-full"><ShoppingBag className="h-5 w-5 text-blue-600" /></div>
                <div>
                  <p className="text-sm text-gray-500">Total Orders</p>
                  <p className="text-2xl font-bold">{daily?.total_orders ?? 0}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="bg-green-50 p-3 rounded-full"><TrendingUp className="h-5 w-5 text-green-600" /></div>
                <div>
                  <p className="text-sm text-gray-500">Avg. Order Value</p>
                  <p className="text-2xl font-bold">${daily?.avg_order_value?.toFixed(2) ?? "0.00"}</p>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Weekly Sales Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Weekly Sales</CardTitle>
        </CardHeader>
        <CardContent>
          {weeklyLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={weekly ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={formatCurrency} />
                <Bar dataKey="revenue" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Top Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Star className="h-4 w-4 text-orange-500" /> Top Menu Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topLoading ? (
              <Skeleton className="h-52 w-full" />
            ) : (
              <div className="space-y-3">
                {topItems?.slice(0, 5).map((item: { name: string; orders: number; revenue: number }, i: number) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-sm font-bold text-gray-400 w-5">{i + 1}</span>
                    <div className="flex-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{item.name}</span>
                        <span className="text-gray-500">{item.orders} orders</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
                        <div
                          className="h-1.5 rounded-full bg-orange-400"
                          style={{ width: `${(item.orders / (topItems[0]?.orders || 1)) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Revenue by Item</CardTitle>
          </CardHeader>
          <CardContent>
            {topLoading ? (
              <Skeleton className="h-52 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={topItems?.slice(0, 5) ?? []}
                    dataKey="revenue"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name }) => name}
                  >
                    {topItems?.slice(0, 5).map((_: unknown, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={formatCurrency} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
