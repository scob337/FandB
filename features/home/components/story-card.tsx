import Image from 'next/image'
import Link from 'next/link'

export type Story = {
  category: string
  title: string
  excerpt: string
  image: string
  alt: string
  time: string
  href: string
}

type StoryCardProps = {
  story: Story
  locale: 'ar' | 'en'
  variant?: 'compact' | 'standard'
}

export function StoryCard({
  story,
  locale,
  variant = 'standard',
}: StoryCardProps) {
  const isArabic = locale === 'ar'

  return (
    <article className={`story-card story-card- min-w-0 max-680:grid max-680:grid-cols-[minmax(116px,_0.8fr)_minmax(0,_1.2fr)] max-680:items-start max-680:gap-scale-15px-344c38${variant}`}>
      <div className="story-image-link relative block overflow-hidden aspect-[1.62] bg-tone-ddd8ce max-680:aspect-[1.15]">
        <Image
          src={story.image}
          alt={story.alt}
          fill
          sizes={
            variant === 'compact'
              ? '(max-width: 720px) 100vw, 35vw'
              : '(max-width: 720px) 100vw, 30vw'
          }
          className="story-image object-cover [filter:saturate(0.74)] transition-[transform_0.45s_ease,_filter_0.3s_ease]"
        />
      </div>
      <div className="story-copy [padding-top:17px] max-680:pt-px">
        <p className="eyebrow story-category m-0 font-bold uppercase text-accent tracking-tracking-0-13em-a254ac max-680:text-size-8px-9bc5fe">{story.category}</p>
        <h3>
          <Link href={story.href}>{story.title}</Link>
        </h3>
        {variant === 'standard' && (
          <p className="story-excerpt m-0 text-ink-soft text-xs leading-line-1-8-93ec1d max-680:hidden">{story.excerpt}</p>
        )}
        <p className="story-meta mt-scale-13px-233710 mr-0 mb-0 ml-0 text-muted text-10 max-680:mt-2 max-680:text-tiny">
          {story.time} {isArabic ? 'دقائق للقراءة' : 'min read'}
        </p>
      </div>
    </article>
  )
}
