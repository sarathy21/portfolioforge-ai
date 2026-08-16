import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-md border border-[#E7EAF0] bg-[#FFFFFF] px-3 py-1.5 text-[#172033] shadow-[0_1px_2px_rgba(16,24,40,0.02)] transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-[#98A2B3] focus-visible:border-[#4F46E5] focus-visible:ring-1 focus-visible:ring-[#4F46E5] disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-[#F5F6F8] disabled:opacity-50 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
