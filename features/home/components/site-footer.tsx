import Link from 'next/link'
import Image from 'next/image'

type SiteFooterProps = {
  locale: 'ar' | 'en'
}

const footerNav = {
  ar: {
    sections: [
      {
        heading: 'الأقسام',
        links: [
          { label: 'اقتصاد', href: '/ar/category/economy' },
          { label: 'أسواق', href: '/ar/category/markets' },
          { label: 'استثمار', href: '/ar/category/investment' },
          { label: 'شركات', href: '/ar/category/companies' },
          { label: 'عقارات', href: '/ar/category/real-estate' },
          { label: 'تكنولوجيا', href: '/ar/category/technology' },
        ],
      },
      {
        heading: 'المجلة',
        links: [
          { label: 'أعداد المجلة', href: '/ar/magazine' },
          { label: 'الفعاليات', href: '/ar/events' },
          { label: 'مقاطع الفيديو', href: '/ar/videos' },
          { label: 'بحث', href: '/ar/search' },
        ],
      },
      {
        heading: 'عن المجلة',
        links: [
          { label: 'من نحن', href: '/ar/about' },
          { label: 'سياسة الخصوصية', href: '/ar/privacy' },
          { label: 'شروط الاستخدام', href: '/ar/terms' },
          { label: 'الإعلان معنا', href: '/ar/advertise' },
        ],
      },
    ],
    copyright: `© ${new Date().getFullYear()} مال وأعمال. جميع الحقوق محفوظة.`,
    tagline: 'الاقتصاد كما ينبغي أن يُقرأ',
  },
  en: {
    sections: [
      {
        heading: 'Sections',
        links: [
          { label: 'Economy', href: '/en/category/economy' },
          { label: 'Markets', href: '/en/category/markets' },
          { label: 'Investment', href: '/en/category/investment' },
          { label: 'Companies', href: '/en/category/companies' },
          { label: 'Real Estate', href: '/en/category/real-estate' },
          { label: 'Technology', href: '/en/category/technology' },
        ],
      },
      {
        heading: 'Magazine',
        links: [
          { label: 'Issues', href: '/en/magazine' },
          { label: 'Events', href: '/en/events' },
          { label: 'Videos', href: '/en/videos' },
          { label: 'Search', href: '/en/search' },
        ],
      },
      {
        heading: 'About',
        links: [
          { label: 'About Us', href: '/en/about' },
          { label: 'Privacy Policy', href: '/en/privacy' },
          { label: 'Terms of Use', href: '/en/terms' },
          { label: 'Advertise', href: '/en/advertise' },
        ],
      },
    ],
    copyright: `© ${new Date().getFullYear()} Mal & A'mal. All rights reserved.`,
    tagline: 'Business, read with perspective',
  },
}

function SocialIcon({ name }: { name: string }) {
  if (name === 'X') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    )
  }
  if (name === 'LinkedIn') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    )
  }
  if (name === 'YouTube') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    )
  }
  return null
}

const socialLinks = [
  { name: 'X', label: 'Twitter / X', href: 'https://x.com/malaw3mal' },
  { name: 'LinkedIn', label: 'LinkedIn', href: 'https://linkedin.com' },
  { name: 'YouTube', label: 'YouTube', href: 'https://youtube.com' },
]

export function SiteFooter({ locale }: SiteFooterProps) {
  const isArabic = locale === 'ar'
  const data = footerNav[locale]

  return (
    <footer
      className="bg-navy-deep text-paper mt-auto"
    >
      <div
        className="[border-bottom:1px_solid_rgba(255,255,255,0.1)] py-12 px-4"
      >
        <div
          className="page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] grid grid-cols-[repeat(auto-fit,_minmax(200px,_1fr))] gap-10"
          
        >
          <div>
            <Link
              href={`/${locale}`}
              className="no-underline"
              aria-label={isArabic ? 'مال وأعمال — الرئيسية' : "Mal & A'mal — Home"}
            >
              <Image
                src="/logo.png"
                alt={isArabic ? 'مال وأعمال' : "Mal & A'mal"}
                width={170}
                height={68}
                className="footer-logo [width:170px] object-contain filter-none"
              />
            </Link>
            <p
              className="mt-4 text-sm opacity-[0.65] [line-height:1.6] [max-width:22ch]"
            >
              {data.tagline}
            </p>

            <div
              className="flex gap-3 mt-6 flex-wrap"
            >
              {socialLinks.map(({ name, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex items-center justify-center size-9 rounded-full border border-tone-rgba-255-255-255-0-2-09e1e8 text-paper transition-[border-color_0.2s,_background_0.2s]"
                >
                  <SocialIcon name={name} />
                </a>
              ))}
            </div>
          </div>

          {data.sections.map((section) => (
            <div key={section.heading}>
              <h3
                className="text-xs font-bold tracking-widest uppercase text-accent mb-4"
              >
                {section.heading}
              </h3>
              <ul className="list-none p-0 m-0 grid [gap:0.6rem]">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="[color:rgba(245,242,236,0.75)] no-underline [font-size:0.9rem] transition-[color_0.15s]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div
        className="page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] py-5 px-4 flex items-center justify-between flex-wrap gap-3 text-13 opacity-[0.55]"
        
      >
        <span>{data.copyright}</span>
        <Link
          href={isArabic ? '/en' : '/ar'}
          hrefLang={isArabic ? 'en' : 'ar'}
          className="text-inherit no-underline"
        >
          {isArabic ? 'English' : 'العربية'}
        </Link>
      </div>
    </footer>
  )
}
