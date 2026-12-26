'use client'

import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import { dismissToast, subscribeToasts, type ToastItem } from '@/lib/toast'
import { cn } from '@/lib/utils'

export function DashboardToaster() {
  const [items, setItems] = useState<ToastItem[]>([])

  useEffect(() => {
    return subscribeToasts(setItems)
  }, [])

  if (items.length === 0) return null

  return (
    <div
      className="pointer-events-none fixed bottom-16 start-4 z-[200] flex max-w-sm flex-col gap-2"
      aria-live="polite"
      aria-atomic="false"
    >
      {items.map((item) => {
        const isSuccess = item.variant === 'success'
        return (
          <div
            key={item.id}
            role={isSuccess ? 'status' : 'alert'}
            className={cn(
              'pointer-events-auto flex items-center gap-2.5 rounded-lg border px-4 py-3 text-13 font-medium shadow-lg backdrop-blur-sm transition-all',
              isSuccess
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-red-200 bg-red-50 text-red-900',
            )}
          >
            {isSuccess ? (
              <CheckCircle2 size={18} className="shrink-0 text-emerald-600" aria-hidden="true" />
            ) : (
              <AlertCircle size={18} className="shrink-0 text-red-600" aria-hidden="true" />
            )}
            <span className="flex-1 leading-snug">{item.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              className="shrink-0 rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
              aria-label="إغلاق الإشعار"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
