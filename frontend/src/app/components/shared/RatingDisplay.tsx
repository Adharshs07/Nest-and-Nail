import React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RatingDisplayProps {
  rating?: number | null;
  totalRatings?: number | null;
  size?: "sm" | "md";
  showNewIfEmpty?: boolean;
  className?: string;
}

export function RatingDisplay({
  rating,
  totalRatings = 0,
  size = "sm",
  showNewIfEmpty = true,
  className,
}: RatingDisplayProps) {
  const hasRating = typeof rating === "number" && rating > 0;
  const count = totalRatings ?? 0;

  if (!hasRating && !showNewIfEmpty) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap",
        size === "sm" ? "text-[13px]" : "text-[14.5px]",
        className
      )}
    >
      <Star
        className={cn(
          size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4",
          hasRating
            ? "text-[#B89B72] fill-[#B89B72]"
            : "text-[#B8C2BB] fill-transparent"
        )}
        strokeWidth={1.75}
        aria-hidden="true"
      />
      {hasRating ? (
        <>
          <span className="font-semibold text-[#18221D] tabular-nums">
            {rating.toFixed(1)}
          </span>
          <span className="text-[#66736B] font-normal tabular-nums">
            ({count} {count === 1 ? "review" : "reviews"})
          </span>
        </>
      ) : (
        <span className="font-medium text-[#66736B]">New</span>
      )}
    </span>
  );
}

export default RatingDisplay;
