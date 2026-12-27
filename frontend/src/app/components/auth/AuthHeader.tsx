import React from "react";
import { cn } from "@/lib/utils";

export interface AuthHeaderProps {
  title: string;
  subtitle: string;
  align?: "left" | "center";
  className?: string;
}

export function AuthHeader({
  title,
  subtitle,
  align = "left",
  className,
}: AuthHeaderProps) {
  return (
    <div
      className={cn(
        "space-y-2",
        align === "center" ? "text-center" : "text-left",
        className
      )}
    >
      <h2 className="font-heading text-[30px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-[1.15] text-[#0F291E]">
        {title}
      </h2>
      <p className="text-[15px] leading-[1.55] text-[#66736B] font-normal">
        {subtitle}
      </p>
    </div>
  );
}

export default AuthHeader;
