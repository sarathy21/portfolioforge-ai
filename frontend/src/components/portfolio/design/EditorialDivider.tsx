import React from 'react'
import MotionReveal from './MotionReveal'

interface EditorialDividerProps {
  className?: string
}

export default function EditorialDivider({ className = '' }: EditorialDividerProps) {
  return (
    <div className={`w-full py-12 md:py-24 ${className}`}>
      <MotionReveal direction="none">
        <div className="w-full h-[1px] bg-[var(--minimal-border)]" />
      </MotionReveal>
    </div>
  )
}
