import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpLeft, ArrowUpRight, ArrowUpRight as ArrowRight, BookOpen, CalendarDays, Download, FileText, Play } from 'lucide-react'
import {
  getDemoAds,
  getDemoArticles,
  getDemoCategoryBySlug,
  getDemoCategoryName,
  getDemoArticleBySlug,
  getDemoIssues,
  getDemoPage,
  type DemoArticle,
  type DemoLocale,
} from './demoDataService'

function SectionTitle({ title, href, locale }: { title: string; href?: string; locale: DemoLocale }) {
  const isArabic = locale === 'ar'
  return (
    <div className="demo-section-heading">
      <div>
        <span className="demo-kicker">{isArabic ? 'مال وأعمال' : "MAL & A'MAL"}</span>
        <h2>{title}</h2>
      </div>
      {href && (
        <Link href={href} className="demo-text-link">
          {isArabic ? 'عرض الكل' : 'View all'}
          {isArabic ? <ArrowUpLeft size={16} /> : <ArrowUpRight size={16} />}
        </Link>
      )}
    </div>
  )
}

function ArticleCard({ article, locale, featured = false }: { article: DemoArticle; locale: DemoLocale; featured?: boolean }) {
  const item = article.translations[locale]
  const categoryName = getDemoCategoryName(article.categoryIds[0], locale)
  const query = `?lang=${locale}`
  return (
    <article className={`demo-story-card${featured ? ' is-featured' : ''}`}>
      <Link className="demo-story-image" href={`/demo/article/${item.slug}${query}`}>
        <Image src={article.featuredImage} alt={item.title} fill sizes={featured ? '(max-width: 760px) 100vw, 58vw' : '(max-width: 760px) 100vw, 30vw'} />
        {article.videoUrl && <span className="demo-play-badge"><Play size={15} fill="currentColor" /></span>}
      </Link>
      <div className="demo-story-body">
        <Link className="demo-category-label" href={`/demo/category/${article.categoryIds[0].replace('cat-', '')}${query}`}>
          {categoryName}
        </Link>
        <h3><Link href={`/demo/article/${item.slug}${query}`}>{item.title}</Link></h3>
        <p>{item.excerpt}</p>
        <div className="demo-story-meta">
          <span>{article.author.name[locale]}</span>
          <time dateTime={article.publishedAt}>{new Intl.DateTimeFormat(locale === 'ar' ? 'ar' : 'en', { day: 'numeric', month: 'short' }).format(new Date(article.publishedAt))}</time>
        </div>
      </div>
    </article>
  )
}

function AdBanner({ placement, locale, compact = false }: { placement: string; locale: DemoLocale; compact?: boolean }) {
  const ad = getDemoAds(placement)[0]
  if (!ad) return null
  const title = ad.title[locale]
  return (
    <aside className={`demo-ad${compact ? ' is-compact' : ''}`} aria-label={locale === 'ar' ? 'إعلان' : 'Advertisement'}>
      <Link href={ad.targetUrl ?? '/demo/contact'}>
        <Image src={ad.imageUrl ?? '/logo.png'} alt={title} fill sizes="(max-width: 760px) 100vw, 1200px" />
        <span className="demo-ad-shade" />
        <span className="demo-ad-copy">
          <small>{locale === 'ar' ? 'إعلان' : 'SPONSORED'}</small>
          <strong>{title}</strong>
          <span>{locale === 'ar' ? 'اكتشف المزيد' : 'Discover more'} <ArrowRight size={15} /></span>
        </span>
      </Link>
    </aside>
  )
}

function ArticleGrid({ articles, locale, featuredId }: { articles: DemoArticle[]; locale: DemoLocale; featuredId?: string }) {
  return (
    <div className="demo-story-grid">
      {articles.filter((article) => article.id !== featuredId).map((article) => (
        <ArticleCard key={article.id} article={article} locale={locale} />
      ))}
    </div>
  )
}

