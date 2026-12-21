import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpLeft, ArrowUpRight, ChevronDown } from 'lucide-react'

const navigation = {
  ar: [
    { label: 'الرئيسية', href: '#top' },
    { label: 'اقتصاد', href: '#economy' },
    { label: 'أسواق', href: '#markets' },
    { label: 'استثمار', href: '#investment' },
    { label: 'شركات', href: '#companies' },
    { label: 'عقارات', href: '#real-estate' },
    { label: 'حوارات', href: '#interviews' },
    { label: 'تكنولوجيا', href: '#technology' },
  ],
  en: [
    { label: 'Home', href: '#top' },
    { label: 'Economy', href: '#economy' },
    { label: 'Markets', href: '#markets' },
    { label: 'Investment', href: '#investment' },
    { label: 'Companies', href: '#companies' },
    { label: 'Real Estate', href: '#real-estate' },
    { label: 'Interviews', href: '#interviews' },
    { label: 'Technology', href: '#technology' },
  ],
} as const

type SiteHeaderProps = {
  locale: 'ar' | 'en'
}

export function SiteHeader({ locale }: SiteHeaderProps) {
  const isArabic = locale === 'ar'
  const items = navigation[locale]
  const today = new Intl.DateTimeFormat(isArabic ? 'ar' : 'en', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  return (
    <>
      <div className="edition-bar bg-navy-deep text-tone-e7e2d8 text-caption tracking-tracking-0-04em-a3adac">
        <div className="page-container edition-inner mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] min-h-scale-38px-0d8931 flex items-center justify-between gap-5 max-680:min-h-9">
          <p>{today}</p>
          <p className="edition-note text-tone-aeb9b3">
            {isArabic
              ? 'العدد الرقمي · قراءة تصنع الفارق'
              : 'The digital edition · Perspective that matters'}
          </p>
          <Link
            href={isArabic ? '/en' : '/ar'}
            className="language-link inline-flex items-center gap-scale-7px-a44f5d text-tone-fffdfa text-xs max-680:text-10"
            hrefLang={isArabic ? 'en' : 'ar'}
          >
            {isArabic ? 'English' : 'العربية'}
            {isArabic ? (
              <ArrowUpLeft aria-hidden="true" />
            ) : (
              <ArrowUpRight aria-hidden="true" />
            )}
          </Link>
        </div>
      </div>

      <header className="site-header bg-paper-strong" id="top">
        <div className="page-container masthead mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] [min-height:134px] grid grid-cols-columns-1fr-auto-1fr-e4c3ef items-center max-900:min-h-29 max-900:grid-cols-[1fr_auto] max-680:[min-height:102px] max-680:grid-cols-[1fr_auto]">
          <Link
            href={`/${locale}`}
            className="brand-lockup inline-flex flex-col items-start [width:fit-content]"
            aria-label={
              isArabic ? 'مال وأعمال — الرئيسية' : "Mal & A'mal — Home"
            }
          >
            <Image
              src="/logo.png"
              alt={isArabic ? 'مال وأعمال' : "Mal & A'mal"}
              width={190}
              height={76}
              priority
              className="brand-logo h-19 object-contain"
            />
          </Link>
          <p className="masthead-promise m-0 text-ink-soft text-15 italic max-900:hidden">
            {isArabic
              ? 'الاقتصاد كما ينبغي أن يُقرأ'
              : 'Business, read with perspective'}
          </p>
          <Link href="#latest" className="edition-button justify-self-end inline-flex items-center gap-scale-10px-933cc7 py-3 px-scale-15px-344c38 border border-line text-navy text-xs transition-[background_0.2s,_color_0.2s] hover:bg-navy hover:text-paper-strong max-680:p-scale-10px-933cc7 max-680:text-10">
            {isArabic ? 'أحدث الأخبار' : 'Latest stories'}
            {isArabic ? (
              <ArrowUpLeft aria-hidden="true" />
            ) : (
              <ArrowUpRight aria-hidden="true" />
            )}
          </Link>
        </div>
        <nav
          className="main-navigation border-t border-line border-b"
          aria-label={isArabic ? 'التنقل الرئيسي' : 'Main navigation'}
        >
          <div className="page-container navigation-inner mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] min-h-13 flex items-center [gap:clamp(18px,_3.25vw,_46px)] overflow-x-auto max-680:[min-height:47px] max-680:gap-6">
            {items.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  index === 0 ? 'nav-link nav-link-active relative text-13 transition-[color_0.2s] max-680:text-xs' : 'nav-link relative text-13 transition-[color_0.2s] max-680:text-xs'
                }
              >
                {item.label}
              </Link>
            ))}
            <Link href="#sections" className="all-sections-link ms-auto inline-flex items-center gap-scale-6px-d6eb23 text-muted text-caption max-680:hidden">
              {isArabic ? 'كل الأقسام' : 'All sections'}
              <ChevronDown aria-hidden="true" />
            </Link>
          </div>
        </nav>
      </header>
    </>
  )
}
