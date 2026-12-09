'use client'

/** Opens the browser's print dialog, where "Save as PDF" gives a one-column CV (see the print styles in ScholarTemplate). */
export function PrintButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={className} data-noprint="">
      Print / Save as PDF
    </button>
  )
}
