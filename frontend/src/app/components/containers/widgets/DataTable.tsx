"use client";

import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  ArrowUpDown,
} from "lucide-react";

export type Column<T = unknown> = {
  header: React.ReactNode;
  accessorKey?: string;
  className?: string;
  cell?: (row: T) => React.ReactNode;
  sortable?: boolean;
  sortKey?: string;
};

export interface DataTableProps<T = unknown> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (row: T) => void;
  title?: string;
  actions?: React.ReactNode;
  searchPlaceholder?: string;
  isLoading?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  onSort?: (key: string, order: "asc" | "desc") => void;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onFilterClick?: () => void;
  total?: number;
}

const DataTable = <T,>({
  columns,
  data,
  onRowClick,
  title,
  actions,
  searchPlaceholder = "Search records...",
  isLoading = false,
  searchValue,
  onSearchChange,
  page = 1,
  totalPages = 1,
  onPageChange,
  onSort,
  sortBy,
  sortOrder,
  onFilterClick,
  total,
}: DataTableProps<T>) => {
  const [internalSearch, setInternalSearch] = React.useState("");
  const isControlled = onSearchChange !== undefined;
  const currentSearch = isControlled ? searchValue : internalSearch;

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isControlled) {
      onSearchChange?.(e.target.value);
    } else {
      setInternalSearch(e.target.value);
    }
  };

  const handleSort = (col: Column<T>) => {
    if (!col.sortable || !onSort) return;
    const key = col.sortKey || col.accessorKey;
    if (!key) return;

    if (sortBy === key) {
      onSort(key, sortOrder === "asc" ? "desc" : "asc");
    } else {
      onSort(key, "asc");
    }
  };

  const renderPagination = () => {
    const pages: (number | "...")[] = [];
    const range = 2;

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= page - range && i <= page + range)
      ) {
        pages.push(i);
      } else if (
        (i === page - range - 1 && i > 1) ||
        (i === page + range + 1 && i < totalPages)
      ) {
        pages.push("...");
      }
    }

    const uniquePages = pages.filter(
      (val, index, arr) => val !== "..." || arr[index - 1] !== "..."
    );

    return uniquePages.map((p, idx) => {
      if (p === "...") {
        return (
          <span key={`ellipsis-${idx}`} className="text-[#66736B] px-1.5">
            …
          </span>
        );
      }

      const pageNum = p as number;
      const isActive = pageNum === page;

      return (
        <button
          key={pageNum}
          type="button"
          onClick={() => onPageChange?.(pageNum)}
          disabled={!onPageChange}
          className={`w-8 h-8 flex items-center justify-center rounded-lg text-[13px] font-medium tabular-nums transition-colors cursor-pointer ${
            isActive
              ? "bg-[#0F291E] text-white"
              : "hover:bg-[#E8EFE9]/70 text-[#18221D]"
          }`}
        >
          {pageNum}
        </button>
      );
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E3E7E2] shadow-[0_1px_2px_rgba(15,41,30,0.03)] flex flex-col h-full overflow-hidden">
      {/* Header Toolbar */}
      <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-[#E3E7E2] flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
        <div className="min-w-0">
          {title && (
            <h3 className="font-heading font-semibold text-[#0F291E] text-[19px] tracking-[-0.015em]">
              {title}
            </h3>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
          <div className="relative flex-1 sm:w-68 group">
            <Search
              className="h-4 w-4 text-[#66736B] group-focus-within:text-[#0F291E] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={currentSearch || ""}
              onChange={handleSearch}
              placeholder={searchPlaceholder}
              className="w-full h-10 pl-10 pr-3.5 text-[14px] rounded-[10px] border border-[#E3E7E2] bg-[#F8F7F4]/60 text-[#18221D] placeholder:text-[#8E9A92] focus:outline-none focus:bg-white focus:border-[#2D6A4F] focus:ring-[3px] focus:ring-[#2D6A4F]/12 transition-all"
            />
          </div>

          {onFilterClick && (
            <button
              type="button"
              onClick={onFilterClick}
              aria-label="Filter table"
              className="h-10 px-3 bg-white border border-[#E3E7E2] rounded-[10px] hover:bg-[#E8EFE9]/60 text-[#66736B] hover:text-[#0F291E] transition-colors inline-flex items-center justify-center cursor-pointer"
            >
              <Filter size={16} strokeWidth={1.75} />
            </button>
          )}

          {actions}
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 z-10 bg-[#F8F7F4] border-b border-[#E3E7E2]">
            <tr>
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className={`px-5 py-3.5 text-[12px] font-medium text-[#66736B] whitespace-nowrap ${
                    col.className || ""
                  }`}
                >
                  <div
                    onClick={() => handleSort(col)}
                    className={`flex items-center gap-1.5 group ${
                      col.sortable ? "cursor-pointer hover:text-[#0F291E]" : ""
                    }`}
                  >
                    {col.header}
                    {col.sortable && (
                      <ArrowUpDown
                        size={12}
                        className={`transition-all ${
                          sortBy === (col.sortKey || col.accessorKey)
                            ? "opacity-100 text-[#0F291E]"
                            : "opacity-0 group-hover:opacity-50"
                        }`}
                      />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3E7E2]/70">
            {isLoading ? (
              [...Array(6)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {columns.map((_, j) => (
                    <td key={j} className="px-5 py-4">
                      <div className="h-3.5 bg-[#E8EFE9]/80 rounded w-3/4 mb-1.5" />
                      {j === 0 && (
                        <div className="h-2.5 bg-[#F1F2EE] rounded w-1/2" />
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : data && data.length > 0 ? (
              data.map((row: T, rowIndex: number) => (
                <tr
                  key={
                    (row as { id?: string | number }).id ||
                    (row as { user_id?: string | number }).user_id ||
                    (row as { serviceId?: string }).serviceId ||
                    rowIndex
                  }
                  onClick={(e) => {
                    if (
                      (e.target as HTMLElement).closest(".action-menu-trigger") ||
                      (e.target as HTMLElement).closest("button") ||
                      (e.target as HTMLElement).closest("a")
                    )
                      return;
                    onRowClick?.(row);
                  }}
                  className={`transition-colors duration-150 hover:bg-[#E8EFE9]/40 ${
                    onRowClick ? "cursor-pointer" : ""
                  }`}
                >
                  {columns.map((col, colIndex) => {
                    const value =
                      col.accessorKey !== undefined
                        ? (row as Record<string, unknown>)[col.accessorKey]
                        : undefined;

                    return (
                      <td
                        key={colIndex}
                        className={`px-5 py-4 text-[14px] text-[#18221D] align-middle ${
                          col.className || ""
                        }`}
                      >
                        {col.cell
                          ? col.cell(row)
                          : ((value as React.ReactNode) ?? "—")}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-12 h-12 bg-[#E8EFE9] rounded-xl flex items-center justify-center mb-3 text-[#0F291E]">
                      <Search className="w-5 h-5" strokeWidth={1.75} />
                    </div>
                    <h4 className="font-heading text-[16px] font-semibold text-[#0F291E] mb-1">
                      No records found
                    </h4>
                    <p className="text-[#66736B] text-[13.5px]">
                      Try adjusting your search or filters.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Pagination */}
      <div className="px-5 py-3.5 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#66736B] bg-[#F8F7F4]/50 border-t border-[#E3E7E2]">
        <div className="flex items-center gap-2">
          <span className="font-medium text-[#0F291E] tabular-nums">
            {total !== undefined ? total : data ? data.length : 0}
          </span>
          <span>{total !== undefined ? "total records" : "showing"}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPageChange?.(page - 1)}
            disabled={page <= 1 || !onPageChange}
            aria-label="Previous page"
            className="w-8 h-8 flex items-center justify-center border border-[#E3E7E2] bg-white rounded-lg hover:bg-[#E8EFE9]/60 disabled:opacity-40 transition-colors text-[#18221D] cursor-pointer"
          >
            <ChevronLeft size={15} strokeWidth={1.75} />
          </button>

          <div className="flex items-center gap-1">{renderPagination()}</div>

          <button
            type="button"
            onClick={() => onPageChange?.(page + 1)}
            disabled={page >= totalPages || !onPageChange}
            aria-label="Next page"
            className="w-8 h-8 flex items-center justify-center border border-[#E3E7E2] bg-white rounded-lg hover:bg-[#E8EFE9]/60 disabled:opacity-40 transition-colors text-[#18221D] cursor-pointer"
          >
            <ChevronRight size={15} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataTable;
