'use client'

import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AlertTriangle, Save } from 'lucide-react'
import { CmsPageHeader } from '@/components/admin/cms/cms-page-header'
import { CmsStickySaveBar } from '@/components/admin/cms/cms-sticky-save-bar'
import { ContentEditorNav } from '@/components/dashboard/content-editor-nav'

type ConfirmationAction = 'save' | 'reset'

export function PageEditorShell({
  title,
  subtitle,
  navSections,
  currentSection,
  children,
}: {
  title: string
  subtitle: string
  navSections?: Array<{ key: string; label: string; href: string }>
  currentSection?: string
  children: ReactNode
}) {
  const [confirmation, setConfirmation] = useState<ConfirmationAction | null>(null)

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

  useEffect(() => {
    if (!confirmation) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setConfirmation(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [confirmation])

  function confirmAction() {
    if (confirmation === 'save') saveChanges()
    if (confirmation === 'reset') window.location.reload()
    setConfirmation(null)
  }

  return (
    <section className="mx-auto w-full max-w-none pb-28">
      <CmsPageHeader
        title={title}
        subtitle={subtitle}
        onExpandAll={() => setSections(true)}
        onCollapseAll={() => setSections(false)}
        onSave={() => setConfirmation('save')}
      />

      {navSections && navSections.length > 0 ? (
        <div className="grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <ContentEditorNav sections={navSections} currentSection={currentSection} />
          <div className="min-w-0">{children}</div>
        </div>
      ) : (
        children
      )}

      <CmsStickySaveBar
        onReset={() => setConfirmation('reset')}
        onSave={() => setConfirmation('save')}
      />
      {confirmation && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setConfirmation(null)
          }}
        >
          <section
            aria-labelledby="editor-confirmation-title"
            aria-describedby="editor-confirmation-description"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            role="alertdialog"
          >
            <div className="mb-4 flex items-center gap-3">
              <span className={`grid size-11 place-items-center rounded-xl ${confirmation === 'reset' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-700'}`}>
                {confirmation === 'reset' ? (
                  <AlertTriangle size={21} aria-hidden="true" />
                ) : (
                  <Save size={20} aria-hidden="true" />
                )}
              </span>
              <h2 id="editor-confirmation-title" className="m-0 text-lg font-semibold text-slate-900">
                {confirmation === 'reset' ? 'تأكيد إعادة التعيين' : 'تأكيد حفظ التغييرات'}
              </h2>
            </div>
            <p id="editor-confirmation-description" className="mb-6 mt-0 text-sm leading-6 text-slate-600">
              {confirmation === 'reset'
                ? 'سيتم تجاهل التعديلات غير المحفوظة وإعادة تحميل البيانات الحالية. هل تريد المتابعة؟'
                : 'سيتم حفظ التغييرات الحالية ونشرها على الموقع. هل تريد المتابعة؟'}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                onClick={() => setConfirmation(null)}
              >
                إلغاء
              </button>
              <button
                type="button"
                className={`inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-semibold text-white transition ${confirmation === 'reset' ? 'bg-amber-700 hover:bg-amber-800' : 'bg-slate-900 hover:bg-slate-800'}`}
                onClick={confirmAction}
              >
                {confirmation === 'reset' ? 'إعادة التعيين' : 'حفظ التغييرات'}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}
