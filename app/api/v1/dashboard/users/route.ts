// GET & POST /api/v1/dashboard/users
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth, requirePermission, hashPassword } from '@/lib/auth'
import { apiSuccess, apiFailure } from '@/lib/server/api-response'
import { syncUserAuthor } from '@/lib/server/author-sync'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const CreateUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  permissions: z.array(z.string().trim().min(1)).default([]),
  categoryIds: z.array(z.string().min(1)).default([]),
})

export async function GET() {
  try {
    const user = await requireAuth()
    requirePermission(user, 'users.manage')
    const users = await prisma.user.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        isActive: true,
        createdAt: true,
        roles: {
          include: {
            role: {
              include: { rolePermissions: { include: { permission: true } } },
            },
          },
        },
        userPermissions: { include: { permission: true } },
        categoryAccess: { select: { categoryId: true } },
      },
    })
    return apiSuccess(users)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return apiFailure(401, 'UNAUTHORIZED', 'Authentication required')
    return apiFailure(500, 'INTERNAL_ERROR', 'Failed to fetch users')
  }
}

export async function POST(req: NextRequest) {
  try {
    const currentUser = await requireAuth()
    requirePermission(currentUser, 'users.manage')
    const body = await req.json()
    const parsed = CreateUserSchema.safeParse(body)
    if (!parsed.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid user data', parsed.error.flatten())
    }

    const { name, email, password, permissions: permissionKeys, categoryIds } = parsed.data

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return apiFailure(409, 'CONFLICT', 'User with this email already exists')
    }

    const passwordHash = await hashPassword(password)
    const [permissions, categories] = await Promise.all([
      prisma.permission.findMany({ where: { key: { in: permissionKeys } } }),
      prisma.category.findMany({ where: { id: { in: categoryIds } }, select: { id: true } }),
    ])
    if (permissions.length !== new Set(permissionKeys).size) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Unknown permission selected')
    }
    if (categories.length !== new Set(categoryIds).size) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Unknown category selected')
    }

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        userPermissions: {
          create: permissions.map(({ id }) => ({ permissionId: id })),
        },
        categoryAccess: {
          create: categories.map(({ id }) => ({ categoryId: id })),
        },
      },
      select: { id: true, name: true, username: true, bio: true, avatarUrl: true, createdAt: true },
    })

    await syncUserAuthor(user)

    revalidateCacheTags(CACHE_TAGS.users, CACHE_TAGS.authors, CACHE_TAGS.activity)
    return apiSuccess(user, 201)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return apiFailure(401, 'UNAUTHORIZED', 'Authentication required')
    return apiFailure(500, 'INTERNAL_ERROR', 'Failed to create user')
  }
}
