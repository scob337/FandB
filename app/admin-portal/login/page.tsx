// Dedicated Administrative Portal Login Page
import type { Metadata } from 'next'
import { LoginForm } from '@/features/dashboard/login/login-form'
import { Newspaper, ShieldCheck } from 'lucide-react'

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

  return (
    <main className="admin-login-wrapper" dir="rtl">
      <div className="admin-login-card">
        <header className="admin-login-header">
          <span className="admin-login-brand-mark" aria-hidden="true">
            <Newspaper size={23} />
          </span>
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
    </main>
  )
}
