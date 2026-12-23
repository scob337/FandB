'use client'

import type { ReactNode } from 'react'
import { CmsPageHeader } from '@/components/admin/cms/cms-page-header'
import { CmsStickySaveBar } from '@/components/admin/cms/cms-sticky-save-bar'

export function PageEditorShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  function setSections(open: boolean) {
    document
      .querySelectorAll<HTMLDetailsElement>('[data-editor-section]')
      .forEach((section) => {
        section.open = open
      })
  }

  function saveChanges() {
    const saveButton = document.querySelector<HTMLButtonElement>(
      '.public-content-save-button, .video-aside-save-button',
    )
    saveButton?.click()
  }

  return (
    <section className="mx-auto w-full max-w-7xl pb-28">
      <CmsPageHeader
        title={title}
        subtitle={subtitle}
        onExpandAll={() => setSections(true)}
        onCollapseAll={() => setSections(false)}
        onSave={saveChanges}
      />

      <div className="rounded-xl border border-ui-border bg-white p-5 shadow-sm md:p-6">
        {children}
      </div>

      <CmsStickySaveBar onReset={() => window.location.reload()} onSave={saveChanges} />
    </section>
  )
}
