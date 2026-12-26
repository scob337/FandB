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
  ChevronDown,
  PanelLeft,
  MessageSquareQuote,
  Plus,
} from 'lucide-react'
import type { UserProfile } from '@/lib/types'
import { cn } from '@/lib/utils'
import { DashboardSearch } from '@/components/dashboard/dashboard-search'
import { DashboardToaster } from '@/components/dashboard/dashboard-toaster'
import { toast } from '@/lib/toast'

const menuItems = [
  { label: 'نظرة عامة', href: '/dashboard', icon: LayoutDashboard, section: 'الرئيسية' },
  { label: 'المقالات', href: '/dashboard/articles', icon: FileText, section: 'الرئيسية', permissions: ['articles.read', 'articles.create', 'articles.edit'] },
  { label: 'الكُتّاب', href: '/dashboard/authors', icon: PenLine, section: 'الرئيسية', permissions: ['authors.manage'] },
  { label: 'الأقسام', href: '/dashboard/categories', icon: Layers, section: 'الرئيسية', permissions: ['categories.manage'] },
  { label: 'الوسوم', href: '/dashboard/tags', icon: Tag, section: 'الرئيسية', permissions: ['tags.manage'] },
  { label: 'مكتبة الوسائط', href: '/dashboard/media', icon: ImageIcon, section: 'الرئيسية', permissions: ['media.upload', 'media.delete'] },
  { label: 'الفيديوهات', href: '/dashboard/videos', icon: Video, section: 'الرئيسية', permissions: ['videos.manage'] },
  { label: 'أرشيف PDF والمجلة', href: '/dashboard/magazine', icon: BookOpen, section: 'الرئيسية', permissions: ['magazine.manage', 'pdf_archives.manage'] },
  { label: 'الآراء', href: '/dashboard/opinions', icon: MessageSquareQuote, section: 'الرئيسية', permissions: ['page_content.manage'] },
  { label: 'الفعاليات', href: '/dashboard/events', icon: Calendar, section: 'الرئيسية', permissions: ['events.manage'] },
  { label: 'الإعلانات والرعايات', href: '/dashboard/ads', icon: Megaphone, section: 'الرئيسية', permissions: ['advertisements.manage'] },
  { label: 'المستخدمون والصلاحيات', href: '/dashboard/users', icon: Users, section: 'إدارة المنصة', permissions: ['users.manage'] },
  { label: 'سجل النشاط', href: '/dashboard/activity', icon: Activity, section: 'إدارة المنصة', permissions: ['activity_logs.read'] },
  { label: 'إعدادات الموقع', href: '/dashboard/settings', icon: Settings, section: 'إدارة المنصة', permissions: ['settings.manage'] },
]

const contentItems = [
  { label: 'الصفحة الرئيسية', href: '/dashboard/content/home', icon: LayoutDashboard, permissions: ['page_content.manage'] },
  { label: 'رأس الموقع', href: '/dashboard/content/header', icon: Globe, permissions: ['page_content.manage'] },
  { label: 'محتوى الفوتر', href: '/dashboard/content/footer', icon: Globe, permissions: ['page_content.manage'] },
  { label: 'من نحن', href: '/dashboard/content/about', icon: Globe, permissions: ['page_content.manage'] },
  { label: 'تواصل معنا', href: '/dashboard/content/contact', icon: Globe, permissions: ['page_content.manage'] },
  { label: 'سياسة الخصوصية', href: '/dashboard/content/privacy', icon: Globe, permissions: ['page_content.manage'] },
  { label: 'الشروط والأحكام', href: '/dashboard/content/terms', icon: Globe, permissions: ['page_content.manage'] },
  { label: 'إعدادات الفيديو الجانبي', href: '/dashboard/content/sidebar', icon: Settings, permissions: ['sidebar.manage'] },
]

const navRow =
  'dashboard-nav-row relative flex h-10 min-w-0 items-center gap-3 rounded-control px-3 text-13-5 font-medium no-underline transition-colors'
