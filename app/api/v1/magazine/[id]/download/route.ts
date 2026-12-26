import { NextResponse, type NextRequest } from 'next/server'
import prisma from '@/lib/db'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const issue = await prisma.magazineIssue.findFirst({
      where: { id, publishedAt: { not: null } },
      select: { issueNumber: true, pdfUrl: true },
    })

    if (!issue || !issue.pdfUrl) {
      return NextResponse.json({ error: 'PDF not found' }, { status: 404 })
    }

    const pdfUrl = issue.pdfUrl.startsWith('http://') || issue.pdfUrl.startsWith('https://')
      ? issue.pdfUrl
      : new URL(issue.pdfUrl, req.nextUrl.origin).toString()

    const upstream = await fetch(pdfUrl)
    if (!upstream.ok || !upstream.body) {
      return NextResponse.json({ error: 'Failed to fetch PDF' }, { status: 502 })
    }

    const filename = `mal-amal-issue-${issue.issueNumber}.pdf`
    const headers = new Headers({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'public, max-age=3600',
    })

    const contentLength = upstream.headers.get('content-length')
    if (contentLength) {
      headers.set('Content-Length', contentLength)
    }

    return new NextResponse(upstream.body, { status: 200, headers })
  } catch (err) {
    console.error('[magazine/download]', err)
    return NextResponse.json({ error: 'Download failed' }, { status: 500 })
  }
}
