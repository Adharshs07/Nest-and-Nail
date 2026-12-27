import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-[#18221D] placeholder:text-[#8E9A92] selection:bg-[#0F291E] selection:text-white border-[#E3E7E2] h-11 w-full min-w-0 rounded-[10px] border bg-white px-3.5 py-2 text-[15px] text-[#18221D] transition-[border-color,box-shadow] duration-200 outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-[#F1F2EE] md:text-sm",
        "hover:border-[#C5CEC7] focus-visible:border-[#2D6A4F] focus-visible:ring-[#2D6A4F]/15 focus-visible:ring-[3px]",
        "aria-invalid:ring-[#B42318]/15 aria-invalid:border-[#B42318]",
        className
      )}
      {...props}
    />
  );
}

export { Input };
