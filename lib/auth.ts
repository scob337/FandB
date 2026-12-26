import 'server-only'
import { cookies } from 'next/headers'
import { SignJWT, jwtVerify } from 'jose'
import prisma from '@/lib/db'
import type { UserProfile } from '@/lib/types'

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET ?? 'dev-secret-change-in-prod'
)
const parsedExpiresDays = Number(process.env.AUTH_EXPIRES_DAYS)
export const SESSION_EXPIRES_DAYS =
  Number.isFinite(parsedExpiresDays) && parsedExpiresDays > 0
    ? parsedExpiresDays
    : 30
const AUTH_ENABLED = process.env.DASHBOARD_AUTH_ENABLED === 'true'

export function isDashboardAuthEnabled(): boolean {
  return AUTH_ENABLED
}

export function isDashboardPublicPreviewEnabled(): boolean {
  return AUTH_ENABLED && process.env.DASHBOARD_PUBLIC_PREVIEW !== 'false'
}

const DEV_DASHBOARD_USER: UserProfile = {
  id: 'dev-dashboard-user',
  email: 'dev@local.test',
  name: 'Development User',
  avatarUrl: null,
  roles: ['ADMIN'],
  permissions: ['*'],
  categoryIds: [],
}

export async function createSession(userId: string): Promise<string> {
  const expiresAt = new Date(Date.now() + SESSION_EXPIRES_DAYS * 86400 * 1000)

  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_EXPIRES_DAYS}d`)
    .sign(SECRET)

  await prisma.session.create({
    data: { userId, token, expiresAt },
  })

  return token
}

export async function verifySession(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET)
    const sub = payload.sub
    if (!sub) return null

    const session = await prisma.session.findUnique({
      where: { token },
      select: { expiresAt: true, userId: true },
    })

    if (!session || session.expiresAt < new Date()) return null
    return session.userId
  } catch (err) {
    console.error('[auth/verifySession]', err)
    return null
  }
}

export async function getSessionUser(): Promise<UserProfile | null> {
  if (!AUTH_ENABLED) {
    try {
      const user = await prisma.user.findFirst({
        where: { isActive: true, deletedAt: null },
        orderBy: { createdAt: 'asc' },
        select: { id: true, email: true, name: true, avatarUrl: true },
      })

      if (user) {
        return { ...user, roles: ['ADMIN'], permissions: ['*'], categoryIds: [] }
      }
    } catch {
      return DEV_DASHBOARD_USER
    }

    return DEV_DASHBOARD_USER
  }

  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('session')?.value
    if (!token) return null

    const userId = await verifySession(token)
    if (!userId) return null

    const user = await prisma.user.findUnique({
      where: { id: userId, isActive: true, deletedAt: null },
      include: {
        roles: {
          include: {
            role: {
              include: {
                rolePermissions: { include: { permission: true } },
              },
            },
          },
        },
        userPermissions: { include: { permission: true } },
        categoryAccess: { select: { categoryId: true } },
      },
    })

    if (!user) return null

    const roles = user.roles.map(({ role }) => role.name)
    const permissions = [
      ...new Set([
        ...user.roles.flatMap(({ role }) =>
          role.rolePermissions.map(({ permission }) => permission.key),
        ),
        ...user.userPermissions.map(({ permission }) => permission.key),
      ]),
    ]

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      roles,
      permissions,
      categoryIds: user.categoryAccess.map(({ categoryId }) => categoryId),
    }
  } catch (err) {
    console.error('[auth/getSessionUser]', err)
    return null
  }
}

export async function requireAuth(): Promise<UserProfile> {
  const user = await getSessionUser()
  if (!user) {
    throw new Error('UNAUTHORIZED')
  }
  return user
}

export function isAdminUser(
  user: Pick<UserProfile, 'roles' | 'permissions'>,
): boolean {
  return (
    user.permissions.includes('*') ||
    user.roles.some((role) => role === 'ADMIN' || role === 'SUPER_ADMIN')
  )
}

export function requirePermission(user: UserProfile, permission: string): void {
  if (!AUTH_ENABLED) return
  if (!user.permissions.includes(permission)) {
    throw new Error('FORBIDDEN')
  }
}

export function requireAnyPermission(user: UserProfile, permissions: string[]): void {
  if (!AUTH_ENABLED || user.permissions.includes('*')) return
  if (!permissions.some((permission) => user.permissions.includes(permission))) {
    throw new Error('FORBIDDEN')
  }
}

export function requireCategoryAccess(user: UserProfile, categoryIds: string[]): void {
  if (!AUTH_ENABLED || user.permissions.includes('*')) return
  if (
    categoryIds.length === 0 ||
    categoryIds.some((categoryId) => !user.categoryIds.includes(categoryId))
  ) {
    throw new Error('FORBIDDEN')
  }
}

export function requireGeneralVideoAccess(user: UserProfile): void {
  if (!AUTH_ENABLED || user.permissions.includes('*')) return
  if (!user.permissions.includes('videos.manage_general')) {
    throw new Error('FORBIDDEN')
  }
}

export async function deleteSession(token: string): Promise<void> {
  await prisma.session.deleteMany({ where: { token } })
}

export async function hashPassword(password: string): Promise<string> {
  // Using bcrypt-compatible hashing with crypto (argon2 requires native bindings)
  const { createHash, randomBytes } = await import('crypto')
  const salt = randomBytes(16).toString('hex')
  const hash = createHash('sha256').update(password + salt).digest('hex')
  return `${salt}:${hash}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(':')
  const { createHash } = await import('crypto')
  const test = createHash('sha256').update(password + salt).digest('hex')
  return test === hash
}
