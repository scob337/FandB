'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

type NavSection = {
  key: string
  label: string
  href: string
}

type AccordionItem = {
  id: string
  label: string
}

export function ContentEditorNav({
  sections,
  currentSection,
}: {
  sections: NavSection[]
  currentSection?: string
}) {
  const pathname = usePathname()
  const [accordions, setAccordions] = useState<AccordionItem[]>([])
  const [activeId, setActiveId] = useState('')

  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLDetailsElement>('details[data-editor-section]'),
    )
    const items: AccordionItem[] = []
    elements.forEach((element, index) => {
      if (!element.id) element.id = `editor-section-${index}`
      const label = element.dataset.editorLabel || element.querySelector('summary')?.textContent?.trim() || `قسم ${index + 1}`
      items.push({ id: element.id, label })
    })
    setAccordions(items)
    if (!items.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-10% 0px -75% 0px', threshold: 0 },
    )
    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [pathname])

  function scrollToSection(id: string) {
    const element = document.getElementById(id)
    if (!element) return
    if (element instanceof HTMLDetailsElement) element.open = true
    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setActiveId(id)
  }

  const linkBase =
    'block rounded-lg px-3 py-2 text-13 font-medium no-underline transition-colors'
  const linkIdle = 'text-ui-secondary hover:bg-ui-row-hover hover:text-ui-ink'
  const linkActive = 'bg-brand-tint font-semibold text-brand'

  return (
    <aside className="content-editor-nav hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-120px)] lg:self-start lg:overflow-y-auto">
      <nav className="rounded-2xl border border-ui-border bg-ui-card p-3" aria-label="أقسام المحتوى">
        <p className="m-0 px-3 pb-2 pt-1 text-11 font-bold uppercase tracking-wide text-ui-muted">
          أقسام المحتوى
        </p>
        <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
          {sections.map((section) => {
            const active = section.key === currentSection
            return (
              <li key={section.key}>
                <Link
                  href={section.href}
                  className={cn(linkBase, active ? linkActive : linkIdle)}
                  aria-current={active ? 'page' : undefined}
                >
                  {section.label}
                </Link>
              </li>
            )
          })}
        </ul>

        {accordions.length > 0 && (
          <>
            <p className="m-0 px-3 pb-1 pt-4 text-11 font-bold uppercase tracking-wide text-ui-muted">
              أقسام الصفحة
            </p>
            <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
              {accordions.map((item) => {
                const active = item.id === activeId
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className={cn(
                        linkBase,
                        'w-full text-start',
                        active ? linkActive : linkIdle,
                      )}
                    >
                      {item.label}
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </nav>
    </aside>
  )
}
