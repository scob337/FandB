'use client'

import { useState } from 'react'
import { ArticleEditor } from '@/features/dashboard/articles/article-editor'

const GRID_DOC = {
  type: 'doc',
  content: [
    { type: 'paragraph', content: [{ type: 'text', text: 'فقرة قبل الشبكة' }] },
    {
      type: 'gridLayout',
      attrs: { columns: '2' },
      content: [
        {
          type: 'gridCell',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'الخلية الأولى' }] }],
        },
        {
          type: 'gridCell',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'الخلية الثانية' }] }],
        },
      ],
    },
    { type: 'paragraph', content: [{ type: 'text', text: 'فقرة بعد الشبكة' }] },
  ],
}

export default function GridDebugPage() {
  const [content, setContent] = useState<unknown>(GRID_DOC)
  return (
    <div style={{ maxWidth: 900, margin: '40px auto', direction: 'rtl' }}>
      <h1 style={{ fontFamily: 'sans-serif' }}>Grid Debug — افتح Console وابعتلي أي أخطاء حمراء</h1>
      <ArticleEditor content={content} locale="ar" onChange={setContent} editable />
    </div>
  )
}
