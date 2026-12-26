import Image from 'next/image'
import Link from 'next/link'
import { Eye } from 'lucide-react'
import type { ArticleListItem, Locale } from '@/lib/types'

export function PickCard({
  article,
  locale,
  categoryFallback,
}: {
  article: ArticleListItem
  locale: Locale
  categoryFallback: string
}) {
  const isArabic = locale === 'ar'
  const title = article.translation.title
  const cat = article.categories[0]?.name ?? categoryFallback
  const img = article.featuredImage
  const slug = article.translation.slug
  const readers = new Intl.NumberFormat(isArabic ? 'ar-EG' : 'en-US').format(
    article.viewCount,
  )

  return (
    <article className="pick-card bg-white overflow-hidden flex flex-col">
      <Link
        href={`/${locale}/article/${slug}`}
        className="pick-media-wrap relative aspect-[16_/_10] bg-tone-ece8df overflow-hidden h-scale-190px-3391db max-768:h-55"
      >
        {img && (
          <Image
            src={img}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, 24vw"
            className="pick-card-img object-cover transition-[transform_0.4s]"
          />
        )}
        <span className="pick-cat-badge absolute top-scale-10px-933cc7 start-scale-10px-933cc7 py-scale-3px-7a328e px-2 backdrop-blur-[4px] text-white text-tiny font-bold">
          {cat}
        </span>
      </Link>
      <div className="pick-body border-t border-tone-e2dfd5 bg-tone-fbfaf7 p-4 flex flex-col gap-2">
        <h3 className="pick-title m-0 text-15 font-bold leading-line-1-45-2792cf">
          <Link href={`/${locale}/article/${slug}`}>{title}</Link>
        </h3>
        <div className="pick-meta flex items-center gap-scale-6px-d6eb23 text-caption text-tone-7c8580">
          <Eye size={12} aria-hidden="true" />
          <span>
            {readers} {isArabic ? 'قارئ' : 'readers'}
          </span>
        </div>
      </div>
    </article>
  )
}
