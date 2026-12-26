import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import { SignJWT, jwtVerify } from 'jose'
import { createHash } from 'crypto'

const connectionString =
  process.env.NODE_ENV === 'production'
    ? process.env.STORAGE_PRISMA_DATABASE_URL || process.env.DATABASE_URL
    : process.env.DATABASE_URL || process.env.STORAGE_PRISMA_DATABASE_URL

const pool = new Pool({ connectionString })
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) })
const SECRET = new TextEncoder().encode(process.env.AUTH_SECRET ?? 'dev-secret-change-in-prod')

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':')
  const test = createHash('sha256').update(password + salt).digest('hex')
  return test === hash
}

async function main() {
  const email = 'test-login@example.com'
  const password = 'Test@12345'
  const user = await prisma.user.findUnique({
    where: { email, isActive: true, deletedAt: null },
  })
  console.log('user:', user ? user.id : 'NOT FOUND')
  if (!user) return
  const valid = verifyPassword(password, user.passwordHash)
  console.log('password valid:', valid)
  if (!valid) return

  const expiresAt = new Date(Date.now() + 7 * 86400 * 1000)
  const token = await new SignJWT({ sub: user.id })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(SECRET)
  console.log('jwt signed')

  await prisma.session.create({ data: { userId: user.id, token, expiresAt } })
  console.log('session created')

  const check = await prisma.session.findUnique({ where: { token } })
  console.log('session lookup:', check ? 'OK' : 'MISSING')

  const { payload } = await jwtVerify(token, SECRET)
  console.log('jwt verify OK, sub:', payload.sub)

  const full = await prisma.user.findUnique({
    where: { id: user.id, isActive: true, deletedAt: null },
    include: {
      roles: { include: { role: { include: { rolePermissions: { include: { permission: true } } } } } },
      userPermissions: { include: { permission: true } },
      categoryAccess: { select: { categoryId: true } },
    },
  })
  console.log('user with relations:', full ? 'OK' : 'NULL')
  await prisma.$disconnect()
}

main().catch((e) => {
  console.error('FAILED:', e)
  process.exit(1)
})
