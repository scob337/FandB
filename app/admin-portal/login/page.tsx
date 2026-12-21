// Dedicated Administrative Portal Login Page
import type { Metadata } from 'next'
import { LoginForm } from '@/features/dashboard/login/login-form'
import { Shield } from 'lucide-react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'بوابة الإدارة المركزية والتحرير | مال وأعمال',
  robots: { index: false, follow: false },
}

export default function AdminPortalLoginPage() {
  return (
    <div className="admin-login-wrapper min-h-screen flex items-center justify-center bg-image-admin-login-wrapper-radial-gradient-circle-a-4ef5a3 p-6">
      <div className="admin-login-card w-full max-w-110 bg-tone-fffdfa rounded-radius-12px shadow-elevation-0-24px-64px-rgba-0-0-0-0-3a193e py-10 px-9 border border-tone-rgba-255-255-255-0-1-536e66">
        <div className="admin-login-header text-center mb-6">
          <div className="admin-badge-row flex justify-center mb-3">
            <span className="admin-lock-pill inline-flex items-center gap-scale-6px-d6eb23 py-1 px-3 bg-tone-b20f3a text-white text-10 font-extrabold rounded-radius-20px tracking-tracking-0-04em-a3adac">
              <Shield size={13} />
              بوابة الوصول المحمي
            </span>
          </div>
          <h1 className="admin-portal-title mt-0 mr-0 mb-1 ml-0 text-size-28px-21f02b font-black text-tone-182b2c tracking-tracking-0-04em-7e30c1">مال وأعمال</h1>
          <p className="admin-portal-subtitle m-0 text-xs text-tone-69716d">منظومة الإدارة التحريرية والنشر الرقمي</p>
        </div>

        <LoginForm />
      </div>
    </div>
  )
}
