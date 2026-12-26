'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { toast } from '@/lib/toast'
import {
  ARTICLE_DRAFT_STORAGE_KEY,
  parseArticleDraft,
} from '@/lib/article-drafts'

export function ArticleDeleteButton({ id }: { id: string }) {
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!window.confirm('هل تريد حذف هذا المقال؟')) return
    setDeleting(true)
    try {
      const response = await fetch(`/api/v1/dashboard/articles/${id}`, {
        method: 'DELETE',
      })
      const body = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(body?.error?.message || 'تعذر حذف المقال')
      }
      try {
        const savedDraft = window.localStorage.getItem(ARTICLE_DRAFT_STORAGE_KEY)
        const draft = savedDraft ? parseArticleDraft(savedDraft) : null
        if (draft?.mode === 'edit' && draft.articleId === id) {
          window.localStorage.removeItem(ARTICLE_DRAFT_STORAGE_KEY)
        }
      } catch (storageError) {
        console.error('Article deleted, but its local draft could not be cleared', storageError)
        toast.error('تم حذف المقال، لكن تعذر حذف المسودة المحلية.')
      }
      toast.success('تم حذف المقال بنجاح')
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'تعذر حذف المقال')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <button
      type="button"
      className="admin-crud-icon-button danger w-8 h-8 mx-scale-2px-a0179b cursor-pointer hover:border-tone-a53c31"
      aria-label="حذف المقال"
      title="حذف المقال"
      disabled={deleting}
      onClick={handleDelete}
    >
      <Trash2 size={15} />
    </button>
  )
}
