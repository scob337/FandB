const fs = require('fs')
const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')
const { Pool } = require('pg')

function load(file) {
  if (!fs.existsSync(file)) return
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (!m) continue
    let v = m[2].trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1)
    }
    if (!process.env[m[1]]) process.env[m[1]] = v
  }
}

load('.env')
load('.env.local')

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) })

async function main() {
  const articles = await prisma.article.findMany({
    where: { deletedAt: null },
    include: {
      translations: { select: { locale: true, title: true, slug: true } },
      author: { include: { translations: true, user: { select: { id: true, name: true, email: true } } } },
      user: { select: { id: true, name: true, email: true } },
    },
  })
  const authors = await prisma.author.findMany({
    include: { translations: true, user: { select: { id: true, name: true, email: true } }, _count: { select: { articles: true } } },
  })
  const url = (process.env.DATABASE_URL || '').replace(/:[^:@/]+@/, ':***@')
  console.log(JSON.stringify({ db: url, articles, authors }, null, 2))
}

main()
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })
