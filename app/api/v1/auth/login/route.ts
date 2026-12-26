// API route: POST /api/v1/auth/login
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { createSession, SESSION_EXPIRES_DAYS, verifyPassword } from '@/lib/auth'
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
    const maxAge = SESSION_EXPIRES_DAYS * 86400
    const expires = new Date(Date.now() + maxAge * 1000)
    const forwardedProto = req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim()
    const isSecure =
      req.nextUrl.protocol === 'https:' ||
      forwardedProto === 'https' ||
      process.env.VERCEL === '1'

    const cookieStore = await cookies()
    cookieStore.set('session', token, {
      httpOnly: true,
      secure: isSecure,
      sameSite: 'lax',
      maxAge,
      expires,
      path: '/',
    })

    return apiSuccess({ id: user.id, email: user.email, name: user.name })
  } catch (err) {
    console.error('[auth/login]', err)
    return apiFailure(500, 'INTERNAL_ERROR', 'Login failed')
  }
}
