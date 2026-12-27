"use client";

import React from "react";
import { Menu } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/app/components/shared/BrandLogo";

interface NavbarProps {
  onMenuClick: () => void;
  sidebarOpen: boolean;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  return (
    <header className="bg-[#F8F7F4]/95 backdrop-blur-md border-b border-[#E3E7E2] sticky top-0 z-20 px-4 py-3 lg:px-6 lg:py-3.5">
      <div className="flex justify-between items-center gap-4">
        <div className="flex items-center gap-3 flex-1">
          <button
            type="button"
            onClick={onMenuClick}
            className="p-2 text-[#18221D] hover:bg-[#E8EFE9]/75 rounded-lg transition-colors lg:hidden"
            title="Toggle menu"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" strokeWidth={1.75} />
          </button>

          <Link href="/admin" className="lg:hidden inline-flex items-center">
            <BrandLogo variant="dark" size="sm" framed />
          </Link>

          <span className="hidden lg:inline-flex items-center gap-2 text-[13px] font-medium text-[#66736B]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B89B72]" />
            Admin Workspace
          </span>
        </div>
      </div>
    </header>
  );
}
