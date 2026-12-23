'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import type { FocusEvent, KeyboardEvent, PointerEvent } from 'react'
import type { Locale, NavItem } from '@/lib/types'

type MenuPosition = {
  top: number
  left: number
  width: number
}

type DragState = {
  pointerId: number
  startX: number
  startScrollLeft: number
  moved: boolean
}

export function DesktopCategoryNav({
  items,
  locale,
}: {
  items: NavItem[]
  locale: Locale
}) {
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dragState = useRef<DragState | null>(null)
  const dragContainerRef = useRef<HTMLDivElement>(null)
  const suppressClick = useRef(false)
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>())
  const menuRef = useRef<HTMLDivElement>(null)
  const clickedOpen = useRef(false)
  const [activeItemId, setActiveItemId] = useState<string | null>(null)
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const isArabic = locale === 'ar'
  const activeItem = items.find((item) => item.id === activeItemId)

  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = null
  }, [])

  const closeMenu = useCallback(() => {
    cancelClose()
    clickedOpen.current = false
    setActiveItemId(null)
    setMenuPosition(null)
  }, [cancelClose])

  function scheduleClose() {
    cancelClose()
    closeTimer.current = setTimeout(closeMenu, 180)
  }

  function openMenu(itemId: string) {
    cancelClose()
    if (activeItemId !== itemId) {
      clickedOpen.current = false
      setMenuPosition(null)
      setActiveItemId(itemId)
    }
  }

  function toggleMenu(itemId: string) {
    if (activeItemId === itemId && clickedOpen.current) {
      closeMenu()
      return
    }
    cancelClose()
    clickedOpen.current = true
    setMenuPosition(null)
    setActiveItemId(itemId)
  }

  useEffect(() => {
    if (!activeItemId) return

    const updatePosition = () => {
      const trigger = triggerRefs.current.get(activeItemId)
      if (!trigger) return

      const rect = trigger.getBoundingClientRect()
      const margin = 12
      const width = Math.min(360, window.innerWidth - margin * 2)
      const preferredLeft = isArabic ? rect.right - width : rect.left
      const left = Math.max(
        margin,
        Math.min(preferredLeft, window.innerWidth - width - margin),
      )
      const top = rect.bottom + 8

      setMenuPosition((current) =>
        current?.top === top &&
        current.left === left &&
        current.width === width
          ? current
          : { top, left, width },
      )
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [activeItemId, isArabic])

  useEffect(() => {
    if (!activeItemId) return

    const closeOnOutsidePointer = (event: globalThis.PointerEvent) => {
      const target = event.target
      const trigger = triggerRefs.current.get(activeItemId)
      if (
        target instanceof Node &&
        !trigger?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        closeMenu()
      }
    }

    document.addEventListener('pointerdown', closeOnOutsidePointer)
    return () =>
      document.removeEventListener('pointerdown', closeOnOutsidePointer)
  }, [activeItemId, closeMenu])

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current)
    },
    [],
  )

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    dragState.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: event.currentTarget.scrollLeft,
      moved: false,
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragState.current
    if (!drag || drag.pointerId !== event.pointerId) return

    const delta = event.clientX - drag.startX
    if (!drag.moved && Math.abs(delta) < 6) return

    drag.moved = true
    setIsDragging(true)
    const isRtl = event.currentTarget.dir === 'rtl'
    event.currentTarget.scrollLeft =
      drag.startScrollLeft + (isRtl ? delta : -delta)
  }

  function finishPointerDrag() {
    const wasDragging = dragState.current?.moved ?? false
    dragState.current = null
    setIsDragging(false)
    if (wasDragging) {
      suppressClick.current = true
      window.setTimeout(() => {
        suppressClick.current = false
      }, 0)
    }
  }

  function handleEscape(
    event: KeyboardEvent<HTMLButtonElement | HTMLDivElement>,
    itemId: string,
  ) {
    if (event.key !== 'Escape') return
    event.preventDefault()
    closeMenu()
    triggerRefs.current.get(itemId)?.focus()
  }

  function handleMenuBlur<T extends HTMLElement>(
    event: FocusEvent<T>,
    itemId: string,
  ) {
    const nextTarget = event.relatedTarget
    const trigger = triggerRefs.current.get(itemId)
    if (
      nextTarget instanceof Node &&
      (trigger?.contains(nextTarget) || menuRef.current?.contains(nextTarget))
    ) {
      return
    }
    scheduleClose()
  }

  const menu =
    activeItem && menuPosition && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            id={`nav-menu-${activeItem.id}`}
            className="editorial-nav-menu"
            role="menu"
            aria-label={activeItem.label}
            dir={isArabic ? 'rtl' : 'ltr'}
            style={{
              top: menuPosition.top,
              left: menuPosition.left,
              width: menuPosition.width,
            }}
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
            onFocus={cancelClose}
            onBlur={(event) => handleMenuBlur(event, activeItem.id)}
            onKeyDown={(event) => handleEscape(event, activeItem.id)}
          >
            <Link href={activeItem.href} className="editorial-nav-all" role="menuitem">
              {isArabic
                ? `كل أقسام ${activeItem.label}`
                : `All ${activeItem.label}`}
            </Link>
            {activeItem.children?.map((child) => (
              <Link key={child.id} href={child.href} role="menuitem">
                {child.label}
              </Link>
            ))}
          </div>,
          document.body,
        )
      : null

  return (
    <>
      <div
        ref={dragContainerRef}
        className={`desktop-nav-items${isDragging ? ' is-dragging' : ''}`}
        dir={isArabic ? 'rtl' : 'ltr'}
        aria-label={isArabic ? 'أقسام الموقع' : 'Site categories'}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointerDrag}
        onPointerCancel={finishPointerDrag}
        onClickCapture={(event) => {
          if (!suppressClick.current) return
          event.preventDefault()
          event.stopPropagation()
          suppressClick.current = false
        }}
      >
        <Link
          href={`/${locale}`}
          className="editorial-nav-link font-semibold whitespace-nowrap py-3 h-13 inline-flex items-center px-scale-14px-d65225"
        >
          {isArabic ? 'الرئيسية' : 'Home'}
        </Link>
        {items.map((item) =>
          item.children?.length ? (
            <div
              key={item.id}
              className={`editorial-nav-dropdown${activeItemId === item.id ? ' is-open' : ''}`}
            >
              <button
                ref={(element) => {
                  if (element) triggerRefs.current.set(item.id, element)
                  else triggerRefs.current.delete(item.id)
                }}
                type="button"
                className="editorial-nav-link editorial-nav-trigger font-semibold whitespace-nowrap h-13 inline-flex items-center gap-1.5 px-scale-14px-d65225"
                aria-haspopup="menu"
                aria-expanded={activeItemId === item.id}
                aria-controls={
                  activeItemId === item.id ? `nav-menu-${item.id}` : undefined
                }
                onMouseEnter={() => openMenu(item.id)}
                onMouseLeave={scheduleClose}
                onFocus={() => openMenu(item.id)}
                onBlur={(event) => handleMenuBlur(event, item.id)}
                onClick={() => toggleMenu(item.id)}
                onKeyDown={(event) => {
                  handleEscape(event, item.id)
                  if (event.key === 'ArrowDown') {
                    event.preventDefault()
                    openMenu(item.id)
                    window.setTimeout(
                      () =>
                        menuRef.current
                          ?.querySelector<HTMLElement>('a')
                          ?.focus(),
                      0,
                    )
                  }
                }}
              >
                <span>{item.label}</span>
                <ChevronDown
                  className="editorial-nav-chevron"
                  size={14}
                  strokeWidth={2.25}
                  aria-hidden="true"
                />
              </button>
            </div>
          ) : (
            <Link
              key={item.id}
              href={item.href}
              className="editorial-nav-link font-semibold whitespace-nowrap py-3 h-13 inline-flex items-center px-scale-14px-d65225"
            >
              {item.label}
            </Link>
          ),
        )}
      </div>
      {menu}
    </>
  )
}
