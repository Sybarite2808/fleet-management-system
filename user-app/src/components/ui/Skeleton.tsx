import React from "react";
import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: string;
  height?: string;
  className?: string;
}

export function Skeleton({ width = "100%", height = "1.5rem", className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse bg-zinc-200 rounded", className
      )}
      style={{ width, height }}
      {...props}
    />
  );
}
