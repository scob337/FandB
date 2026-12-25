'use client'

import { ArrowDown, ArrowUp, ChevronDown, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'

export function CmsItemCard({
  index,
  title,
  onMoveUp,
  onMoveDown,
  onDelete,
  defaultOpen = true,
  children,
}: {
  index: number
  title: string
  onMoveUp?: () => void
  onMoveDown?: () => void
  onDelete?: () => void
  defaultOpen?: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <article className="cms-item-card rounded-xl border border-slate-200 bg-slate-50/40 p-4 md:p-5">
      <header className="flex items-center gap-3">
        <button
          type="button"
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-900 text-xs font-bold text-white"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={open ? 'طي القسم' : 'فتح القسم'}
        >
          #{index + 1}
        </button>
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-2 text-start"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
        >
          <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-900">{title || 'قسم جديد'}</h3>
          <ChevronDown size={16} className={`shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        <div className="flex items-center gap-1">
          {onMoveUp && <button type="button" className="grid size-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:text-slate-900" onClick={onMoveUp} aria-label="تحريك لأعلى"><ArrowUp size={15} /></button>}
          {onMoveDown && <button type="button" className="grid size-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:text-slate-900" onClick={onMoveDown} aria-label="تحريك للأسفل"><ArrowDown size={15} /></button>}
          {onDelete && <button type="button" className="grid size-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600" onClick={onDelete} aria-label="حذف"><Trash2 size={15} /></button>}
        </div>
      </header>
      {open && (
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {children}
        </div>
      )}
    </article>
  )
}
