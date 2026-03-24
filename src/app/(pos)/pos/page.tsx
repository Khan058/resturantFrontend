"use client";

import { useState } from "react";
import { useMenuItems, useCategories } from "@/hooks/useMenu";
import { useTables } from "@/hooks/useTables";
import { useCreateOrder } from "@/hooks/useOrders";
import { useCartStore } from "@/store/useCartStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  UtensilsCrossed,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function POSPage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const { data: menuItems, isLoading } = useMenuItems();
  const { data: categories } = useCategories();
  const { data: tables } = useTables();

  const {
    items: cartItems,
    tableId,
    orderType,
    addItem,
    removeItem,
    updateQuantity,
    setTableId,
    setOrderType,
    clearCart,
    totalItems,
    subtotal,
    tax,
    total,
  } = useCartStore();

  const { mutate: createOrder, isPending } = useCreateOrder();

  const filteredItems = menuItems?.filter((item) => {
    if (!item.is_available) return false;
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory ? item.category.id === selectedCategory : true;
    return matchSearch && matchCategory;
  });

  const handlePlaceOrder = () => {
    if (cartItems.length === 0) {
      toast.error("Add items to the cart first");
      return;
    }
    if (orderType === "dine_in" && !tableId) {
      toast.error("Select a table for dine-in orders");
      return;
    }

    const orderData = {
      order_type: orderType,
      table: tableId,
      items: cartItems.map((ci) => ({
        menu_item: ci.menu_item.id,
        quantity: ci.quantity,
        notes: ci.notes ?? "",
      })),
    };

    createOrder(orderData, {
      onSuccess: () => {
        toast.success("Order placed successfully!");
        clearCart();
      },
      onError: () => toast.error("Failed to place order"),
    });
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Left: Menu Items */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b px-4 py-3 flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <h1 className="font-bold text-lg text-orange-600">POS — Point of Sale</h1>
        </div>

        {/* Search & Category Filter */}
        <div className="bg-white px-4 py-3 border-b space-y-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search items..."
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <Button
              size="sm"
              variant={selectedCategory === null ? "default" : "outline"}
              className="shrink-0"
              onClick={() => setSelectedCategory(null)}
            >
              All
            </Button>
            {categories?.map((cat) => (
              <Button
                key={cat.id}
                size="sm"
                variant={selectedCategory === cat.id ? "default" : "outline"}
                className="shrink-0"
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Items Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
            </div>
          ) : filteredItems?.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <UtensilsCrossed className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>No items found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredItems?.map((item) => {
                const inCart = cartItems.find((c) => c.menu_item.id === item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => addItem(item)}
                    className={`rounded-xl border-2 p-3 text-left transition-all hover:shadow-md active:scale-95 bg-white ${
                      inCart ? "border-orange-400 ring-1 ring-orange-300" : "border-gray-200"
                    }`}
                  >
                    {item.image && (
                      <img src={item.image} alt={item.name} className="w-full h-20 object-cover rounded-lg mb-2" />
                    )}
                    <p className="font-semibold text-sm leading-tight">{item.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{item.category.name}</p>
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-orange-600 font-bold text-sm">${item.price.toFixed(2)}</p>
                      {inCart && (
                        <Badge className="bg-orange-100 text-orange-700 text-xs">{inCart.quantity}</Badge>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right: Cart */}
      <div className="w-80 bg-white border-l flex flex-col shadow-xl">
        {/* Cart Header */}
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-orange-500" />
            <span className="font-bold">Cart</span>
            {totalItems() > 0 && (
              <Badge className="bg-orange-100 text-orange-700">{totalItems()}</Badge>
            )}
          </div>
          {cartItems.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearCart} className="text-red-500 hover:text-red-700 text-xs">
              Clear
            </Button>
          )}
        </div>

        {/* Order Type & Table */}
        <div className="px-4 py-3 border-b space-y-2">
          <Select value={orderType} onValueChange={(v: string | null) => v && setOrderType(v as typeof orderType)}>
            <SelectTrigger className="h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dine_in">Dine In</SelectItem>
              <SelectItem value="takeaway">Takeaway</SelectItem>
              <SelectItem value="delivery">Delivery</SelectItem>
            </SelectContent>
          </Select>
          {orderType === "dine_in" && (
            <Select value={tableId?.toString() ?? ""} onValueChange={(v: string | null) => v && setTableId(Number(v))}>
              <SelectTrigger className="h-8 text-sm">
                <SelectValue placeholder="Select table" />
              </SelectTrigger>
              <SelectContent>
                {tables?.filter((t) => t.status === "available").map((t) => (
                  <SelectItem key={t.id} value={t.id.toString()}>
                    Table {t.number} ({t.capacity} seats)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2">
          {cartItems.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <ShoppingCart className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Cart is empty</p>
            </div>
          ) : (
            cartItems.map(({ menu_item, quantity }) => (
              <div key={menu_item.id} className="flex items-center gap-2 py-2 border-b last:border-0">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{menu_item.name}</p>
                  <p className="text-xs text-orange-600">${(menu_item.price * quantity).toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => updateQuantity(menu_item.id, quantity - 1)}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-5 text-center text-sm font-medium">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => updateQuantity(menu_item.id, quantity + 1)}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-red-500 hover:text-red-700"
                    onClick={() => removeItem(menu_item.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Totals & Checkout */}
        <div className="px-4 py-4 border-t space-y-2">
          <div className="flex justify-between text-sm text-gray-500">
            <span>Subtotal</span>
            <span>${subtotal().toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-500">
            <span>Tax (5%)</span>
            <span>${tax().toFixed(2)}</span>
          </div>
          <Separator />
          <div className="flex justify-between font-bold text-base">
            <span>Total</span>
            <span className="text-orange-600">${total().toFixed(2)}</span>
          </div>
          <Button
            className="w-full bg-orange-500 hover:bg-orange-600 mt-2 font-bold text-base h-11"
            onClick={handlePlaceOrder}
            disabled={isPending || cartItems.length === 0}
          >
            {isPending ? "Placing Order..." : "Place Order"}
          </Button>
        </div>
      </div>
    </div>
  );
}

