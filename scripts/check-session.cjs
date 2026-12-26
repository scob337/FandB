const { Pool } = require('pg')
const { jwtVerify } = require('jose')
require('dotenv').config()
const url = process.env.STORAGE_PRISMA_DATABASE_URL || process.env.DATABASE_URL
const SECRET = new TextEncoder().encode(process.env.AUTH_SECRET ?? 'dev-secret-change-in-prod')
const p = new Pool({ connectionString: url })
async function main() {
  const s = await p.query('select token, "expiresAt", "userId" from sessions order by "createdAt" desc limit 1')
  const row = s.rows[0]
  if (!row) return console.log('no sessions')
  console.log('session expiresAt:', row.expiresAt, 'now:', new Date())
  try {
    const { payload } = await jwtVerify(row.token, SECRET)
    console.log('jwt OK, sub:', payload.sub, 'exp:', payload.exp)
  } catch (e) {
    console.log('jwt FAIL:', e.message)
  }
  await p.end()
}
main().catch((e) => {
  console.error('ERR', e.message)
  process.exit(1)
})
