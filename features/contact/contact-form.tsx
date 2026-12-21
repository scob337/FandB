'use client'

import { useState, type FormEvent } from 'react'
import type { PublicSiteContent } from '@/lib/site-content'

type ContactFormProps = {
  locale: 'ar' | 'en'
  siteContent: PublicSiteContent
}

type ApiResult = {
  data: { sent: boolean } | null
  error: { message: string } | null
}

export function ContactForm({ locale, siteContent }: ContactFormProps) {
  const isArabic = locale === 'ar'
  const copy = (key: keyof typeof siteContent.copy) => siteContent.copy[key][locale]
  const [isSending, setIsSending] = useState(false)
  const [feedback, setFeedback] = useState<{
    success: boolean
    message: string
  } | null>(null)

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setIsSending(true)
    setFeedback(null)

    const formData = new FormData(form)
    try {
      const response = await fetch('/api/v1/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(formData)),
      })
      const result = (await response.json()) as ApiResult
      if (!response.ok || !result.data?.sent) {
        setFeedback({
          success: false,
          message:
            result.error?.message ??
            copy('contact.errorMessage'),
        })
        return
      }

      form.reset()
      setFeedback({
        success: true,
        message: copy('contact.successMessage'),
      })
    } catch {
      setFeedback({
        success: false,
        message: isArabic
          ? 'تعذر الاتصال بالخدمة. حاول مرة أخرى لاحقاً.'
          : 'Could not reach the contact service. Please try again later.',
      })
    } finally {
      setIsSending(false)
    }
  }

  return (
    <form className="contact-form grid gap-scale-18px-6d27d5 [padding-t:clamp(20px,] [padding-r:4vw,] [padding-b:36px)] [padding-l:4vw,] border border-line rounded-radius-8px bg-paper-strong" onSubmit={submitForm}>
      <label>
        <span>{copy('contact.nameLabel')}</span>
        <input
          name="name"
          autoComplete="name"
          minLength={2}
          maxLength={100}
          required
        />
      </label>
      <label>
        <span>{copy('contact.emailLabel')}</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
        />
      </label>
      <label>
        <span>{copy('contact.subjectLabel')}</span>
        <input name="subject" minLength={3} maxLength={160} required />
      </label>
      <label>
        <span>{copy('contact.messageLabel')}</span>
        <textarea
          name="message"
          rows={7}
          minLength={10}
          maxLength={5000}
          required
        />
      </label>
      <label className="contact-honeypot absolute w-px h-px overflow-hidden whitespace-nowrap" aria-hidden="true">
        <span>Company</span>
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <button type="submit" className="contact-submit justify-self-start min-h-scale-46px-1d2a8e py-0 px-6 border-0 rounded-radius-4px bg-accent text-white font-bold cursor-pointer disabled:cursor-wait disabled:opacity-[0.7]" disabled={isSending}>
        {isSending ? copy('contact.sendingLabel') : copy('contact.submitLabel')}
      </button>
      {feedback && (
        <p
          className={
            feedback.success
              ? 'contact-feedback contact-feedback-success m-0 text-sm'
              : 'contact-feedback contact-feedback-error m-0 text-sm'
          }
          role="status"
        >
          {feedback.message}
        </p>
      )}
    </form>
  )
}
