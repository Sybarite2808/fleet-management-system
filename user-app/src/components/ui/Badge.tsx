import React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant = "default" | "success" | "warning" | "error";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children: React.ReactNode;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-zinc-200 text-zinc-800",
  success: "bg-green-500 text-white",
  warning: "bg-yellow-400 text-zinc-900",
  error: "bg-red-500 text-white",
};

export function Badge({ variant = "default", className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "px-2 py-1 rounded text-xs font-semibold inline-block", variantClasses[variant], className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
