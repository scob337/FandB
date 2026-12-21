import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Alexandria, Poppins, IBM_Plex_Sans_Arabic } from 'next/font/google'
import './globals.css'

// Brand fonts extracted directly from "Brand Guidelines مال واعمال.pdf"
const arabicFont = Alexandria({
  subsets: ['arabic', 'latin'],
  variable: '--font-arabic',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700', '800'],
})

const englishFont = Poppins({
  subsets: ['latin'],
  variable: '--font-english',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700', '800'],
})

// Dashboard typeface: IBM Plex Sans Arabic at 400/500/600 only.
const dashboardFont = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  variable: '--font-dashboard',
  display: 'swap',
  weight: ['400', '500', '600'],
})

export const metadata: Metadata = {
  title: "مال وأعمال | Mal & A'mal Magazine",
  description: 'مجلة مال وأعمال — البوابة والمنصة الاقتصادية الشاملة وقراءة معمّقة في المال والأعمال والاستثمار والأسواق.',
  applicationName: "Mal & A'mal",
  generator: 'Next.js',
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#182b2c',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${arabicFont.variable} ${englishFont.variable} ${dashboardFont.variable} scroll-smooth selection:bg-selection selection:text-navy-deep`}
    >
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;700&family=Tajawal:wght@400;700&family=Noto+Kufi+Arabic:wght@400;700&family=Almarai:wght@400;700&family=El+Messiri:wght@400;700&display=swap"
      />
      <body className="m-0 bg-paper text-ink font-arabic antialiased" suppressHydrationWarning>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
