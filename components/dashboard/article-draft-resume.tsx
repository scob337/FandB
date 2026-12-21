'use client'

import { useEffect } from 'react'
import {
  ARTICLE_DRAFT_STORAGE_KEY,
  getArticleDraftPath,
  parseArticleDraft,
} from '@/lib/article-drafts'

export function ArticleDraftResume() {
  useEffect(() => {
    let storedDraft: string | null
    try {
      storedDraft = window.localStorage.getItem(ARTICLE_DRAFT_STORAGE_KEY)
    } catch (error) {
      console.error('Unable to access the saved article draft', error)
      return
    }

    if (!storedDraft) return

    const draft = parseArticleDraft(storedDraft)
    if (!draft) {
      try {
        window.localStorage.removeItem(ARTICLE_DRAFT_STORAGE_KEY)
      } catch (error) {
        console.error('Unable to remove the invalid article draft', error)
      }
      return
    }

    const target = getArticleDraftPath(draft)
    if (window.location.pathname !== target) {
      window.location.replace(target)
    }
  }, [])

  return null
}
