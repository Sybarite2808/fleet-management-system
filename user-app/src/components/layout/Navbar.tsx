"use client";
import React from "react";
import { Button } from "@/components/ui/Button";
import { signOut } from "next-auth/react";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between h-16 px-6 bg-zinc-900 text-white shadow-md">
      <span className="text-xl font-bold tracking-tight">Fleet Management</span>
      <Button variant="secondary" onClick={() => signOut({ callbackUrl: "/login" })}>
        Logout
      </Button>
    </nav>
  );
}
