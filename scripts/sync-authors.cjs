// One-time backfill: create Author profiles for existing users and
// attach them to articles that have no authorId.
const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')
const { Pool } = require('pg')

const pool = new Pool({ connectionString: 'postgresql://postgres:Scob1337@localhost:5432/mal_amal_db' })
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) })

function slugify(value) {
  return (value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

async function syncUserAuthor(user) {
  const existing = await prisma.author.findUnique({ where: { userId: user.id } })
  let slug = existing?.slug ?? null
  if (!slug) {
    const base = slugify(user.username ?? '') || `user-${user.id.slice(0, 8)}`
    const taken = await prisma.author.findUnique({ where: { slug: base } })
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
  const users = await prisma.user.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true, username: true, bio: true, avatarUrl: true },
  })
  const authorByUser = new Map()
  for (const user of users) {
    const author = await syncUserAuthor(user)
    authorByUser.set(user.id, author.id)
    console.log('synced', user.name, '->', author.slug)
  }

  const articles = await prisma.article.findMany({
    where: { authorId: null, deletedAt: null },
    select: { id: true, userId: true },
  })
  let updated = 0
  for (const article of articles) {
    const authorId = authorByUser.get(article.userId)
    if (!authorId) continue
    await prisma.article.update({ where: { id: article.id }, data: { authorId } })
    updated++
  }
  console.log(`articles updated: ${updated}/${articles.length}`)
}

main().finally(async () => { await prisma.$disconnect(); await pool.end() })
