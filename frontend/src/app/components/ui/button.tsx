import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-sm font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-[3px] focus-visible:ring-[#2D6A4F]/25 aria-invalid:ring-destructive/20 aria-invalid:border-destructive cursor-pointer active:scale-[0.99]",
  {
    variants: {
      variant: {
        default:
          "bg-[#0F291E] text-white hover:bg-[#1B4332] shadow-[0_1px_2px_rgba(15,41,30,0.1)]",
        worker:
          "bg-[#2D6A4F] text-white hover:bg-[#1B4332] shadow-[0_1px_2px_rgba(15,41,30,0.1)]",
        destructive:
          "bg-[#B42318] text-white hover:bg-[#912018] focus-visible:ring-[#B42318]/25",
        outline:
          "border border-[#E3E7E2] bg-white text-[#18221D] hover:bg-[#F8F7F4] hover:border-[#CFD6CF]",
        secondary:
          "bg-[#E8EFE9] text-[#0F291E] hover:bg-[#DCE7DE]",
        ghost:
          "text-[#18221D] hover:bg-[#E8EFE9]/70 hover:text-[#0F291E]",
        link: "text-[#0F291E] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2 has-[>svg]:px-3",
        sm: "h-9 rounded-[9px] gap-1.5 px-3 has-[>svg]:px-2.5 text-[13px]",
        lg: "h-[50px] rounded-[11px] px-6 has-[>svg]:px-5 text-[15px]",
        icon: "size-10",
        "icon-sm": "size-8",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
