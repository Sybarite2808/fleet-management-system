import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";

interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange?: (page: number) => void;
  className?: string;
}

export function Pagination({ page, pageCount, onPageChange, className }: PaginationProps) {
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
  return (
    <nav className={cn("flex items-center gap-2", className)} aria-label="Pagination">
      {pages.map((p) => (
        <Button
          key={p}
          variant={p === page ? "primary" : "outline"}
          aria-current={p === page ? "page" : undefined}
          onClick={() => onPageChange?.(p)}
          className={cn("px-3 py-1 text-sm", p === page ? "font-bold" : "")}
        >
          {p}
        </Button>
      ))}
    </nav>
  );
}
