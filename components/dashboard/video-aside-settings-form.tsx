'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import type { VideoAsideSettings } from '@/lib/site-content'
import { toast } from '@/lib/toast'

const pageLabels = {
  home: 'الصفحة الرئيسية',
  listing: 'صفحات قوائم المقالات',
  article: 'صفحة المقال',
} as const

export function VideoAsideSettingsForm({
  initialSettings,
  videos = [],
}: {
  initialSettings: VideoAsideSettings
  videos?: Array<{ id: string; title: string }>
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
      const successMsg = 'تم حفظ إعدادات الفيديو'
      setMessage(successMsg)
      toast.success(successMsg)
      router.refresh()
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'تعذر حفظ إعدادات الفيديو'
      setMessage(errorMsg)
      toast.error(errorMsg)
    } finally {
      setSaving(false)
    }
  }

  function toggleVideo(videoId: string) {
    setSettings((current) => {
      const selected = current.selectedVideoIds ?? []
      const next = selected.includes(videoId)
        ? selected.filter((id) => id !== videoId)
        : [...selected, videoId].slice(0, 12)
      return { ...current, selectedVideoIds: next }
    })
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

      <fieldset className="grid gap-3 border border-tone-e2dfd5 p-4">
        <legend>الفيديوهات المحددة للظهور</legend>
        <p className="dash-form-hint text-muted text-13 leading-line-1-7-58e6d3">
          اختر فيديوهات محددة لتظهر في الشريط والقسم بدل الاختيار التلقائي. اتركها فارغة للاختيار التلقائي.
        </p>
        {videos.length === 0 ? (
          <p className="text-muted text-13">لا توجد فيديوهات منشورة بعد.</p>
        ) : (
          <div className="grid max-h-64 gap-2 overflow-y-auto">
            {videos.map((video) => {
              const checked = (settings.selectedVideoIds ?? []).includes(video.id)
              return (
                <label className="flex items-center gap-2 text-13" key={video.id}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleVideo(video.id)}
                  />
                  <span className="truncate">{video.title || video.id}</span>
                </label>
              )
            })}
          </div>
        )}
      </fieldset>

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
      <button className="video-aside-save-button btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait" type="submit" disabled={saving}>
        {saving ? <Loader2 size={15} className="animate-spin" /> : null}
        {saving ? 'جارٍ الحفظ...' : 'حفظ الإعدادات'}
      </button>
    </form>
  )
}
