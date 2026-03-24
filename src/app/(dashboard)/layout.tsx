"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingBag,
  Table2,
  Package,
  BarChart3,
  Monitor,
  LogOut,
  Menu,
  ChefHat,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const navItems = [
  { href: "/dashboard",            label: "Dashboard",  icon: LayoutDashboard },
  { href: "/dashboard/menu",       label: "Menu",       icon: UtensilsCrossed },
  { href: "/dashboard/orders",     label: "Orders",     icon: ShoppingBag },
  { href: "/dashboard/tables",     label: "Tables",     icon: Table2 },
  { href: "/dashboard/inventory",  label: "Inventory",  icon: Package },
  { href: "/dashboard/analytics",  label: "Analytics",  icon: BarChart3 },
  { href: "/pos",                  label: "POS Screen", icon: Monitor },
];

function NavContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    toast.success("Logged out successfully");
    router.push("/login");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5">
        <div className="bg-orange-500 p-2 rounded-lg">
          <ChefHat className="h-5 w-5 text-white" />
        </div>
        <span className="font-bold text-lg">RestaurantMS</span>
      </div>
      <Separator />

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
              pathname === href
                ? "bg-orange-100 text-orange-700"
                : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4">
        <Separator className="mb-4" />
        <Button variant="ghost" className="w-full justify-start gap-2 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 flex-col border-r bg-white shadow-sm">
        <NavContent />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet>
        <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b px-4 py-3 flex items-center gap-3">
          <SheetTrigger className="inline-flex items-center justify-center rounded-md p-2 hover:bg-gray-100 transition-colors">
            <Menu className="h-5 w-5" />
          </SheetTrigger>
          <span className="font-bold text-orange-600">RestaurantMS</span>
        </div>
        <SheetContent side="left" className="p-0 w-60">
          <NavContent onNavigate={() => {}} />
        </SheetContent>
      </Sheet>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto md:pt-0 pt-14">
        {children}
      </main>
    </div>
  );
}

