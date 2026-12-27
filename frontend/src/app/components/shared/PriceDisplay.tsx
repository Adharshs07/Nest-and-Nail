import React from "react";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface PriceDisplayProps {
  amount?: number | null;
  label?: string;
  size?: "sm" | "md" | "lg";
  muted?: boolean;
  className?: string;
}

export function PriceDisplay({
  amount,
  label,
  size = "md",
  muted = false,
  className,
}: PriceDisplayProps) {
  const formatted = formatCurrency(amount);
  const valueSize =
    size === "sm"
      ? "text-[13.5px]"
      : size === "lg"
        ? "text-[22px]"
        : "text-[16px]";

  return (
    <span className={cn("inline-flex items-baseline gap-1.5 tabular-nums", className)}>
      <span
        className={cn(
          "font-heading font-semibold tracking-[-0.015em]",
          valueSize,
          muted ? "text-[#66736B]" : "text-[#0F291E]"
        )}
      >
        {formatted}
      </span>
      {label && (
        <span className="text-[12px] font-normal text-[#66736B]">{label}</span>
      )}
    </span>
  );
}

export default PriceDisplay;
