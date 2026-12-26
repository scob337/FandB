// Dashboard layout — wraps all dashboard pages
import { redirect } from 'next/navigation'
import { getSessionUser, isDashboardAuthEnabled, isDashboardPublicPreviewEnabled } from '@/lib/auth'
import type { UserProfile } from '@/lib/types'
import { DashboardChrome } from './dashboard-chrome'

type DashboardLayoutProps = {
  children: React.ReactNode
  publicPreview: boolean
}

export async function DashboardLayout({ children, publicPreview }: DashboardLayoutProps) {
  const user = await getSessionUser().catch(() => null)
  if (!user && isDashboardAuthEnabled() && !isDashboardPublicPreviewEnabled()) {
    redirect('/admin-portal/login')
  }
  return (
    <DashboardChrome
      user={user as UserProfile | null}
      publicPreview={publicPreview}
      authEnabled={isDashboardAuthEnabled()}
    >
      {children}
    </DashboardChrome>
  )
}
