import type { ReactNode } from 'react'

export function DashboardPageHeader({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <header className="dash-page-header mb-6 flex items-start justify-between gap-4 max-768:mb-4 max-768:flex-col">
      <div className="min-w-0">
        <h1 className="dash-page-title m-0 text-22 font-bold max-768:text-18 max-480:text-16">{title}</h1>
        {subtitle && <p className="m-0 mt-2 text-13 leading-6 text-ui-muted max-768:mt-1 max-768:text-12">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0 max-768:w-full">{action}</div>}
    </header>
  )
}

export function FormSectionCard({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="dashboard-form-card rounded-xl border border-ui-border bg-white p-5 shadow-sm md:p-6">
      <header className="mb-5">
        <h2 className="m-0 text-base font-semibold text-ui-ink">{title}</h2>
        {description && <p className="m-0 mt-1.5 text-xs leading-5 text-ui-muted">{description}</p>}
      </header>
      {children}
    </section>
  )
}

export function FormField({
  label,
  required,
  hint,
  children,
  full = false,
}: {
  label: string
  required?: boolean
  hint?: string
  children: ReactNode
  full?: boolean
}) {
  return (
    <div className={full ? 'col-span-full grid gap-1.5' : 'grid gap-1.5'}>
      <div className="flex items-center gap-1.5">
        <span className="text-sm font-medium text-ui-ink">{label}</span>
        {required && <span className="text-xs text-brand">*</span>}
      </div>
      {children}
      {hint && <span className="text-xs leading-5 text-ui-muted">{hint}</span>}
    </div>
  )
}
