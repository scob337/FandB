const { Client } = require('pg')

async function main() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: 'Scob1337',
    database: 'postgres',
  })
  await client.connect()
  try {
    await client.query("ALTER ROLE postgres WITH PASSWORD 'Scob1337@'")
  } finally {
    await client.end()
  }
}

main().catch(() => {
  process.exitCode = 1
})
