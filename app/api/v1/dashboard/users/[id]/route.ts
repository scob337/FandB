// Dashboard single user API
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import { requireAuth, requirePermission, hashPassword, isAdminUser } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiSuccess, apiFailure, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const UpdateUserSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  password: z.string().min(8).optional(),
  avatarUrl: z.string().url().optional().nullable(),
  bio: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  permissions: z.array(z.string().trim().min(1)).optional(),
  categoryIds: z.array(z.string().min(1)).optional(),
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
          include: {
            role: {
              include: { rolePermissions: { include: { permission: true } } },
            },
          },
        },
        userPermissions: { include: { permission: true } },
        categoryAccess: { select: { categoryId: true } },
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
    if (id === user.id && data.isActive === false) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Cannot deactivate your own account')
    }
    if (
      id === user.id &&
      !isAdminUser(user) &&
      (data.permissions !== undefined || data.categoryIds !== undefined)
    ) {
      return apiFailure(
        403,
        'FORBIDDEN',
        'لا يمكنك تعديل صلاحياتك بنفسك — يجب أن يقوم الأدمن بذلك',
      )
    }
    const [permissions, categories] = await Promise.all([
      data.permissions === undefined
        ? Promise.resolve(null)
        : prisma.permission.findMany({
            where: { key: { in: data.permissions } },
            select: { id: true },
          }),
      data.categoryIds === undefined
        ? Promise.resolve(null)
        : prisma.category.findMany({
            where: { id: { in: data.categoryIds } },
            select: { id: true },
          }),
    ])

    if (
      permissions &&
      permissions.length !== new Set(data.permissions).size
    ) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Unknown permission selected')
    }
    if (categories && categories.length !== new Set(data.categoryIds).size) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Unknown category selected')
    }

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id, deletedAt: null },
        data: {
          ...(data.name !== undefined && { name: data.name }),
          ...(data.email !== undefined && { email: data.email }),
          ...(data.password !== undefined && { passwordHash: await hashPassword(data.password) }),
          ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
          ...(data.bio !== undefined && { bio: data.bio }),
          ...(data.isActive !== undefined && { isActive: data.isActive }),
        },
      })

      if (permissions !== null) {
        await tx.userPermission.deleteMany({ where: { userId: id } })
        if (permissions.length) {
          await tx.userPermission.createMany({
            data: permissions.map(({ id: permissionId }) => ({
              userId: id,
              permissionId,
            })),
          })
        }
      }
      if (categories !== null) {
        await tx.userCategoryAccess.deleteMany({ where: { userId: id } })
        if (categories.length) {
          await tx.userCategoryAccess.createMany({
            data: categories.map(({ id: categoryId }) => ({
              userId: id,
              categoryId,
            })),
          })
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
    if (id === user.id) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Cannot delete your own account')
    }

    const existing = await prisma.user.findUnique({
      where: { id },
      select: { id: true },
    })
    if (!existing) {
      return apiFailure(404, 'NOT_FOUND', 'User not found')
    }

    await prisma.$transaction(async (tx) => {
      await tx.session.deleteMany({ where: { userId: id } })
      await tx.userRole.deleteMany({ where: { userId: id } })
      await tx.userPermission.deleteMany({ where: { userId: id } })
      await tx.userCategoryAccess.deleteMany({ where: { userId: id } })
      await tx.activityLog.updateMany({
        where: { userId: id },
        data: { userId: null },
      })
      await tx.article.updateMany({
        where: { userId: id },
        data: { userId: user.id },
      })
      await tx.articleRevision.updateMany({
        where: { userId: id },
        data: { userId: user.id },
      })
      await tx.editorialNote.updateMany({
        where: { userId: id },
        data: { userId: user.id },
      })

      const linkedAuthor = await tx.author.findUnique({
        where: { userId: id },
        select: { id: true, _count: { select: { articles: true } } },
      })
      if (linkedAuthor) {
        if (linkedAuthor._count.articles === 0) {
          await tx.author.delete({ where: { id: linkedAuthor.id } })
        } else {
          await tx.author.update({
            where: { id: linkedAuthor.id },
            data: { userId: null },
          })
        }
      }

      await tx.user.delete({ where: { id } })
    })

    revalidateCacheTags(CACHE_TAGS.users, CACHE_TAGS.authors, CACHE_TAGS.activity)
    return apiSuccess({ ok: true })
  } catch (err) {
    return handleApiError(err)
  }
}
