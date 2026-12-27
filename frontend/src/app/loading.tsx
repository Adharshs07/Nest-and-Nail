import React from "react";
import { BrandLogo } from "@/app/components/shared/BrandLogo";

export default function Loading() {
  return (
    <div className="min-h-screen w-full bg-[#F8F7F4] flex flex-col items-center justify-center px-6 texture-paper">
      <div className="relative z-10 flex flex-col items-center gap-6">
        <div className="animate-pulse">
          <BrandLogo variant="dark" size="lg" framed />
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-[#66736B] tracking-wide">
          <span
            className="h-3.5 w-3.5 rounded-full border-2 border-[#E3E7E2] border-t-[#0F291E] animate-spin"
            aria-hidden="true"
          />
          <span>Preparing your workspace...</span>
        </div>
      </div>
    </div>
  );
}
