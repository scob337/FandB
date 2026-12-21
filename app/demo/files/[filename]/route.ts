import { getDemoIssues } from '@/src/demo/demoDataService'

function createPdf(title: string): string {
  const escapedTitle = title.replace(/[\\()]/g, '\\$&').replace(/[^\x20-\x7E]/g, '')
  const stream = `BT /F1 24 Tf 72 700 Td (Mal & A'mal) Tj 0 -42 Td /F1 16 Tf (${escapedTitle}) Tj 0 -34 Td /F1 11 Tf (Demonstration PDF preview - sample content only.) Tj ET\n`
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}endstream`,
  ]
  let document = '%PDF-1.4\n'
  const offsets = [0]
  for (const [index, object] of objects.entries()) {
    offsets.push(document.length)
    document += `${index + 1} 0 obj\n${object}\nendobj\n`
  }
  const xrefOffset = document.length
  document += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  for (const offset of offsets.slice(1)) {
    document += `${String(offset).padStart(10, '0')} 00000 n \n`
  }
  document += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  return document
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params
  const issue = getDemoIssues('en').find(
    (item) => item.pdfUrl?.split('/').pop() === filename,
  )
  const reportTitles: Record<string, string> = {
    'market-outlook-2026.pdf': '2026 Market Outlook',
    'markets-brief.pdf': 'Markets Brief',
  }
  const title = issue?.translation.title ?? reportTitles[filename]
  if (!title) return new Response('Not found', { status: 404 })

  return new Response(createPdf(title), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${filename}"`,
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
