import 'server-only'
import prisma from '@/lib/db'

let availability: Promise<boolean> | null = null
let expiresAt = 0

export async function isDatabaseAvailable(): Promise<boolean> {
  if (!process.env.STORAGE_PRISMA_DATABASE_URL?.trim() && !process.env.DATABASE_URL?.trim()) return false

  const now = Date.now()
  if (availability && now < expiresAt) return availability

  availability = prisma
    .$queryRaw`SELECT 1`
    .then(() => true)
    .catch(() => false)

  expiresAt = now + 30_000
  return availability
}
