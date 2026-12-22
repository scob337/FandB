'use client'

import { RotateCcw, Save } from 'lucide-react'

export function CmsStickySaveBar({
  dirty = false,
  onReset,
  onSave,
}: {
  dirty?: boolean
  onReset: () => void
  onSave: () => void
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-5 py-3 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <span className={`size-2 rounded-full ${dirty ? 'bg-amber-500' : 'bg-emerald-500'}`} />
          {dirty ? 'يوجد تغييرات غير محفوظة' : 'كل التغييرات محفوظة'}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50" onClick={onReset}>
            <RotateCcw size={15} aria-hidden="true" />
            إعادة تعيين
          </button>
          <button type="button" className="inline-flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800" onClick={onSave}>
            <Save size={15} aria-hidden="true" />
            حفظ التغييرات
          </button>
        </div>
      </div>
    </div>
  )
}
