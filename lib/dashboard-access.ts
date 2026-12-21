import { redirect } from 'next/navigation'
import { getSessionUser, isDashboardPublicPreviewEnabled } from '@/lib/auth'
import type { UserProfile } from '@/lib/types'

export async function isPublicDashboardPreviewVisitor(): Promise<boolean> {
  return isDashboardPublicPreviewEnabled() && !(await getSessionUser())
}

export async function requireDashboardUser(): Promise<UserProfile> {
  const user = await getSessionUser()
  if (user) return user
  redirect(isDashboardPublicPreviewEnabled() ? '/dashboard' : '/admin-portal/login')
}
