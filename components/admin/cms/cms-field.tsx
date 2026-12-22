import type { ReactNode } from 'react'

export function CmsField({
  label,
  hint,
  required,
  full = false,
  children,
}: {
  label: string
  hint?: string
  required?: boolean
  full?: boolean
  children: ReactNode
}) {
  return (
    <div className={full ? 'col-span-full grid gap-1.5' : 'grid gap-1.5'}>
      <label className="block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ms-1 text-rose-600">*</span>}
      </label>
      {children}
      {hint && <p className="mb-0 mt-0 text-xs leading-5 text-slate-500">{hint}</p>}
    </div>
  )
}
