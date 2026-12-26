import 'server-only'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

function createPrismaClient(): PrismaClient {
  const connectionString =
    process.env.NODE_ENV === 'production'
      ? process.env.STORAGE_PRISMA_DATABASE_URL ||
        process.env.STORAGE_DATABASE_URL_POOLED ||
        process.env.STORAGE_POSTGRES_URL ||
        process.env.DATABASE_URL ||
        process.env.DIRECT_URL
      : process.env.DATABASE_URL ||
        process.env.STORAGE_PRISMA_DATABASE_URL ||
        process.env.STORAGE_DATABASE_URL_POOLED ||
        process.env.STORAGE_POSTGRES_URL ||
        process.env.DIRECT_URL

  const pool = new Pool({
    connectionString,
    max: process.env.NODE_ENV === 'production' ? 5 : 10,
  })
  const adapter = new PrismaPg(pool)

  return new PrismaClient({
    adapter,
    log: [],
  })
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

globalForPrisma.prisma = prisma

export default prisma
