import { NextResponse, type NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  if (
    /^\/_next\/static\/(?:[^/]+\/)?_clientMiddlewareManifest\.js$/.test(
      request.nextUrl.pathname,
    )
  ) {
    return new NextResponse(
      'self.__MIDDLEWARE_MATCHERS = []; self.__MIDDLEWARE_MATCHERS_CB && self.__MIDDLEWARE_MATCHERS_CB();',
      {
        status: 200,
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      },
    )
  }

  const response = NextResponse.next()
  response.headers.set('x-pathname', request.nextUrl.pathname)
  return response
}

export const config = {
  matcher: ['/:path*'],
}
