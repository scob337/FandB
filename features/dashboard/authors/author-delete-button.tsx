'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { toast } from '@/lib/toast'

export function AuthorDeleteButton({ id, name }: { id: string; name: string }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function handleDelete() {
    if (!window.confirm(`حذف الكاتب «${name}»؟`)) return
    setPending(true)
    try {
      const response = await fetch(`/api/v1/dashboard/authors/${id}`, { method: 'DELETE' })
      const body = await response.json().catch(() => null)
      if (!response.ok) {
        toast.error(body?.error?.message || 'تعذر حذف الكاتب')
        return
      }
      toast.success('تم حذف الكاتب بنجاح')
      router.refresh()
    } catch {
      toast.error('تعذر حذف الكاتب')
    } finally {
      setPending(false)
    }
  }

  return (
    <button
      type="button"
      className="admin-crud-icon-button danger w-8 h-8 cursor-pointer"
      aria-label={`حذف ${name}`}
      onClick={handleDelete}
      disabled={pending}
    >
      <Trash2 size={15} />
    </button>
  )
}
