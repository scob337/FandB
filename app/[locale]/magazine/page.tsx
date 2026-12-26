// Public Magazine Archive Page
import type { Metadata } from 'next'
import type { Locale } from '@/lib/types'
import { PublicLayout } from '@/layouts/public/public-layout'
import { getPublicSiteContent } from '@/lib/server/site-content'
import { getPublishedMagazineIssues } from '@/lib/server/public-data'
import Image from 'next/image'
import { BookOpen, Download } from 'lucide-react'
import { getPublicPageMetadata } from '@/lib/site-metadata'
import { PageBanner } from '@/features/pages/page-banner'

type PageProps = {
  params: Promise<{ locale: Locale }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params
  const content = await getPublicSiteContent()
  return getPublicPageMetadata(content, 'magazine', locale)
}

export default async function MagazineArchivePage({ params }: PageProps) {
  const { locale } = await params
  const isAr = locale === 'ar'
  const content = await getPublicSiteContent()

  const issues = await getPublishedMagazineIssues(locale)

  return (
    <PublicLayout locale={locale}>
      <div className="page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] pt-12 pb-20" >
        <PageBanner
          src={content.images.magazine}
          alt={content.copy['page.magazine.title'][locale]}
        />
        <div className="section-heading flex items-end justify-between gap-6 mb-7 max-680:items-end max-680:mb-5 mb-9" >
          <div>
            <p className="eyebrow section-overline m-0 font-bold uppercase mb-scale-9px-22be94">{content.copy['page.magazine.eyebrow'][locale]}</p>
            <h1>{content.copy['page.magazine.title'][locale]}</h1>
          </div>
        </div>
        <div
          className="grid grid-cols-[repeat(auto-fill,_minmax(240px,_1fr))] gap-8"
        >
          {issues.map((issue) => {
            const t = issue.translations?.[0]
            return (
              <article
                key={issue.id}
                className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-line shadow-sm transition-[transform_0.25s,box-shadow_0.25s] hover:-translate-y-1 hover:shadow-elevation-0-12px-32px-rgba-0-0-0-0--1a1d1c"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-gradient-to-br from-tone-182b2c to-tone-2c3e50">
                  {issue.coverUrl ? (
                    <Image
                      src={issue.coverUrl}
                      alt={t?.title || `Issue ${issue.issueNumber}`}
                      fill
                      unoptimized
                      sizes="(max-width: 700px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full gap-3 text-white/80">
                      <BookOpen size={44} strokeWidth={1.5} aria-hidden="true" />
                      <span className="text-3xl font-extrabold text-white">#{issue.issueNumber}</span>
                    </div>
                  )}
                  <span className="absolute top-3 start-3 rounded-full bg-white/90 backdrop-blur px-3 py-1 text-11 font-bold text-tone-182b2c shadow-sm">
                    {isAr ? `العدد ${issue.issueNumber}` : `Issue ${issue.issueNumber}`}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <h3 className="mt-0 mr-0 mb-1 ml-0 text-base text-navy font-bold leading-snug line-clamp-2">
                    {t?.title ||
                      (isAr
                        ? `العدد ${issue.issueNumber}`
                        : `Issue ${issue.issueNumber}`)}
                  </h3>
                  {issue.pdfUrl ? (
                    <a
                      href={`/api/v1/magazine/${issue.id}/download`}
                      download={`mal-amal-issue-${issue.issueNumber}.pdf`}
                      className="mt-auto inline-flex items-center justify-center gap-2 rounded-full bg-tone-a53c31 px-4 py-2 text-12 font-bold text-white transition-colors hover:bg-tone-8f2f26 no-underline"
                    >
                      <Download size={14} aria-hidden="true" />
                      {isAr ? 'تحميل نسخة PDF' : 'Download PDF Edition'}
                    </a>
                  ) : (
                    <span className="mt-auto text-12 text-tone-7c8580">
                      {isAr ? 'النسخة الرقمية قريباً' : 'Digital edition coming soon'}
                    </span>
                  )}
                </div>
              </article>
            )
          })}
          {issues.length === 0 && (
            <div
              className="col-span-full text-center p-15 text-muted"
            >
              {isAr
                ? 'سيتم إضافة الأعداد قريباً للأرشيف الرقمي.'
                : 'Past issues will be available soon in the digital archive.'}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  )
}
