// API route: POST /api/v1/auth/logout
import { cookies } from 'next/headers'
import { deleteSession } from '@/lib/auth'
import { apiSuccess } from '@/lib/server/api-response'

export async function POST() {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value

  if (token) {
    await deleteSession(token)
    cookieStore.delete('session')
  }

  return apiSuccess({ ok: true })
}
