// Dashboard root — /dashboard/layout.tsx
import type { Metadata } from 'next'
import { DashboardLayout } from '@/layouts/dashboard/dashboard-layout'
import { ReduxProvider } from '@/lib/redux-provider'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { template: '%s | لوحة التحكم', default: 'لوحة التحكم' },
  robots: { index: false, follow: false },
}

export default async function Layout({ children }: { children: React.ReactNode }) {
  const publicPreview = false

  return (
    <ReduxProvider>
      <DashboardLayout publicPreview={publicPreview}>{children}</DashboardLayout>
    </ReduxProvider>
  )
}
