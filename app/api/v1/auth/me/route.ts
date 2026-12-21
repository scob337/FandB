// GET /api/v1/auth/me
import { getSessionUser } from '@/lib/auth'
import { apiSuccess, apiFailure } from '@/lib/server/api-response'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return apiFailure(401, 'UNAUTHORIZED', 'Not authenticated')
  return apiSuccess(user)
}
