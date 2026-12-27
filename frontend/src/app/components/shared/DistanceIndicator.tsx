import React from "react";
import { MapPin, Navigation } from "lucide-react";
import { formatDistance } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface DistanceIndicatorProps {
  distanceMeters?: number | null;
  locality?: string | null;
  variant?: "inline" | "stacked" | "pill";
  className?: string;
}

export function DistanceIndicator({
  distanceMeters,
  locality,
  variant = "inline",
  className,
}: DistanceIndicatorProps) {
  const formatted = formatDistance(distanceMeters);

  if (!formatted && !locality) return null;

  if (variant === "pill" && formatted) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8EFE9] text-[#0F291E] text-[12px] font-medium border border-[#D4E0D6]",
          className
        )}
        title="Approximate straight-line distance from your selected location"
      >
        <Navigation className="w-3 h-3 text-[#2D6A4F]" strokeWidth={2} />
        <span>{formatted}</span>
      </span>
    );
  }

  if (variant === "stacked") {
    return (
      <div className={cn("flex flex-col gap-0.5 text-[13px]", className)}>
        {locality && (
          <span className="inline-flex items-center gap-1.5 text-[#18221D]">
            <MapPin className="w-3.5 h-3.5 text-[#66736B] shrink-0" strokeWidth={1.75} />
            <span className="truncate">{locality}</span>
          </span>
        )}
        {formatted && (
          <span
            className="inline-flex items-center gap-1.5 text-[#2D6A4F] font-medium"
            title="Approximate straight-line distance from your selected location"
          >
            <Navigation className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
            <span>{formatted}</span>
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#66736B]",
        className
      )}
    >
      {locality && (
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-[#66736B] shrink-0" strokeWidth={1.75} />
          <span className="truncate">{locality}</span>
        </span>
      )}
      {formatted && (
        <span
          className="inline-flex items-center gap-1 text-[#2D6A4F] font-medium shrink-0"
          title="Approximate straight-line distance from your selected location"
        >
          <Navigation className="w-3 h-3 shrink-0" strokeWidth={2} />
          <span>{formatted}</span>
        </span>
      )}
    </div>
  );
}

export default DistanceIndicator;
