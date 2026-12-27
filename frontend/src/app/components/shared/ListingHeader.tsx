import React from "react";
import { cn } from "@/lib/utils";

export interface ListingHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function ListingHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
}: ListingHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-end justify-between gap-4",
        className
      )}
    >
      <div className="space-y-1">
        {eyebrow && (
          <p className="text-[12.5px] font-medium text-[#B89B72] tracking-wide">
            {eyebrow}
          </p>
        )}
        <h1 className="font-heading text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-[1.15] text-[#0F291E]">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[14.5px] text-[#66736B] leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export default ListingHeader;
