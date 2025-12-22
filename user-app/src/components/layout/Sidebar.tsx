"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Car, Truck, User, Package, LayoutDashboard } from "lucide-react";

export default function Sidebar({ role }: { role: string }) {
  const pathname = usePathname();

  const navItems = {
    OWNER: [
      { href: "/dashboard/owner", label: "Dashboard", icon: LayoutDashboard },
      { href: "/dashboard/owner/vehicles", label: "Vehicles", icon: Car },
      { href: "/dashboard/owner/trips", label: "Trips", icon: Truck },
    ],
    DRIVER: [
      { href: "/dashboard/driver", label: "Dashboard", icon: LayoutDashboard },
      { href: "/dashboard/driver/trips", label: "My Trips", icon: Truck },
    ],
    CUSTOMER: [
      { href: "/dashboard/customer", label: "Dashboard", icon: LayoutDashboard },
      { href: "/dashboard/customer/bookings", label: "My Bookings", icon: Package },
    ],
  };

  const items = navItems[role as keyof typeof navItems] || [];

  return (
    <aside className="w-64 border-r bg-card flex flex-col">
      <div className="p-6 border-b">
        <h3 className="text-lg font-semibold">Fleet System</h3>
        <p className="text-sm text-muted-foreground mt-1">{role}</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
