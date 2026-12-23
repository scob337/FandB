'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import type { VideoAsideSettings } from '@/lib/site-content'

const pageLabels = {
  home: 'الصفحة الرئيسية',
  listing: 'صفحات قوائم المقالات',
  article: 'صفحة المقال',
} as const

export function VideoAsideSettingsForm({
  initialSettings,
}: {
  initialSettings: VideoAsideSettings
}) {
  const router = useRouter()
  const [settings, setSettings] = useState(initialSettings)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    try {
      const response = await fetch('/api/v1/dashboard/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'videoAsideSettings', value: settings }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(result?.error?.message ?? 'تعذر حفظ إعدادات الفيديو')
      }
      setMessage('تم حفظ إعدادات الفيديو')
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر حفظ إعدادات الفيديو')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="dash-form grid gap-5" onSubmit={save}>
      <label className="flex items-center gap-2 text-13 font-semibold">
        <input
          type="checkbox"
          checked={settings.enabled}
          onChange={(event) =>
            setSettings((current) => ({ ...current, enabled: event.target.checked }))
          }
        />
        إظهار شريط الفيديو على الموقع
      </label>

      <fieldset className="grid gap-3 border border-tone-e2dfd5 p-4">
        <legend>الظهور حسب نوع الصفحة</legend>
        {Object.entries(pageLabels).map(([page, label]) => (
          <label className="flex items-center gap-2 text-13" key={page}>
            <input
              type="checkbox"
              checked={settings.pages[page as keyof VideoAsideSettings['pages']]}
              onChange={(event) => {
                const pageKey = page as keyof VideoAsideSettings['pages']
                setSettings((current) => ({
                  ...current,
                  pages: { ...current.pages, [pageKey]: event.target.checked },
                }))
              }}
            />
            {label}
          </label>
        ))}
      </fieldset>

      {(['ar', 'en'] as const).map((locale) => (
        <label className="grid gap-2 text-13 font-semibold" key={locale}>
          {locale === 'ar' ? 'عنوان الشريط بالعربية' : 'Aside title in English'}
          <input
            className="dash-input"
            dir={locale === 'ar' ? 'rtl' : 'ltr'}
            value={settings.title[locale]}
            onChange={(event) =>
              setSettings((current) => ({
                ...current,
                title: { ...current.title, [locale]: event.target.value },
              }))
            }
          />
        </label>
      ))}

      <label className="grid gap-2 text-13 font-semibold">
        عدد الفيديوهات
        <input
          className="dash-input"
          type="number"
          min={1}
          max={12}
          value={settings.limit}
          onChange={(event) =>
            setSettings((current) => ({
              ...current,
              limit: Math.max(1, Math.min(12, Number(event.target.value))),
            }))
          }
        />
      </label>

      {message && <p role="status">{message}</p>}
      <button className="video-aside-save-button btn-primary w-fit" type="submit" disabled={saving}>
        {saving ? 'جارٍ الحفظ...' : 'حفظ الإعدادات'}
      </button>
    </form>
  )
}
