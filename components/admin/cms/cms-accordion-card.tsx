'use client'

import { ChevronDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'

export function CmsAccordionCard({
  title,
  subtitle,
  icon,
  badge,
  open = false,
  id,
  className = '',
  children,
}: {
  title: string
  subtitle?: string
  icon?: ReactNode
  badge?: ReactNode
  open?: boolean
  id?: string
  className?: string
  children: ReactNode
}) {
  const [isOpen, setIsOpen] = useState(open)
  return (
    <details id={id} data-editor-section data-editor-label={title} className={`cms-accordion-card group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`} open={isOpen} onToggle={(event) => setIsOpen(event.currentTarget.open)}>
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-5 py-4 transition hover:bg-slate-50 md:px-6">
        {icon && <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600">{icon}</span>}
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold text-slate-900">{title}</span>
          {subtitle && <span className="mt-1 block text-sm leading-5 text-slate-500">{subtitle}</span>}
        </span>
        {badge && <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">{badge}</span>}
        <ChevronDown className="size-5 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="border-t border-slate-100 p-5 md:p-6">
        {children}
      </div>
    </details>
  )
}
