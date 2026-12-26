// Global dashboard search API
import { type NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth'
import prisma from '@/lib/db'
import { apiSuccess, handleApiError } from '@/lib/server/api-response'

const TAKE = 5

type SearchItem = { id: string; title: string; href: string; meta?: string }
type SearchGroup = { key: string; label: string; items: SearchItem[] }

export async function GET(req: NextRequest) {
  try {
    const sessionUser = await requireAuth()
    const q = (req.nextUrl.searchParams.get('q') ?? '').trim()
    if (q.length < 2) return apiSuccess({ groups: [] satisfies SearchGroup[] })

    const contains = { contains: q, mode: 'insensitive' as const }
    const canManageUsers =
      sessionUser.permissions.includes('*') || sessionUser.permissions.includes('users.manage')

    const [articles, authors, categories, tags, videos, events, magazineIssues, users] =
      await Promise.all([
        prisma.article.findMany({
          where: { deletedAt: null, translations: { some: { locale: 'ar', title: contains } } },
          take: TAKE,
          orderBy: { updatedAt: 'desc' },
          include: { translations: { where: { locale: 'ar' }, take: 1 } },
        }),
        prisma.author.findMany({
          where: { translations: { some: { locale: 'ar', name: contains } } },
          take: TAKE,
          include: { translations: { where: { locale: 'ar' }, take: 1 } },
        }),
        prisma.category.findMany({
          where: { translations: { some: { locale: 'ar', name: contains } } },
          take: TAKE,
          include: { translations: { where: { locale: 'ar' }, take: 1 } },
        }),
        prisma.tag.findMany({
          where: { OR: [{ nameAr: contains }, { nameEn: contains }, { slug: contains }] },
          take: TAKE,
        }),
        prisma.video.findMany({
          where: { translations: { some: { locale: 'ar', title: contains } } },
          take: TAKE,
          include: { translations: { where: { locale: 'ar' }, take: 1 } },
        }),
        prisma.event.findMany({
          where: { translations: { some: { locale: 'ar', title: contains } } },
          take: TAKE,
          orderBy: { startsAt: 'desc' },
          include: { translations: { where: { locale: 'ar' }, take: 1 } },
        }),
        prisma.magazineIssue.findMany({
          where: { translations: { some: { locale: 'ar', title: contains } } },
          take: TAKE,
          orderBy: { issueNumber: 'desc' },
          include: { translations: { where: { locale: 'ar' }, take: 1 } },
        }),
        canManageUsers
          ? prisma.user.findMany({
              where: {
                deletedAt: null,
                OR: [{ name: contains }, { email: contains }, { username: contains }],
              },
              take: TAKE,
              select: { id: true, name: true, email: true },
            })
          : Promise.resolve([]),
      ])

    const groups: SearchGroup[] = [
      {
        key: 'articles',
        label: 'المقالات',
        items: articles.map((article) => ({
          id: article.id,
          title: article.translations[0]?.title ?? 'مقال بلا عنوان',
          href: `/dashboard/articles/${article.id}/edit`,
          meta: article.status,
        })),
      },
      {
        key: 'authors',
        label: 'الكُتّاب',
        items: authors.map((author) => ({
          id: author.id,
          title: author.translations[0]?.name ?? 'كاتب بلا اسم',
          href: `/dashboard/authors/${author.id}/edit`,
        })),
      },
      {
        key: 'categories',
        label: 'الأقسام',
        items: categories.map((category) => ({
          id: category.id,
          title: category.translations[0]?.name ?? category.slug,
          href: '/dashboard/categories',
        })),
      },
      {
        key: 'tags',
        label: 'الوسوم',
        items: tags.map((tag) => ({
          id: tag.id,
          title: tag.nameAr,
          href: '/dashboard/tags',
        })),
      },
      {
        key: 'videos',
        label: 'الفيديوهات',
        items: videos.map((video) => ({
          id: video.id,
          title: video.translations[0]?.title ?? 'فيديو بلا عنوان',
          href: '/dashboard/videos',
        })),
      },
      {
        key: 'events',
        label: 'الفعاليات',
        items: events.map((event) => ({
          id: event.id,
          title: event.translations[0]?.title ?? 'فعالية بلا عنوان',
          href: '/dashboard/events',
        })),
      },
      {
        key: 'magazine',
        label: 'أرشيف المجلة',
        items: magazineIssues.map((issue) => ({
          id: issue.id,
          title: issue.translations[0]?.title ?? `عدد ${issue.issueNumber}`,
          href: '/dashboard/magazine',
        })),
      },
      {
        key: 'users',
        label: 'المستخدمون',
        items: users.map((user) => ({
          id: user.id,
          title: user.name,
          href: '/dashboard/users',
          meta: user.email,
        })),
      },
    ].filter((group) => group.items.length > 0)

    return apiSuccess({ groups })
  } catch (err) {
    return handleApiError(err)
  }
}
