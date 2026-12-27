"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

export default function WorkerSearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const [keyword, setKeyword] = useState(urlSearch);

  useEffect(() => {
    setKeyword(urlSearch);
  }, [urlSearch]);

  const applySearch = (next: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const trimmed = next.trim();
    if (trimmed) {
      params.set("search", trimmed);
    } else {
      params.delete("search");
    }
    params.delete("page");
    router.push(`?${params.toString()}`);
  };

  // Debounce live search (350ms)
  useEffect(() => {
    if (keyword.trim() === urlSearch.trim()) return;
    const timer = setTimeout(() => {
      applySearch(keyword);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      applySearch(keyword);
    }
  };

  const handleClear = () => {
    setKeyword("");
    applySearch("");
  };

  return (
    <div className="relative flex items-center bg-white border border-[#E3E7E2] rounded-[12px] h-12 px-4 gap-3 focus-within:border-[#2D6A4F] focus-within:ring-[3px] focus-within:ring-[#2D6A4F]/12 transition-all">
      <Search className="w-[18px] h-[18px] text-[#66736B] shrink-0" strokeWidth={1.75} />
      <input
        type="text"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Search professionals by name, trade, or skill..."
        aria-label="Search professionals"
        className="flex-1 bg-transparent text-[14.5px] text-[#18221D] placeholder:text-[#8E9A92] outline-none min-w-0"
      />
      {keyword && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="p-1 rounded-md text-[#66736B] hover:text-[#0F291E] hover:bg-[#E8EFE9]/70 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.75} />
        </button>
      )}
    </div>
  );
}
