require('dotenv').config()
const fs = require('fs')
const u = process.env.STORAGE_PRISMA_DATABASE_URL
const m = u.match(/^(postgres(?:ql)?:\/\/)([^:/]+):(.+)@([^/]+)\/(.+)$/)
if (!m) {
  fs.writeFileSync('scripts/fixed-url.txt', 'PARSE FAILED')
  process.exit(1)
}
const [, scheme, user, pass, host, rest] = m
const fixed = `${scheme}${user}:${encodeURIComponent(pass)}@${host}/${rest}`
fs.writeFileSync('scripts/fixed-url.txt', fixed)
console.log('written, passLen:', pass.length)
