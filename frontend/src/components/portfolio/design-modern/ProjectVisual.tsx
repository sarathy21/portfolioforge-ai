import React from 'react'
import { motion, useReducedMotion } from 'motion/react'

export function ProjectVisual({ seed, label }: { seed: string | number, label?: string }) {
  const seedNum = typeof seed === 'string' ? seed.charCodeAt(0) + seed.length : seed
  const patternType = seedNum % 4
  const prefersReducedMotion = useReducedMotion()

  return (
    <div className="relative w-full aspect-[4/3] bg-[var(--modern-bg)] border border-[var(--modern-border)] rounded-3xl overflow-hidden group">
      
      {/* Background ambient gradient tied to the theme accent */}
      <div className="absolute inset-0 bg-gradient-to-br from-[var(--modern-gradient-from)] to-[var(--modern-gradient-to)] opacity-5 transition-opacity duration-700 group-hover:opacity-15" />
      
      {/* The abstract graphical element */}
      <div className="absolute inset-0 flex items-center justify-center p-8">
        
        {patternType === 0 && (
          // Isometric stacked planes
          <div className="relative w-full h-full perspective-1000">
            <motion.div 
              className="absolute inset-12 border border-[var(--modern-border)] bg-white/50 backdrop-blur-sm rounded-xl transform rotate-x-60 rotate-z-45"
              whileHover={{ z: 20, rotateZ: 50 }}
              transition={{ duration: 0.6 }}
              style={{ transformStyle: 'preserve-3d', transform: 'rotateX(60deg) rotateZ(45deg)' }}
            />
            <motion.div 
              className="absolute inset-16 border-2 border-[var(--modern-accent)] opacity-20 rounded-xl transform rotate-x-60 rotate-z-45 translate-z-10"
              whileHover={{ z: 40, rotateZ: 40 }}
              transition={{ duration: 0.8 }}
              style={{ transformStyle: 'preserve-3d', transform: 'rotateX(60deg) rotateZ(45deg) translateZ(20px)' }}
            />
            <motion.div 
              className="absolute inset-20 bg-gradient-to-br from-[var(--modern-gradient-from)] to-[var(--modern-gradient-to)] opacity-10 rounded-xl transform rotate-x-60 rotate-z-45 translate-z-20"
              whileHover={{ z: 60, opacity: 0.2 }}
              transition={{ duration: 1 }}
              style={{ transformStyle: 'preserve-3d', transform: 'rotateX(60deg) rotateZ(45deg) translateZ(40px)' }}
            />
          </div>
        )}

        {patternType === 1 && (
          // Tech node mesh
          <div className="w-full h-full relative">
            <svg className="absolute inset-0 w-full h-full opacity-20 group-hover:opacity-40 transition-opacity duration-700">
              <pattern id={`grid-${seedNum}`} width="30" height="30" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" className="fill-[var(--modern-accent)]" />
              </pattern>
              <rect width="100%" height="100%" fill={`url(#grid-${seedNum})`} />
            </svg>
            <motion.div 
              className="absolute top-1/4 left-1/4 w-32 h-32 border border-[var(--modern-accent)] rounded-full opacity-30"
              animate={prefersReducedMotion ? {} : { scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div 
              className="absolute bottom-1/3 right-1/4 w-24 h-24 border border-[var(--modern-gradient-to)] rounded-full opacity-20"
              animate={prefersReducedMotion ? {} : { scale: [1, 1.2, 1] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            />
          </div>
        )}

        {patternType === 2 && (
          // Concentric geometric wireframes
          <div className="relative flex items-center justify-center w-full h-full">
            {[...Array(4)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute border border-[var(--modern-accent)] opacity-20 rounded-full"
                style={{ width: `${(i + 2) * 20}%`, height: `${(i + 2) * 20}%` }}
                animate={prefersReducedMotion ? {} : { rotate: 360 }}
                transition={{ duration: 20 + i * 5, repeat: Infinity, ease: "linear" }}
              />
            ))}
            <div className="w-12 h-12 bg-gradient-to-br from-[var(--modern-gradient-from)] to-[var(--modern-gradient-to)] rounded-full opacity-20 blur-md" />
          </div>
        )}

        {patternType === 3 && (
          // Floating data blocks
          <div className="relative w-full h-full flex flex-col items-center justify-center gap-4">
            <motion.div 
              className="w-2/3 h-8 bg-gradient-to-r from-[var(--modern-gradient-from)] to-transparent opacity-10 rounded-r-full"
              whileHover={{ width: '80%', opacity: 0.2 }}
            />
            <motion.div 
              className="w-1/2 h-8 bg-gradient-to-r from-[var(--modern-gradient-to)] to-transparent opacity-10 rounded-r-full self-start ml-[10%]"
              whileHover={{ width: '60%', opacity: 0.2 }}
            />
            <motion.div 
              className="w-3/4 h-8 bg-gradient-to-r from-[var(--modern-accent)] to-transparent opacity-5 rounded-r-full"
              whileHover={{ width: '85%', opacity: 0.15 }}
            />
          </div>
        )}

      </div>

      {/* Decorative label */}
      <div className="absolute bottom-6 left-6 font-mono text-[10px] tracking-[0.2em] text-[var(--modern-muted)] uppercase opacity-60">
        FIG // {label ? label.slice(0, 12).replace(/\s/g, '_') : 'SYS_01'}
      </div>
      <div className="absolute top-6 right-6 flex gap-1">
        <div className="w-1.5 h-1.5 rounded-full bg-[var(--modern-border)]" />
        <div className="w-1.5 h-1.5 rounded-full bg-[var(--modern-accent)] opacity-40 group-hover:opacity-100 transition-opacity" />
      </div>
    </div>
  )
}
