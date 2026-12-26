'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from '@/lib/toast'

export function SettingsForm({ settings }: { settings: Record<string, string> }) {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')
    const form = new FormData(event.currentTarget)
    const entries = [
      ['siteNameAr', 'siteNameAr'],
      ['siteNameEn', 'siteNameEn'],
      ['siteDescAr', 'siteDescAr'],
      ['contactEmail', 'contactEmail'],
      ['facebookUrl', 'facebookUrl'],
      ['instagramUrl', 'instagramUrl'],
      ['twitterUrl', 'twitterUrl'],
      ['linkedinUrl', 'linkedinUrl'],
      ['youtubeUrl', 'youtubeUrl'],
      ['tiktokUrl', 'tiktokUrl'],
    ] as const
    try {
      for (const [key, field] of entries) {
        const response = await fetch('/api/v1/dashboard/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key, value: form.get(field) }),
        })
        if (!response.ok) {
          throw new Error(`Failed to save setting: ${key}`)
        }
      }
      const successMsg = 'تم حفظ الإعدادات بنجاح'
      setMessage(successMsg)
      toast.success(successMsg)
      router.refresh()
    } catch {
      const errorMsg = 'تعذر حفظ الإعدادات'
      setMessage(errorMsg)
      toast.error(errorMsg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="dash-form" onSubmit={handleSubmit}>
      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="site-name-ar">اسم المنصة (عربي)</label>
        <input id="site-name-ar" name="siteNameAr" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" defaultValue={settings.siteNameAr || 'مجلة مال وأعمال'} />
      </div>
      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="site-name-en">اسم المنصة (English)</label>
        <input id="site-name-en" name="siteNameEn" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" defaultValue={settings.siteNameEn || "Mal & A'mal Magazine"} />
      </div>
      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="site-desc-ar">الوصف الافتراضي (SEO)</label>
        <textarea id="site-desc-ar" name="siteDescAr" className="dash-textarea w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent min-h-25 resize-y" defaultValue={settings.siteDescAr || 'منصة النشر والصحافة الاقتصادية الرائدة في المال والأعمال والاستثمار والأسواق.'} />
      </div>
      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="contact-email">البريد الإلكتروني للتواصل</label>
        <input id="contact-email" name="contactEmail" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" type="email" defaultValue={settings.contactEmail || 'contact@malaw3mal.com'} />
      </div>
      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="twitter-url">رابط منصة X</label>
        <input id="twitter-url" name="twitterUrl" type="url" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" defaultValue={settings.twitterUrl || 'https://x.com/malaw3mal'} />
      </div>
      <fieldset className="dash-social-fields grid grid-cols-2 [gap:0_16px] mt-6 mr-0 mb-5 ml-0 p-scale-18px-6d27d5 border border-tone-e2dfd5 rounded-radius-10px bg-tone-fbfaf7 max-768:grid-cols-1">
        <legend>روابط المنصات الاجتماعية</legend>
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="facebook-url">فيسبوك</label>
          <input id="facebook-url" name="facebookUrl" type="url" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" defaultValue={settings.facebookUrl || ''} placeholder="https://facebook.com/malaw3mal" />
        </div>
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="instagram-url">إنستغرام</label>
          <input id="instagram-url" name="instagramUrl" type="url" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" defaultValue={settings.instagramUrl || ''} placeholder="https://instagram.com/malaw3mal" />
        </div>
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="linkedin-url">لينكدإن</label>
          <input id="linkedin-url" name="linkedinUrl" type="url" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" defaultValue={settings.linkedinUrl || ''} placeholder="https://linkedin.com/company/malaw3mal" />
        </div>
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="youtube-url">يوتيوب</label>
          <input id="youtube-url" name="youtubeUrl" type="url" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" defaultValue={settings.youtubeUrl || ''} placeholder="https://youtube.com/@malaw3mal" />
        </div>
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor="tiktok-url">تيك توك</label>
          <input id="tiktok-url" name="tiktokUrl" type="url" className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" defaultValue={settings.tiktokUrl || ''} placeholder="https://tiktok.com/@malaw3mal" />
        </div>
      </fieldset>
      {message && <p className={message.includes('نجاح') ? 'dash-form-success mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs' : 'dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs'} role="status">{message}</p>}
      <button type="submit" className="btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait" disabled={submitting}>{submitting ? 'جارٍ الحفظ...' : 'حفظ الإعدادات'}</button>
    </form>
  )
}
