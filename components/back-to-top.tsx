'use client'

import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

export function BackToTop({ label = 'العودة للأعلى' }: { label?: string }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      type="button"
      className={`back-to-top fixed bottom-6 z-[9998] grid size-11 place-items-center rounded-full border border-tone-d9d7d0 bg-white text-tone-182b2c shadow-elevation-0-6px-18px-rgba-0-0-0-0--ac912b transition-[opacity_0.2s,_transform_0.2s] hover:bg-tone-f0ede6 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      style={{ insetInlineEnd: 24 }}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label={label}
      tabIndex={visible ? 0 : -1}
    >
      <ArrowUp size={18} aria-hidden="true" />
    </button>
  )
}
