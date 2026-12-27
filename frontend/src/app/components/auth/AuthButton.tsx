import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AuthButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost";
  isLoading?: boolean;
  loadingText?: string;
}

export const AuthButton = React.forwardRef<HTMLButtonElement, AuthButtonProps>(
  (
    {
      variant = "primary",
      isLoading = false,
      loadingText,
      disabled,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    const variantClass =
      variant === "primary"
        ? "bg-[#0F291E] text-white hover:bg-[#1B4332] active:bg-[#0B2017] shadow-[0_1px_2px_rgba(15,41,30,0.12),0_4px_12px_-4px_rgba(15,41,30,0.22)] focus-visible:ring-[#2D6A4F]/35"
        : variant === "outline"
          ? "bg-white text-[#18221D] border border-[#E3E7E2] hover:bg-[#F8F7F4] hover:border-[#CFD6CF] active:bg-[#EFEFE9] focus-visible:ring-[#2D6A4F]/25"
          : "bg-transparent text-[#66736B] hover:text-[#0F291E] hover:bg-[#E8EFE9]/60 focus-visible:ring-[#2D6A4F]/25";

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={cn(
          "w-full h-[52px] px-5 rounded-[11px] font-medium text-[15px] tracking-[-0.005em]",
          "inline-flex items-center justify-center gap-2.5",
          "transition-all duration-200 ease-out cursor-pointer select-none",
          "active:scale-[0.99] focus:outline-none focus-visible:ring-[3px]",
          "disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100",
          variantClass,
          className
        )}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2
              className="h-[18px] w-[18px] animate-spin shrink-0"
              aria-hidden="true"
            />
            <span>{loadingText || children}</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

AuthButton.displayName = "AuthButton";

export default AuthButton;
