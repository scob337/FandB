const { Pool } = require('pg')
require('dotenv').config()
const url = process.env.STORAGE_PRISMA_DATABASE_URL || process.env.DATABASE_URL
const p = new Pool({ connectionString: url })
async function main() {
  const r = await p.query("select table_name from information_schema.tables where table_schema='public' order by 1")
  console.log(r.rows.map((x) => x.table_name).join('\n'))
  await p.end()
}
main().catch((e) => {
  console.error('ERR', e.message)
  process.exit(1)
})
