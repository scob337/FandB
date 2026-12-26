const { Pool } = require('pg')
require('dotenv').config()
const url = process.env.STORAGE_PRISMA_DATABASE_URL
console.log('url head:', url.slice(0, 30) + '...')
const p = new Pool({ connectionString: url })
p.query('select 1 as ok')
  .then((r) => {
    console.log('OK', r.rows[0])
    return p.end()
  })
  .catch((e) => {
    console.error('ERR', e.message)
    process.exit(1)
  })
