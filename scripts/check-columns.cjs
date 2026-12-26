const { Pool } = require('pg')
require('dotenv').config()
const url = process.env.STORAGE_PRISMA_DATABASE_URL || process.env.DATABASE_URL
const p = new Pool({ connectionString: url })
async function main() {
  for (const t of ['users', 'sessions']) {
    const r = await p.query(
      "select column_name, data_type from information_schema.columns where table_schema='public' and table_name=$1 order by ordinal_position",
      [t],
    )
    console.log(`--- ${t} ---`)
    console.log(r.rows.map((x) => `${x.column_name}:${x.data_type}`).join(', '))
  }
  await p.end()
}
main().catch((e) => {
  console.error('ERR', e.message)
  process.exit(1)
})
