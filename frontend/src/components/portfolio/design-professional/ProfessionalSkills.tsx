'use client'

import React from 'react'
import { Skill } from '@/types/portfolio'
import { motion } from 'motion/react'

interface ProfessionalSkillsProps {
  skills: Skill[]
}

export default function ProfessionalSkills({ skills }: ProfessionalSkillsProps) {
  if (!skills || skills.length === 0) return null

  // Group skills by category
  const groupedSkills = skills.reduce((acc, skill) => {
    const cat = skill.category || 'Core Competencies'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(skill)
    return acc
  }, {} as Record<string, Skill[]>)

  const categories = Object.keys(groupedSkills)

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-16 w-full">
      {categories.map((cat, idx) => (
        <motion.div 
          key={cat}
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: idx * 0.1 }}
          className="flex flex-col"
        >
          <div className="border-b-2 border-[var(--prof-text)] pb-3 mb-6">
            <h4 className="text-sm font-bold tracking-widest text-[var(--prof-text)] uppercase">
              {cat}
            </h4>
          </div>
          
          <ul className="flex flex-col gap-3">
            {groupedSkills[cat].map(skill => (
              <li key={skill.name} className="flex justify-between items-center group">
                <span className="text-base text-[var(--prof-text-soft)] font-medium group-hover:text-[var(--prof-accent)] transition-colors">
                  {skill.name}
                </span>
                {/* Optional proficiency visualization for corporate - usually kept clean */}
              </li>
            ))}
          </ul>
        </motion.div>
      ))}
    </div>
  )
}
