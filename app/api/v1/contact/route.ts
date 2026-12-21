import { z } from 'zod'
import { apiFailure, apiSuccess } from '@/lib/server/api-response'

const ContactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(5000),
  company: z.string().max(200).optional(),
})

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return apiFailure(400, 'INVALID_JSON', 'Invalid request body')
  }

  const parsed = ContactSchema.safeParse(body)
  if (!parsed.success) {
    return apiFailure(
      400,
      'VALIDATION_ERROR',
      'Please check the contact form fields',
      parsed.error.flatten(),
    )
  }

  if (parsed.data.company) return apiSuccess({ sent: true })

  const apiKey = process.env.RESEND_API_KEY
  const recipient = process.env.CONTACT_EMAIL
  const sender = process.env.CONTACT_FROM_EMAIL
  if (!apiKey || !recipient || !sender) {
    return apiFailure(
      503,
      'CONTACT_NOT_CONFIGURED',
      'Contact service is temporarily unavailable',
    )
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: parsed.data.email,
        subject: `Website contact: ${parsed.data.subject}`,
        text: [
          `Name: ${parsed.data.name}`,
          `Email: ${parsed.data.email}`,
          '',
          parsed.data.message,
        ].join('\n'),
      }),
      signal: AbortSignal.timeout(10_000),
    })

    if (!response.ok) {
      return apiFailure(
        502,
        'CONTACT_DELIVERY_FAILED',
        'Unable to send your message right now',
      )
    }

    return apiSuccess({ sent: true })
  } catch {
    return apiFailure(
      502,
      'CONTACT_DELIVERY_FAILED',
      'Unable to send your message right now',
    )
  }
}
