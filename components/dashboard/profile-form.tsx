'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { toast } from '@/lib/toast'

export function ProfileForm({ user }: { user: { name: string; username: string | null; email: string; bio: string | null; avatarUrl: string | null } }) {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')
    const form = new FormData(event.currentTarget)
    try {
      const response = await fetch('/api/v1/dashboard/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.get('name'),
          username: form.get('username') || null,
          email: form.get('email'),
          bio: form.get('bio') || null,
          avatarUrl: form.get('avatarUrl') || null,
          currentPassword: form.get('currentPassword') || undefined,
          newPassword: form.get('newPassword') || undefined,
        }),
      })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error?.message || 'تعذر حفظ التغييرات')
      const successMsg = 'تم حفظ التغييرات بنجاح'
      setMessage(successMsg)
      toast.success(successMsg)
      router.refresh()
    } catch (caught) {
      const errorMsg = caught instanceof Error ? caught.message : 'تعذر حفظ التغييرات'
      setMessage(errorMsg)
      toast.error(errorMsg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="dash-form" onSubmit={handleSubmit}>
      <div className="dash-form-row grid grid-cols-columns-1fr-1fr-ead106 gap-4 max-768:grid-cols-1">
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="profile-name">الاسم</label>
          <input id="profile-name" name="name" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" defaultValue={user.name} required />
        </div>
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="profile-email">البريد الإلكتروني</label>
          <input id="profile-email" name="email" type="email" readOnly aria-readonly="true" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-56615f bg-tone-f7f6f2 box-border focus:outline-offset-[1px] focus:border-transparent cursor-not-allowed" defaultValue={user.email} />
          <p className="text-muted text-xs mt-1">لا يمكن تغيير البريد الإلكتروني بعد إنشاء الحساب.</p>
        </div>
      </div>
      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="profile-username">اسم المستخدم</label>
        <input id="profile-username" name="username" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" defaultValue={user.username ?? ''} />
      </div>
      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="profile-bio">نبذة</label>
        <textarea id="profile-bio" name="bio" className="dash-textarea w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent min-h-25 resize-y" defaultValue={user.bio ?? ''} />
      </div>
      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="profile-avatar">رابط الصورة الشخصية</label>
        <input id="profile-avatar" name="avatarUrl" type="url" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" defaultValue={user.avatarUrl ?? ''} />
      </div>
      <div className="dash-form-row grid grid-cols-columns-1fr-1fr-ead106 gap-4 max-768:grid-cols-1">
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="profile-current-password">كلمة المرور الحالية</label>
          <input id="profile-current-password" name="currentPassword" type="password" autoComplete="current-password" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" />
        </div>
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="profile-new-password">كلمة مرور جديدة</label>
          <input id="profile-new-password" name="newPassword" type="password" autoComplete="new-password" minLength={8} className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" />
        </div>
      </div>
      <p className="text-muted text-xs mt-0 mr-0 mb-3 ml-0">اترك حقول كلمة المرور فارغة إذا كنت لا تريد تغييرها.</p>
      {message && <p className={message.includes('نجاح') ? 'dash-form-success mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs' : 'dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs'} role="status">{message}</p>}
      <button type="submit" className="btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait" disabled={submitting}>{submitting ? 'جارٍ الحفظ...' : 'حفظ التغييرات'}</button>
    </form>
  )
}
