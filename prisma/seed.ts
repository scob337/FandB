import { PrismaClient, Locale } from '@prisma/client'
import { createHash, randomBytes } from 'crypto'

const prisma = new PrismaClient()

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
  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL ?? 'admin@malaw3mal.com'
  const adminPass = process.env.ADMIN_DEFAULT_PASSWORD ?? 'Admin@2026!'
  const superAdminRole = await prisma.role.findUnique({ where: { name: 'SUPER_ADMIN' } })

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } })
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: 'Chief Editor',
        passwordHash: hashPassword(adminPass),
        roles: superAdminRole ? { create: { roleId: superAdminRole.id } } : undefined,
      },
    })
  }

  // ── Default Categories ───────────────────────────────────────────────────────
  const categories = [
    { slug: 'economy', ar: 'الاقتصاد', en: 'Economy', order: 1 },
    { slug: 'markets', ar: 'الأسواق', en: 'Markets', order: 2 },
    { slug: 'investment', ar: 'الاستثمار', en: 'Investment', order: 3 },
    { slug: 'companies', ar: 'الشركات', en: 'Companies', order: 4 },
    { slug: 'real-estate', ar: 'العقارات', en: 'Real Estate', order: 5 },
    { slug: 'interviews', ar: 'حوارات', en: 'Interviews', order: 6 },
    { slug: 'technology', ar: 'التكنولوجيا', en: 'Technology', order: 7 },
    { slug: 'reports', ar: 'تقارير ودراسات', en: 'Reports & Studies', order: 8 },
    { slug: 'opinion', ar: 'رأي', en: 'Opinion', order: 9 },
    { slug: 'events', ar: 'فعاليات', en: 'Events', order: 10 },
  ]

  for (const cat of categories) {
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { sortOrder: cat.order },
      create: { slug: cat.slug, sortOrder: cat.order },
    })

    for (const locale of ['ar', 'en'] as Locale[]) {
      await prisma.categoryTranslation.upsert({
        where: { categoryId_locale: { categoryId: category.id, locale } },
        update: {},
        create: {
          categoryId: category.id,
          locale,
          name: locale === 'ar' ? cat.ar : cat.en,
        },
      })
    }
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

main()
  .finally(() => prisma.$disconnect())
