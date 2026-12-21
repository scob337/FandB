// GET /api/v1/dashboard/activity
import prisma from '@/lib/db'
import { requireAuth, requirePermission } from '@/lib/auth'
import { apiSuccess, handleApiError } from '@/lib/server/api-response'

export async function GET() {
  try {
    const user = await requireAuth()
    requirePermission(user, 'activity_logs.read')
    const logs = await prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    })
    return apiSuccess(logs)
  } catch (err) {
    return handleApiError(err)
  }
}
