import React from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "bg-white border border-[#E3E7E2] rounded-2xl px-6 py-14 text-center flex flex-col items-center justify-center",
        className
      )}
    >
      {icon && (
        <div className="w-12 h-12 rounded-xl bg-[#E8EFE9] border border-[#D4E0D6] text-[#0F291E] flex items-center justify-center mb-4">
          {icon}
        </div>
      )}
      <h3 className="font-heading text-[18px] font-semibold text-[#0F291E] tracking-[-0.015em]">
        {title}
      </h3>
      {description && (
        <p className="text-[14px] text-[#66736B] mt-1.5 max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;
