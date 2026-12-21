// Dashboard single user API
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import { requireAuth, requirePermission } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiSuccess, apiFailure, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const UpdateUserSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  avatarUrl: z.string().url().optional().nullable(),
  bio: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  roleIds: z.array(z.string()).optional(),
  roleName: z.string().optional(),
})

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'users.manage')

    const { id } = await params

    const found = await prisma.user.findUnique({
      where: { id, deletedAt: null },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        bio: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        roles: {
          include: { role: true },
        },
        _count: { select: { articles: true } },
      },
    })

    if (!found) {
      return apiFailure(404, 'NOT_FOUND', 'User not found')
    }

    return apiSuccess(found)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'users.manage')

    const { id } = await params
    const body = await req.json()
    const data = UpdateUserSchema.parse(body)

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id, deletedAt: null },
        data: {
          ...(data.name !== undefined && { name: data.name }),
          ...(data.email !== undefined && { email: data.email }),
          ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
          ...(data.bio !== undefined && { bio: data.bio }),
          ...(data.isActive !== undefined && { isActive: data.isActive }),
        },
      })

      if (data.roleIds !== undefined) {
        // Replace all roles
        await tx.userRole.deleteMany({ where: { userId: id } })
        if (data.roleIds.length > 0) {
          await tx.userRole.createMany({
            data: data.roleIds.map((roleId) => ({ userId: id, roleId })),
            skipDuplicates: true,
          })
        }
      }

      if (data.roleName) {
        const role = await tx.role.findUnique({ where: { name: data.roleName } })
        if (role) {
          await tx.userRole.deleteMany({ where: { userId: id } })
          await tx.userRole.create({ data: { userId: id, roleId: role.id } })
        }
      }
    })

    revalidateCacheTags(CACHE_TAGS.users, CACHE_TAGS.activity)
    return apiSuccess({ id })
  } catch (err) {
    return handleApiError(err)
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'users.manage')

    const { id } = await params

    // Soft delete
    await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    })

    revalidateCacheTags(CACHE_TAGS.users, CACHE_TAGS.activity)
    return apiSuccess({ ok: true })
  } catch (err) {
    return handleApiError(err)
  }
}
