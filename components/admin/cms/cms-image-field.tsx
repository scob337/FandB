'use client'

import { ImagePicker } from '@/components/dashboard/image-picker'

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
  return (
    <div className={`cms-image-field cms-image-field-${aspect} col-span-full grid gap-2`}>
      <ImagePicker label={label} value={value} onChange={onChange} />
      {hint && <p className="mb-0 text-xs leading-5 text-slate-500">{hint}</p>}
    </div>
  )
}
