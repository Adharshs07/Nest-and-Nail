"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import clsx from "clsx";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const getPages = (): (number | "...")[] => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("...");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <nav
      aria-label="Pagination"
      className={clsx("flex items-center justify-center gap-1.5 mt-8", className)}
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="inline-flex items-center gap-1 h-9 px-3 rounded-[10px] text-[13.5px] font-medium text-[#18221D] bg-white border border-[#E3E7E2] hover:bg-[#E8EFE9]/60 hover:border-[#C5CEC7] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
        <span className="hidden sm:inline">Prev</span>
      </button>

      {getPages().map((page, idx) =>
        page === "..." ? (
          <span
            key={`ellipsis-${idx}`}
            className="px-2.5 py-2 text-[#66736B] text-[13.5px] select-none"
          >
            …
          </span>
        ) : (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page as number)}
            aria-current={currentPage === page ? "page" : undefined}
            className={clsx(
              "w-9 h-9 rounded-[10px] text-[13.5px] font-medium tabular-nums transition-colors border cursor-pointer",
              currentPage === page
                ? "bg-[#0F291E] text-white border-[#0F291E]"
                : "bg-white text-[#18221D] border-[#E3E7E2] hover:bg-[#E8EFE9]/60 hover:border-[#C5CEC7]"
            )}
          >
            {page}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="inline-flex items-center gap-1 h-9 px-3 rounded-[10px] text-[13.5px] font-medium text-[#18221D] bg-white border border-[#E3E7E2] hover:bg-[#E8EFE9]/60 hover:border-[#C5CEC7] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
      </button>
    </nav>
  );
}
