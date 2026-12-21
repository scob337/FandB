// Shared UI: ArticleCard
import Image from 'next/image'
import Link from 'next/link'
import { Eye } from 'lucide-react'
import type { ArticleListItem, Locale } from '@/lib/types'

type ArticleCardProps = {
  article: ArticleListItem
  locale: Locale
  variant?: 'standard' | 'compact' | 'hero' | 'featured'
}

export function ArticleCard({ article, locale, variant = 'standard' }: ArticleCardProps) {
  const isArabic = locale === 'ar'
  const { translation, categories, author, featuredImage, viewCount } = article
  const readerCount = new Intl.NumberFormat(isArabic ? 'ar-EG' : 'en-US').format(viewCount)
  const slug = translation.slug
  const href = `/${locale}/article/${slug}`
  const categoryName = categories[0]?.name ?? ''

  if (variant === 'hero') {
    return (
      <article className="article-card-hero">
        <div className="article-card-hero-image">
          {featuredImage && (
            <Image
              src={featuredImage}
              alt={translation.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 60vw"
              className="story-image object-cover [filter:saturate(0.74)] transition-[transform_0.45s_ease,_filter_0.3s_ease]"
            />
          )}
        </div>
        <div className="article-card-hero-body">
          {categoryName && (
            <p className="eyebrow story-category m-0 font-bold uppercase text-accent tracking-tracking-0-13em-a254ac max-680:text-size-8px-9bc5fe">{categoryName}</p>
          )}
          <h2>
            <Link href={href} className="article-card-title-link">
              {translation.title}
            </Link>
          </h2>
          {translation.excerpt && (
            <p className="lead-excerpt [max-width:455px] m-0 text-ink-soft text-15 leading-line-1-9-936931 max-680:text-13">{translation.excerpt}</p>
          )}
          <p className="story-meta mt-scale-13px-233710 mr-0 mb-0 ml-0 text-muted text-10 max-680:mt-2 max-680:text-tiny inline-flex items-center gap-1">
            <Eye size={12} aria-hidden="true" />
            {readerCount} {isArabic ? 'قارئ' : 'readers'}
          </p>
        </div>
      </article>
    )
  }

  if (variant === 'compact') {
    return (
      <article className="story-card story-card-compact min-w-0 max-680:grid max-680:grid-cols-[minmax(116px,_0.8fr)_minmax(0,_1.2fr)] max-680:items-start max-680:gap-scale-15px-344c38">
        <div className="story-image-link relative block overflow-hidden aspect-[1.62] bg-tone-ddd8ce max-680:aspect-[1.15]">
          {featuredImage ? (
            <Image
              src={featuredImage}
              alt={translation.title}
              fill
              sizes="(max-width: 720px) 100vw, 25vw"
              className="story-image object-cover [filter:saturate(0.74)] transition-[transform_0.45s_ease,_filter_0.3s_ease]"
            />
          ) : (
            <div className="story-image-placeholder" />
          )}
        </div>
        <div className="story-copy [padding-top:17px] max-680:pt-px">
          {categoryName && <p className="eyebrow story-category m-0 font-bold uppercase text-accent tracking-tracking-0-13em-a254ac max-680:text-size-8px-9bc5fe">{categoryName}</p>}
          <h3>
            <Link href={href}>{translation.title}</Link>
          </h3>
          <p className="story-meta mt-scale-13px-233710 mr-0 mb-0 ml-0 text-muted text-10 max-680:mt-2 max-680:text-tiny inline-flex items-center gap-1">
            <Eye size={12} aria-hidden="true" />
            {readerCount} {isArabic ? 'قارئ' : 'readers'}
          </p>
        </div>
      </article>
    )
  }

  return (
    <article className="story-card min-w-0 max-680:grid max-680:grid-cols-[minmax(116px,_0.8fr)_minmax(0,_1.2fr)] max-680:items-start max-680:gap-scale-15px-344c38">
      <Link href={href} className="story-image-link relative block overflow-hidden aspect-[1.62] bg-tone-ddd8ce max-680:aspect-[1.15]">
        {featuredImage ? (
          <Image
            src={featuredImage}
            alt={translation.title}
            fill
            sizes="(max-width: 720px) 100vw, 30vw"
            className="story-image object-cover [filter:saturate(0.74)] transition-[transform_0.45s_ease,_filter_0.3s_ease]"
          />
        ) : (
          <div className="story-image-placeholder" />
        )}
      </Link>
      <div className="story-copy [padding-top:17px] max-680:pt-px">
        {categoryName && <p className="eyebrow story-category m-0 font-bold uppercase text-accent tracking-tracking-0-13em-a254ac max-680:text-size-8px-9bc5fe">{categoryName}</p>}
        <h3>
          <Link href={href}>{translation.title}</Link>
        </h3>
        {variant === 'standard' && translation.excerpt && (
          <p className="story-excerpt m-0 text-ink-soft text-xs leading-line-1-8-93ec1d max-680:hidden">{translation.excerpt}</p>
        )}
        <p className="story-meta mt-scale-13px-233710 mr-0 mb-0 ml-0 text-muted text-10 max-680:mt-2 max-680:text-tiny inline-flex items-center gap-1">
          {author && <span>{isArabic ? author.nameAr || author.nameEn : author.nameEn || author.nameAr} · </span>}
          <Eye size={12} aria-hidden="true" />
          {readerCount} {isArabic ? 'قارئ' : 'readers'}
        </p>
      </div>
    </article>
  )
}
