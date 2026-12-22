import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import prisma from '@/lib/db'
import { AuthorForm } from '@/features/dashboard/authors/author-form'
import { requireDashboardPermission } from '@/lib/dashboard-access'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await requireDashboardPermission('authors.manage')
  const { id } = await params
  const author = await prisma.author.findUnique({
    where: { id },
    include: { translations: { where: { locale: 'ar' } } },
  }).catch(() => null)
  return { title: author?.translations[0]?.name ? `تعديل: ${author.translations[0].name}` : 'تعديل كاتب' }
}

export default async function EditAuthorPage({ params }: Props) {
  await requireDashboardPermission('authors.manage')
  const { id } = await params
  const author = await prisma.author.findUnique({
    where: { id },
    include: {
      translations: true,
      articles: {
        where: { deletedAt: null },
        orderBy: { updatedAt: 'desc' },
        include: {
          translations: {
            where: { locale: 'ar' },
            select: { title: true, slug: true },
          },
        },
      },
    },
  })

  if (!author) notFound()

  const arabic = author.translations.find((translation) => translation.locale === 'ar')
  const english = author.translations.find((translation) => translation.locale === 'en')

  return (
    <div>
      <h1 className="dash-page-title mt-0 mb-6 text-tone-182b2c text-size-22px-42d92f font-bold">
        تعديل الكاتب: {arabic?.name ?? author.slug}
      </h1>
      <AuthorForm
        authorId={author.id}
        initialValues={{
          slug: author.slug,
          avatarUrl: author.avatarUrl ?? '',
          twitterUrl: author.twitterUrl ?? '',
          linkedinUrl: author.linkedinUrl ?? '',
          isActive: author.isActive,
          nameAr: arabic?.name ?? '',
          nameEn: english?.name ?? '',
          bioAr: arabic?.bio ?? '',
          bioEn: english?.bio ?? '',
          titleAr: arabic?.title ?? '',
          titleEn: english?.title ?? '',
        }}
        articles={author.articles.flatMap((article) => {
          const translation = article.translations[0]
          if (!translation?.slug) return []
          return [{ id: article.id, title: translation.title, slug: translation.slug }]
        })}
      />
    </div>
  )
}
