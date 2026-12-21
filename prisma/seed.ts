import { Locale, PrismaClient, type ArticleStatus } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { createHash, randomBytes } from 'crypto'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { Pool } from 'pg'
import mockData from '../src/demo/mock-data.json'

const envName = process.env.NODE_ENV || 'production'
if (typeof process.loadEnvFile === 'function') {
  for (const file of ['.env', `.env.${envName}`, '.env.local', `.env.${envName}.local`]) {
    const path = resolve(process.cwd(), file)
    if (existsSync(path)) process.loadEnvFile(path)
  }
}

const connectionString = process.env.STORAGE_PRISMA_DATABASE_URL || process.env.DATABASE_URL
if (!connectionString) {
  throw new Error('Set STORAGE_PRISMA_DATABASE_URL or DATABASE_URL before seeding.')
}

const pool = new Pool({ connectionString })
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) })

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = createHash('sha256').update(password + salt).digest('hex')
  return `${salt}:${hash}`
}

async function main() {
  // ── Permissions ──────────────────────────────────────────────────────────────
  const permissionKeys = [
    'articles.create',
    'articles.read',
    'articles.edit',
    'articles.delete',
    'articles.publish',
    'articles.review',
    'articles.schedule',
    'categories.manage',
    'authors.manage',
    'tags.manage',
    'media.upload',
    'media.delete',
    'advertisements.manage',
    'users.manage',
    'roles.manage',
    'settings.manage',
    'magazine.manage',
    'events.manage',
    'videos.manage',
    'static_pages.manage',
    'navigation.manage',
    'activity_logs.read',
  ]

  for (const key of permissionKeys) {
    await prisma.permission.upsert({
      where: { key },
      update: {},
      create: { key },
    })
  }

  // ── Roles ────────────────────────────────────────────────────────────────────
  const roles = [
    { name: 'SUPER_ADMIN', permissions: permissionKeys },
    {
      name: 'ADMIN',
      permissions: permissionKeys.filter((p) => p !== 'roles.manage'),
    },
    {
      name: 'EDITOR',
      permissions: [
        'articles.create',
        'articles.read',
        'articles.edit',
        'articles.publish',
        'articles.review',
        'articles.schedule',
        'categories.manage',
        'tags.manage',
        'media.upload',
        'authors.manage',
      ],
    },
    {
      name: 'AUTHOR',
      permissions: ['articles.create', 'articles.read', 'articles.edit', 'media.upload'],
    },
    {
      name: 'REVIEWER',
      permissions: ['articles.read', 'articles.review'],
    },
    {
      name: 'ADS_MANAGER',
      permissions: ['advertisements.manage'],
    },
  ]

  for (const roleDef of roles) {
    const role = await prisma.role.upsert({
      where: { name: roleDef.name },
      update: {},
      create: { name: roleDef.name },
    })

    for (const key of roleDef.permissions) {
      const perm = await prisma.permission.findUnique({ where: { key } })
      if (perm) {
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: role.id, permissionId: perm.id } },
          update: {},
          create: { roleId: role.id, permissionId: perm.id },
        })
      }
    }
  }

  // ── Default Super Admin User ─────────────────────────────────────────────────
  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL ?? 'scob198350@gmail.com'
  const adminPass = process.env.ADMIN_DEFAULT_PASSWORD ?? 'Scob1337@'
  const superAdminRole = await prisma.role.findUnique({ where: { name: 'SUPER_ADMIN' } })

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } })
  const adminUser =
    existingAdmin ??
    (await prisma.user.create({
      data: {
        email: adminEmail,
        name: 'Chief Editor',
        passwordHash: hashPassword(adminPass),
        roles: superAdminRole ? { create: { roleId: superAdminRole.id } } : undefined,
      },
    }))

  // ── Default Categories ───────────────────────────────────────────────────────
  const categoryIds = new Map<string, string>()
  const categories = [...mockData.categories].sort((a, b) => Number(a.parentId !== null) - Number(b.parentId !== null) || a.order - b.order)

  for (const categoryData of categories) {
    const parentId = categoryData.parentId ? categoryIds.get(categoryData.parentId) : undefined
    if (categoryData.parentId && !parentId) {
      throw new Error(`Missing parent category ${categoryData.parentId} for ${categoryData.id}.`)
    }

    const category = await prisma.category.upsert({
      where: { slug: categoryData.slug.en },
      update: {},
      create: {
        slug: categoryData.slug.en,
        sortOrder: categoryData.order,
        parentId,
      },
    })
    categoryIds.set(categoryData.id, category.id)

    for (const locale of ['ar', 'en'] as const) {
      await prisma.categoryTranslation.upsert({
        where: { categoryId_locale: { categoryId: category.id, locale } },
        update: {},
        create: {
          categoryId: category.id,
          locale,
          name: categoryData.name[locale],
          description: categoryData.description[locale],
        },
      })
    }
  }

  // ── Existing public articles ────────────────────────────────────────────────
  const authorIds = new Map<string, string>()
  for (const article of mockData.articles) {
    const authorSlug = article.author.name.en
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    let authorId = authorIds.get(authorSlug)

    if (!authorId) {
      const author = await prisma.author.upsert({
        where: { slug: authorSlug },
        update: {},
        create: { slug: authorSlug },
      })
      authorId = author.id
      authorIds.set(authorSlug, authorId)

      for (const locale of ['ar', 'en'] as const) {
        await prisma.authorTranslation.upsert({
          where: { authorId_locale: { authorId, locale } },
          update: {},
          create: {
            authorId,
            locale,
            name: article.author.name[locale],
            title: article.author.title[locale],
          },
        })
      }
    }

    const publishedAt = new Date(article.publishedAt)
    const existingArticle = await prisma.article.findFirst({
      where: {
        OR: [
          { id: article.id },
          {
            translations: {
              some: { locale: 'ar', slug: article.translations.ar.slug },
            },
          },
          {
            translations: {
              some: { locale: 'en', slug: article.translations.en.slug },
            },
          },
        ],
      },
    })
    if (existingArticle) continue

    await prisma.article.create({
      data: {
        id: article.id,
        status: article.status as ArticleStatus,
        featuredImage: article.featuredImage,
        viewCount: article.viewCount,
        readingTime: article.readingTime,
        isFeatured: article.isFeatured,
        isBreaking: article.isBreaking,
        authorId,
        userId: adminUser.id,
        publishedAt,
        categories: {
          create: article.categoryIds.map((categoryId) => {
            const id = categoryIds.get(categoryId)
            if (!id) throw new Error(`Missing category ${categoryId} for ${article.id}.`)
            return { categoryId: id }
          }),
        },
        translations: {
          create: (['ar', 'en'] as const).map((locale) => {
            const translation = article.translations[locale]
            return {
              locale,
              title: translation.title,
              slug: translation.slug,
              excerpt: translation.excerpt,
              content: {
                type: 'doc',
                content: translation.content.map((text) => ({
                  type: 'paragraph',
                  content: [{ type: 'text', text }],
                })),
              },
              status: article.status as ArticleStatus,
              publishedAt,
            }
          }),
        },
      },
    })
  }

  // ── Navigation ───────────────────────────────────────────────────────────────
  const navItems = [
    { label: 'الرئيسية', href: '/ar', locale: 'ar' as Locale, order: 1 },
    { label: 'اقتصاد', href: '/ar/category/economy', locale: 'ar' as Locale, order: 2 },
    { label: 'أسواق', href: '/ar/category/markets', locale: 'ar' as Locale, order: 3 },
    { label: 'استثمار', href: '/ar/category/investment', locale: 'ar' as Locale, order: 4 },
    { label: 'شركات', href: '/ar/category/companies', locale: 'ar' as Locale, order: 5 },
    { label: 'عقارات', href: '/ar/category/real-estate', locale: 'ar' as Locale, order: 6 },
    { label: 'حوارات', href: '/ar/category/interviews', locale: 'ar' as Locale, order: 7 },
    { label: 'تكنولوجيا', href: '/ar/category/technology', locale: 'ar' as Locale, order: 8 },
    { label: 'Home', href: '/en', locale: 'en' as Locale, order: 1 },
    { label: 'Economy', href: '/en/category/economy', locale: 'en' as Locale, order: 2 },
    { label: 'Markets', href: '/en/category/markets', locale: 'en' as Locale, order: 3 },
    { label: 'Investment', href: '/en/category/investment', locale: 'en' as Locale, order: 4 },
    { label: 'Companies', href: '/en/category/companies', locale: 'en' as Locale, order: 5 },
    { label: 'Real Estate', href: '/en/category/real-estate', locale: 'en' as Locale, order: 6 },
    { label: 'Interviews', href: '/en/category/interviews', locale: 'en' as Locale, order: 7 },
    { label: 'Technology', href: '/en/category/technology', locale: 'en' as Locale, order: 8 },
  ]

  for (const item of navItems) {
    const existing = await prisma.navigationItem.findFirst({
      where: { locale: item.locale, href: item.href },
    })
    if (!existing) {
      await prisma.navigationItem.create({
        data: {
          locale: item.locale,
          label: item.label,
          href: item.href,
          sortOrder: item.order,
        },
      })
    }
  }

  // ── Default site settings ────────────────────────────────────────────────────
  const settings = [
    { key: 'site_name', value: { ar: 'مال وأعمال', en: "Mal & A'mal" } },
    { key: 'articles_per_page', value: { count: 12 } },
    { key: 'breaking_news_enabled', value: { enabled: true } },
  ]

  for (const s of settings) {
    await prisma.siteSettings.upsert({
      where: { key: s.key },
      update: {},
      create: { key: s.key, value: s.value },
    })
  }
}

main().finally(async () => {
  await prisma.$disconnect()
  await pool.end()
})
