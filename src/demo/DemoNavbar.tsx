'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ChevronDown, Menu, Search, X } from 'lucide-react'
import type { DemoCategory, DemoLocale } from './demoDataService'

export function DemoNavbar({
  locale,
  categories,
}: {
  locale: DemoLocale
  categories: DemoCategory[]
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openCategory, setOpenCategory] = useState<string | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const pathname = usePathname()
  const isArabic = locale === 'ar'
  const localeQuery = `?lang=${locale}`
  const switchHref = `${pathname}?lang=${isArabic ? 'en' : 'ar'}`

  return (
    <>
      <div className="demo-topbar">
        <div className="demo-container demo-topbar-inner">
          <span>{isArabic ? 'الاقتصاد كما ينبغي أن يُقرأ' : 'Business, read with perspective'}</span>
          <Link href={switchHref} hrefLang={isArabic ? 'en' : 'ar'}>
            {isArabic ? 'English Edition' : 'النسخة العربية'}
          </Link>
        </div>
      </div>
      <header className="demo-header">
        <div className="demo-container demo-masthead">
          <Link href={`/demo${localeQuery}`} className="demo-brand" aria-label="Mal & A'mal">
            <Image src="/logo.png" alt="مال وأعمال" width={190} height={76} priority />
          </Link>
          <p className="demo-tagline">
            {isArabic ? 'الاقتصاد كما ينبغي أن يُقرأ' : 'Business, read with perspective'}
          </p>
          <form action="/demo/search" className={`demo-search${searchOpen ? ' is-open' : ''}`}>
            <input type="hidden" name="lang" value={locale} />
            <input
              aria-label={isArabic ? 'ابحث في المحتوى' : 'Search content'}
              name="q"
              placeholder={isArabic ? 'ابحث في مال وأعمال' : 'Search Mal & A’mal'}
              autoFocus={searchOpen}
            />
            <button className="demo-search-submit" type="submit" aria-label={isArabic ? 'بحث' : 'Search'}>
              <Search size={17} />
            </button>
            <button
              className="demo-search-toggle"
              type="button"
              aria-expanded={searchOpen}
              aria-label={searchOpen ? (isArabic ? 'إغلاق البحث' : 'Close search') : (isArabic ? 'فتح البحث' : 'Open search')}
              onClick={() => setSearchOpen((open) => !open)}
            >
              <Search size={17} />
            </button>
          </form>
          <button
            type="button"
            className="demo-menu-toggle"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? (isArabic ? 'إغلاق القائمة' : 'Close menu') : (isArabic ? 'فتح القائمة' : 'Open menu')}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
        <nav className="demo-nav" aria-label={isArabic ? 'التنقل الرئيسي' : 'Main navigation'}>
          <div className={`demo-container demo-nav-inner${mobileOpen ? ' is-open' : ''}`}>
            <Link className="demo-nav-home" href={`/demo${localeQuery}`} onClick={() => setMobileOpen(false)}>
              {isArabic ? 'الرئيسية' : 'Home'}
            </Link>
            {categories.map((category) => (
              <div className="demo-nav-group" key={category.id}>
                <Link
                  className="demo-nav-link"
                  href={`/demo/category/${category.slug[locale]}${localeQuery}`}
                  onClick={() => setMobileOpen(false)}
                >
                  {category.name[locale]}
                  {category.children.length > 0 && <ChevronDown size={14} aria-hidden="true" />}
                </Link>
                {category.children.length > 0 && (
                  <>
                    <button
                      type="button"
                      className="demo-submenu-toggle"
                      aria-expanded={openCategory === category.id}
                      aria-label={isArabic ? `عرض أقسام ${category.name[locale]}` : `Show ${category.name[locale]} sections`}
                      onClick={() => setOpenCategory((current) => current === category.id ? null : category.id)}
                    >
                      <ChevronDown size={15} aria-hidden="true" />
                    </button>
                    <div className={`demo-dropdown${openCategory === category.id ? ' is-open' : ''}`}>
                    {category.children.map((child) => (
                      <Link
                        key={child.id}
                        href={`/demo/category/${child.slug[locale]}${localeQuery}`}
                        onClick={() => setMobileOpen(false)}
                      >
                        {child.name[locale]}
                      </Link>
                    ))}
                    </div>
                  </>
                )}
              </div>
            ))}
            <Link href={`/demo/archive${localeQuery}`} onClick={() => setMobileOpen(false)}>
              {isArabic ? 'أرشيف المجلة' : 'Magazine archive'}
            </Link>
          </div>
        </nav>
        <div className="demo-trending">
          <div className="demo-container demo-trending-inner">
            <span>{isArabic ? 'الأقسام' : 'SECTIONS'}</span>
            {categories.slice(0, 6).map((category) => (
              <Link key={category.id} href={`/demo/category/${category.slug[locale]}${localeQuery}`}>
                {category.name[locale]}
              </Link>
            ))}
          </div>
        </div>
      </header>
    </>
  )
}
