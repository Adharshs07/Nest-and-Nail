"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AuthInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
  error?: string | null;
  rightSlot?: React.ReactNode;
  containerClassName?: string;
}

export const AuthInput = React.forwardRef<HTMLInputElement, AuthInputProps>(
  (
    {
      label,
      icon,
      error,
      type = "text",
      id,
      className,
      containerClassName,
      rightSlot,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";
    const resolvedType = isPassword
      ? showPassword
        ? "text"
        : "password"
      : type;

    return (
      <div className={cn("space-y-1.5", containerClassName)}>
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={id}
            className="block text-[14px] font-medium text-[#18221D] leading-snug"
          >
            {label}
          </label>
          {rightSlot}
        </div>

        <div className="relative group">
          {icon && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#66736B] group-focus-within:text-[#0F291E] transition-colors duration-200"
            >
              {icon}
            </span>
          )}

          <input
            ref={ref}
            id={id}
            type={resolvedType}
            aria-invalid={error ? "true" : undefined}
            className={cn(
              "w-full h-[50px] rounded-[11px] border bg-white text-[15px] text-[#18221D] placeholder:text-[#8E9A92]",
              "transition-[border-color,box-shadow,background-color] duration-200 ease-out",
              "hover:border-[#C5CEC7]",
              "focus:outline-none focus:border-[#2D6A4F] focus:ring-[3px] focus:ring-[#2D6A4F]/12",
              "disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-[#F1F2EE]",
              icon ? "pl-11" : "pl-4",
              isPassword ? "pr-11" : "pr-4",
              error
                ? "border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]/12"
                : "border-[#E3E7E2]",
              className
            )}
            {...props}
          />

          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              tabIndex={0}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#66736B] hover:text-[#0F291E] hover:bg-[#E8EFE9]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F]/30 transition-colors duration-150"
            >
              {showPassword ? (
                <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.75} />
              ) : (
                <Eye className="h-[18px] w-[18px]" strokeWidth={1.75} />
              )}
            </button>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="text-[13px] text-[#B42318] font-medium leading-snug pt-0.5"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

AuthInput.displayName = "AuthInput";

export default AuthInput;
