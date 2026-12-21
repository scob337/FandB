// Public Magazine Archive Page
import type { Metadata } from 'next'
import type { Locale } from '@/lib/types'
import { PublicLayout } from '@/layouts/public/public-layout'
import { getPublicSiteContent } from '@/lib/server/site-content'
import { getPublishedMagazineIssues } from '@/lib/server/public-data'
import Image from 'next/image'

type PageProps = {
  params: Promise<{ locale: Locale }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params
  const content = await getPublicSiteContent()
  return {
    title: content.copy['page.magazine.title'][locale],
    description:
      locale === 'ar'
        ? 'تصفح وحمل أعداد مجلة مال وأعمال بصيغة PDF'
        : "Browse and download past issues of Mal & A'mal Magazine in PDF format",
  }
}

export default async function MagazineArchivePage({ params }: PageProps) {
  const { locale } = await params
  const isAr = locale === 'ar'
  const content = await getPublicSiteContent()

  const issues = await getPublishedMagazineIssues(locale)

  return (
    <PublicLayout locale={locale}>
      <div className="page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] pt-12 pb-20" >
        <div className="section-heading flex items-end justify-between gap-6 mb-7 max-680:items-end max-680:mb-5 mb-9" >
          <div>
            <p className="eyebrow section-overline m-0 font-bold uppercase mb-scale-9px-22be94">{content.copy['page.magazine.eyebrow'][locale]}</p>
            <h1>{content.copy['page.magazine.title'][locale]}</h1>
          </div>
        </div>
        {content.images.magazine && (
          <Image
            src={content.images.magazine}
            alt={content.copy['page.magazine.title'][locale]}
            width={1200}
            height={560}
            unoptimized
            className="public-content-hero-image"
          />
        )}

        <div
          className="grid grid-cols-[repeat(auto-fill,_minmax(240px,_1fr))] gap-8"
        >
          {issues.map((issue) => {
            const t = issue.translations?.[0]
            return (
              <div
                key={issue.id}
                className="bg-white [border:1px_solid_var(--line)] rounded-[4px] overflow-hidden"
              >
                <div
                  className="aspect-[0.72] bg-tone-ddd8ce relative"
                >
                  {issue.coverUrl ? (
                    <Image
                      src={issue.coverUrl}
                      alt={t?.title || `Issue ${issue.issueNumber}`}
                      fill
                      unoptimized
                      sizes="(max-width: 700px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div
                      className="flex items-center justify-center h-full text-navy font-extrabold text-2xl"
                    >
                      #{issue.issueNumber}
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <p
                    className="eyebrow m-0 font-bold uppercase text-accent text-caption mt-0 mr-0 mb-1.5 ml-0"
                    
                  >
                    {isAr
                      ? `العدد رقم ${issue.issueNumber}`
                      : `Issue #${issue.issueNumber}`}
                  </p>
                  <h3
                    className="mt-0 mr-0 mb-2.5 ml-0 text-lg text-navy font-bold"
                  >
                    {t?.title ||
                      (isAr
                        ? `العدد ${issue.issueNumber}`
                        : `Issue ${issue.issueNumber}`)}
                  </h3>
                  {issue.pdfUrl && (
                    <a
                      href={issue.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-link inline-flex items-center gap-scale-11px-4bd46d text-accent text-xs font-bold text-13 font-bold"
                      
                    >
                      {isAr ? 'تحميل نسخة PDF' : 'Download PDF Edition'}
                    </a>
                  )}
                </div>
              </div>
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
