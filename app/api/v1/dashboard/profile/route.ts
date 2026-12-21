import { type NextRequest } from 'next/server'
import { z } from 'zod'
import { requireAuth, verifyPassword, hashPassword } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiSuccess, apiFailure, handleApiError } from '@/lib/server/api-response'
import { syncUserAuthor } from '@/lib/server/author-sync'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'

const ProfileSchema = z.object({
  name: z.string().min(2),
  username: z.string().min(3).nullable().optional(),
  email: z.string().email(),
  bio: z.string().nullable().optional(),
  avatarUrl: z.string().url().nullable().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).optional(),
})

export async function PUT(req: NextRequest) {
  try {
    const sessionUser = await requireAuth()
    const data = ProfileSchema.parse(await req.json())
    const existing = await prisma.user.findFirst({
      where: { email: data.email, id: { not: sessionUser.id }, deletedAt: null },
      select: { id: true },
    })
    if (existing) return apiFailure(409, 'CONFLICT', 'This email is already in use')

    if (data.username) {
      const usernameTaken = await prisma.user.findFirst({
        where: { username: data.username, id: { not: sessionUser.id }, deletedAt: null },
        select: { id: true },
      })
      if (usernameTaken) return apiFailure(409, 'CONFLICT', 'This username is already in use')
    }

    let passwordHash: string | undefined
    if (data.newPassword) {
      const current = await prisma.user.findUnique({
        where: { id: sessionUser.id },
        select: { passwordHash: true },
      })
      if (!current || !(await verifyPassword(data.currentPassword ?? '', current.passwordHash))) {
        return apiFailure(400, 'INVALID_PASSWORD', 'Current password is incorrect')
      }
      passwordHash = await hashPassword(data.newPassword)
    }

    const updated = await prisma.user.update({
      where: { id: sessionUser.id },
      data: {
        name: data.name,
        username: data.username ?? null,
        email: data.email,
        bio: data.bio ?? null,
        avatarUrl: data.avatarUrl ?? null,
        ...(passwordHash ? { passwordHash } : {}),
      },
      select: { id: true, name: true, username: true, bio: true, avatarUrl: true },
    })

    await syncUserAuthor(updated)

    revalidateCacheTags(CACHE_TAGS.users, CACHE_TAGS.authors, CACHE_TAGS.articles)
    return apiSuccess({ ok: true })
  } catch (err) {
    return handleApiError(err)
  }
}
