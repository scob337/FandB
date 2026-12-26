// Dedicated Administrative Portal Login Page
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { LoginForm } from '@/features/dashboard/login/login-form'
import { Newspaper, ShieldCheck, Globe } from 'lucide-react'
import { getSessionUser, isDashboardAuthEnabled } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'بوابة الإدارة المركزية والتحرير | مال وأعمال',
  robots: { index: false, follow: false },
}

export default async function AdminPortalLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string | string[] }>
}) {
  const { redirect: requestedRedirect } = await searchParams
  const redirectCandidate = Array.isArray(requestedRedirect)
    ? requestedRedirect[0]
    : requestedRedirect
  const redirectTo =
    redirectCandidate?.startsWith('/') &&
    !redirectCandidate.startsWith('//') &&
    !redirectCandidate.includes('\\')
      ? redirectCandidate
      : '/dashboard'

  if (isDashboardAuthEnabled()) {
    const existingUser = await getSessionUser().catch(() => null)
    if (existingUser) redirect(redirectTo)
  }

  return (
    <main className="admin-login-wrapper" dir="rtl">
      <div className="admin-login-container">
        <div className="admin-login-brand-panel">
          <div className="admin-login-brand-content">
            <img
              src="/logo.png"
              alt="مال وأعمال"
              className="mx-auto mb-5 h-20 w-auto max-w-full object-contain"
            />
            <h1 className="admin-login-brand-title">مال وأعمال</h1>
            <p className="admin-login-brand-subtitle">
              منصة الأخبار الاقتصادية الرائدة في مصر
            </p>
            <div className="admin-login-brand-features">
              <div className="admin-login-feature">
                <ShieldCheck size={18} aria-hidden="true" />
                <span>أمان متقدم</span>
              </div>
              <div className="admin-login-feature">
                <Newspaper size={18} aria-hidden="true" />
                <span>محتوى موثوق</span>
              </div>
              <div className="admin-login-feature">
                <Globe size={18} aria-hidden="true" />
                <span>تغطية شاملة</span>
              </div>
            </div>
          </div>
        </div>
        <div className="admin-login-form-panel">
          <div className="admin-login-card">
            <header className="admin-login-header">
              <img
                src="/logo.png"
                alt="مال وأعمال"
                className="mx-auto mb-3 h-12 w-auto object-contain"
              />
              <span className="admin-lock-pill">
                <ShieldCheck size={14} aria-hidden="true" />
                بوابة الوصول الآمن
              </span>
              <h1 className="admin-portal-title">مرحبًا بعودتك</h1>
              <p className="admin-portal-subtitle">
                سجّل الدخول إلى لوحة إدارة مال وأعمال
              </p>
            </header>

            <LoginForm redirectTo={redirectTo} />
            <p className="admin-login-caption">الأخبار الاقتصادية برؤية مهنية</p>
          </div>
        </div>
      </div>
    </main>
  )
}
