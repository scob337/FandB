'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  FileText,
  PenLine,
  Tag,
  Users,
  Image as ImageIcon,
  Megaphone,
  BookOpen,
  Settings,
  LogOut,
  Layers,
  Calendar,
  Video,
  Globe,
  Activity,
  Menu,
  X,
  ArrowRight,
  ArrowUp,
  Newspaper,
  ChevronDown,
} from 'lucide-react'
import type { UserProfile } from '@/lib/types'
import { cn } from '@/lib/utils'

const menuItems = [
  { label: 'نظرة عامة', href: '/dashboard', icon: LayoutDashboard, section: 'الرئيسية' },
  { label: 'المستخدمون والصلاحيات', href: '/dashboard/users', icon: Users, section: 'إدارة المنصة', permissions: ['users.manage'] },
  { label: 'سجل النشاط', href: '/dashboard/activity', icon: Activity, section: 'إدارة المنصة', permissions: ['activity_logs.read'] },
  { label: 'إعدادات الموقع', href: '/dashboard/settings', icon: Settings, section: 'إدارة المنصة', permissions: ['settings.manage'] },
]

const contentItems = [
  { label: 'الصفحة الرئيسية', href: '/dashboard/content/home', icon: LayoutDashboard, permissions: ['page_content.manage'] },
  { label: 'المقالات', href: '/dashboard/content/articles', icon: FileText, permissions: ['articles.read', 'articles.create', 'articles.edit'] },
  { label: 'الكُتّاب', href: '/dashboard/authors', icon: PenLine, permissions: ['authors.manage'] },
  { label: 'الأقسام', href: '/dashboard/content/categories', icon: Layers, permissions: ['categories.manage'] },
  { label: 'الوسوم', href: '/dashboard/tags', icon: Tag, permissions: ['tags.manage'] },
  { label: 'مكتبة الوسائط', href: '/dashboard/media', icon: ImageIcon, permissions: ['media.upload', 'media.delete'] },
  { label: 'الفيديوهات', href: '/dashboard/content/videos', icon: Video, permissions: ['videos.manage'] },
  { label: 'أرشيف PDF والمجلة', href: '/dashboard/content/pdf-archives', icon: BookOpen, permissions: ['magazine.manage', 'pdf_archives.manage'] },
  { label: 'الفعاليات', href: '/dashboard/events', icon: Calendar, permissions: ['events.manage'] },
  { label: 'الإعلانات والرعايات', href: '/dashboard/content/ads', icon: Megaphone, permissions: ['advertisements.manage'] },
  { label: 'من نحن', href: '/dashboard/content/about', icon: Globe, permissions: ['page_content.manage'] },
  { label: 'تواصل معنا', href: '/dashboard/content/contact', icon: Globe, permissions: ['page_content.manage'] },
  { label: 'سياسة الخصوصية', href: '/dashboard/content/privacy', icon: Globe, permissions: ['page_content.manage'] },
  { label: 'الشروط والأحكام', href: '/dashboard/content/terms', icon: Globe, permissions: ['page_content.manage'] },
  { label: 'محتوى الفوتر', href: '/dashboard/content/footer', icon: Globe, permissions: ['page_content.manage'] },
  { label: 'إعدادات الفيديو الجانبي', href: '/dashboard/content/sidebar', icon: Settings, permissions: ['sidebar.manage'] },
  { label: 'رأس الموقع', href: '/dashboard/content/header', icon: Globe, permissions: ['page_content.manage'] },
]

const navRow =
  'flex h-10 items-center gap-3 rounded-control px-3 text-13-5 font-medium no-underline transition-colors'
const navRowIdle = 'text-ui-secondary hover:bg-ui-row-hover hover:text-ui-ink'
const navRowActive = 'bg-brand-tint text-brand'
const utilityRow =
  'flex h-10 w-full items-center gap-3 rounded-control border-0 bg-transparent px-3 text-start text-13-5 font-medium text-ui-muted no-underline transition-colors hover:bg-ui-row-hover hover:text-ui-ink'

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'ض'
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
}

