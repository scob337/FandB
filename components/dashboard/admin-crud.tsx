'use client'

import { useMemo, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { ImagePicker } from '@/components/dashboard/image-picker'
import { toast } from '@/lib/toast'

export type AdminCrudField = {
  name: string
  label: string
  type?: 'text' | 'number' | 'email' | 'password' | 'url' | 'image' | 'datetime-local' | 'textarea' | 'select' | 'checkbox' | 'multi-checkbox'
  required?: boolean
  createRequired?: boolean
  options?: Array<{ value: string; label: string }>
  optionGroups?: Array<{
    label: string
    options: Array<{ value: string; label: string }>
  }>
  placeholder?: string
  hint?: string
  nullable?: boolean
  excludeCurrentItem?: boolean
  defaultChecked?: boolean
  disableOnSelfEdit?: boolean
  selfEditHint?: string
}

export type AdminCrudProps = {
  title: string
  endpoint: string
  items: Record<string, unknown>[]
  fields: AdminCrudField[]
  columns: Array<{ label: string; key: string }>
  searchPlaceholder?: string
  emptyText?: string
  readOnly?: boolean
  currentUserId?: string
  canEditOwnPermissions?: boolean
}

function getValue(item: Record<string, unknown>, key: string): unknown {
  return key.split('.').reduce<unknown>((value, segment) => {
    if (value && typeof value === 'object') return (value as Record<string, unknown>)[segment]
    return undefined
  }, item)
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '-'
  if (typeof value === 'boolean') return value ? 'مفعل' : 'معطل'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

function getDateTimeInputValue(value: unknown): string {
  if (!value) return ''
  const date = new Date(String(value))
  if (Number.isNaN(date.getTime())) return ''
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16)
}

function MultiCheckboxGroup({
  fieldName,
  label,
  options,
  initialSelected,
  disabled,
  nested = false,
}: {
  fieldName: string
  label: string
  options: Array<{ value: string; label: string }>
  initialSelected: string[]
  disabled?: boolean
  nested?: boolean
}) {
  const [selected, setSelected] = useState<string[]>(() => initialSelected)
  const selectedSet = useMemo(() => new Set(selected), [selected])
  const allSelected =
    options.length > 0 && options.every((option) => selectedSet.has(option.value))

  function toggleAll() {
    if (disabled) return
    if (allSelected) {
      const optionValues = new Set(options.map((option) => option.value))
      setSelected((prev) => prev.filter((value) => !optionValues.has(value)))
    } else {
      setSelected((prev) => [
        ...new Set([...prev, ...options.map((option) => option.value)]),
      ])
    }
  }

  function toggleOne(value: string) {
    if (disabled) return
    setSelected((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value],
    )
  }

  return (
    <fieldset
      className={
        nested
          ? 'rounded-lg border border-tone-e2dfd5 bg-tone-fbfaf7 p-4'
          : 'dash-social-fields mb-5 border border-tone-e2dfd5 p-4'
      }
      disabled={disabled}
    >
      <legend className={nested ? 'px-2 text-xs font-bold' : 'text-xs font-semibold'}>
        {label}
      </legend>
      <div className="mb-3 flex justify-end">
        <button
          type="button"
          disabled={disabled}
          className="btn-secondary inline-flex items-center gap-1.5 py-2 px-4 text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={toggleAll}
        >
          {allSelected ? 'عدم اختيار الكل' : 'اختيار الكل'}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 max-768:grid-cols-1">
        {options.map((option) => (
          <label className="flex items-center gap-2 text-13" key={option.value}>
            <input
              type="checkbox"
              name={fieldName}
              value={option.value}
              checked={selectedSet.has(option.value)}
              disabled={disabled}
              onChange={() => toggleOne(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function AdminCrud({
  title,
  endpoint,
  items,
  fields,
  columns,
  searchPlaceholder = 'البحث...',
  emptyText = 'لا توجد بيانات',
  readOnly = false,
  currentUserId,
  canEditOwnPermissions = true,
}: AdminCrudProps) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [imageValues, setImageValues] = useState<Record<string, string>>({})

  const visibleItems = useMemo(() => {
    const normalized = search.trim().toLowerCase()
    if (!normalized) return items
    return items.filter((item) =>
      columns.some((column) => displayValue(getValue(item, column.key)).toLowerCase().includes(normalized))
    )
  }, [items, columns, search])

  function openCreate() {
    setEditing(null)
    setImageValues({})
    setError('')
    setOpen(true)
  }

  function openEdit(item: Record<string, unknown>) {
    setEditing(item)
    setImageValues(Object.fromEntries(
      fields
        .filter((field) => field.type === 'image')
        .map((field) => [field.name, String(getValue(item, field.name) ?? '')]),
    ))
    setError('')
    setOpen(true)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    const form = new FormData(event.currentTarget)
    const payload: Record<string, unknown> = {}

    const isEditingSelfRestricted =
      Boolean(editing?.id) &&
      Boolean(currentUserId) &&
      String(editing?.id) === currentUserId &&
      !canEditOwnPermissions

    fields.forEach((field) => {
      if (isEditingSelfRestricted && field.disableOnSelfEdit) {
        return
      }
      if (field.type === 'checkbox') {
        payload[field.name] = form.get(field.name) === 'on'
      } else if (field.type === 'multi-checkbox') {
        payload[field.name] = form.getAll(field.name).map(String)
      } else if (field.type === 'image') {
        const value = form.get(field.name)
        if (value !== null && String(value).length > 0) {
          payload[field.name] = value
        } else if (field.nullable && editing) {
          payload[field.name] = null
        }
      } else if (field.type === 'select' && field.nullable) {
        const value = form.get(field.name)
        payload[field.name] = value && String(value).length > 0 ? value : null
      } else {
        const value = form.get(field.name)
        if (value !== null && String(value).length > 0) {
          payload[field.name] =
            field.type === 'number'
              ? Number(value)
              : field.type === 'datetime-local'
                ? new Date(String(value)).toISOString()
                : value
        } else if (field.type === 'datetime-local' && field.nullable && editing) {
          payload[field.name] = null
        }
      }
    })

    try {
      const editingId = editing?.id ? String(editing.id) : null
      const response = await fetch(editingId ? `${endpoint}/${editingId}` : endpoint, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error?.message || 'تعذر حفظ البيانات')
      toast.success(editingId ? `تم تعديل ${title} بنجاح` : `تمت إضافة ${title} بنجاح`)
      setOpen(false)
      setEditing(null)
      router.refresh()
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'تعذر حفظ البيانات'
      setError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(item: Record<string, unknown>) {
    if (!window.confirm('هل تريد حذف هذا العنصر نهائياً؟')) return
    try {
      const response = await fetch(`${endpoint}/${String(item.id)}`, { method: 'DELETE' })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error?.message || 'تعذر حذف العنصر')
      toast.success(`تم حذف ${title} بنجاح`)
      router.refresh()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'تعذر حذف العنصر')
    }
  }

  return (
    <div className="admin-crud">
      <div className="admin-crud-toolbar mb-3 flex items-center justify-between gap-3 max-768:items-stretch">
        <label className="admin-crud-search [width:min(380px,_100%)] h-10 flex items-center gap-2 py-0 px-3 border border-tone-d9d7d0 rounded-radius-8px bg-white text-tone-69716d">
          <Search size={16} aria-hidden="true" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
          />
        </label>
        {!readOnly && (
          <button type="button" className="btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait" onClick={openCreate}>
            <Plus size={16} />
            إضافة
          </button>
        )}
      </div>

      <div className="dash-table-wrap bg-white border border-tone-e2e0d8 rounded-radius-8px overflow-hidden max-768:overflow-x-auto">
        <table className="dash-table admin-crud-table w-full border-collapse text-13 max-768:min-w-170">
          <thead>
            <tr>
              {columns.map((column) => <th key={column.key}>{column.label}</th>)}
              {!readOnly && <th className="admin-crud-actions-head w-23 text-center whitespace-nowrap">الإجراءات</th>}
            </tr>
          </thead>
          <tbody>
            {visibleItems.map((item) => (
              <tr key={String(item.id)}>
                {columns.map((column) => (
                  <td key={column.key}>{displayValue(getValue(item, column.key))}</td>
                ))}
                {!readOnly && (
                  <td className="admin-crud-actions w-23 text-center whitespace-nowrap">
                    <button type="button" className="admin-crud-icon-button w-8 h-8 mx-scale-2px-a0179b cursor-pointer hover:border-tone-a53c31" aria-label={`تعديل ${title}`} onClick={() => openEdit(item)}>
                      <Pencil size={15} />
                    </button>
                    <button type="button" className="admin-crud-icon-button danger w-8 h-8 mx-scale-2px-a0179b cursor-pointer hover:border-tone-a53c31" aria-label={`حذف ${title}`} onClick={() => handleDelete(item)}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {visibleItems.length === 0 && (
              <tr>
                <td colSpan={columns.length + (readOnly ? 0 : 1)} className="data-table-empty text-center text-tone-69716d p-8">{emptyText}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {!readOnly && open && (
        <div className="admin-crud-modal-backdrop fixed inset-0 z-[100] grid p-5 backdrop-blur-[5px]" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setOpen(false)
        }}>
          <section className="admin-crud-modal [width:min(620px,_100%)] [max-height:calc(100vh_-_40px)] overflow-y-auto border border-tone-rgba-255-255-255-0-7-bb8474 rounded-radius-12px bg-tone-fffdfa shadow-elevation-0-24px-70px-rgba-16-33-3-03a84c" role="dialog" aria-modal="true" aria-label={editing ? `تعديل ${title}` : `إضافة ${title}`}>
            <div className="admin-crud-modal-header [min-height:74px] py-scale-14px-d65225 px-scale-18px-6d27d5 border-b border-tone-eeeae2 flex items-center justify-between">
              <div>
                <p>{editing ? 'تعديل العنصر' : 'عنصر جديد'}</p>
                <h2>{title}</h2>
              </div>
              <button type="button" aria-label="إغلاق" onClick={() => setOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form className="dash-form admin-crud-form p-scale-18px-6d27d5" onSubmit={handleSubmit}>
              {fields.map((field) => {
                const value = editing ? getValue(editing, field.name) : undefined
                const required =
                  field.required || (!editing && Boolean(field.createRequired))
                if (field.type === 'image') {
                  return (
                    <div key={field.name}>
                      <ImagePicker
                        label={field.label}
                        value={imageValues[field.name] ?? ''}
                        hint={field.hint}
                        onChange={(imageUrl) =>
                          setImageValues((current) => ({ ...current, [field.name]: imageUrl }))
                        }
                      />
                      <input type="hidden" name={field.name} value={imageValues[field.name] ?? ''} />
                    </div>
                  )
                }
                if (field.type === 'textarea') {
                  return (
                    <div className="dash-form-group mb-5" key={field.name}>
                      <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor={`crud-${field.name}`}>{field.label}</label>
                      <textarea id={`crud-${field.name}`} name={field.name} className="dash-textarea w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent min-h-25 resize-y" defaultValue={value === undefined || value === null ? '' : String(value)} required={required} />
                    </div>
                  )
                }
                if (field.type === 'select') {
                  return (
                    <div className="dash-form-group mb-5" key={field.name}>
                      <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor={`crud-${field.name}`}>{field.label}</label>
                      <select id={`crud-${field.name}`} name={field.name} className="dash-select w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent" defaultValue={value === undefined || value === null ? '' : String(value)} required={required}>
                        {field.options
                          ?.filter(
                            (option) =>
                              !field.excludeCurrentItem ||
                              !editing?.id ||
                              option.value !== String(editing.id),
                          )
                          .map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </div>
                  )
                }
                if (field.type === 'checkbox') {
                  return (
                    <label className="admin-crud-checkbox  mb-4 flex items-center gap-2 text-tone-56615f text-13 font-bold" key={field.name}>
                      <input
                        type="checkbox"
                        name={field.name}
                        defaultChecked={
                          value === undefined
                            ? (field.defaultChecked ?? false)
                            : Boolean(value)
                        }
                      />
                      <span>{field.label}</span>
                    </label>
                  )
                }
                if (field.type === 'multi-checkbox') {
                  const selectedValues = Array.isArray(value)
                    ? value.filter((entry): entry is string => typeof entry === 'string')
                    : []
                  const isSelfRestricted =
                    Boolean(editing?.id) &&
                    Boolean(currentUserId) &&
                    String(editing?.id) === currentUserId &&
                    !canEditOwnPermissions &&
                    Boolean(field.disableOnSelfEdit)
                  const editKey = editing?.id ? String(editing.id) : 'new'
                  if (field.optionGroups?.length) {
                    return (
                      <fieldset
                        className="dash-social-fields mb-5 grid gap-3 border border-tone-e2dfd5 p-4"
                        key={`${field.name}-${editKey}`}
                      >
                        <legend className="text-xs font-semibold">{field.label}</legend>
                        {isSelfRestricted && (
                          <p className="m-0 rounded-radius-6px bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
                            {field.selfEditHint ??
                              'لا يمكنك تعديل صلاحياتك بنفسك — يجب أن يقوم الأدمن بذلك'}
                          </p>
                        )}
                        {field.optionGroups.map((group) => (
                          <MultiCheckboxGroup
                            key={`${group.label}-${editKey}`}
                            fieldName={field.name}
                            label={group.label}
                            options={group.options}
                            initialSelected={selectedValues}
                            disabled={isSelfRestricted}
                            nested
                          />
                        ))}
                      </fieldset>
                    )
                  }
                  return (
                    <div key={`${field.name}-${editKey}`}>
                      {isSelfRestricted && (
                        <p className="mb-2 rounded-radius-6px bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
                          {field.selfEditHint ??
                            'لا يمكنك تعديل صلاحياتك بنفسك — يجب أن يقوم الأدمن بذلك'}
                        </p>
                      )}
                      <MultiCheckboxGroup
                        fieldName={field.name}
                        label={field.label}
                        options={field.options ?? []}
                        initialSelected={selectedValues}
                        disabled={isSelfRestricted}
                      />
                    </div>
                  )
                }
                if (field.type === 'datetime-local') {
                  return (
                    <div className="dash-form-group mb-5" key={field.name}>
                      <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor={`crud-${field.name}`}>{field.label}</label>
                      <input
                        id={`crud-${field.name}`}
                        name={field.name}
                        type="datetime-local"
                        className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent"
                        defaultValue={getDateTimeInputValue(value)}
                        required={required}
                      />
                    </div>
                  )
                }
                return (
                  <div className="dash-form-group mb-5" key={field.name}>
                    <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor={`crud-${field.name}`}>{field.label}</label>
                    <input
                      id={`crud-${field.name}`}
                      name={field.name}
                      type={field.type ?? 'text'}
                      className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent"
                      defaultValue={value === undefined || value === null ? '' : String(value)}
                      required={required}
                      placeholder={field.placeholder}
                    />
                  </div>
                )
              })}
              {error && <p className="dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">{error}</p>}
              <div className="admin-crud-modal-actions flex items-center justify-end gap-2 pt-1">
                <button type="button" className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6" onClick={() => setOpen(false)}>إلغاء</button>
                <button type="submit" className="btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait" disabled={submitting}>{submitting ? <Loader2 size={15} className="animate-spin" /> : null}{submitting ? 'جارٍ الحفظ...' : 'حفظ'}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}
