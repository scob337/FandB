// Breadcrumbs with structured data
import Link from 'next/link'
import type { Locale } from '@/lib/types'

type Crumb = { label: string; href?: string }

type BreadcrumbsProps = {
  items: Crumb[]
  locale: Locale
}

export function Breadcrumbs({ items, locale }: BreadcrumbsProps) {
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.label,
      ...(crumb.href && { item: crumb.href }),
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structured) }}
      />
      <nav className="breadcrumbs" aria-label={locale === 'ar' ? 'مسار التنقل' : 'Breadcrumb'}>
        <ol className="breadcrumbs-list">
          {items.map((crumb, i) => (
            <li key={`crumb-${i}`} className="breadcrumbs-item">
              {i < items.length - 1 && crumb.href ? (
                <Link href={crumb.href}>{crumb.label}</Link>
              ) : (
                <span aria-current="page">{crumb.label}</span>
              )}
              {i < items.length - 1 && <span className="breadcrumbs-sep" aria-hidden="true">/</span>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
