import { z } from 'zod'
import { apiFailure, apiSuccess } from '@/lib/server/api-response'

const healthQuerySchema = z.object({
  detail: z.enum(['basic', 'full']).optional().default('basic'),
})

export function GET(request: Request) {
  const url = new URL(request.url)
  const parsedQuery = healthQuerySchema.safeParse({
    detail: url.searchParams.get('detail') ?? undefined,
  })

  if (!parsedQuery.success) {
    return apiFailure(
      400,
      'INVALID_QUERY',
      'The query parameters are invalid.',
      parsedQuery.error.flatten(),
    )
  }

  return apiSuccess({
    status: 'ok',
    service: 'mal-amal-web',
    ...(parsedQuery.data.detail === 'full'
      ? { apiVersion: 'v1', timestamp: new Date().toISOString() }
      : {}),
  })
}
