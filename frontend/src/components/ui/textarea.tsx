import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full rounded-md border border-[#E7EAF0] bg-[#FFFFFF] px-3 py-2 text-[#172033] shadow-[0_1px_2px_rgba(16,24,40,0.02)] transition-colors outline-none placeholder:text-[#98A2B3] focus-visible:border-[#4F46E5] focus-visible:ring-1 focus-visible:ring-[#4F46E5] disabled:cursor-not-allowed disabled:bg-[#F5F6F8] disabled:opacity-50 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
