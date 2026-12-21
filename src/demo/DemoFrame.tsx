import Link from 'next/link'
import Image from 'next/image'
import { DemoNavbar } from './DemoNavbar'
import { getCategoryTree, type DemoLocale } from './demoDataService'

export function DemoFrame({
  locale,
  children,
}: {
  locale: DemoLocale
  children: React.ReactNode
}) {
  const isArabic = locale === 'ar'
  const query = `?lang=${locale}`
  const categories = getCategoryTree(locale, true)

  return (
    <div className="demo-site" lang={locale} dir={isArabic ? 'rtl' : 'ltr'}>
      <DemoNavbar locale={locale} categories={getCategoryTree(locale, true)} />
      <main className="demo-main">{children}</main>
      <footer className="demo-footer">
        <div className="demo-container demo-footer-grid">
          <div className="demo-footer-brand">
            <Link href={`/demo${query}`} className="demo-footer-logo">
              <Image src="/logo.png" alt={isArabic ? 'مال وأعمال' : "Mal & A'mal"} width={170} height={68} />
            </Link>
            <p>{isArabic ? 'الاقتصاد كما ينبغي أن يُقرأ' : 'Business, read with perspective'}</p>
          </div>
          <div>
            <h2>{isArabic ? 'الأقسام' : 'Sections'}</h2>
            <div className="demo-footer-links">
              {categories.slice(0, 6).map((category) => (
                <Link key={category.id} href={`/demo/category/${category.slug[locale]}${query}`}>
                  {category.name[locale]}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h2>{isArabic ? 'المجلة' : 'Magazine'}</h2>
            <div className="demo-footer-links">
              <Link href={`/demo/archive${query}`}>{isArabic ? 'أرشيف الأعداد' : 'Issue archive'}</Link>
              <Link href={`/demo/about${query}`}>{isArabic ? 'من نحن' : 'About us'}</Link>
              <Link href={`/demo/contact${query}`}>{isArabic ? 'تواصل معنا' : 'Contact us'}</Link>
            </div>
          </div>
        </div>
        <div className="demo-container demo-footer-bottom">
          <span>
            {isArabic ? '© مال وأعمال — نسخة عرض تجريبية' : "© Mal & A'mal — Demo edition"}
          </span>
          <Link href={`/demo${isArabic ? '?lang=en' : '?lang=ar'}`}>
            {isArabic ? 'English' : 'العربية'}
          </Link>
        </div>
      </footer>
    </div>
  )
}
