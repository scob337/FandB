// Public Author Profile Page
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { getAuthorBySlug } from '@/lib/server/authors'
import { ArticleCard } from '@/components/ui/article-card'
import { PublicLayout } from '@/layouts/public/public-layout'
import type { Locale } from '@/lib/types'

type PageProps = {
  params: Promise<{ locale: Locale; slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params
  const author = await getAuthorBySlug(slug, locale)
  if (!author) return { title: 'Author Not Found' }

  return {
    title: `${author.name} | مال وأعمال`,
    description: author.bio || undefined,
  }
}

export default async function AuthorProfilePage({ params }: PageProps) {
  const { locale, slug } = await params
  if (locale !== 'ar' && locale !== 'en') notFound()
  const author = await getAuthorBySlug(slug, locale)

  if (!author) notFound()

  return (
    <PublicLayout locale={locale}>
    <div className="page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] pt-12 pb-20" >
      <div className="max-w-205 mt-0 mr-auto mb-12 ml-auto text-center">
        {author.avatarUrl ? (
          <div className="w-24 h-24 rounded-full overflow-hidden mt-0 mr-auto mb-4 ml-auto">
            <Image src={author.avatarUrl} alt={author.name} width={96} height={96} className="object-cover" />
          </div>
        ) : null}
        <h1 className="text-[32px] text-navy mt-0 mr-0 mb-2 ml-0 font-extrabold">{author.name}</h1>
        {author.title && <p className="text-accent text-sm mt-0 mr-0 mb-4 ml-0 font-semibold">{author.title}</p>}
        {author.bio && <p className="text-ink-soft text-base [line-height:1.8] m-0">{author.bio}</p>}
        {(author.twitterUrl || author.linkedinUrl) && (
          <div className="mt-4 flex items-center justify-center gap-4 text-sm font-semibold">
            {author.twitterUrl ? (
              <a href={author.twitterUrl} target="_blank" rel="noopener noreferrer" className="text-navy">X</a>
            ) : null}
            {author.linkedinUrl ? (
              <a href={author.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-navy">LinkedIn</a>
            ) : null}
          </div>
        )}
      </div>

      <div className="section-heading flex items-end justify-between gap-6 mb-7 max-680:items-end max-680:mb-5 mb-7" >
        <div>
          <p className="eyebrow section-overline m-0 font-bold uppercase mb-scale-9px-22be94">{locale === 'ar' ? 'مقالات الكاتب' : 'Articles by Author'}</p>
          <h2>{locale === 'ar' ? `أحدث مقالات ${author.name}` : `Latest articles by ${author.name}`}</h2>
        </div>
      </div>

      <div className="latest-grid grid grid-cols-3 gap-scale-26px-a7658f max-680:grid-cols-1 max-680:gap-scale-26px-a7658f">
        {author.articles.map((a: any) => (
          <ArticleCard key={a.id} article={a} locale={locale} />
        ))}
        {author.articles.length === 0 && (
          <p className="col-span-full text-center text-muted p-10">
            {locale === 'ar' ? 'لا توجد مقالات منشورة بعد لهذا الكاتب' : 'No articles published yet by this author.'}
          </p>
        )}
      </div>
    </div>
    </PublicLayout>
  )
}
