// Updated [locale]/layout.tsx — includes Redux provider and public layout integration
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ReduxProvider } from '@/lib/redux-provider'
import { SiteVisitTracker } from '@/components/analytics/site-visit-tracker'

const locales = ['ar', 'en'] as const
type Locale = (typeof locales)[number]

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!locales.includes(locale as Locale)) return {}

  const isArabic = locale === 'ar'

  return {
    title: {
      template: `%s | ${isArabic ? 'مال وأعمال' : "Mal & A'mal"}`,
      default: isArabic ? 'مال وأعمال | مجلة الاقتصاد والأعمال' : "Mal & A'mal | Business & Economy",
    },
    description: isArabic
      ? 'منصة مال وأعمال الرقمية — قراءة معمّقة في الاقتصاد والأسواق والاستثمار.'
      : "Mal & A'mal digital magazine — considered coverage of business, markets, and investment.",
    alternates: {
      canonical: `/${locale}`,
      languages: { ar: '/ar', en: '/en', 'x-default': '/ar' },
    },
    openGraph: {
      title: isArabic ? 'مال وأعمال' : "Mal & A'mal",
      description: isArabic
        ? 'قراءة معمّقة في الاقتصاد والأسواق والاستثمار.'
        : 'Considered coverage of business, markets, and investment.',
      locale: isArabic ? 'ar_AR' : 'en_US',
      type: 'website',
    },
  }
}

export const dynamic = 'force-dynamic'

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!locales.includes(locale as Locale)) notFound()

  return (
    <div lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className="locale-shell min-h-screen">
      <SiteVisitTracker />
      <ReduxProvider>{children}</ReduxProvider>
    </div>
  )
}
