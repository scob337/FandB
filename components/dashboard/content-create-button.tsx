'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Pencil, Plus, Trash2, Upload, X } from 'lucide-react'
import { ImagePicker } from '@/components/dashboard/image-picker'
import { toast } from '@/lib/toast'

type ContentKind = 'magazine' | 'event' | 'video'

const config: Record<ContentKind, {
  endpoint: string
  title: string
  editTitle: string
  buttonLabel: string
}> = {
  magazine: {
    endpoint: '/api/v1/dashboard/magazine',
    title: 'إضافة عدد للمجلة',
    editTitle: 'تعديل عدد المجلة',
    buttonLabel: '+ عدد جديد',
  },
  event: {
    endpoint: '/api/v1/dashboard/events',
    title: 'إضافة فعالية',
    editTitle: 'تعديل الفعالية',
    buttonLabel: '+ فعالية جديدة',
  },
  video: {
    endpoint: '/api/v1/dashboard/videos',
    title: 'إضافة فيديو',
    editTitle: 'تعديل الفيديو',
    buttonLabel: '+ فيديو جديد',
  },
}

type ContentTranslation = {
  locale: string
  title: string
  description?: string | null
  excerpt?: string | null
}

type ContentRecord = {
  id: string
  slug?: string
  issueNumber?: number
  coverUrl?: string | null
  pdfUrl?: string | null
  publishedAt?: string | Date | null
  startsAt?: string | Date
  endsAt?: string | Date | null
  location?: string | null
  isOnline?: boolean
  isPublished?: boolean
  imageUrl?: string | null
  youtubeId?: string | null
  embedUrl?: string | null
  thumbnailUrl?: string | null
  duration?: number | null
  categoryId?: string | null
  articleId?: string | null
  isFeatured?: boolean
  translations?: ContentTranslation[]
}

function getDateInputValue(value: string | Date | null | undefined, includeTime = false) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString()
  return includeTime ? localDate.slice(0, 16) : localDate.slice(0, 10)
}

function TextField({
  name,
  label,
  type = 'text',
  required = false,
  placeholder,
  value,
}: {
  name: string
  label: string
  type?: string
  required?: boolean
  placeholder?: string
  value?: string | number | null
}) {
  return (
    <div className="dash-form-group mb-5">
      <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor={`content-${name}`}>{label}</label>
      <input
        id={`content-${name}`}
        name={name}
        type={type}
        className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent"
        required={required}
        placeholder={placeholder}
        defaultValue={value ?? ''}
      />
    </div>
  )
}

function TextAreaField({
  name,
  label,
  value,
}: {
  name: string
  label: string
  value?: string | null
}) {
  return (
    <div className="dash-form-group mb-5">
      <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor={`content-${name}`}>{label}</label>
      <textarea id={`content-${name}`} name={name} className="dash-textarea w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent min-h-25 resize-y" rows={3} defaultValue={value ?? ''} />
    </div>
  )
}

function ImageUrlField({
  name,
  label,
  value,
}: {
  name: string
  label: string
  value?: string | null
}) {
  const [url, setUrl] = useState(value ?? '')
  return (
    <>
      <ImagePicker label={label} value={url} onChange={setUrl} />
      <input type="hidden" name={name} value={url} />
    </>
  )
}

function PdfUrlField({
  name,
  label,
  value,
}: {
  name: string
  label: string
  value?: string | null
}) {
  const [url, setUrl] = useState(value ?? '')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  async function uploadPdf(file: File) {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
    if (!isPdf) {
      setUploadError('اختر ملف PDF صالحًا')
      return
    }
    if (file.size > 50 * 1024 * 1024) {
      setUploadError('حجم الملف يجب ألا يتجاوز 50 ميجابايت')
      return
    }
    setUploading(true)
    setUploadError('')
    const form = new FormData()
    form.set('file', file)
    form.set('altText', file.name)
    try {
      const response = await fetch('/api/v1/dashboard/upload', { method: 'POST', body: form })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error?.message || 'تعذر رفع ملف PDF')
      setUrl(String(body?.data?.url ?? ''))
      toast.success('تم رفع ملف PDF بنجاح')
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'تعذر رفع ملف PDF'
      setUploadError(message)
      toast.error(message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="dash-form-group mb-5">
      <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor={`content-${name}`}>{label}</label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          id={`content-${name}`}
          name={name}
          type="url"
          className="dash-input flex-1 min-w-48 py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent"
          placeholder="https://... أو ارفع ملف PDF من جهازك"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
        <label className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6">
          {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
          {uploading ? 'جارٍ الرفع...' : 'رفع PDF'}
          <input
            type="file"
            accept="application/pdf,.pdf"
            hidden
            disabled={uploading}
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void uploadPdf(file)
              event.target.value = ''
            }}
          />
        </label>
      </div>
      {uploadError && <p className="dash-form-error mt-2 mr-0 mb-0 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">{uploadError}</p>}
    </div>
  )
}