export function DemoHome({ locale }: { locale: DemoLocale }) {
  const isArabic = locale === 'ar'
  const all = getDemoArticles({ locale })
  const featured = all.find((article) => article.isFeatured) ?? all[0]
  const latest = all.slice(0, 7)
  const lead = featured?.translations[locale]
  const topAd = getDemoAds('HOMEPAGE_HERO')[0]
  const leadHref = featured ? `/demo/article/${lead.slug}?lang=${locale}` : `/demo?lang=${locale}`

  return (
    <>
      {all.some((article) => article.isBreaking) && (
        <div className="demo-breaking">
          <div className="demo-container">
            <strong>{isArabic ? 'عاجل' : 'BREAKING'}</strong>
            <Link href={`/demo/article/${all.find((article) => article.isBreaking)!.translations[locale].slug}?lang=${locale}`}>
              {all.find((article) => article.isBreaking)!.translations[locale].title}
            </Link>
          </div>
        </div>
      )}
      <div className="demo-container">
        <AdBanner placement="HOMEPAGE_HERO" locale={locale} />
      </div>
      <section className="demo-container demo-home-hero">
        {featured && lead && (
          <article className="demo-lead-story">
            <Link href={leadHref} className="demo-lead-image">
              <Image src={featured.featuredImage} alt={lead.title} fill priority sizes="(max-width: 900px) 100vw, 65vw" />
              <span className="demo-lead-overlay" />
            </Link>
            <div className="demo-lead-copy">
              <span>{getDemoCategoryName(featured.categoryIds[0], locale)}</span>
              <h1><Link href={leadHref}>{lead.title}</Link></h1>
              <p>{lead.excerpt}</p>
              <Link className="demo-lead-cta" href={leadHref}>
                {isArabic ? 'اقرأ القصة كاملة' : 'Read the full story'}
                {isArabic ? <ArrowUpLeft size={16} /> : <ArrowUpRight size={16} />}
              </Link>
            </div>
          </article>
        )}
        <aside className="demo-top-stories">
          <SectionTitle title={isArabic ? 'أبرز القصص' : 'Top stories'} locale={locale} />
          {latest.slice(0, 5).map((article, index) => (
            <Link className="demo-top-story" key={article.id} href={`/demo/article/${article.translations[locale].slug}?lang=${locale}`}>
              <b>{String(index + 1).padStart(2, '0')}</b>
              <span>
                <small>{getDemoCategoryName(article.categoryIds[0], locale)}</small>
                <strong>{article.translations[locale].title}</strong>
              </span>
            </Link>
          ))}
          {topAd && <span className="demo-ad-note">{topAd.title[locale]}</span>}
        </aside>
      </section>
      <section className="demo-container demo-content-section">
        <SectionTitle title={isArabic ? 'أحدث الأخبار والتحليلات' : 'Latest stories & analysis'} locale={locale} />
        <ArticleGrid articles={latest} locale={locale} featuredId={featured?.id} />
      </section>
      <section className="demo-container demo-content-section">
        <AdBanner placement="ARTICLE_INLINE" locale={locale} compact />
      </section>
      <section className="demo-container demo-content-section">
        <SectionTitle title={isArabic ? 'التقارير والحوارات' : 'Reports & conversations'} locale={locale} />
        <ArticleGrid articles={all.filter((article) => article.categoryIds.includes('cat-reports') || article.categoryIds.includes('cat-interviews')).slice(0, 4)} locale={locale} />
      </section>
      <section className="demo-container demo-issue-promo">
        <div className="demo-issue-symbol"><BookOpen size={27} /></div>
        <div>
          <span className="demo-kicker">{isArabic ? 'الطبعة الرقمية' : 'DIGITAL EDITION'}</span>
          <h2>{isArabic ? 'اقرأ أعداد مال وأعمال السابقة' : 'Explore previous Mal & A’mal issues'}</h2>
          <p>{isArabic ? 'مجموعة من الأعداد الرقمية في متناولك.' : 'A collection of digital editions, ready to explore.'}</p>
        </div>
        <Link className="demo-button" href={`/demo/archive?lang=${locale}`}>
          {isArabic ? 'تصفح الأرشيف' : 'Browse archive'}
        </Link>
      </section>
    </>
  )
}

export function DemoCategoryPage({ slug, locale }: { slug: string; locale: DemoLocale }) {
  const category = getDemoCategoryBySlug(slug, locale)
  if (!category) return <NotFound locale={locale} />
  const articles = getDemoArticles({ locale, categorySlug: slug })
  return (
    <div className="demo-container demo-content-section demo-listing-page">
      <div className="demo-page-heading">
        <span className="demo-kicker">{locale === 'ar' ? 'الأقسام' : 'SECTIONS'}</span>
        <h1>{category.name[locale]}</h1>
        <p>{category.description[locale]}</p>
      </div>
      <AdBanner placement="CATEGORY_TOP" locale={locale} />
      {articles.length ? <ArticleGrid articles={articles} locale={locale} /> : <p className="demo-empty">{locale === 'ar' ? 'لا توجد مواد في هذا القسم حالياً.' : 'There are no stories in this section yet.'}</p>}
    </div>
  )
}

