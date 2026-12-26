const { Pool } = require('pg')
const { createHash, randomBytes } = require('crypto')
require('dotenv').config()
const url = process.env.STORAGE_PRISMA_DATABASE_URL || process.env.DATABASE_URL
const p = new Pool({ connectionString: url })
const EMAIL = 'test-login@example.com'
const PASSWORD = 'Test@12345'
function hash(password) {
  const salt = randomBytes(16).toString('hex')
  const h = createHash('sha256').update(password + salt).digest('hex')
  return `${salt}:${h}`
}
async function main() {
  const existing = await p.query('select id from users where email=$1', [EMAIL])
  if (existing.rows[0]) {
    await p.query('update users set "passwordHash"=$1, "isActive"=true, "deletedAt"=null where email=$2', [hash(PASSWORD), EMAIL])
    console.log('updated existing test user')
  } else {
    await p.query(
      'insert into users (id, email, "passwordHash", name, "isActive", "createdAt", "updatedAt") values (gen_random_uuid(), $1, $2, $3, true, now(), now())',
      [EMAIL, hash(PASSWORD), 'Test Login'],
    )
    console.log('created test user')
  }
  await p.end()
}
main().catch((e) => {
  console.error('ERR', e.message)
  process.exit(1)
})