function CheckField({
  name,
  label,
  checked = false,
}: {
  name: string
  label: string
  checked?: boolean
}) {
  return (
    <label className="admin-crud-checkbox min-h-scale-42px-21a814 mb-4 flex items-center gap-2 text-tone-56615f text-13 font-bold">
      <input type="checkbox" name={name} defaultChecked={checked} />
      <span>{label}</span>
    </label>
  )
}

function Fields({
  kind,
  item,
  categoryOptions = [],
  articleOptions = [],
  mediaVideoOptions = [],
  allowGeneralVideo,
}: {
  kind: ContentKind
  item?: ContentRecord
  categoryOptions?: Array<{ value: string; label: string }>
  articleOptions?: Array<{ value: string; label: string }>
  mediaVideoOptions?: Array<{ value: string; label: string }>
  allowGeneralVideo: boolean
}): ReactNode {
  const arabic = item?.translations?.find((translation) => translation.locale === 'ar')
  const english = item?.translations?.find((translation) => translation.locale === 'en')

  if (kind === 'magazine') {
    return (
      <>
        <TextField name="issueNumber" label="رقم العدد" type="number" required value={item?.issueNumber} />
        <TextField name="titleAr" label="عنوان العدد بالعربية" required value={arabic?.title} />
        <TextField name="titleEn" label="عنوان العدد بالإنجليزية" value={english?.title} />
        <ImageUrlField name="coverUrl" label="صورة غلاف العدد" value={item?.coverUrl} />
        <PdfUrlField name="pdfUrl" label="ملف PDF للعدد" value={item?.pdfUrl} />
        <TextField name="publishedAt" label="تاريخ النشر" type="date" value={getDateInputValue(item?.publishedAt)} />
        <TextAreaField name="excerptAr" label="نبذة بالعربية" value={arabic?.excerpt} />
        <TextAreaField name="excerptEn" label="نبذة بالإنجليزية" value={english?.excerpt} />
      </>
    )
  }

  if (kind === 'event') {
    return (
      <>
        <TextField name="titleAr" label="اسم الفعالية بالعربية" required value={arabic?.title} />
        <TextField name="titleEn" label="اسم الفعالية بالإنجليزية" value={english?.title} />
        <TextField name="slug" label="الرابط المختصر (Slug)" required placeholder="business-forum-2026" value={item?.slug} />
        <TextField name="location" label="المكان" value={item?.location} />
        <TextField name="startsAt" label="تاريخ ووقت البداية" type="datetime-local" required value={getDateInputValue(item?.startsAt, true)} />
        <TextField name="endsAt" label="تاريخ ووقت النهاية" type="datetime-local" value={getDateInputValue(item?.endsAt, true)} />
        <ImageUrlField name="imageUrl" label="صورة الفعالية" value={item?.imageUrl} />
        <TextAreaField name="descriptionAr" label="الوصف بالعربية" value={arabic?.description} />
        <TextAreaField name="descriptionEn" label="الوصف بالإنجليزية" value={english?.description} />
        <CheckField name="isOnline" label="فعالية عبر الإنترنت" checked={item?.isOnline} />
        <CheckField name="isPublished" label="نشر الفعالية (تظهر للزوار)" checked={item?.isPublished ?? true} />
      </>
    )
  }

  return (
    <>
      <TextField name="titleAr" label="عنوان الفيديو بالعربية" required value={arabic?.title} />
      <TextField name="titleEn" label="عنوان الفيديو بالإنجليزية" value={english?.title} />
      <TextField name="youtubeId" label="معرّف فيديو يوتيوب (اختياري)" value={item?.youtubeId} />
      <TextField
        name="embedUrl"
        label="رابط YouTube أو Vimeo أو ملف فيديو مباشر"
        placeholder="https://... أو /uploads/video.mp4"
        value={item?.embedUrl}
      />
      {mediaVideoOptions.length > 0 && (
        <div className="dash-form-group mb-5">
          <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23" htmlFor="content-media-video">أو اختر فيديو من مكتبة الوسائط</label>
          <select
            id="content-media-video"
            name="mediaVideoUrl"
            defaultValue={mediaVideoOptions.some((media) => media.value === item?.embedUrl) ? item?.embedUrl ?? '' : ''}
            className="dash-select w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm"
          >
            <option value="">لا يوجد اختيار</option>
            {mediaVideoOptions.map((media) => (
              <option key={media.value} value={media.value}>{media.label}</option>
            ))}
          </select>
        </div>
      )}
      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23" htmlFor="content-local-video">رفع فيديو من الجهاز (MP4, WebM, MOV)</label>
        <input
          id="content-local-video"
          name="localVideo"
          type="file"
          accept="video/mp4,video/webm,video/ogg,video/quicktime,video/x-m4v,video/mpeg"
          className="dash-input w-full py-2 px-3"
        />
      </div>
      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23" htmlFor="content-link-type">ربط الفيديو</label>
        <select
          id="content-link-type"
          name="linkType"
          defaultValue={item?.categoryId ? 'category' : item?.articleId ? 'article' : allowGeneralVideo ? 'general' : 'category'}
          className="dash-select w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm"
        >
          {allowGeneralVideo && <option value="general">فيديو عام</option>}
          <option value="category">ربط بقسم</option>
          <option value="article">ربط بمقال</option>
        </select>
      </div>
      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23" htmlFor="content-category">القسم</label>
        <select id="content-category" name="categoryId" defaultValue={item?.categoryId ?? ''} className="dash-select w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm">
          <option value="">اختر قسماً</option>
          {categoryOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </div>
      <div className="dash-form-group mb-5">
        <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23" htmlFor="content-article">المقال</label>
        <select id="content-article" name="articleId" defaultValue={item?.articleId ?? ''} className="dash-select w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm">
          <option value="">اختر مقالاً</option>
          {articleOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </div>
      <ImageUrlField name="thumbnailUrl" label="الصورة المصغرة" value={item?.thumbnailUrl} />
      <TextField name="duration" label="المدة بالثواني" type="number" value={item?.duration} />
      <TextAreaField name="descriptionAr" label="الوصف بالعربية" value={arabic?.description} />
      <TextAreaField name="descriptionEn" label="الوصف بالإنجليزية" value={english?.description} />
      <CheckField name="isFeatured" label="فيديو مميز" checked={item?.isFeatured} />
      <CheckField name="isPublished" label="نشر الفيديو" checked={item?.isPublished} />
    </>
  )
}

export function ContentCreateButton({
  kind,
  item: record,
  categoryOptions,
  articleOptions,
  mediaVideoOptions = [],
  allowGeneralVideo = true,
}: {
  kind: ContentKind
  item?: ContentRecord
  categoryOptions?: Array<{ value: string; label: string }>
  articleOptions?: Array<{ value: string; label: string }>
  mediaVideoOptions?: Array<{ value: string; label: string }>
  allowGeneralVideo?: boolean
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const settings = config[kind]

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    const form = new FormData(event.currentTarget)
    const value = (name: string) => String(form.get(name) ?? '').trim()
    const optionalValue = (name: string) => value(name) || (record ? null : undefined)
    const optionalDate = (name: string) => {
      const date = value(name)
      return date ? new Date(date).toISOString() : record ? null : undefined
    }
    const optionalDuration = value('duration')
      ? Number(value('duration'))
      : record
        ? null
        : undefined

    let payload: Record<string, unknown>
    if (kind === 'magazine') {
      payload = {
        issueNumber: Number(value('issueNumber')),
        titleAr: value('titleAr'),
        titleEn: optionalValue('titleEn'),
        coverUrl: optionalValue('coverUrl'),
        pdfUrl: optionalValue('pdfUrl'),
        publishedAt: optionalDate('publishedAt'),
        excerptAr: optionalValue('excerptAr'),
        excerptEn: optionalValue('excerptEn'),
      }
    } else if (kind === 'event') {
      payload = {
        titleAr: value('titleAr'),
        titleEn: optionalValue('titleEn'),
        slug: value('slug'),
        location: optionalValue('location'),
        startsAt: optionalDate('startsAt'),
        endsAt: optionalDate('endsAt'),
        imageUrl: optionalValue('imageUrl'),
        descriptionAr: optionalValue('descriptionAr'),
        descriptionEn: optionalValue('descriptionEn'),
        isOnline: form.get('isOnline') === 'on',
        isPublished: form.get('isPublished') === 'on',
      }
    } else {
      const linkType = value('linkType')
      let uploadedEmbedUrl: string | undefined
      const localVideo = form.get('localVideo')
      if (localVideo instanceof File && localVideo.size > 0) {
        const uploadForm = new FormData()
        uploadForm.append('file', localVideo)
        try {
          const uploadResponse = await fetch('/api/v1/dashboard/videos/upload', {
            method: 'POST',
            body: uploadForm,
          })
          const uploadBody = await uploadResponse.json().catch(() => null)
          if (!uploadResponse.ok) {
            throw new Error(uploadBody?.error?.message || 'تعذر رفع ملف الفيديو')
          }
          uploadedEmbedUrl = String(uploadBody?.data?.url || '')
        } catch (uploadError) {
          const message = uploadError instanceof Error ? uploadError.message : 'تعذر رفع ملف الفيديو'
          setError(message)
          toast.error(message)
          setSubmitting(false)
          return
        }
      }
      payload = {
        titleAr: value('titleAr'),
        titleEn: optionalValue('titleEn'),
        youtubeId: optionalValue('youtubeId'),
        embedUrl: uploadedEmbedUrl || optionalValue('mediaVideoUrl') || optionalValue('embedUrl'),
        thumbnailUrl: optionalValue('thumbnailUrl'),
        duration: optionalDuration,
        categoryId: linkType === 'category' ? value('categoryId') || null : null,
        articleId: linkType === 'article' ? value('articleId') || null : null,
        isFeatured: form.get('isFeatured') === 'on',
        descriptionAr: optionalValue('descriptionAr'),
        descriptionEn: optionalValue('descriptionEn'),
        isPublished: form.get('isPublished') === 'on',
      }
    }

    try {
      const response = await fetch(record ? `${settings.endpoint}/${record.id}` : settings.endpoint, {
        method: record ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error?.message || 'تعذر حفظ البيانات')
      toast.success(record ? `تم تعديل ${settings.title} بنجاح` : `تمت إضافة ${settings.title} بنجاح`)
      setOpen(false)
      router.refresh()
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'تعذر حفظ البيانات'
      setError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className={record ? 'admin-crud-icon-button w-8 h-8 mx-scale-2px-a0179b cursor-pointer hover:border-tone-a53c31' : 'btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait'}
        aria-label={record ? settings.editTitle : undefined}
        onClick={() => { setError(''); setOpen(true) }}
      >
        {record ? <Pencil size={15} /> : <Plus size={16} />}
        {record ? null : settings.buttonLabel}
      </button>
      {open && (
        <div
          className="admin-crud-modal-backdrop fixed inset-0 z-[100] grid p-5 backdrop-blur-[5px]"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false)
          }}
        >
          <section className="admin-crud-modal [width:min(620px,_100%)] [max-height:calc(100vh_-_40px)] overflow-y-auto border border-tone-rgba-255-255-255-0-7-bb8474 rounded-radius-12px bg-tone-fffdfa shadow-elevation-0-24px-70px-rgba-16-33-3-03a84c" role="dialog" aria-modal="true" aria-label={record ? settings.editTitle : settings.title}>
            <div className="admin-crud-modal-header [min-height:74px] py-scale-14px-d65225 px-scale-18px-6d27d5 border-b border-tone-eeeae2 flex items-center justify-between">
              <div>
                <p>{record ? 'تعديل العنصر' : 'عنصر جديد'}</p>
                <h2>{record ? settings.editTitle : settings.title}</h2>
              </div>
              <button type="button" aria-label="إغلاق" onClick={() => setOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form className="dash-form admin-crud-form p-scale-18px-6d27d5" onSubmit={handleSubmit}>
              <Fields
                key={record?.id ?? 'new'}
                kind={kind}
                item={record}
                categoryOptions={categoryOptions}
                articleOptions={articleOptions}
                mediaVideoOptions={mediaVideoOptions}
                allowGeneralVideo={allowGeneralVideo}
              />
              {error && <p className="dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">{error}</p>}
              <div className="admin-crud-modal-actions flex items-center justify-end gap-2 pt-1">
                <button type="button" className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6" onClick={() => setOpen(false)}>إلغاء</button>
                <button type="submit" className="btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait" disabled={submitting}>
                  {submitting ? 'جارٍ الحفظ...' : 'حفظ'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  )
}

export function ContentDeleteButton({ kind, id }: { kind: ContentKind; id: string }) {
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)
  const settings = config[kind]

  async function handleDelete() {
    if (!window.confirm('هل تريد حذف هذا العنصر نهائياً؟')) return
    setDeleting(true)
    try {
      const response = await fetch(`${config[kind].endpoint}/${id}`, { method: 'DELETE' })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error?.message || 'تعذر حذف العنصر')
      toast.success(`تم حذف ${settings.title} بنجاح`)
      router.refresh()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'تعذر حذف العنصر')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <button
      type="button"
      className="admin-crud-icon-button danger w-8 h-8 mx-scale-2px-a0179b cursor-pointer hover:border-tone-a53c31"
      aria-label={`حذف ${settings.title}`}
      disabled={deleting}
      onClick={handleDelete}
    >
      <Trash2 size={15} />
    </button>
  )
}
