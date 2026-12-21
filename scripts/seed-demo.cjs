const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')
const { Pool } = require('pg')
const { createHash, randomBytes } = require('crypto')

const connectionString = 'postgresql://postgres:Scob1337%40@localhost:5432/mal_amal_db'
const pool = new Pool({ connectionString })
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) })

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  return `${salt}:${createHash('sha256').update(password + salt).digest('hex')}`
}

async function main() {
  const permissionKeys = [
    'articles.create','articles.read','articles.edit','articles.delete','articles.publish','articles.review',
    'articles.schedule','categories.manage','authors.manage','tags.manage','media.upload','media.delete',
    'advertisements.manage','users.manage','roles.manage','settings.manage','magazine.manage','events.manage',
    'videos.manage','static_pages.manage','navigation.manage','activity_logs.read'
  ]
  for (const key of permissionKeys) {
    await prisma.permission.upsert({ where: { key }, update: {}, create: { key } })
  }

  let superAdmin = await prisma.role.upsert({
    where: { name: 'SUPER_ADMIN' },
    update: {},
    create: { name: 'SUPER_ADMIN', description: 'Full administrative access' },
  })
  for (const key of permissionKeys) {
    const permission = await prisma.permission.findUnique({ where: { key } })
    if (permission) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: superAdmin.id, permissionId: permission.id } },
        update: {},
        create: { roleId: superAdmin.id, permissionId: permission.id },
      })
    }
  }

  let admin = await prisma.user.upsert({
    where: { email: 'Scob198350@gmail.com' },
    update: { name: 'Abdeltawab Shaaban', username: 'Scob337', isActive: true, deletedAt: null, passwordHash: hashPassword('Scob1337@') },
    create: {
      email: 'Scob198350@gmail.com',
      username: 'Scob337',
      name: 'Abdeltawab Shaaban',
      passwordHash: hashPassword('Scob1337@'),
      roles: { create: { roleId: superAdmin.id } },
    },
  })

  const categories = [
    ['economy','الاقتصاد','Economy'],
    ['markets','الأسواق','Markets'],
    ['investment','الاستثمار','Investment'],
    ['companies','الشركات','Companies'],
    ['real-estate','العقارات','Real Estate'],
    ['interviews','حوارات','Interviews'],
    ['technology','التكنولوجيا','Technology'],
  ]
  const categoryRecords = {}
  for (let i = 0; i < categories.length; i++) {
    const [slug, ar, en] = categories[i]
    const category = await prisma.category.upsert({
      where: { slug },
      update: { sortOrder: i + 1, isActive: true },
      create: { slug, sortOrder: i + 1 },
    })
    categoryRecords[slug] = category
    await prisma.categoryTranslation.upsert({
      where: { categoryId_locale: { categoryId: category.id, locale: 'ar' } },
      update: { name: ar },
      create: { categoryId: category.id, locale: 'ar', name: ar },
    })
    await prisma.categoryTranslation.upsert({
      where: { categoryId_locale: { categoryId: category.id, locale: 'en' } },
      update: { name: en },
      create: { categoryId: category.id, locale: 'en', name: en },
    })
  }

  const subcategories = [
    ['stock-markets','أسواق الأسهم','Stock Markets','markets'],
    ['bonds','السندات','Bonds','markets'],
    ['startups','الشركات الناشئة','Startups','investment'],
    ['real-estate-rent','الإيجارات العقارية','Real Estate Rentals','real-estate'],
  ]
  for (let i = 0; i < subcategories.length; i++) {
    const [slug, ar, en, parentSlug] = subcategories[i]
    const category = await prisma.category.upsert({
      where: { slug },
      update: { parentId: categoryRecords[parentSlug].id, sortOrder: i + 1, isActive: true },
      create: { slug, parentId: categoryRecords[parentSlug].id, sortOrder: i + 1 },
    })
    await prisma.categoryTranslation.upsert({
      where: { categoryId_locale: { categoryId: category.id, locale: 'ar' } },
      update: { name: ar },
      create: { categoryId: category.id, locale: 'ar', name: ar },
    })
    await prisma.categoryTranslation.upsert({
      where: { categoryId_locale: { categoryId: category.id, locale: 'en' } },
      update: { name: en },
      create: { categoryId: category.id, locale: 'en', name: en },
    })
  }

  const articles = [
    ['اقتصاد مصر يترقب حزمة تحفيزات جديدة','Egypt Economy Eyes a New Stimulus Package','economy','يشهد المشهد الاقتصادي المحلي توقعات واسعة...'],
    ['بورصة القاهرة تستعيد زخماً إيجابياً','Cairo Stocks Return to Positive Momentum','stock-markets','تتحرك المؤشرات الرئيسية بدعم من السيولة المحلية...'],
    ['موجة استثمارية في التكنولوجيا المالية','Fintech Investment Wave Gains Pace','investment','تسجل شركات التكنولوجيا المالية الجديدة نمواً ملحوظاً...'],
    ['الشركات الناشئة تواجه فرص تمويل متجددة','Startups Find New Funding Opportunities','startups','يدخل سوق الشركات الناشئة مرحلة جديدة من جولات الاستثمار...'],
    ['الاتجاهات الجديدة لسوق العقارات','New Directions in the Real Estate Market','real-estate-rent','تعيد المشاريع العقارية رسم خريطة الطلب في المدن الكبرى...'],
    ['تعزيز الشراكات في قطاع الطاقة','Energy Sector Partnerships Expand','economy','تتجه الشركات نحو شراكات أكثر كفاءة في مشروعات الطاقة...'],
    ['الذهب والأسواق في ظل بيانات التضخم','Gold and Markets amid Inflation Data','markets','تختبر الأسواق العالمية مساراتها بعد صدور مؤشرات التضخم...'],
    ['كيف تتغير استراتيجيات الاستثمار 2026','How Investment Strategies Are Changing in 2026','investment','تعيد الشركات والأفراد تشكيل محافظهم وفق بيانات المخاطر...'],
    ['السوق العقاري يبحث عن توازن مستدام','Real Estate Market Seeks Sustainable Balance','real-estate','تركز التطورات العقارية الحالية على الاستدامة وجودة المشروعات...'],
    ['رواد أعمال يقودون التحول الرقمي','Entrepreneurs Lead the Digital Shift','companies','تعمل الشركات الناشئة الكبرى على تسريع التحول الرقمي...'],
    ['أبرز قرارات الفائدة في الأسواق الناشئة','Key Interest-Rate Decisions in Emerging Markets','bonds','تتجه البنوك المركزية نحو مزيج محسوب بين النمو واستقرار الأسعار...'],
    ['تأثير الذكاء الاصطناعي على الأسواق','AI Reshapes Modern Markets','technology','يغير الذكاء الاصطناعي إنتاجية الأعمال وأنماط الاستثمار...'],
  ]

  for (let i = 0; i < articles.length; i++) {
    const [titleAr, titleEn, categorySlug, summary] = articles[i]
    const publishedAt = new Date(Date.now() - i * 3 * 60 * 60 * 1000)
    const slugAr = `article-ar-${i + 1}-${publishedAt.getTime()}`
    const slugEn = `article-en-${i + 1}-${publishedAt.getTime()}`
    const existing = await prisma.article.findFirst({ where: { translations: { some: { slug: slugAr } } } })
    if (existing) continue
    await prisma.article.create({
      data: {
        status: 'PUBLISHED',
        publishedAt,
        isFeatured: i < 3,
        isBreaking: i === 0,
        featuredImage: `https://images.unsplash.com/photo-${[
          '1486406146926-c627a92ad1ab','1444653614773-995cb1ef9efa','1559526324-4b87b5e36e44',
          '1520607162513-77705c0f0d4a','1560518883-ce09059eeffa','1473341304170-971dccb5ac1e',
        ][i % 6]}?auto=format&fit=crop&w=1200&q=80`,
        userId: admin.id,
        categories: { create: { categoryId: categoryRecords[categorySlug]?.id ?? categoryRecords.economy.id } },
        translations: {
          create: [
            { locale: 'ar', title: titleAr, slug: slugAr, excerpt: summary, content: { type:'doc', content:[{ type:'paragraph', content:[{type:'text',text:summary}] }] }, contentHtml: `<p>${summary}</p>`, status: 'PUBLISHED', publishedAt },
            { locale: 'en', title: titleEn, slug: slugEn, excerpt: `${summary} This editorial analysis explores the latest market and business developments.`, content: { type:'doc', content:[{ type:'paragraph', content:[{type:'text',text:`${summary} This editorial analysis explores the latest market and business developments.`}] }] }, contentHtml: `<p>${summary}</p>`, status: 'PUBLISHED', publishedAt },
          ],
        },
      },
    })
  }

  await prisma.siteSettings.upsert({
    where: { key: 'site_name' },
    update: { value: { ar: 'مال وأعمال', en: "Mal & A'mal" } },
    create: { key: 'site_name', value: { ar: 'مال وأعمال', en: "Mal & A'mal" } },
  })

}

main().catch(() => { process.exitCode = 1 }).finally(async () => { await prisma.$disconnect(); await pool.end() })
