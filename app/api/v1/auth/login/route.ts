// API route: POST /api/v1/auth/login
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { createSession, verifyPassword } from '@/lib/auth'
import { apiSuccess, apiFailure } from '@/lib/server/api-response'
import { cookies } from 'next/headers'

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const result = LoginSchema.safeParse(body)

    if (!result.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid input', result.error.flatten())
    }

    const { email, password } = result.data

    const user = await prisma.user.findUnique({
      where: { email, isActive: true, deletedAt: null },
    })

    if (!user) {
      return apiFailure(401, 'INVALID_CREDENTIALS', 'Invalid email or password')
    }

    const valid = await verifyPassword(password, user.passwordHash)
    if (!valid) {
      return apiFailure(401, 'INVALID_CREDENTIALS', 'Invalid email or password')
    }

    const token = await createSession(user.id)

    const cookieStore = await cookies()
    cookieStore.set('session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: Number(process.env.AUTH_EXPIRES_DAYS ?? 7) * 86400,
      path: '/',
    })

    return apiSuccess({ id: user.id, email: user.email, name: user.name })
  } catch (err) {
    console.error('[auth/login]', err)
    return apiFailure(500, 'INTERNAL_ERROR', err instanceof Error ? err.message : 'Login failed')
  }
}
