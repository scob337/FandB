'use client'

import { useState, type ChangeEvent } from 'react'
import { Image as ImageIcon, Loader2, Upload, X } from 'lucide-react'
import Image from 'next/image'
import { useDispatch } from 'react-redux'
import { mediaApi, useGetMediaImagesQuery } from '@/lib/api/mediaApi'
import type { AppDispatch } from '@/lib/store'
import { toast } from '@/lib/toast'

const MAX_IMAGE_SIZE = 10 * 1024 * 1024

export function ImagePicker({
  label,
  value,
  onChange,
  hint,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  hint?: string
}) {
  const dispatch = useDispatch<AppDispatch>()
  const [isOpen, setIsOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const {
    data: mediaResponse,
    isLoading: loading,
    error: queryError,
  } = useGetMediaImagesQuery(undefined, { skip: !isOpen })

  const images = mediaResponse?.data ?? []
  const error =
    uploadError ||
    (queryError ? 'تعذر تحميل مكتبة الصور' : '')

  function openLibrary() {
    setUploadError('')
    setIsOpen(true)
  }

  async function uploadImageFile(file: File) {
    if (!file.type.startsWith('image/')) {
      setUploadError('اختر ملف صورة صالحًا')
      return
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setUploadError('حجم الصورة يجب ألا يتجاوز 10 ميجابايت')
      return
    }

    setUploading(true)
    setUploadError('')
    const form = new FormData()
    form.set('file', file)
    form.set('altText', file.name)
    form.set('imageOnly', 'true')

    try {
      const response = await fetch('/api/v1/dashboard/upload', {
        method: 'POST',
        body: form,
      })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error?.message || 'تعذر رفع الصورة')
      onChange(body.data.url)
      toast.success('تم رفع الصورة بنجاح')
      dispatch(mediaApi.util.invalidateTags(['Media']))
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'تعذر رفع الصورة'
      setUploadError(message)
      toast.error(message)
    } finally {
      setUploading(false)
    }
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) await uploadImageFile(file)
    event.target.value = ''
  }

  return (
    <div
      className="image-picker grid gap-scale-10px-933cc7 mb-5"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        const file = event.dataTransfer.files[0]
        if (file) void uploadImageFile(file)
      }}
    >
      <span className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac">{label}</span>
      {value ? (
        <div className="image-picker-preview flex items-center gap-3">
          <Image src={value} alt={label} width={280} height={180} unoptimized className="h-auto max-h-44 w-auto max-w-full object-contain" />
          <button type="button" className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6" onClick={() => onChange('')}>
            إزالة الصورة
          </button>
        </div>
      ) : (
        <div className="image-picker-empty flex items-center gap-3 min-h-scale-58px-fd04a3 text-muted">
          <ImageIcon size={20} />
          <span>لم يتم اختيار صورة</span>
        </div>
      )}
      <div className="image-picker-actions flex flex-wrap gap-2">
        <label className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6">
          {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
          {uploading ? 'جارٍ الرفع...' : 'اختيار من الجهاز'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            onChange={uploadImage}
            disabled={uploading}
            hidden
          />
        </label>
        <button type="button" className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6" onClick={openLibrary}>
          <ImageIcon size={15} />
          اختيار من مكتبة الوسائط
        </button>
      </div>
      {hint && <p className="image-picker-hint m-0 text-xs leading-5 text-tone-69716d">{hint}</p>}
      {error && <p className="dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">{error}</p>}

      {isOpen && (
        <div
          className="image-picker-backdrop fixed z-[1000] inset-0 grid p-5 bg-tone-0009"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false)
          }}
        >
          <section
            className="image-picker-dialog [width:min(900px,_100%)] [max-height:85vh] overflow-auto p-5 rounded-radius-12px bg-white"
            role="dialog"
            aria-modal="true"
            aria-label="اختيار صورة من مكتبة الوسائط"
          >
            <header>
              <h2>اختيار صورة من مكتبة الوسائط</h2>
              <button
                type="button"
                className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6"
                onClick={() => setIsOpen(false)}
                aria-label="إغلاق"
              >
                <X size={16} />
              </button>
            </header>
            {loading ? (
              <p>جارٍ تحميل الصور...</p>
            ) : images.length ? (
              <div className="image-picker-grid grid grid-cols-[repeat(auto-fill,_minmax(140px,_1fr))] gap-3">
                {images.map((image) => (
                  <button
                    type="button"
                    className="image-picker-option grid gap-scale-6px-d6eb23 p-2 border border-line rounded-radius-8px bg-white text-start cursor-pointer"
                    key={image.id}
                    onClick={() => {
                      onChange(image.url)
                      setIsOpen(false)
                    }}
                  >
                    <Image
                      src={image.url}
                      alt={image.altText || image.filename}
                      width={320}
                      height={220}
                      unoptimized
                      className="h-auto w-full object-contain"
                    />
                    <span>{image.filename}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p>لا توجد صور في المكتبة بعد. ارفع صورة من جهازك لإضافتها.</p>
            )}
            {error && <p className="dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">{error}</p>}
          </section>
        </div>
      )}
    </div>
  )
}
