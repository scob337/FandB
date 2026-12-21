// Dashboard layout — wraps all dashboard pages
import { getSessionUser, isDashboardAuthEnabled } from '@/lib/auth'
import type { UserProfile } from '@/lib/types'
import { DashboardChrome } from './dashboard-chrome'

type DashboardLayoutProps = {
  children: React.ReactNode
  publicPreview: boolean
}

export async function DashboardLayout({ children, publicPreview }: DashboardLayoutProps) {
  const user = await getSessionUser().catch(() => null)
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
