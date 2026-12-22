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

export async function requireDashboardPermission(
  permission: string,
): Promise<UserProfile> {
  const user = await requireDashboardUser()
  if (
    !user.permissions.includes('*') &&
    !user.permissions.includes(permission)
  ) {
    redirect('/dashboard')
  }
  return user
}

export async function requireAnyDashboardPermission(
  permissions: string[],
): Promise<UserProfile> {
  const user = await requireDashboardUser()
  if (
    !user.permissions.includes('*') &&
    !permissions.some((permission) => user.permissions.includes(permission))
  ) {
    redirect('/dashboard')
  }
  return user
}
