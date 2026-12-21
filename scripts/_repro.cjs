// Reproduce POST /api/v1/dashboard/articles logic to find the 500.
const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')
const { Pool } = require('pg')

const pool = new Pool({ connectionString: 'postgresql://postgres:Scob1337@localhost:5432/mal_amal_db' })
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) })

function slugify(value) {
  return (value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)
}

async function syncUserAuthor(user) {
  const existing = await prisma.author.findUnique({ where: { userId: user.id }, select: { id: true, slug: true } })
  let slug = existing?.slug ?? null
  if (!slug) {
    const base = slugify(user.username ?? '') || `user-${user.id.slice(0, 8)}`
    const taken = await prisma.author.findUnique({ where: { slug: base }, select: { id: true } })
    slug = taken ? `${base}-${user.id.slice(0, 4)}` : base
  }
  const author = await prisma.author.upsert({
    where: { userId: user.id },
    update: { avatarUrl: user.avatarUrl, isActive: true },
    create: { userId: user.id, slug, avatarUrl: user.avatarUrl },
  })
  for (const locale of ['ar', 'en']) {
    await prisma.authorTranslation.upsert({
      where: { authorId_locale: { authorId: author.id, locale } },
      update: { name: user.name, bio: user.bio },
      create: { authorId: author.id, locale, name: user.name, bio: user.bio },
    })
  }
  return author
}

async function main() {
  const user = await prisma.user.findFirst({
    where: { isActive: true, deletedAt: null },
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, username: true, bio: true, avatarUrl: true },
  })
  console.log('user:', user)

  const author = await syncUserAuthor(user)
  console.log('author:', author.id, author.slug)

  const content = {
    type: 'doc',
    content: [
      { type: 'paragraph', content: [{ type: 'text', text: 'test' }] },
      {
        type: 'gridLayout',
        attrs: { columns: '2' },
        content: [
          { type: 'gridCell', content: [{ type: 'paragraph' }] },
          { type: 'gridCell', content: [{ type: 'paragraph' }] },
        ],
      },
    ],
  }

  const article = await prisma.article.create({
    data: {
      status: 'DRAFT',
      isFeatured: false,
      isBreaking: false,
      featuredImage: null,
      userId: user.id,
      authorId: author.id,
      translations: {
        create: {
          locale: 'ar',
          title: 'test-500',
          slug: 'test-500-' + Date.now(),
          excerpt: null,
          content,
          contentHtml: '<p>test</p>',
          status: 'DRAFT',
        },
      },
    },
  })
  console.log('article created:', article.id)
  await prisma.article.delete({ where: { id: article.id } })
  console.log('cleanup ok')
}

main().catch((e) => { console.error('FAILED:', e); process.exit(1) }).finally(async () => { await prisma.$disconnect(); await pool.end() })
