'use client'

import type React from 'react'
import type { AnalyticsEventType } from '@/hooks/useAnalytics'
import { usePortfolioAnalytics } from './AnalyticsProvider'
import type { ContactLink, PreparedProject } from './shared'

type TrackedLinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string
  event: AnalyticsEventType
  meta?: Record<string, unknown>
}

/** External or contact link that records the same analytics events the old templates sent. */
export function TrackedLink({ href, event, meta, onClick, children, ...rest }: TrackedLinkProps) {
  const { track } = usePortfolioAnalytics()
  const external = /^https?:/i.test(href)
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      onClick={(e) => {
        track(event, meta)
        onClick?.(e)
      }}
      {...rest}
    >
      {children}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  )
}

export function ContactAnchor({ contact, ...rest }: { contact: ContactLink } & Omit<TrackedLinkProps, 'href' | 'event' | 'meta'>) {
  return <TrackedLink href={contact.href} event={contact.event} meta={{ platform: contact.label.toUpperCase() }} {...rest} />
}

/** Link to a project's live site or repository; tracked as project_click. */
export function ProjectAnchor({
  project,
  kind,
  ...rest
}: { project: PreparedProject; kind: 'url' | 'github' } & Omit<TrackedLinkProps, 'href' | 'event' | 'meta'>) {
  const href = kind === 'url' ? project.url : project.github
  if (!href) return null
  return <TrackedLink href={href} event="project_click" meta={{ project: project.name, type: kind }} {...rest} />
}
