'use client'

import { useState } from 'react'
import { useLoginMutation } from '@/lib/api/authApi'
import { useRouter } from 'next/navigation'
import { AlertTriangle, ArrowLeft, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [login, { isLoading }] = useLoginMutation()
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    try {
      const response = await login({ email: email.trim(), password }).unwrap()
      try {
        window.localStorage.setItem('dashboard_user', JSON.stringify(response.data))
      } catch {
        // Ignore storage quota/privacy errors
      }
      router.replace(redirectTo)
      router.refresh()
    } catch (err: unknown) {
      const apiErr = err as { data?: { error?: { message?: string } } }
      setError(
        apiErr?.data?.error?.message ??
          'فشل تسجيل الدخول. بيانات الاعتماد غير صالحة أو لا تملك صلاحيات إدارية كافية.'
      )
    }
  }

  return (
    <form onSubmit={handleSubmit} className="admin-portal-form">
      <div className="admin-security-alert">
        <AlertTriangle size={17} aria-hidden="true" />
        <p>
          هذه المنطقة مخصصة لفريق التحرير والإدارة. يرجى استخدام بيانات الحساب المصرح به.
        </p>
      </div>

      {error && (
        <div className="admin-error-box" role="alert">
          {error}
        </div>
      )}

      <div className="admin-form-group">
        <label htmlFor="admin-email" className="admin-form-label">
          البريد الإلكتروني
        </label>
        <div className="admin-input-wrap">
          <Mail size={18} aria-hidden="true" />
          <input
            id="admin-email"
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="admin-form-input"
            placeholder="name@example.com"
            required
            autoComplete="username"
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="admin-form-group">
        <label htmlFor="admin-password" className="admin-form-label">
          كلمة المرور
        </label>
        <div className="admin-input-wrap">
          <LockKeyhole size={18} aria-hidden="true" />
          <input
            id="admin-password"
            type="password"
            dir="ltr"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="admin-form-input"
            placeholder="أدخل كلمة المرور"
            required
            autoComplete="current-password"
            disabled={isLoading}
          />
        </div>
      </div>

      <button type="submit" className="admin-submit-btn" disabled={isLoading}>
        {isLoading ? (
          <span className="loading-spinner loading-spinner-light" aria-hidden="true" />
        ) : (
          <ShieldCheck size={18} aria-hidden="true" />
        )}
        <span>{isLoading ? 'جارٍ تسجيل الدخول...' : 'تسجيل الدخول'}</span>
        {!isLoading && <ArrowLeft size={17} aria-hidden="true" />}
      </button>

      <div className="admin-portal-footer">
        <span>بوابة إدارة مال وأعمال</span>
        <span>دخول آمن ومخصص للمصرح لهم</span>
      </div>
    </form>
  )
}
