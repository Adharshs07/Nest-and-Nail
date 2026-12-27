"use client";

import React from "react";
import { Home, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

export type AuthRole = "client" | "worker";

export interface RoleSelectorProps {
  value: AuthRole;
  onChange: (role: AuthRole) => void;
  disabled?: boolean;
  className?: string;
}

const roles: {
  id: AuthRole;
  title: string;
  description: string;
  icon: React.ElementType;
}[] = [
  {
    id: "client",
    title: "I need a service",
    description: "Book trusted pros",
    icon: Home,
  },
  {
    id: "worker",
    title: "I provide services",
    description: "Offer your craft",
    icon: Wrench,
  },
];

export function RoleSelector({
  value,
  onChange,
  disabled = false,
  className,
}: RoleSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Account type"
      className={cn("grid grid-cols-2 gap-3", className)}
    >
      {roles.map(({ id, title, description, icon: Icon }) => {
        const isSelected = value === id;

        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={disabled}
            onClick={() => onChange(id)}
            className={cn(
              "group relative flex items-start gap-3 p-3.5 rounded-[12px] border text-left",
              "transition-all duration-200 ease-out cursor-pointer",
              "focus:outline-none focus-visible:ring-[3px] focus-visible:ring-[#2D6A4F]/20",
              "disabled:opacity-60 disabled:cursor-not-allowed",
              isSelected
                ? "bg-[#E8EFE9]/75 border-[#0F291E] shadow-[0_1px_2px_rgba(15,41,30,0.06)]"
                : "bg-white border-[#E3E7E2] hover:border-[#C5CEC7] hover:bg-white/90"
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200",
                isSelected
                  ? "bg-[#0F291E] border-[#0F291E] text-white"
                  : "bg-[#F8F7F4] border-[#E3E7E2] text-[#66736B] group-hover:text-[#0F291E]"
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>

            <span className="min-w-0">
              <span
                className={cn(
                  "block text-[13.5px] font-semibold leading-snug tracking-[-0.01em] transition-colors",
                  isSelected ? "text-[#0F291E]" : "text-[#18221D]"
                )}
              >
                {title}
              </span>
              <span className="block text-[12px] text-[#66736B] leading-snug mt-0.5">
                {description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default RoleSelector;
