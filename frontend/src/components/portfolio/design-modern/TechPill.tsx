import React from 'react'
import { motion } from 'motion/react'

interface TechPillProps {
  label: string
  delay?: number
}

export default function TechPill({ label, delay = 0 }: TechPillProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3, delay, ease: 'easeOut' }}
      className="inline-flex items-center px-3 py-1.5 rounded-lg text-[13px] font-semibold tracking-wide border border-[var(--modern-border)] bg-white text-[var(--modern-muted)] hover:text-[var(--modern-text)] hover:border-slate-300 hover:shadow-sm transition-all cursor-default"
    >
      {label}
    </motion.div>
  )
}
