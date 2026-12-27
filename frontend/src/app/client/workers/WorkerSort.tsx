"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";

export default function WorkerSort() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentSort = searchParams.get("sort") || "";

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    if (val) {
      params.set("sort", val);
    } else {
      params.delete("sort");
    }
    params.delete("page");
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="worker-sort"
        className="text-[13px] font-medium text-[#66736B] hidden sm:block whitespace-nowrap"
      >
        Sort by
      </label>
      <div className="relative">
        <select
          id="worker-sort"
          value={currentSort}
          onChange={handleSortChange}
          className="h-9 appearance-none text-[13.5px] font-medium border border-[#E3E7E2] rounded-[10px] pl-3 pr-8 bg-white text-[#18221D] outline-none hover:border-[#C5CEC7] focus:border-[#2D6A4F] focus:ring-[3px] focus:ring-[#2D6A4F]/12 transition-colors cursor-pointer"
        >
          <option value="">Recommended</option>
          <option value="distance_asc">Nearest distance</option>
          <option value="rating_desc">Highest rated</option>
        </select>
        <ChevronDown
          className="w-3.5 h-3.5 text-[#66736B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
          strokeWidth={1.75}
        />
      </div>
    </div>
  );
}