const navRowIdle = 'text-ui-secondary hover:bg-ui-row-hover hover:text-ui-ink'
const navRowActive =
  'dashboard-nav-active relative bg-transparent font-semibold text-white'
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
  const normalizedPathname = pathname.replace(/^\/(ar|en)(?=\/|$)/, '')
  const [menuOpen, setMenuOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [sidebarExpanded, setSidebarExpanded] = useState(true)
  useEffect(() => {
    if (normalizedPathname.startsWith('/dashboard/content/')) {
      setSidebarExpanded(true)
    }
  }, [normalizedPathname])
  const [contentMenuState, setContentMenuState] = useState(() => ({
    pathname: normalizedPathname,
    open: normalizedPathname.startsWith('/dashboard/content/'),
  }))
  const contentRouteIsActive = normalizedPathname.startsWith('/dashboard/content/')
  const contentOpen =
    contentMenuState.pathname === normalizedPathname
      ? contentMenuState.open
      : contentRouteIsActive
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
      ? normalizedPathname === '/dashboard'
      : normalizedPathname === href ||
        normalizedPathname.startsWith(`${href}/`)
  const activeItem = [...menuItems, ...contentItems].find((item) =>
    isActive(item.href),
  )
  const sidebarCollapsed = !sidebarExpanded && !menuOpen

  return (
    <div
      className={cn(
        'dashboard-shell grid min-h-screen bg-ui-page font-dashboard transition-[grid-template-columns] duration-200 max-1200:grid-cols-1',
        sidebarExpanded
          ? 'grid-cols-[250px_minmax(0,_1fr)]'
          : 'grid-cols-[68px_minmax(0,_1fr)]',
      )}
      dir="rtl"
      lang="ar"
    >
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
          'dashboard-sidebar sticky top-0 z-50 flex h-screen min-w-0 flex-col overflow-y-auto border-e border-ui-border bg-ui-card pb-16 transition-[transform,width] duration-200 max-1200:fixed max-1200:inset-y-0 max-1200:start-0 max-1200:z-[40] max-1200:h-dvh max-1200:invisible max-1200:pointer-events-none max-1200:[transform:translateX(105%)] max-1200:[width:min(280px,_86vw)]',
          sidebarCollapsed && 'dashboard-sidebar-collapsed',
          menuOpen && 'dashboard-sidebar-open',
        )}
      >
        <div className={cn('flex min-h-[58px] items-center gap-2.5 border-b border-ui-border px-3 py-2', sidebarCollapsed && 'justify-center px-2')}>
          <Link
            href="/dashboard"
            className={cn('flex min-w-0 flex-1 items-center gap-2.5 no-underline', sidebarCollapsed && 'justify-center')}
            onClick={() => setMenuOpen(false)}
            aria-label="مال وأعمال — لوحة التحكم"
          >
            <span className="dashboard-brand-mark grid size-9 shrink-0 place-items-center overflow-hidden">
              <Image src="/logo.png" alt="مال وأعمال" width={36} height={36} className="size-9 object-contain" />
            </span>
            {!sidebarCollapsed && <span className="truncate text-14 font-semibold text-ui-ink">لوحة التحكم</span>}
          </Link>
          <button
            type="button"
            className="ms-auto hidden size-8 shrink-0 place-items-center rounded-control border border-ui-border text-ui-secondary transition-colors hover:bg-ui-row-hover hover:text-ui-ink max-1200:grid"
            aria-label="إغلاق القائمة"
            onClick={() => setMenuOpen(false)}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <nav className="flex flex-1 flex-col px-3 pb-3" aria-label="التنقل داخل لوحة التحكم">
          {visibleSections.map((section) => (
            <div key={section}>
              <p className="dashboard-nav-section mt-6 mb-1 px-3 text-10 font-semibold tracking-label text-ui-muted uppercase">
                {section}
              </p>
              <div className="flex flex-col gap-0.5">
                {visibleMenuItems.filter((item) => item.section === section).map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={sidebarCollapsed ? item.label : undefined}
                    aria-label={sidebarCollapsed ? item.label : undefined}
                    className={cn(navRow, isActive(item.href) ? navRowActive : navRowIdle)}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className={`dashboard-nav-icon dashboard-nav-icon-${item.href.split('/')[2] ?? 'home'} grid size-8 shrink-0 place-items-center rounded-lg`}>
                      <item.icon size={16} aria-hidden="true" />
                    </span>
                    {!sidebarCollapsed && <span className="dashboard-nav-label min-w-0 truncate">{item.label}</span>}
                  </Link>
                ))}
              </div>
            </div>
          ))}
          {visibleContentItems.length > 0 && (
            <div>
              <button
                type="button"
                className={cn(navRow, navRowIdle, 'dashboard-content-toggle mt-6 w-full cursor-pointer justify-between', sidebarCollapsed && 'justify-center px-0')}
                aria-expanded={contentOpen}
                aria-label={sidebarCollapsed ? 'المحتوى' : undefined}
                title={sidebarCollapsed ? 'المحتوى' : undefined}
                onClick={() => {
                  if (sidebarCollapsed) {
                    setSidebarExpanded(true)
                    setContentMenuState({ pathname: normalizedPathname, open: true })
                  } else {
                    setContentMenuState({ pathname: normalizedPathname, open: !contentOpen })
                  }
                }}
              >
                <span className="flex items-center gap-3">
                  <span className="dashboard-nav-icon dashboard-nav-icon-content grid size-8 shrink-0 place-items-center rounded-lg">
                    <Layers size={16} aria-hidden="true" />
                  </span>
                  {!sidebarCollapsed && <span className="dashboard-nav-label">المحتوى</span>}
                </span>
                {!sidebarCollapsed && <ChevronDown
                  size={16}
                  className={cn('transition-transform', contentOpen && 'rotate-180')}
                  aria-hidden="true"
                />}
              </button>
              <div className={cn('dashboard-content-submenu', contentOpen && !sidebarCollapsed && 'is-open')}>
                <div className="dashboard-content-submenu-inner">
                  <div className="mt-1 flex flex-col gap-0.5 border-s border-ui-border ms-5 ps-2">
                    {visibleContentItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        title={item.label}
                        className={cn(navRow, isActive(item.href) ? navRowActive : navRowIdle)}
                        aria-current={isActive(item.href) ? 'page' : undefined}
                        onClick={() => setMenuOpen(false)}
                      >
                        <span className="dashboard-nav-icon dashboard-nav-icon-content grid size-8 shrink-0 place-items-center rounded-lg">
                          <item.icon size={16} aria-hidden="true" />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </nav>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="dashboard-topbar sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-ui-border bg-white/95 px-6 backdrop-blur-md max-768:px-4">
          <button
            type="button"
            className="size-9 shrink-0 place-items-center rounded-xl border border-ui-border bg-white text-ui-secondary shadow-sm transition hover:bg-ui-row-hover hover:text-ui-ink"
            aria-label={sidebarExpanded ? 'طي القائمة الجانبية' : 'توسيع القائمة الجانبية'}
            aria-expanded={sidebarExpanded}
            onClick={() => setSidebarExpanded((value) => !value)}
          >
            <PanelLeft size={17} aria-hidden="true" />
          </button>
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
          <div className="ms-auto flex items-center gap-2">
            <DashboardSearch />
            {hasPermission(['articles.create']) && (
              <Link
                href="/dashboard/articles/new"
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-brand px-4 text-13 font-semibold text-white no-underline shadow-sm transition hover:bg-brand-hover"
              >
                <Plus size={16} aria-hidden="true" />
                <span>إنشاء</span>
              </Link>
            )}
            <Link
              href="/dashboard/profile"
              className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-brand text-12 font-semibold text-white no-underline transition-opacity hover:opacity-90"
              title={user?.name ?? 'زائر'}
              aria-label="فتح الملف الشخصي"
            >
              {user?.avatarUrl ? (
                <Image src={user.avatarUrl} alt={user.name} width={36} height={36} className="size-9 object-cover" />
              ) : (
                initials(user?.name ?? '')
              )}
            </Link>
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
        <main className="dashboard-main min-w-0 flex-1 overflow-x-clip px-4 pt-4 pb-20 sm:px-6 sm:pt-5 sm:pb-20">
          <div className="mx-auto w-full max-w-[1600px] min-w-0">
          {publicPreview && (
            <p className="mb-4 rounded-card bg-brand-tint px-4 py-3 text-13 text-ui-ink" role="status">
              معاينة عامة للقراءة فقط — المحتوى الإداري والتعديلات تتطلب تسجيل الدخول.
            </p>
          )}
          {children}
          </div>
        </main>
        {showScrollTop && (
          <button
            type="button"
            className="fixed end-6 z-30 grid size-11 cursor-pointer place-items-center rounded-full border border-ui-border bg-brand text-white shadow-elevation-0-6px-18px-rgba-0-0-0-0--ac912b transition-[opacity_0.2s,_transform_0.2s] hover:opacity-90 [bottom:max(24px,_env(safe-area-inset-bottom))]"
            aria-label="العودة إلى أعلى الصفحة"
            title="العودة إلى أعلى الصفحة"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <ArrowUp size={19} aria-hidden="true" />
          </button>
        )}
      </div>

      <footer className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center gap-2 border-t border-ui-border bg-white/95 px-4 backdrop-blur-md sm:px-6">
        <Link
          href="/dashboard/profile"
          className="flex min-w-0 items-center gap-2.5 rounded-control p-1 no-underline transition-colors hover:bg-ui-row-hover"
          aria-label="فتح الملف الشخصي"
        >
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
          <span className="hidden min-w-0 sm:block">
            <span className="block truncate text-13 font-semibold text-ui-ink">
              {user?.name ?? 'زائر'}
            </span>
            <span className="block truncate text-11 text-ui-muted">
              {publicPreview ? 'معاينة عامة' : user?.roles?.[0] ?? 'مسؤول'}
            </span>
          </span>
        </Link>
        <div className="ms-auto flex items-center gap-1">
          <Link
            href="/"
            target="_blank"
            className="inline-flex h-9 items-center gap-1.5 rounded-control px-3 text-13 font-medium text-ui-muted no-underline transition-colors hover:bg-ui-row-hover hover:text-ui-ink"
          >
            <Globe size={16} className="shrink-0" aria-hidden="true" />
            <span className="max-768:hidden">عرض الموقع</span>
          </Link>
          {!publicPreview && authEnabled && (
            <button
              type="button"
              disabled={loggingOut}
              onClick={async () => {
                setLoggingOut(true)
                try {
                  const response = await fetch('/api/v1/auth/logout', { method: 'POST' })
                  if (!response.ok) {
                    throw new Error('تعذر تسجيل الخروج')
                  }
                  try {
                    window.localStorage.removeItem('dashboard_user')
                  } catch {
                    // Ignore storage access errors
                  }
                  router.replace('/dashboard')
                  router.refresh()
                } catch (caught) {
                  toast.error(caught instanceof Error ? caught.message : 'تعذر تسجيل الخروج')
                  setLoggingOut(false)
                }
              }}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-control border-0 bg-transparent px-3 text-13 font-medium text-ui-muted transition-colors hover:bg-ui-row-hover hover:text-ui-ink disabled:cursor-wait disabled:opacity-60"
            >
              <LogOut size={16} className="shrink-0" aria-hidden="true" />
              <span className="max-768:hidden">
                {loggingOut ? 'جارٍ الخروج...' : 'تسجيل الخروج'}
              </span>
            </button>
          )}
        </div>
      </footer>
      <DashboardToaster />
    </div>
  )
}
