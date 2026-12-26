'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { toast } from '@/lib/toast'

export function UserForm() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    const form = new FormData(event.currentTarget)
    try {
      const response = await fetch('/api/v1/dashboard/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.get('name'),
          email: form.get('email'),
          password: form.get('password'),
          roleName: form.get('roleName'),
        }),
      })
      if (!response.ok) {
        const body = await response.json().catch(() => null)
        throw new Error(body?.error?.message || body?.message || 'تعذر إضافة المستخدم')
      }
      toast.success('تمت إضافة المستخدم بنجاح')
      event.currentTarget.reset()
      router.refresh()
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'تعذر إضافة المستخدم'
      setError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="dash-form" onSubmit={handleSubmit}>
      <div className="dash-form-row grid grid-cols-columns-1fr-1fr-ead106 gap-4 max-768:grid-cols-1">
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="new-admin-name">الاسم</label>
          <input id="new-admin-name" name="name" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" required />
        </div>
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="new-admin-email">البريد الإلكتروني</label>
          <input id="new-admin-email" name="email" type="email" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" required />
        </div>
      </div>
      <div className="dash-form-row grid grid-cols-columns-1fr-1fr-ead106 gap-4 max-768:grid-cols-1">
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="new-admin-password">كلمة المرور</label>
          <input id="new-admin-password" name="password" type="password" minLength={8} className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" required />
        </div>
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="new-admin-role">الدور</label>
          <select id="new-admin-role" name="roleName" className="dash-select w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent">
            <option value="ADMIN">Admin</option>
            <option value="SUPER_ADMIN">Super Admin</option>
            <option value="EDITOR">Editor</option>
          </select>
        </div>
      </div>
      {error && <p className="dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">{error}</p>}
      <button type="submit" className="btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait" disabled={submitting}>
        {submitting ? 'جارٍ الإضافة...' : '+ إضافة مستخدم'}
      </button>
    </form>
  )
}
