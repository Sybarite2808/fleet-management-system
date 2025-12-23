import React from "react";
import { Card } from "@/components/ui/Card";

interface Link {
  href: string;
  label: string;
}

interface SidebarProps {
  role: "OWNER" | "DRIVER" | "CUSTOMER";
}

const ownerLinks: Link[] = [
  { href: "/dashboard/owner", label: "Owner Home" },
  { href: "/dashboard/owner/bookings", label: "Booking Requests" },
  { href: "/dashboard/owner/vehicles", label: "Vehicles" },
  { href: "/dashboard/owner/drivers", label: "Drivers" },
  { href: "/dashboard/owner/trips", label: "Trips" },
];
const driverLinks: Link[] = [
  { href: "/dashboard/driver", label: "Driver Home" },
  { href: "/dashboard/driver/trips", label: "My Trips" },
];
const customerLinks: Link[] = [
  { href: "/dashboard/customer", label: "Customer Home" },
  { href: "/dashboard/customer/book", label: "Book Trip" },
  { href: "/dashboard/customer/trips", label: "My Trips" },
];

export default function Sidebar({ role }: SidebarProps) {
  let links: Link[] = [];
  if (role === "OWNER") links = ownerLinks;
  if (role === "DRIVER") links = driverLinks;
  if (role === "CUSTOMER") links = customerLinks;

  return (
    <aside className="w-56 h-full bg-zinc-800 text-zinc-100 flex flex-col gap-2 py-6 px-4 shadow-lg">
      {links.map((link) => (
        <Card key={link.href} className="bg-zinc-800 border-none p-0">
          <a
            href={link.href}
            className="block rounded px-3 py-2 font-medium hover:bg-zinc-700 transition-colors"
          >
            {link.label}
          </a>
        </Card>
      ))}
    </aside>
  );
}