export function DemoArticlePage({ slug, locale }: { slug: string; locale: DemoLocale }) {
  const article = getDemoArticleBySlug(slug, locale)
  if (!article) return <NotFound locale={locale} />
  const translation = article.translations[locale]
  const related = getDemoArticles({ locale, categoryIds: article.categoryIds, limit: 4 }).filter((item) => item.id !== article.id)
  const isArabic = locale === 'ar'
  return (
    <article className="demo-container demo-article-page">
      <div className="demo-article-main">
        <div className="demo-article-crumb">
          <Link href={`/demo?lang=${locale}`}>{isArabic ? 'الرئيسية' : 'Home'}</Link>
          <span>/</span>
          <Link href={`/demo/category/${article.categoryIds[0].replace('cat-', '')}?lang=${locale}`}>{getDemoCategoryName(article.categoryIds[0], locale)}</Link>
        </div>
        <span className="demo-category-label">{getDemoCategoryName(article.categoryIds[0], locale)}</span>
        <h1>{translation.title}</h1>
        <p className="demo-article-excerpt">{translation.excerpt}</p>
        <div className="demo-article-byline">
          <span>{article.author.name[locale]}</span>
          <span>{article.author.title[locale]}</span>
          <time dateTime={article.publishedAt}>{new Intl.DateTimeFormat(locale === 'ar' ? 'ar' : 'en', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(article.publishedAt))}</time>
          <span><CalendarDays size={14} /> {article.readingTime} {isArabic ? 'دقائق للقراءة' : 'min read'}</span>
        </div>
        <div className="demo-article-cover">
          <Image src={article.featuredImage} alt={translation.title} fill priority sizes="(max-width: 800px) 100vw, 850px" />
        </div>
        {article.videoUrl && (
          <div className="demo-video-wrap">
            <iframe src={article.videoUrl} title={translation.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
        )}
        <div className="demo-article-content">
          {translation.content.map((paragraph, index) => <p key={`${article.id}-${index}`}>{paragraph}</p>)}
        </div>
        {article.pdf && (
          <Link className="demo-download-link" href={article.pdf.url}>
            <FileText size={18} /> {article.pdf.label[locale]} <Download size={16} />
          </Link>
        )}
        <AdBanner placement="ARTICLE_INLINE" locale={locale} compact />
      </div>
      {related.length > 0 && (
        <aside className="demo-related">
          <SectionTitle title={isArabic ? 'قد يهمك أيضاً' : 'You may also like'} locale={locale} />
          {related.map((item) => <ArticleCard key={item.id} article={item} locale={locale} />)}
        </aside>
      )}
    </article>
  )
}

export function DemoArchive({ locale }: { locale: DemoLocale }) {
  const issues = getDemoIssues(locale)
  const isArabic = locale === 'ar'
  return (
    <div className="demo-container demo-content-section demo-listing-page">
      <div className="demo-page-heading">
        <span className="demo-kicker">{isArabic ? 'الطبعة الرقمية' : 'DIGITAL EDITION'}</span>
        <h1>{isArabic ? 'أرشيف مجلة مال وأعمال' : "Mal & A'mal Magazine Archive"}</h1>
        <p>{isArabic ? 'تصفح الأعداد السابقة واقرأ النسخ الرقمية.' : 'Browse previous issues and read the digital editions.'}</p>
      </div>
      <div className="demo-issue-grid">
        {issues.map((issue) => (
          <article className="demo-issue-card" key={issue.id}>
            <div className="demo-issue-cover">
              <Image src={issue.coverUrl ?? '/logo.png'} alt={issue.translation.title} fill sizes="(max-width: 640px) 70vw, 260px" />
              <span>{isArabic ? `العدد ${issue.issueNumber}` : `ISSUE ${issue.issueNumber}`}</span>
            </div>
            <div className="demo-issue-card-body">
              <h2>{issue.translation.title}</h2>
              <p>{issue.translation.excerpt}</p>
              <Link href={issue.pdfUrl ?? '#'} target="_blank">
                <FileText size={15} /> {isArabic ? 'معاينة PDF' : 'Preview PDF'} <Download size={15} />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

export function DemoSearch({ locale, query }: { locale: DemoLocale; query: string }) {
  const articles = getDemoArticles({ locale, search: query })
  const isArabic = locale === 'ar'
  return (
    <div className="demo-container demo-content-section demo-listing-page">
      <div className="demo-page-heading">
        <span className="demo-kicker">{isArabic ? 'البحث' : 'SEARCH'}</span>
        <h1>{isArabic ? `نتائج البحث عن: ${query}` : `Search results for: ${query}`}</h1>
      </div>
      {articles.length ? <ArticleGrid articles={articles} locale={locale} /> : <p className="demo-empty">{isArabic ? 'لم نعثر على مواد مطابقة. جرّب كلمات أخرى.' : 'No matching stories found. Try other keywords.'}</p>}
    </div>
  )
}

export function DemoStaticPage({ slug, locale }: { slug: 'about' | 'contact'; locale: DemoLocale }) {
  const page = getDemoPage(slug, locale)
  if (!page) return <NotFound locale={locale} />
  return (
    <div className="demo-container demo-static-page">
      <span className="demo-kicker">{locale === 'ar' ? 'مال وأعمال' : "MAL & A'MAL"}</span>
      <h1>{page.title}</h1>
      {page.content.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      {slug === 'contact' && <a className="demo-button" href="mailto:hello@malaw3mal.com">{locale === 'ar' ? 'راسل فريقنا' : 'Email our team'}</a>}
    </div>
  )
}

function NotFound({ locale }: { locale: DemoLocale }) {
  return (
    <div className="demo-container demo-static-page">
      <span className="demo-kicker">404</span>
      <h1>{locale === 'ar' ? 'المحتوى غير متاح' : 'Content not found'}</h1>
      <Link className="demo-button" href={`/demo?lang=${locale}`}>{locale === 'ar' ? 'العودة للرئيسية' : 'Back to home'}</Link>
    </div>
  )
}
