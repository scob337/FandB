import 'server-only'

export type ApiSuccess<T> = {
  data: T
  error: null
}

export type ApiFailure = {
  data: null
  error: {
    code: string
    message: string
    details?: unknown
  }
}

export function apiSuccess<T>(data: T, initOrStatus?: ResponseInit | number): Response {
  const init: ResponseInit =
    typeof initOrStatus === 'number' ? { status: initOrStatus } : (initOrStatus ?? {})
  return Response.json({ data, error: null } satisfies ApiSuccess<T>, init)
}

export function apiFailure(
  status: number,
  code: string,
  message: string,
  details?: unknown,
): Response {
  return Response.json(
    {
      data: null,
      error: { code, message, ...(details ? { details } : {}) },
    } satisfies ApiFailure,
    { status },
  )
}

export function handleApiError(err: unknown): Response {
  console.error('[api-error]', err)
  if (err instanceof Error) {
    if (err.message === 'UNAUTHORIZED') {
      return apiFailure(401, 'UNAUTHORIZED', 'Authentication required')
    }
    if (err.message === 'FORBIDDEN') {
      return apiFailure(403, 'FORBIDDEN', 'Insufficient permissions')
    }
    if (err.message === 'NOT_FOUND') {
      return apiFailure(404, 'NOT_FOUND', 'Resource not found')
    }
  }

  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String(err.code)
      : null
  if (code === 'P1000' || code === 'P1001') {
    return apiFailure(
      503,
      'DATABASE_UNAVAILABLE',
      'Database connection failed. Check DATABASE_URL and database availability.',
    )
  }
  if (code === 'P2002') {
    return apiFailure(409, 'CONFLICT', 'A record with these values already exists')
  }
  if (code === 'P2003') {
    return apiFailure(409, 'CONFLICT', 'This record is still referenced by other content')
  }
  if (code === 'P2025') {
    return apiFailure(404, 'NOT_FOUND', 'Resource not found')
  }

  return apiFailure(500, 'INTERNAL_ERROR', 'An unexpected error occurred')
}
