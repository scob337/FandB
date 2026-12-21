// Shared dashboard surfaces.
// Every block in the dashboard goes through Card/Section/Pill so the radius,
// border, shadow and status tints can never drift between screens.
import type { ElementType, HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType
}

/** One surface: 14px radius, 1px border, one shadow, 20px padding. */
export function Card({ as = 'div', className, ...props }: CardProps) {
  const Tag = as as ElementType
  return (
    <Tag
      className={cn('rounded-card border border-ui-border bg-ui-card p-5 shadow-card', className)}
      {...props}
    />
  )
}

type SectionProps = {
  as?: ElementType
  title: string
  /** Legend, select, link… rendered on the inline-end of the title row. */
  action?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}

/** Card with a title row — used for every dashboard panel. */
export function Section({
  as,
  title,
  action,
  children,
  className,
  bodyClassName,
}: SectionProps) {
  return (
    <Card as={as} className={cn('flex flex-col', className)}>
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 text-15 font-semibold text-ui-ink">{title}</h2>
        {action}
      </div>
      <div className={cn('mt-4 min-w-0 flex-1', bodyClassName)}>{children}</div>
    </Card>
  )
}

/** Status/severity pill. Only three tones exist, all from the one accent. */
const PILL_TONES = {
  success: 'bg-ui-success-tint text-ui-success',
  danger: 'bg-ui-danger-tint text-ui-danger',
  neutral: 'bg-ui-pill text-ui-secondary',
} as const

export type PillTone = keyof typeof PILL_TONES

export function Pill({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: PillTone
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-pill px-2 py-[3px] text-11 font-medium tabular-nums',
        PILL_TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
