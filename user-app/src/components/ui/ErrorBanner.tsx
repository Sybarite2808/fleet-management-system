import React from "react";
import { cn } from "@/lib/utils";

interface ErrorBannerProps {
  message: string;
  className?: string;
}

export function ErrorBanner({ message, className }: ErrorBannerProps) {
  return (
    <div className={cn("bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative text-sm font-medium", className)} role="alert">
      {message}
    </div>
  );
}
