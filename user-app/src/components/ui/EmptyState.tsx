import React from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function EmptyState({ title = "No data found", description, icon, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-12 px-4 text-center gap-2", className)}>
      {icon && <div className="mb-2">{icon}</div>}
      <h3 className="text-lg font-semibold text-zinc-700">{title}</h3>
      {description && <p className="text-sm text-zinc-500">{description}</p>}
    </div>
  );
}
