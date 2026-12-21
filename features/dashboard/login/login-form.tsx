'use client'
// Dedicated Administrative Login Form — Strictly for Editors and Admins (No public user registration)
import { useState } from 'react'
import { useLoginMutation } from '@/lib/api/authApi'
import { useRouter } from 'next/navigation'
import { ShieldCheck, Lock, Mail, AlertTriangle } from 'lucide-react'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [login, { isLoading }] = useLoginMutation()
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    try {
      await login({ email, password }).unwrap()
      router.push('/dashboard')
    } catch (err: unknown) {
      const apiErr = err as { data?: { error?: { message?: string } } }
      setError(
        apiErr?.data?.error?.message ??
          'فشل تسجيل الدخول. بيانات الاعتماد غير صالحة أو لا تملك صلاحيات إدارية كافية.'
      )
    }
  }

  return (
    <form onSubmit={handleSubmit} className="admin-portal-form" noValidate>
      {/* High Security Administrative Notice */}
      <div className="admin-security-alert flex items-start gap-scale-10px-933cc7 bg-tone-fff8f0 border border-tone-fcd34d py-scale-10px-933cc7 px-scale-14px-d65225 rounded-radius-6px mb-5">
        <AlertTriangle size={16} className="alert-icon text-tone-d97706 shrink-0 mt-px" />
        <p>
          منطقة مخصصة حصرياً لمسؤولي التحرير والنشر. يمنع منعاً باتاً أي محاولة وصول غير مصرح بها.
        </p>
      </div>

      {error && (
        <div className="admin-error-box py-scale-10px-933cc7 px-scale-14px-d65225 bg-tone-fde8e6 border border-tone-fca5a5 text-tone-991b1b rounded-radius-6px text-xs font-semibold mb-scale-18px-6d27d5" role="alert">
          {error}
        </div>
      )}

      <div className="admin-form-group mb-scale-18px-6d27d5">
        <label htmlFor="admin-email" className="admin-form-label block text-xs font-bold text-tone-182b2c mb-scale-6px-d6eb23">
          البريد الإلكتروني الإداري (Editorial Email)
        </label>
        <div className="admin-input-wrap relative flex items-center">
          <Mail size={16} className="input-icon absolute start-3 text-tone-8b9d99 pointer-events-none" />
          <input
            id="admin-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="admin-form-input w-full py-scale-11px-4bd46d px-scale-14px-d65225 ps-scale-38px-0d8931 border border-tone-d9d7d0 rounded-radius-6px text-sm bg-white text-tone-182b2c box-border transition-[border-color_0.15s] focus:outline-none focus:border-tone-b20f3a focus:shadow-elevation-0-0-0-3px-rgba-178-15-58-7e622e"
            placeholder="admin@malaw3mal.com"
            required
            autoComplete="username"
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="admin-form-group mb-scale-18px-6d27d5">
        <label htmlFor="admin-password" className="admin-form-label block text-xs font-bold text-tone-182b2c mb-scale-6px-d6eb23">
          كلمة المرور المشفرة (Encrypted Password)
        </label>
        <div className="admin-input-wrap relative flex items-center">
          <Lock size={16} className="input-icon absolute start-3 text-tone-8b9d99 pointer-events-none" />
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="admin-form-input w-full py-scale-11px-4bd46d px-scale-14px-d65225 ps-scale-38px-0d8931 border border-tone-d9d7d0 rounded-radius-6px text-sm bg-white text-tone-182b2c box-border transition-[border-color_0.15s] focus:outline-none focus:border-tone-b20f3a focus:shadow-elevation-0-0-0-3px-rgba-178-15-58-7e622e"
            placeholder="••••••••••••"
            required
            autoComplete="current-password"
            disabled={isLoading}
          />
        </div>
      </div>

      <button type="submit" className="admin-submit-btn w-full flex items-center justify-center gap-2 p-scale-13px-233710 bg-tone-182b2c text-white font-bold text-sm border-0 rounded-radius-6px cursor-pointer transition-[background_0.15s,_transform_0.1s] mt-scale-10px-933cc7 disabled:opacity-[0.65] disabled:cursor-not-allowed" disabled={isLoading}>
        {isLoading ? <span className="loading-spinner loading-spinner-light inline-block shrink-0 border border-2 border-tone-rgba-178-15-58-0-18-cbbcee rounded-full border-tone-rgba-255-255-255-0-32-7f8b94" aria-hidden="true" /> : <ShieldCheck size={18} />}
        <span>{isLoading ? 'جاري التحقق من الصلاحيات...' : 'مصادقة ودخول لوحة التحكم'}</span>
      </button>

      <div className="admin-portal-footer mt-6 text-center border-t border-tone-e8e6e0 pt-scale-14px-d65225 text-10 text-tone-9aa29e">
        <span>Mal &amp; A&apos;mal CMS • Internal System v2.6</span>
      </div>
    </form>
  )
}
