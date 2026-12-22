'use client'

import { Image as ImageIcon, Trash2, Upload } from 'lucide-react'
import Image from 'next/image'

export function CmsImageField({
  label,
  value,
  onChange,
  hint,
  aspect = 'video',
}: {
  label: string
  value: string
  onChange: (url: string) => void
  hint?: string
  aspect?: 'video' | 'square'
}) {
  async function handleFile(file: File) {
    const form = new FormData()
    form.append('file', file)
    form.append('imageOnly', 'true')
    const response = await fetch('/api/v1/dashboard/upload', { method: 'POST', body: form })
    const body = await response.json().catch(() => null)
    if (response.ok && body?.data?.url) onChange(String(body.data.url))
  }

  return (
    <div className="col-span-full grid gap-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <label
        className={`group relative grid cursor-pointer place-items-center overflow-hidden rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 transition hover:border-slate-300 hover:bg-slate-50 ${aspect === 'square' ? 'aspect-square max-w-52' : 'aspect-video min-h-36'}`}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          const file = event.dataTransfer.files[0]
          if (file) void handleFile(file)
        }}
      >
        {value ? (
          <>
            <Image src={value} alt={label} fill unoptimized sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
            <span className="absolute inset-0 grid place-items-center bg-slate-950/0 text-white opacity-0 transition group-hover:bg-slate-950/40 group-hover:opacity-100">
              <span className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-sm font-semibold text-slate-900 shadow-lg">
                <Upload size={15} />
                تغيير الصورة
              </span>
            </span>
          </>
        ) : (
          <span className="grid place-items-center gap-2 px-4 text-center">
            <span className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500"><ImageIcon size={18} /></span>
            <span className="text-sm font-medium text-slate-700">اسحب الصورة هنا أو تصفّح</span>
            <span className="text-xs text-slate-500">PNG, JPG, WebP أو AVIF</span>
          </span>
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          className="sr-only"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0]
            if (file) void handleFile(file)
          }}
        />
      </label>
      {value && (
        <button type="button" className="inline-flex h-9 w-fit items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 text-xs font-medium text-rose-600 transition hover:bg-rose-50" onClick={() => onChange('')}>
          <Trash2 size={14} />
          حذف الصورة
        </button>
      )}
      {hint && <p className="mb-0 text-xs leading-5 text-slate-500">{hint}</p>}
    </div>
  )
}
