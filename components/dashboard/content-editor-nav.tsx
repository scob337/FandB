'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

type AccordionItem = {
  id: string
  label: string
}

export function ContentEditorNav() {
  const pathname = usePathname()
  const [accordions, setAccordions] = useState<AccordionItem[]>([])
  const [activeId, setActiveId] = useState('')

  useEffect(() => {
    const topLevelOrder = (element: HTMLElement) => {
      const form = element.closest('.public-content-form')
      let node: HTMLElement | null = element
      while (node && node.parentElement && node.parentElement !== form) {
        node = node.parentElement
      }
      if (!node) return 0
      const order = Number.parseInt(getComputedStyle(node).order, 10)
      return Number.isNaN(order) ? 0 : order
    }
    const elements = Array.from(
      document.querySelectorAll<HTMLDetailsElement>('details[data-editor-section]'),
    ).sort((a, b) => topLevelOrder(a) - topLevelOrder(b))
    const items: AccordionItem[] = []
    elements.forEach((element, index) => {
      if (!element.id) element.id = `editor-section-${index}`
      const label =
        element.dataset.editorLabel ||
        element.querySelector('summary')?.textContent?.trim() ||
        `قسم ${index + 1}`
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

  if (accordions.length === 0) return null

  return (
    <aside className="content-editor-nav hidden lg:sticky lg:top-16 lg:block lg:max-h-[calc(100vh-88px)] lg:self-start lg:overflow-y-auto">
      <nav
        className="rounded-2xl border border-ui-border bg-ui-card p-3"
        aria-label="أقسام الصفحة"
      >
        <p className="m-0 px-3 pb-2 pt-1 text-11 font-bold uppercase tracking-wide text-ui-muted">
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
                    'block w-full rounded-lg px-3 py-2 text-start text-13 font-medium transition-colors',
                    active
                      ? 'bg-brand-tint font-semibold text-brand'
                      : 'text-ui-secondary hover:bg-ui-row-hover hover:text-ui-ink',
                  )}
                >
                  {item.label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
