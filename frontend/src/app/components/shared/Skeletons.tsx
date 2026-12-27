import React from "react";

export function WorkerCardSkeleton() {
  return (
    <div className="bg-white border border-[#E3E7E2] rounded-2xl p-5 sm:p-6 animate-pulse flex flex-col lg:flex-row gap-5">
      <div className="flex items-start gap-4 lg:flex-col lg:w-36 shrink-0">
        <div className="w-20 h-20 rounded-2xl bg-[#E8EFE9]" />
        <div className="flex gap-1.5 mt-1">
          <div className="w-10 h-10 rounded-lg bg-[#F1F2EE]" />
          <div className="w-10 h-10 rounded-lg bg-[#F1F2EE]" />
        </div>
      </div>
      <div className="flex-1 space-y-3">
        <div className="h-5 w-48 bg-[#E8EFE9] rounded-md" />
        <div className="h-3.5 w-32 bg-[#F1F2EE] rounded-md" />
        <div className="h-3.5 w-64 bg-[#F1F2EE] rounded-md" />
        <div className="flex gap-2 pt-2">
          <div className="h-6 w-20 bg-[#F1F2EE] rounded-full" />
          <div className="h-6 w-24 bg-[#F1F2EE] rounded-full" />
        </div>
      </div>
      <div className="lg:w-52 shrink-0 flex flex-col gap-2.5 pt-3 lg:pt-0 lg:pl-5 lg:border-l lg:border-[#E3E7E2]">
        <div className="h-6 w-24 bg-[#E8EFE9] rounded-md" />
        <div className="h-10 w-full bg-[#E8EFE9] rounded-[10px]" />
        <div className="h-9 w-full bg-[#F1F2EE] rounded-[10px]" />
      </div>
    </div>
  );
}

export function ServiceCardSkeleton() {
  return (
    <div className="bg-white border border-[#E3E7E2] rounded-2xl p-5 animate-pulse space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#E8EFE9]" />
          <div className="space-y-2">
            <div className="h-4 w-32 bg-[#E8EFE9] rounded" />
            <div className="h-3 w-20 bg-[#F1F2EE] rounded" />
          </div>
        </div>
        <div className="h-6 w-20 rounded-full bg-[#F1F2EE]" />
      </div>
      <div className="h-16 rounded-xl bg-[#F8F7F4]" />
      <div className="flex justify-between items-center pt-1">
        <div className="h-4 w-16 bg-[#E8EFE9] rounded" />
        <div className="h-4 w-24 bg-[#F1F2EE] rounded" />
      </div>
    </div>
  );
}