export function DashboardChrome({
  children,
  user,
  publicPreview,
  authEnabled,
}: {
  children: React.ReactNode
  user: UserProfile | null
  publicPreview: boolean
  authEnabled: boolean
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [contentOpen, setContentOpen] = useState(() =>
    pathname.startsWith('/dashboard/content/'),
  )
  const [showScrollTop, setShowScrollTop] = useState(false)
  useEffect(() => {
    if (!menuOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])
  useEffect(() => {
    const updateScrollTopVisibility = () => {
      setShowScrollTop(window.scrollY > 300)
    }

    updateScrollTopVisibility()
    window.addEventListener('scroll', updateScrollTopVisibility, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollTopVisibility)
  }, [])
  const hasPermission = (permissions: string[] = []) =>
    permissions.length === 0 ||
    Boolean(
      user?.permissions.includes('*') ||
      permissions.some((permission) => user?.permissions.includes(permission)),
    )
  const visibleMenuItems = menuItems.filter(
    (item) => (!publicPreview || item.section === 'الرئيسية') && hasPermission(item.permissions),
  )
  const visibleContentItems = publicPreview
    ? []
    : contentItems.filter((item) => hasPermission(item.permissions))
  const visibleSections = [...new Set(visibleMenuItems.map((item) => item.section))]

  const isActive = (href: string) =>
    href === '/dashboard'
      ? pathname === '/dashboard'
      : pathname === href || pathname.startsWith(`${href}/`)
  const activeItem = menuItems.find((item) => isActive(item.href))

  return (
    <div className="grid min-h-screen grid-cols-[232px_1fr] bg-ui-page font-dashboard max-1200:grid-cols-1" dir="rtl" lang="ar">
      {menuOpen && (
        <button
          type="button"
          className="hidden max-1200:fixed max-1200:inset-0 max-1200:z-[30] max-1200:block max-1200:border-0 max-1200:bg-ink/40"
          aria-label="إغلاق قائمة الداشبورد"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <aside
        className={cn(
          'dashboard-sidebar sticky top-0 flex h-screen flex-col overflow-y-auto border-e border-ui-border bg-ui-card max-1200:fixed max-1200:inset-y-0 max-1200:start-0 max-1200:z-[40] max-1200:h-dvh max-1200:invisible max-1200:pointer-events-none max-1200:[transform:translateX(105%)] max-1200:[width:min(280px,_86vw)] max-1200:transition-[transform_0.2s_ease]',
          menuOpen && 'dashboard-sidebar-open',
        )}
      >
        <div className="flex items-center gap-2.5 px-3 pt-4 pb-2">
          <Link
            href="/dashboard"
            className="flex min-w-0 items-center gap-2.5 no-underline"
            onClick={() => setMenuOpen(false)}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-control bg-brand text-white">
              <Newspaper size={18} aria-hidden="true" />
            </span>
            <span className="truncate text-14 font-semibold text-ui-ink">مال وأعمال</span>
          </Link>
          <button
            type="button"
            className="ms-auto hidden size-8 shrink-0 place-items-center rounded-control border border-ui-border text-ui-secondary transition-colors hover:text-ui-ink max-1200:grid"
            aria-label="إغلاق القائمة"
            onClick={() => setMenuOpen(false)}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <nav className="flex flex-1 flex-col px-3 pb-3" aria-label="التنقل داخل لوحة التحكم">
          {visibleContentItems.length > 0 && (
            <div>
              <button
                type="button"
                className={cn(navRow, navRowIdle, 'mt-6 w-full cursor-pointer justify-between')}
                aria-expanded={contentOpen}
                onClick={() => setContentOpen((open) => !open)}
              >
                <span className="flex items-center gap-3">
                  <Layers size={18} className="shrink-0" aria-hidden="true" />
                  <span>المحتوى</span>
                </span>
                <ChevronDown
                  size={16}
                  className={cn('transition-transform', contentOpen && 'rotate-180')}
                  aria-hidden="true"
                />
              </button>
              {contentOpen && (
                <div className="mt-1 flex flex-col gap-0.5 border-s border-ui-border ms-5 ps-2">
                  {visibleContentItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(navRow, isActive(item.href) ? navRowActive : navRowIdle)}
                      aria-current={isActive(item.href) ? 'page' : undefined}
                      onClick={() => setMenuOpen(false)}
                    >
                      <item.icon size={16} className="shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
          {visibleSections.map((section) => (
            <div key={section}>
              <p className="mt-6 mb-1 px-3 text-10 font-semibold tracking-label text-ui-muted uppercase">
                {section}
              </p>
              <div className="flex flex-col gap-0.5">
                {visibleMenuItems.filter((item) => item.section === section).map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(navRow, isActive(item.href) ? navRowActive : navRowIdle)}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    <item.icon size={18} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="mt-auto border-t border-ui-border px-3 py-3">
          <div className="flex items-center gap-2.5 px-1 pb-2">
            <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-ui-pill text-11 font-semibold text-ui-secondary">
              {user?.avatarUrl ? (
                <Image
                  src={user.avatarUrl}
                  alt={user.name}
                  width={32}
                  height={32}
                  className="size-8 object-cover"
                />
              ) : (
                initials(user?.name ?? '')
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-13 font-semibold text-ui-ink">
                {user?.name ?? 'زائر'}
              </span>
              <span className="block truncate text-11 text-ui-muted">
                {publicPreview ? 'معاينة عامة' : user?.roles?.[0] ?? 'مسؤول'}
              </span>
            </span>
          </div>
          <Link href="/" className={utilityRow} target="_blank">
            <Globe size={18} className="shrink-0" aria-hidden="true" />
            <span className="truncate">عرض الموقع</span>
          </Link>
          {!publicPreview && authEnabled && (
            <form action="/api/v1/auth/logout" method="POST">
              <button type="submit" className={cn(utilityRow, 'cursor-pointer')}>
                <LogOut size={18} className="shrink-0" aria-hidden="true" />
                <span className="truncate">تسجيل الخروج</span>
              </button>
            </form>
          )}
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-ui-border bg-ui-card px-6 max-768:px-4">
          <button
            type="button"
            className="hidden size-9 place-items-center rounded-control border border-ui-border text-ui-secondary transition-colors hover:text-ui-ink max-1200:inline-grid"
            aria-label="فتح قائمة الداشبورد"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <nav className="flex min-w-0 items-center gap-2 text-13 text-ui-muted" aria-label="المكان الحالي">
            <span>لوحة التحكم</span>
            {activeItem && (
              <>
                <span aria-hidden="true">/</span>
                <span className="truncate text-ui-secondary">{activeItem.label}</span>
              </>
            )}
          </nav>
          <div className="ms-auto flex items-center gap-3">
            {pathname !== '/dashboard' && (
              <button
                type="button"
                className="inline-flex h-9 shrink-0 items-center gap-1 rounded-control border border-ui-border px-3 text-13 font-medium text-ui-secondary transition-colors hover:text-ui-ink max-768:w-9 max-768:justify-center max-768:px-0"
                onClick={() => {
                  if (window.history.length > 1) router.back()
                  else router.push('/dashboard')
                }}
                aria-label="الرجوع للصفحة السابقة"
              >
                <ArrowRight size={16} aria-hidden="true" />
                <span className="max-768:sr-only">رجوع</span>
              </button>
            )}
          </div>
        </header>
        <main className="flex-1 p-6 max-768:p-4">
          {publicPreview && (
            <p className="mb-4 rounded-card bg-brand-tint px-4 py-3 text-13 text-ui-ink" role="status">
              معاينة عامة للقراءة فقط — المحتوى الإداري والتعديلات تتطلب تسجيل الدخول.
            </p>
          )}
          {children}
        </main>
        {showScrollTop && (
          <button
            type="button"
            className="fixed start-6 z-20 grid size-11 cursor-pointer place-items-center rounded-full border-0 bg-ui-ink text-white transition-opacity hover:opacity-90 [bottom:max(24px,_env(safe-area-inset-bottom))]"
            aria-label="العودة إلى أعلى الصفحة"
            title="العودة إلى أعلى الصفحة"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <ArrowUp size={19} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  )
}
