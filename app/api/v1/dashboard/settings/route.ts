// GET & POST /api/v1/dashboard/settings
import { type NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import prisma from '@/lib/db'
import { requireAuth, requireCategoryAccess, requirePermission } from '@/lib/auth'
import { apiSuccess, apiFailure, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'
import {
  publicSiteContentSchema,
  videoAsideSettingsSchema,
} from '@/lib/site-content'
import { z } from 'zod'

function isJsonValue(value: unknown): value is Prisma.InputJsonValue | null {
  if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return true
  }
  if (Array.isArray(value)) return value.every(isJsonValue)
  if (typeof value === 'object') return Object.values(value).every(isJsonValue)
  return false
}

const SettingSchema = z.object({
  key: z.string().trim().min(1),
  value: z.custom<Prisma.InputJsonValue | null>(isJsonValue),
})

export async function GET() {
  try {
    const user = await requireAuth()
    requirePermission(user, 'settings.manage')
    const settings = await prisma.siteSettings.findMany()
    const mapped = settings.reduce<Record<string, unknown>>((acc, curr) => {
      acc[curr.key] = curr.value
      return acc
    }, {})
    return apiSuccess(mapped)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth()
    const parsedBody = SettingSchema.safeParse(await req.json())
    if (!parsedBody.success) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid setting data', parsedBody.error.flatten())
    }
    const { key, value } = parsedBody.data

    if (key === 'publicSiteContent') {
      requirePermission(user, 'page_content.manage')
      const parsed = publicSiteContentSchema.safeParse(value)
      if (!parsed.success) {
        return apiFailure(
          400,
          'VALIDATION_ERROR',
          'Invalid public site content',
          parsed.error.flatten(),
        )
      }
      const homeCategoryIds = [
        ...new Set(
          parsed.data.homeSections
            .map((section) => section.categoryId)
            .filter((id) => id.trim().length > 0),
        ),
      ]
      if (homeCategoryIds.length > 0) {
        requireCategoryAccess(user, homeCategoryIds)
        const activeCategoryCount = await prisma.category.count({
          where: { id: { in: homeCategoryIds }, isActive: true },
        })
        if (activeCategoryCount !== homeCategoryIds.length) {
          return apiFailure(400, 'INVALID_CATEGORIES', 'One or more homepage categories are unavailable')
        }
      }

      const setting = await prisma.siteSettings.upsert({
        where: { key },
        update: { value: parsed.data },
        create: { key, value: parsed.data },
      })

      revalidateCacheTags(CACHE_TAGS.settings, CACHE_TAGS.navigation)
      return apiSuccess(setting)
    }

    if (key === 'videoAsideSettings') {
      requirePermission(user, 'sidebar.manage')
      const parsed = videoAsideSettingsSchema.safeParse(value)
      if (!parsed.success) {
        return apiFailure(
          400,
          'VALIDATION_ERROR',
          'Invalid video aside settings',
          parsed.error.flatten(),
        )
      }
      const setting = await prisma.siteSettings.upsert({
        where: { key },
        update: { value: parsed.data },
        create: { key, value: parsed.data },
      })
      revalidateCacheTags(CACHE_TAGS.settings)
      return apiSuccess(setting)
    }

    requirePermission(user, 'settings.manage')
    const setting = await prisma.siteSettings.upsert({
      where: { key },
      update: { value: value === null ? Prisma.JsonNull : value },
      create: { key, value: value === null ? Prisma.JsonNull : value },
    })

    return apiSuccess(setting)
  } catch (error) {
    return handleApiError(error)
  }
}
