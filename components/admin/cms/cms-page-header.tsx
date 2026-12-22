'use client'

import { ChevronDown, ChevronUp, Save } from 'lucide-react'

export function CmsPageHeader({
  title,
  subtitle,
  onExpandAll,
  onCollapseAll,
  onSave,
}: {
  title: string
  subtitle?: string
  onExpandAll: () => void
  onCollapseAll: () => void
  onSave: () => void
}) {
  return (
    <header className="mb-6 flex items-start justify-between gap-5 max-768:flex-col">
      <div className="min-w-0">
        <h1 className="m-0 text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-2 mb-0 max-w-2xl text-sm leading-6 text-slate-600">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2 max-768:w-full">
        <button type="button" className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50" onClick={onExpandAll}>
          <ChevronDown size={16} aria-hidden="true" />
          توسيع الكل
        </button>
        <button type="button" className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50" onClick={onCollapseAll}>
          <ChevronUp size={16} aria-hidden="true" />
          طي الكل
        </button>
        <button type="button" className="inline-flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800" onClick={onSave}>
          <Save size={16} aria-hidden="true" />
          حفظ التغييرات
        </button>
      </div>
    </header>
  )
}
