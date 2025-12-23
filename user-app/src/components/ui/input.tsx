import React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, ...props }, ref) => (
    <div className="flex flex-col gap-1 w-full">
      {label && <label className="text-sm font-medium text-zinc-700">{label}</label>}
      <input
        ref={ref}
        className={cn(
          "px-3 py-2 rounded border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900 bg-white transition-colors",
          error && "border-red-500",
          className
        )}
        aria-invalid={!!error}
        {...props}
      />
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  )
);
Input.displayName = "Input";
