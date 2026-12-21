// @ts-nocheck
import 'dotenv/config'
import { defineConfig } from '@prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    directory: 'prisma/migrations',
  },
  datasource: {
    url: process.env.STORAGE_PRISMA_DATABASE_URL || process.env.DATABASE_URL,
  },
})
