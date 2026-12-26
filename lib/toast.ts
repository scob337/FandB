'use client'

export type ToastVariant = 'success' | 'error'

export type ToastItem = {
  id: string
  message: string
  variant: ToastVariant
}

type Listener = (toasts: ToastItem[]) => void

let toasts: ToastItem[] = []
const listeners = new Set<Listener>()

function emit() {
  for (const listener of listeners) {
    listener(toasts)
  }
}

export function subscribeToasts(listener: Listener): () => void {
  listeners.add(listener)
  listener(toasts)
  return () => {
    listeners.delete(listener)
  }
}

export function dismissToast(id: string) {
  toasts = toasts.filter((item) => item.id !== id)
  emit()
}

function pushToast(message: string, variant: ToastVariant) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  toasts = [...toasts, { id, message, variant }]
  emit()
  if (typeof window !== 'undefined') {
    window.setTimeout(() => dismissToast(id), 4000)
  }
}

export const toast = {
  success(message: string) {
    pushToast(message, 'success')
  },
  error(message: string) {
    pushToast(message, 'error')
  },
}
