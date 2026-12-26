'use client'

import { useState } from 'react'
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from 'lucide-react'
import { toast } from '@/lib/toast'

type ArticleOption = { id: string; title: string }

type HomeHeroPickerProps = {
  articles: ArticleOption[]
  initialIds: string[]
  readOnly?: boolean
}

export function HomeHeroPicker({ articles, initialIds, readOnly = false }: HomeHeroPickerProps) {
  const [ids, setIds] = useState<string[]>(initialIds)
  const [selected, setSelected] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const titleById = new Map(articles.map((article) => [article.id, article.title]))
  const available = articles.filter((article) => !ids.includes(article.id))

  function addArticle() {
    if (!selected || ids.includes(selected) || ids.length >= 10) return
    setIds((current) => [...current, selected])
    setSelected('')
    setMessage('')
    setError('')
  }

  function removeArticle(id: string) {
    setIds((current) => current.filter((entry) => entry !== id))
    setMessage('')
    setError('')
  }

  function moveArticle(index: number, direction: -1 | 1) {
    setIds((current) => {
      const next = [...current]
      const target = index + direction
      if (target < 0 || target >= next.length) return current
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
    setMessage('')
    setError('')
  }

  async function save() {
    setSaving(true)
    setMessage('')
    setError('')
    try {
      const response = await fetch('/api/v1/dashboard/home-hero', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleIds: ids }),
      })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error?.message || 'تعذر حفظ الاختيار')
      const successMsg = 'تم حفظ مقالات الواجهة الرئيسية بنجاح'
      setMessage(successMsg)
      toast.success(successMsg)
    } catch (caught) {
      const errorMsg = caught instanceof Error ? caught.message : 'تعذر حفظ الاختيار'
      setError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="home-hero-picker grid gap-4">
      <p className="dash-form-hint text-13 leading-line-1-7-58e6d3 m-0">
        أول مقال يظهر كخبر رئيسي كبير، والتاليان يظهران في البطاقات الجانبية. اترك القائمة فارغة
        لاستخدام الاختيار التلقائي (المميزة ثم الأحدث).
      </p>

      {!readOnly && (
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
            className="dash-select min-w-0 flex-1 py-2 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm bg-white"
            aria-label="اختيار مقال"
          >
            <option value="">اختر مقالاً منشوراً…</option>
            {available.map((article) => (
              <option key={article.id} value={article.id}>
                {article.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={addArticle}
            disabled={!selected || ids.length >= 10}
            className="btn-secondary inline-flex items-center gap-1.5 py-2 px-4 text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus size={15} />
            إضافة
          </button>
        </div>
      )}

      {ids.length > 0 ? (
        <ol className="grid gap-2 m-0 p-0 list-none">
          {ids.map((id, index) => (
            <li
              key={id}
              className="flex items-center gap-2 py-2 px-3 border border-tone-e2e0d8 rounded-radius-8px bg-tone-fbfaf7"
            >
              <span className="inline-flex items-center justify-center min-w-7 h-7 rounded-full bg-tone-182b2c text-white text-12 font-bold">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 text-13 font-semibold text-tone-182b2c truncate">
                {titleById.get(id) ?? id}
              </span>
              {!readOnly && (
                <span className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveArticle(index, -1)}
                    disabled={index === 0}
                    aria-label="تقديم"
                    className="w-8 h-8 inline-flex items-center justify-center border border-tone-d9d7d0 rounded-radius-6px bg-white cursor-pointer disabled:opacity-40"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveArticle(index, 1)}
                    disabled={index === ids.length - 1}
                    aria-label="تأخير"
                    className="w-8 h-8 inline-flex items-center justify-center border border-tone-d9d7d0 rounded-radius-6px bg-white cursor-pointer disabled:opacity-40"
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeArticle(id)}
                    aria-label="حذف"
                    className="w-8 h-8 inline-flex items-center justify-center border border-tone-d9d7d0 rounded-radius-6px bg-white cursor-pointer text-tone-81201a hover:bg-tone-fde8e6"
                  >
                    <Trash2 size={14} />
                  </button>
                </span>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-13 text-tone-69716d m-0">لا توجد مقالات مختارة — الواجهة تستخدم الاختيار التلقائي.</p>
      )}

      {error && <p className="dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs" role="alert">{error}</p>}
      {message && <p className="text-13 text-tone-1a6632 m-0" role="status">{message}</p>}

      {!readOnly && (
        <div>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="btn-primary inline-flex items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : null}
            {saving ? 'جارٍ الحفظ...' : 'حفظ مقالات الواجهة'}
          </button>
        </div>
      )}
    </div>
  )
}
