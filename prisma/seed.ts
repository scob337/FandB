import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { createHash, randomBytes } from 'crypto'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { Pool } from 'pg'
import {
  DEFAULT_PUBLIC_SITE_CONTENT,
  DEFAULT_VIDEO_ASIDE_SETTINGS,
  normalizePublicSiteContent,
} from '../lib/site-content'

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

const categoryGroups = [
  {
    slug: 'markets-exchanges',
    ar: 'الأسواق والبورصات',
    en: 'Markets & Exchanges',
    children: [
      ['stock-exchanges', 'باب بورصات', 'Stock Exchanges'],
      ['global-markets', 'باب أسواق عالمية', 'Global Markets'],
      ['emerging-markets', 'باب جديد الأسواق (صناعية تجارية خدمية)', 'Emerging Industrial, Commercial & Service Markets'],
      ['market-voice', 'باب صوت السوق', 'Market Voices'],
    ],
  },
  {
    slug: 'investment-projects',
    ar: 'الاستثمار والمشاريع',
    en: 'Investment & Projects',
    children: [
      ['investment-deals', 'باب صفقات استثمارية', 'Investment Deals'],
      ['co-investment-opportunities', 'باب تجارية وفرص استثمارية تشاركية', 'Co-investment Opportunities'],
      ['tourism-entertainment-projects', 'باب مشاريع سياحية وترفيهية', 'Tourism & Entertainment Projects'],
      ['industrial-projects', 'باب مشاريع صناعية', 'Industrial Projects'],
      ['ai-for-investment', 'باب ذكاء صناعي استثماري', 'AI for Investment'],
    ],
  },
  {
    slug: 'finance-law',
    ar: 'المال والقانون',
    en: 'Finance & Law',
    children: [
      ['financial-analysis', 'باب تحليل مالي (محلي / دولي)', 'Local & Global Financial Analysis'],
      ['banking-finance', 'بنوك وقروض تمويلية', 'Banking & Financing'],
      ['business-affairs', 'باب قضايا المال والأعمال', 'Business & Financial Affairs'],
      ['commercial-legal-issues', 'باب قضايا ومشكلات تجارية (قانون محلي دولي)', 'Local & Global Commercial and Legal Issues'],
    ],
  },
  {
    slug: 'entrepreneurs',
    ar: 'رواد الأعمال',
    en: 'Entrepreneurs',
    children: [
      ['self-made-founders', 'باب قصص الرواد (عصاميون)', 'Self-made Founders'],
      ['inspiring-experiences', 'باب تجارب ملهمة', 'Inspiring Experiences'],
      ['success-stories', 'باب أسرار النجاح (عرض قصص نجاح مشاريع)', 'Success Stories & Business Lessons'],
    ],
  },
  {
    slug: 'events-exhibitions',
    ar: 'الفعاليات والمعارض',
    en: 'Events & Exhibitions',
    children: [
      ['economic-seminars', 'باب ندوات اقتصادية', 'Economic Seminars'],
      ['finance-marketing-conferences', 'باب مؤتمرات مالية تسويقية', 'Finance & Marketing Conferences'],
      ['trade-industrial-property-exhibitions', 'باب معارض تجارية وصناعية وعقارية', 'Trade, Industrial & Real Estate Exhibitions'],
    ],
  },
  {
    slug: 'insights-analysis',
    ar: 'التحليلات والرأي',
    en: 'Analysis & Opinion',
    children: [
      ['expert-opinion-analysis', 'باب مقالات وتحليلات (بأقلام متخصصة)', 'Expert Articles & Analysis'],
    ],
  },
] as const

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
    'videos.manage_general',
    'sidebar.manage',
    'page_content.manage',
    'pdf_archives.manage',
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

  const categoryIds = new Map<string, string>()
  let sortOrder = 0
  for (const group of categoryGroups) {
    const parent = await prisma.category.upsert({
      where: { slug: group.slug },
      update: { sortOrder, isActive: true, parentId: null },
      create: {
        slug: group.slug,
        sortOrder,
        isActive: true,
        translations: {
          create: [
            { locale: 'ar', name: group.ar },
            { locale: 'en', name: group.en },
          ],
        },
      },
      select: { id: true },
    })
    categoryIds.set(group.slug, parent.id)
    for (const [locale, name] of [
      ['ar', group.ar],
      ['en', group.en],
    ] as const) {
      await prisma.categoryTranslation.upsert({
        where: { categoryId_locale: { categoryId: parent.id, locale } },
        update: { name },
        create: { categoryId: parent.id, locale, name },
      })
    }

    sortOrder += 1
    for (const [slug, nameAr, nameEn] of group.children) {
      const category = await prisma.category.upsert({
        where: { slug },
        update: { sortOrder, isActive: true, parentId: parent.id },
        create: {
          slug,
          sortOrder,
          isActive: true,
          parentId: parent.id,
          translations: {
            create: [
              { locale: 'ar', name: nameAr },
              { locale: 'en', name: nameEn },
            ],
          },
        },
        select: { id: true },
      })
      categoryIds.set(slug, category.id)
      await Promise.all([
        prisma.categoryTranslation.upsert({
          where: { categoryId_locale: { categoryId: category.id, locale: 'ar' } },
          update: { name: nameAr },
          create: { categoryId: category.id, locale: 'ar', name: nameAr },
        }),
        prisma.categoryTranslation.upsert({
          where: { categoryId_locale: { categoryId: category.id, locale: 'en' } },
          update: { name: nameEn },
          create: { categoryId: category.id, locale: 'en', name: nameEn },
        }),
      ])
      sortOrder += 1
    }
  }
  await prisma.category.updateMany({
    where: {
      slug: {
        in: ['markets-finance', 'entrepreneurship-success', 'economy-events'],
      },
    },
    data: { isActive: false, parentId: null },
  })
  const requireCategoryId = (slug: string) => {
    const id = categoryIds.get(slug)
    if (!id) throw new Error(`Seed category "${slug}" was not created.`)
    return id
  }

  // ── Default Super Admin User ─────────────────────────────────────────────────
  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL ?? 'scob198350@gmail.com'
  const adminPass = process.env.ADMIN_DEFAULT_PASSWORD ?? 'Scob1337@'
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } })
  const adminUser =
    existingAdmin ??
    (await prisma.user.create({
      data: {
        email: adminEmail,
        name: 'Chief Editor',
        passwordHash: hashPassword(adminPass),
      },
    }))

  const permissions = await prisma.permission.findMany({
    where: { key: { in: permissionKeys } },
    select: { id: true },
  })
  for (const permission of permissions) {
    await prisma.userPermission.upsert({
      where: {
        userId_permissionId: {
          userId: adminUser.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: { userId: adminUser.id, permissionId: permission.id },
    })
  }
  const categories = await prisma.category.findMany({ select: { id: true } })
  for (const category of categories) {
    await prisma.userCategoryAccess.upsert({
      where: {
        userId_categoryId: {
          userId: adminUser.id,
          categoryId: category.id,
        },
      },
      update: {},
      create: { userId: adminUser.id, categoryId: category.id },
    })
  }

  // ── Default site settings ────────────────────────────────────────────────────
  const homepageSections = [
    {
      id: 'home-markets',
      categoryId: requireCategoryId('stock-exchanges'),
      title: { ar: 'بورصات وتحليل مالي', en: 'Markets & Financial Analysis' },
      layout: 'grid' as const,
      enabled: true,
    },
    {
      id: 'home-investments',
      categoryId: requireCategoryId('investment-deals'),
      title: { ar: 'صفقات ومشاريع استثمارية', en: 'Investment Deals & Projects' },
      layout: 'split' as const,
      enabled: true,
    },
    {
      id: 'home-founders',
      categoryId: requireCategoryId('self-made-founders'),
      title: { ar: 'قصص وتجارب ملهمة', en: 'Founder Stories & Inspiration' },
      layout: 'carousel' as const,
      enabled: true,
    },
  ]
  const settings = [
    { key: 'site_name', value: { ar: 'مال وأعمال', en: "Mal & A'mal" } },
    { key: 'articles_per_page', value: { count: 12 } },
    { key: 'breaking_news_enabled', value: { enabled: true } },
    {
      key: 'publicSiteContent',
      value: {
        ...DEFAULT_PUBLIC_SITE_CONTENT,
        homeSections: homepageSections,
      },
    },
    { key: 'videoAsideSettings', value: DEFAULT_VIDEO_ASIDE_SETTINGS },
  ]

  for (const s of settings) {
    await prisma.siteSettings.upsert({
      where: { key: s.key },
      update: {},
      create: { key: s.key, value: s.value },
    })
  }
  const publicContentSetting = await prisma.siteSettings.findUnique({
    where: { key: 'publicSiteContent' },
    select: { value: true },
  })
  if (publicContentSetting) {
    const storedValue = publicContentSetting.value
    const hasHomeSections =
      typeof storedValue === 'object' &&
      storedValue !== null &&
      !Array.isArray(storedValue) &&
      'homeSections' in storedValue
    if (!hasHomeSections) {
      const currentContent = normalizePublicSiteContent(storedValue)
      await prisma.siteSettings.update({
        where: { key: 'publicSiteContent' },
        data: { value: { ...currentContent, homeSections: homepageSections } },
      })
    }
  }
}

main().finally(async () => {
  await prisma.$disconnect()
  await pool.end()
})
