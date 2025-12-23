import React, { ReactNode } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

interface DashboardLayoutProps {
  children: ReactNode;
  role: "OWNER" | "DRIVER" | "CUSTOMER";
}

export default function DashboardLayout({ children, role }: DashboardLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar role={role} />
        <main className="flex-1 bg-zinc-50 p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
