import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { createHash, randomBytes } from 'crypto'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { Pool } from 'pg'

const envName = process.env.NODE_ENV || 'production'
if (typeof process.loadEnvFile === 'function') {
  for (const file of ['.env', `.env.${envName}`, '.env.local', `.env.${envName}.local`]) {
    const path = resolve(process.cwd(), file)
    if (existsSync(path)) process.loadEnvFile(path)
  }
}

const connectionString =
  process.env.NODE_ENV === 'production'
    ? process.env.STORAGE_PRISMA_DATABASE_URL || process.env.DATABASE_URL
    : process.env.DATABASE_URL || process.env.STORAGE_PRISMA_DATABASE_URL
if (!connectionString) {
  throw new Error('Set STORAGE_PRISMA_DATABASE_URL or DATABASE_URL before running this script.')
}

const pool = new Pool({ connectionString })
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) })

const ADMIN_EMAIL = process.env.ADMIN_DEFAULT_EMAIL ?? 'admin@admin.com'
const ADMIN_PASSWORD = process.env.ADMIN_DEFAULT_PASSWORD ?? 'Admin@123'

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = createHash('sha256').update(password + salt).digest('hex')
  return `${salt}:${hash}`
}

async function main() {
  const existing = await prisma.user.findUnique({ where: { email: ADMIN_EMAIL } })

  const admin = existing
    ? await prisma.user.update({
        where: { id: existing.id },
        data: {
          name: 'Administrator',
          passwordHash: hashPassword(ADMIN_PASSWORD),
          isActive: true,
          deletedAt: null,
        },
      })
    : await prisma.user.create({
        data: {
          email: ADMIN_EMAIL,
          name: 'Administrator',
          passwordHash: hashPassword(ADMIN_PASSWORD),
        },
      })

  const permissions = await prisma.permission.findMany({ select: { id: true } })
  for (const permission of permissions) {
    await prisma.userPermission.upsert({
      where: {
        userId_permissionId: { userId: admin.id, permissionId: permission.id },
      },
      update: {},
      create: { userId: admin.id, permissionId: permission.id },
    })
  }

  const categories = await prisma.category.findMany({ select: { id: true } })
  for (const category of categories) {
    await prisma.userCategoryAccess.upsert({
      where: {
        userId_categoryId: { userId: admin.id, categoryId: category.id },
      },
      update: {},
      create: { userId: admin.id, categoryId: category.id },
    })
  }

  console.log(`Admin ready: ${admin.email} (${permissions.length} permissions, ${categories.length} categories)`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })
