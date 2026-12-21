// Upgraded Public Layout — Digital Journal editorial style with Mal & A'mal business identity
import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowUpLeft,
  ArrowUpRight,
  Search,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react'
import type { NavItem, Locale } from '@/lib/types'
import { getPublicSiteContent } from '@/lib/server/site-content'
import { getPublicNavigationCategories } from '@/lib/server/public-data'

type PublicLayoutProps = {
  children: React.ReactNode
  locale: Locale
  navItems?: NavItem[]
}

function FooterDestination({
  href,
  locale,
  children,
}: {
  href: string
  locale: Locale
  children: React.ReactNode
}) {
  const resolvedHref = href.replaceAll('{locale}', locale)
  if (/^(https?:|mailto:|tel:)/i.test(resolvedHref)) {
    return <a href={resolvedHref}>{children}</a>
  }
  return <Link href={resolvedHref}>{children}</Link>
}

const fallbackNav: Record<Locale, NavItem[]> = {
  ar: [
    {
      id: '1',
      label: 'الرئيسية',
      href: '/ar',
      sortOrder: 1,
      isExternal: false,
    },
    {
      id: '2',
      label: 'اقتصاد',
      href: '/ar/category/economy',
      sortOrder: 2,
      isExternal: false,
    },
    {
      id: '3',
      label: 'أسواق المال',
      href: '/ar/category/markets',
      sortOrder: 3,
      isExternal: false,
    },
    {
      id: '4',
      label: 'استثمار',
      href: '/ar/category/investment',
      sortOrder: 4,
      isExternal: false,
    },
    {
      id: '5',
      label: 'شركات',
      href: '/ar/category/companies',
      sortOrder: 5,
      isExternal: false,
    },
    {
      id: '6',
      label: 'عقارات',
      href: '/ar/category/real-estate',
      sortOrder: 6,
      isExternal: false,
    },
    {
      id: '7',
      label: 'حوارات',
      href: '/ar/category/interviews',
      sortOrder: 7,
      isExternal: false,
    },
    {
      id: '8',
      label: 'تكنولوجيا',
      href: '/ar/category/technology',
      sortOrder: 8,
      isExternal: false,
    },
    {
      id: '9',
      label: 'تقارير',
      href: '/ar/category/reports',
      sortOrder: 9,
      isExternal: false,
    },
    {
      id: '10',
      label: 'أرشيف الأعداد',
      href: '/ar/magazine',
      sortOrder: 10,
      isExternal: false,
    },
  ],
  en: [
    { id: '1', label: 'Home', href: '/en', sortOrder: 1, isExternal: false },
    {
      id: '2',
      label: 'Economy',
      href: '/en/category/economy',
      sortOrder: 2,
      isExternal: false,
    },
    {
      id: '3',
      label: 'Markets',
      href: '/en/category/markets',
      sortOrder: 3,
      isExternal: false,
    },
    {
      id: '4',
      label: 'Investment',
      href: '/en/category/investment',
      sortOrder: 4,
      isExternal: false,
    },
    {
      id: '5',
      label: 'Companies',
      href: '/en/category/companies',
      sortOrder: 5,
      isExternal: false,
    },
    {
      id: '6',
      label: 'Real Estate',
      href: '/en/category/real-estate',
      sortOrder: 6,
      isExternal: false,
    },
    {
      id: '7',
      label: 'Interviews',
      href: '/en/category/interviews',
      sortOrder: 7,
      isExternal: false,
    },
    {
      id: '8',
      label: 'Technology',
      href: '/en/category/technology',
      sortOrder: 8,
      isExternal: false,
    },
    {
      id: '9',
      label: 'Reports',
      href: '/en/category/reports',
      sortOrder: 9,
      isExternal: false,
    },
    {
      id: '10',
      label: 'Magazine',
      href: '/en/magazine',
      sortOrder: 10,
      isExternal: false,
    },
  ],
}

export async function PublicLayout({
  children,
  locale,
  navItems,
}: PublicLayoutProps) {
  const isArabic = locale === 'ar'
  const siteContent = await getPublicSiteContent()
  const copy = (key: keyof typeof siteContent.copy) => siteContent.copy[key][locale]
  const categoryItems = await getPublicNavigationCategories(locale)
  const items = categoryItems.length
    ? categoryItems
    : navItems?.length
      ? navItems
      : fallbackNav[locale]
  const footerCategories = categoryItems.length
    ? categoryItems
    : items.filter((item) => item.href.includes('/category/'))
  const trending = items.slice(0, 6)
  const Arrow = isArabic ? ArrowUpLeft : ArrowUpRight

  const today = new Intl.DateTimeFormat(isArabic ? 'ar-SA' : 'en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  return (
    <div className="site-wrapper">
      {/* 1. Top Bar: Date, Editorial Coverage & Language Switcher */}
      <div className="top-meta-bar text-tone-cfd8d6 text-caption ltr max-768:overflow-hidden" role="banner">
        <div className="page-container top-meta-inner mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] flex items-center justify-between gap-4 min-h-scale-38px-0d8931 flex-wrap max-1100:flex-nowrap max-768:min-h-9">
          <div className="meta-date-group flex items-center gap-2 font-medium text-tone-a7b6b3 max-768:hidden">
            <span className="current-date">{today}</span>
            <span className="meta-bullet text-tone-536462">•</span>
            <span className="digital-edition-tag text-10 tracking-tracking-0-04em-a3adac font-semibold">{copy('header.edition')}</span>
          </div>

          {/* This strip stays editorial until a live market-data provider is configured. */}
          <div className="market-ticker-strip flex items-center gap-3 overflow-x-auto ltr max-1100:[max-width:44vw] max-768:[max-width:calc(100vw_-_128px)]" aria-label="Market pulse">
            <span className="market-ticker-label inline-flex items-center gap-scale-5px-d176fd text-tone-f5f2ec font-bold text-10 tracking-tracking-0-06em-6d6ebe uppercase shrink-0">
              <TrendingUp size={12} aria-hidden="true" />
              {copy('header.marketLabel')}
            </span>
            <div className="market-ticker-items flex items-center gap-scale-14px-d65225">
              <span className="ticker-badge inline-flex items-center gap-scale-6px-d6eb23 text-caption whitespace-nowrap">
                {copy('header.marketSummary')}
              </span>
            </div>
          </div>

          <div className="top-meta-actions">
            <Link
              href={isArabic ? '/en' : '/ar'}
              className="locale-switch-btn inline-flex items-center gap-scale-6px-d6eb23 text-white py-1 px-scale-10px-933cc7 rounded-radius-4px text-caption font-semibold transition-[background_0.15s] hover:text-white ltr max-480:text-size-0-b6589f"
              hrefLang={isArabic ? 'en' : 'ar'}
              title={isArabic ? 'Switch to English' : 'التحويل للعربية'}
            >
              {isArabic ? 'English Edition' : 'النسخة العربية'}
              <Arrow size={12} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Main Editorial Masthead */}
      <header className="main-masthead-wrap" id="top">
        <div className="page-container masthead-grid mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] grid grid-cols-columns-1fr-auto-1fr-e4c3ef items-center gap-5 max-768:text-center [min-height:118px] max-1100:grid-cols-columns-1fr-auto-1fr-e4c3ef max-768:min-h-23 max-768:py-scale-10px-933cc7">
          <div className="masthead-left flex flex-col gap-1 max-768:hidden">
            <p className="masthead-tagline m-0 font-bold text-sm tracking-tracking-0-01em-58247b">{copy('header.tagline')}</p>
            <p className="masthead-subtag m-0 text-xs">{copy('header.subtag')}</p>
          </div>

          <div className="masthead-center text-center max-768:[grid-column:2]">
            <Link
              href={`/${locale}`}
              className="editorial-brand inline-flex flex-col items-center no-underline"
              aria-label={
                isArabic ? 'مال وأعمال — الرئيسية' : "Mal & A'mal — Home"
              }
            >
              <Image
                src={siteContent.images.logo || '/logo.png'}
                alt={isArabic ? 'مال وأعمال' : "Mal & A'mal"}
                width={220}
                height={88}
                priority
                className="masthead-logo object-contain max-768:[width:145px] max-768:h-scale-58px-fd04a3 max-480:w-33"
              />
            </Link>
          </div>

          <div className="masthead-right flex justify-end max-768:hidden max-768:[grid-column:3]">
            <Link
              href={`/${locale}/search`}
              className="masthead-search-pill inline-flex items-center gap-scale-10px-933cc7 border border-tone-d9d7d0 py-2 px-4 text-tone-7c8580 text-xs transition-[border-color_0.15s,_background_0.15s] min-w-55 hover:bg-white max-w-full border-tone-dedee1 max-768:min-w-11 max-768:w-11 max-768:h-11 max-768:p-0 max-768:justify-center max-768:rounded-full"
              aria-label={isArabic ? 'بحث' : 'Search'}
            >
              <Search size={15} />
              <span>
                {copy('header.searchPlaceholder')}
              </span>
            </Link>
          </div>
        </div>

        {/* 3. Primary Navigation Bar */}
        <nav
          className="editorial-navbar min-h-13 relative z-[40]"
          aria-label={isArabic ? 'التنقل الرئيسي' : 'Main navigation'}
        >
          <div className="page-container nav-scroll-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] flex items-center overflow-x-auto overflow-visible">
            <details className="mobile-nav hidden max-768:block max-768:w-full">
              <summary
                aria-label={isArabic ? 'فتح القائمة' : 'Open navigation'}
              >
                <span className="mobile-nav-icon max-768:w-scale-34px-200376 max-768:h-scale-34px-200376 max-768:inline-grid max-768:border max-768:border-tone-dcdce0 max-768:rounded-radius-6px" aria-hidden="true">
                  ☰
                </span>
                <span>{copy('header.mobileMenuLabel')}</span>
              </summary>
              <div className="mobile-nav-menu max-768:absolute max-768:[inset-inline:14px] max-768:top-13 max-768:[max-height:calc(100vh_-_180px)] max-768:overflow-y-auto max-768:bg-white max-768:border max-768:border-tone-dedee1 max-768:border-t max-768:border-brand-red max-768:rounded-radius-0-0-8px-8px max-768:shadow-elevation-0-18px-32px-rgba-55-55-6-db35f8 max-768:p-2">
                {items.map((item) => (
                  <div key={item.id} className="mobile-nav-group max-768:grid max-768:grid-cols-2 max-768:border-b max-768:border-tone-ededf0 max-480:grid-cols-1">
                    <Link href={item.href} className="mobile-nav-parent max-768:min-h-scale-42px-21a814 max-768:flex max-768:items-center max-768:py-2 max-768:px-scale-10px-933cc7 max-768:text-brand-navy max-768:font-extrabold">
                      {item.label}
                    </Link>
                    {item.children?.map((child) => (
                      <Link
                        key={child.id}
                        href={child.href}
                        className="mobile-nav-child max-768:min-h-scale-42px-21a814 max-768:flex max-768:items-center max-768:py-2 max-768:px-scale-10px-933cc7 max-768:text-tone-686870 max-768:text-13"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </details>
            <div className="desktop-nav-items w-full flex items-stretch justify-center gap-1 max-1100:justify-start max-768:hidden">
              {items.map((item) =>
                item.children?.length ? (
                  <div key={item.id} className="editorial-nav-dropdown relative flex items-center">
                    <Link href={item.href} className="editorial-nav-link font-semibold whitespace-nowrap py-3 relative transition-[color_0.15s] hover:text-tone-b20f3a h-13 inline-flex items-center gap-scale-5px-d176fd px-scale-14px-d65225 leading-none max-1100:px-scale-10px-933cc7">
                      {item.label}
                      <span aria-hidden="true">⌄</span>
                    </Link>
                    <div className="editorial-nav-menu hidden absolute start-0 bg-white z-[50] border-t border-brand-red rounded-radius-0-0-8px-8px">
                      {item.children.map((child) => (
                        <Link key={child.id} href={child.href}>
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="editorial-nav-link font-semibold whitespace-nowrap py-3 relative transition-[color_0.15s] hover:text-tone-b20f3a h-13 inline-flex items-center gap-scale-5px-d176fd px-scale-14px-d65225 leading-none max-1100:px-scale-10px-933cc7"
                  >
                    {item.label}
                  </Link>
                ),
              )}
            </div>
          </div>
        </nav>

        {/* 4. Trending Topics Strip (Digital Journal signature) */}
        <div className="trending-topics-bar py-2">
          <div className="page-container trending-inner mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] flex items-center gap-scale-14px-d65225 overflow-x-auto max-768:py-scale-2px-a0179b">
            <span className="trending-title font-extrabold text-caption tracking-tracking-0-04em-a3adac whitespace-nowrap shrink-0">
              {copy('header.trendingLabel')}
            </span>
            <div className="trending-chips flex items-center gap-2 overflow-x-auto">
              {trending.map((topic) => (
                <Link
                  key={topic.id}
                  href={topic.href}
                  className="trending-chip py-scale-3px-7a328e px-scale-10px-933cc7 bg-white border border-tone-d9d7d0 rounded-radius-14px text-tone-56615f text-caption font-medium whitespace-nowrap transition-[border-color_0.15s,_color_0.15s]"
                >
                  #{topic.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main id="main-content" className="site-content-area">
        {children}
      </main>

      {/* ═══════════════════════════════════════════════════════════════════════════
          EDITORIAL LUXURY FOOTER — MAL & A'MAL MAGAZINE
          ═══════════════════════════════════════════════════════════════════════════ */}
      <footer className="editorial-footer text-tone-e2e8e8 relative overflow-hidden" id="about">
        {/* Tier 1: Brand Authority & Executive Newsletter */}
        <div className="footer-tier-top pt-16 pr-0 pb-13 pl-0 border-b border-tone-rgba-255-255-255-0-08-b3a3e8">
          <div className="page-container footer-tier-top-inner mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] max-768:grid-cols-1 max-768:gap-6 grid grid-cols-[1.2fr_1fr] gap-14 items-center max-1024:grid-cols-1 max-1024:gap-10">
            <div className="footer-hero-brand">
              <div className="footer-badge-wrap mb-3">
                <span className="footer-institution-badge inline-flex items-center gap-scale-6px-d6eb23 py-scale-5px-d176fd px-scale-14px-d65225 border border-tone-rgba-178-15-58-0-35-b56eed rounded-full text-caption font-bold text-tone-b20f3a tracking-tracking-0-5px-587333">
                  {copy('footer.badge')}
                </span>
              </div>
              <Link href={`/${locale}`} className="footer-main-logo flex flex-col gap-scale-3px-7a328e no-underline mb-scale-14px-d65225">
                <Image
                  src={siteContent.images.logo || '/logo.png'}
                  alt={isArabic ? 'مال وأعمال' : "Mal & A'mal"}
                  width={210}
                  height={84}
                  className="footer-main-logo-image object-contain bg-white max-768:[width:165px] max-768:[height:66px]"
                />
              </Link>
              <p className="footer-hero-desc text-sm leading-line-1-75-86d76f text-tone-9bb1b2 max-w-135 mb-scale-22px-42d92f max-1024:max-w-full">
                {copy('footer.description')}
              </p>

              {/* Social Channels */}
              <div className="footer-social-row flex items-center gap-4">
                <span className="footer-social-label text-xs font-bold text-tone-789091 uppercase tracking-tracking-0-5px-587333">
                  {copy('footer.followLabel')}
                </span>
                <div className="footer-social-links flex items-center gap-scale-10px-933cc7">
                  <a
                    href={siteContent.socialLinks.find((social) => social.platform === 'x')?.href || undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-social-btn hover:text-white w-scale-38px-0d8931 h-scale-38px-0d8931 rounded-full border border-tone-rgba-255-255-255-0-12-ddaf53 text-tone-c4d4d4 flex items-center justify-center transition-[all_0.25s_cubic-bezier(0.16,_1,_0.3,_1)] hover:[transform:translateY(-2px)]"
                    aria-label="X (Twitter)"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                  <a
                    href={siteContent.socialLinks.find((social) => social.platform === 'linkedin')?.href || undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-social-btn hover:text-white w-scale-38px-0d8931 h-scale-38px-0d8931 rounded-full border border-tone-rgba-255-255-255-0-12-ddaf53 text-tone-c4d4d4 flex items-center justify-center transition-[all_0.25s_cubic-bezier(0.16,_1,_0.3,_1)] hover:[transform:translateY(-2px)]"
                    aria-label="LinkedIn"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                  </a>
                  <a
                    href={siteContent.socialLinks.find((social) => social.platform === 'youtube')?.href || undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-social-btn hover:text-white w-scale-38px-0d8931 h-scale-38px-0d8931 rounded-full border border-tone-rgba-255-255-255-0-12-ddaf53 text-tone-c4d4d4 flex items-center justify-center transition-[all_0.25s_cubic-bezier(0.16,_1,_0.3,_1)] hover:[transform:translateY(-2px)]"
                    aria-label="YouTube"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            {/* Newsletter Subscription Box */}
            <div className="footer-newsletter-card border border-tone-rgba-255-255-255-0-1-536e66 rounded-radius-16px py-scale-26px-a7658f px-scale-30px-46d0b6 shadow-elevation-0-16px-36px-rgba-0-0-0-0-6e910a relative backdrop-blur-[8px]">
              <div className="footer-nl-header">
                <span className="footer-nl-tag inline-block text-10 font-extrabold text-tone-b20f3a tracking-tracking-1-5px-ec9db8 mb-scale-6px-d6eb23">{copy('footer.newsletterTag')}</span>
                <h4>{copy('footer.newsletterTitle')}</h4>
                <p>{copy('footer.newsletterDescription')}</p>
              </div>
              <Link href={`/${locale}/contact`} className="footer-nl-btn text-white max-768:w-full py-3 px-scale-22px-42d92f border-0 rounded-radius-8px text-13 font-extrabold cursor-pointer transition-[all_0.2s_ease] whitespace-nowrap hover:bg-tone-d24a63 hover:[transform:translateY(-1px)] hover:shadow-elevation-0-4px-14px-rgba-178-15-5-3f472e max-640:w-full">
                {copy('footer.newsletterButton')}
              </Link>
              <span className="footer-nl-note flex items-center gap-scale-6px-d6eb23 text-size-11-5px-ecf3fa text-tone-789091">
                <ShieldCheck size={13} />
                {copy('footer.newsletterNote')}
              </span>
            </div>
          </div>
        </div>

        {/* Tier 2: 4-Column Structured Navigation Matrix */}
        <div className="footer-tier-nav pt-14 pr-0 pb-13 pl-0 border-b border-tone-rgba-255-255-255-0-07-7408cb">
          <div className="page-container footer-nav-grid mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] max-768:grid-cols-1 max-768:gap-6 grid grid-cols-columns-repeat-4-1fr-50678a gap-11 max-1024:grid-cols-columns-repeat-2-1fr-f073a5 max-1024:gap-10 max-640:grid-cols-1 max-640:gap-8">
            {/* Col 1 */}
            <div className="footer-nav-col flex flex-col">
              <h4 className="footer-col-heading text-15 font-extrabold text-white mb-5 flex items-center gap-2 tracking-tracking-0-2px-8e2f5d relative">
                <span className="footer-col-dot w-scale-6px-d6eb23 h-scale-6px-d6eb23 rounded-full bg-tone-b20f3a inline-block shadow-elevation-0-0-8px-rgba-178-15-58-0-70d0c9" />
                {copy('footer.categoriesHeading')}
              </h4>
              <ul className="footer-col-list list-none p-0 m-0 flex flex-col gap-3">
                {footerCategories.slice(0, 6).map((category) => (
                  <li key={category.id}>
                    <Link href={category.href}>{category.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {siteContent.footerGroups.map((group) => (
              <div className="footer-nav-col flex flex-col" key={group.id}>
                <h4 className="footer-col-heading text-15 font-extrabold text-white mb-5 flex items-center gap-2 tracking-tracking-0-2px-8e2f5d relative">
                  <span className="footer-col-dot w-scale-6px-d6eb23 h-scale-6px-d6eb23 rounded-full bg-tone-b20f3a inline-block shadow-elevation-0-0-8px-rgba-178-15-58-0-70d0c9" />
                  {group.title[locale]}
                </h4>
                <ul className="footer-col-list list-none p-0 m-0 flex flex-col gap-3">
                  {group.links.map((item) => (
                    <li key={item.id}>
                      <FooterDestination href={item.href} locale={locale}>
                        {item.label[locale]}
                      </FooterDestination>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Tier 3: Regional Bureaus & Editorial Dispatch Bar */}
        <div className="footer-tier-bureaus py-5 px-0 border-b border-tone-rgba-255-255-255-0-06-949143 text-size-12-5px-4cfcb9 text-tone-8ba2a3">
          <div className="page-container footer-bureaus-inner mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] flex items-center justify-between gap-6 flex-wrap max-640:flex-col max-640:items-start max-640:gap-3">
            <div className="footer-bureau-item flex items-center gap-2 flex-wrap">
              <span className="bureau-pin text-sm">📍</span>
              <span className="bureau-title font-bold text-tone-b20f3a">
                {copy('footer.bureausTitle')}
              </span>
              <span className="bureau-cities text-tone-d1dede font-medium">{copy('footer.bureauCities')}</span>
            </div>
            <div className="footer-contact-item flex items-center gap-2">
              <span>
                {copy('footer.contactLabel')}
              </span>
              <a href={`mailto:${copy('footer.contactEmail')}`} className="bureau-email text-tone-b20f3a underline underline-offset-[3px] font-semibold transition-[color_0.2s_ease] hover:text-tone-d24a63">
                {copy('footer.contactEmail')}
              </a>
            </div>
          </div>
        </div>

        {/* Tier 4: Bottom Legal & Copyright Bar */}
        <div className="footer-tier-bottom pt-6 pr-0 pb-8 pl-0 text-xs text-tone-728c8d">
          <div className="page-container footer-bottom-inner mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] flex items-center justify-between gap-5 flex-wrap max-640:flex-col max-640:items-start max-640:gap-3">
            <p className="footer-copyright text-tone-8fa6a6">
              © {new Date().getFullYear()} {copy('footer.copyright')}
            </p>
            <div className="footer-legal-links flex items-center gap-3 flex-wrap">
              {siteContent.legalLinks.map((item, index) => (
                <span key={item.id}>
                  {index > 0 && <span className="footer-sep text-tone-rgba-255-255-255-0-2-09e1e8">•</span>}
                  <FooterDestination href={item.href} locale={locale}>
                    {item.label[locale]}
                  </FooterDestination>
                </span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
