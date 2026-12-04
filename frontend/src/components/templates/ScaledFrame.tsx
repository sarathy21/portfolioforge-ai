'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Renders children at a fixed design width (e.g. 1280px) and scales them down to fit the available width,
 * so templates lay out exactly as they would on that device. Never scales up.
 *
 * - `aspect`: fixed outer aspect ratio (thumbnails); content is clipped.
 * - `height`: fixed outer height in CSS (preview); content scrolls inside.
 */
export default function ScaledFrame({
  width,
  aspect,
  height,
  className = '',
  children,
  innerProps,
}: {
  width: number
  aspect?: string
  height?: string
  className?: string
  children: React.ReactNode
  innerProps?: React.HTMLAttributes<HTMLDivElement> & { inert?: boolean }
}) {
  const outer = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<{ w: number; h: number } | null>(null)

  useEffect(() => {
    const el = outer.current
    if (!el) return
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const scale = box ? Math.min(1, box.w / width) : 0
  // Inner height in unscaled pixels, so after scaling it exactly fills the outer box.
  const innerHeight = box && scale ? box.h / scale : 0

  return (
    <div ref={outer} className={`relative overflow-hidden ${className}`} style={{ aspectRatio: aspect, height }}>
      {box && scale > 0 && (
        <div
          {...innerProps}
          className={`absolute top-0 ${aspect ? 'overflow-hidden' : 'overflow-y-auto overflow-x-hidden'} ${innerProps?.className ?? ''}`}
          style={{
            width,
            height: innerHeight,
            left: Math.max(0, (box.w - width * scale) / 2),
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      )}
    </div>
  )
}
