import React from "react";
import { cn } from "@/lib/utils";

export type BrandLogoVariant = "dark" | "light" | "mono";
export type BrandLogoSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface BrandLogoProps {
  /**
   * "dark"  = dark forest green mark & text (for light / ivory backgrounds)
   * "light" = white mark & text with champagne nail accent (for forest green / photo backgrounds)
   * "mono"  = inherits currentColor for monochrome contexts
   */
  variant?: BrandLogoVariant;
  /** Size preset affecting both mark and wordmark proportionally */
  size?: BrandLogoSize;
  /** Hide wordmark when only the symbol is needed (collapsed sidebar, favicon previews, loaders) */
  showWordmark?: boolean;
  /** Wrap the symbol inside a subtle rounded architectural badge */
  framed?: boolean;
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
}

const sizeMap: Record<
  BrandLogoSize,
  { mark: number; frame: string; text: string; gap: string }
> = {
  xs: { mark: 18, frame: "w-7 h-7 rounded-lg", text: "text-[15px]", gap: "gap-2" },
  sm: { mark: 20, frame: "w-8 h-8 rounded-lg", text: "text-[17px]", gap: "gap-2.5" },
  md: { mark: 24, frame: "w-9 h-9 rounded-[10px]", text: "text-[19px]", gap: "gap-2.5" },
  lg: { mark: 28, frame: "w-11 h-11 rounded-xl", text: "text-[22px]", gap: "gap-3" },
  xl: { mark: 36, frame: "w-14 h-14 rounded-2xl", text: "text-[28px]", gap: "gap-3.5" },
};

/**
 * Single reusable Nest & Nail brand mark.
 * Concept: minimal geometric house roofline enclosing a vertical structural nail
 * (horizontal head cap + straight shaft grounded at the threshold), uniting
 * shelter, craftsmanship, and reliability.
 */
export function BrandMark({
  variant = "dark",
  size = 24,
  className,
}: {
  variant?: BrandLogoVariant;
  size?: number;
  className?: string;
}) {
  const houseStroke =
    variant === "light"
      ? "#FFFFFF"
      : variant === "mono"
        ? "currentColor"
        : "#0F291E";

  const nailStroke =
    variant === "mono" ? "currentColor" : "#B89B72";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      {/* Roofline */}
      <path
        d="M5.5 14.5L16 5.5L26.5 14.5"
        stroke={houseStroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* House walls & grounded base */}
      <path
        d="M8.75 11.9V24.25C8.75 25.0784 9.42157 25.75 10.25 25.75H21.75C22.5784 25.75 23.25 25.0784 23.25 24.25V11.9"
        stroke={houseStroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Integrated nail head */}
      <path
        d="M12.75 15H19.25"
        stroke={nailStroke}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Integrated nail shaft grounding the center axis */}
      <path
        d="M16 15V25.75"
        stroke={nailStroke}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BrandLogo({
  variant = "dark",
  size = "md",
  showWordmark = true,
  framed = false,
  className,
  markClassName,
  wordmarkClassName,
}: BrandLogoProps) {
  const s = sizeMap[size];

  const textColor =
    variant === "light"
      ? "text-white"
      : variant === "mono"
        ? "text-current"
        : "text-[#0F291E]";

  const ampersandColor =
    variant === "mono" ? "text-current opacity-80" : "text-[#B89B72]";

  const frameClass =
    variant === "light"
      ? "bg-white/10 border border-white/18 backdrop-blur-sm"
      : variant === "mono"
        ? "bg-current/10 border border-current/20"
        : "bg-[#0F291E] border border-[#0F291E]";

  const effectiveMarkVariant: BrandLogoVariant =
    framed && variant === "dark" ? "light" : variant;

  return (
    <span
      className={cn(
        "inline-flex items-center select-none whitespace-nowrap",
        s.gap,
        className
      )}
    >
      {framed ? (
        <span
          className={cn(
            "inline-flex items-center justify-center shrink-0 transition-colors duration-200",
            s.frame,
            frameClass,
            markClassName
          )}
        >
          <BrandMark
            variant={effectiveMarkVariant}
            size={Math.round(s.mark * 0.85)}
          />
        </span>
      ) : (
        <BrandMark
          variant={effectiveMarkVariant}
          size={s.mark}
          className={markClassName}
        />
      )}

      {showWordmark && (
        <span
          className={cn(
            "font-heading font-semibold tracking-[-0.03em] leading-none",
            s.text,
            textColor,
            wordmarkClassName
          )}
        >
          Nest{" "}
          <span className={cn("font-normal", ampersandColor)}>&amp;</span>{" "}
          Nail
        </span>
      )}
    </span>
  );
}

export default BrandLogo;
