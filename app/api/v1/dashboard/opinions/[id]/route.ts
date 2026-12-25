// Dashboard single opinion API
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth, requirePermission } from '@/lib/auth'
import { apiSuccess, handleApiError } from '@/lib/server/api-response'
import { CACHE_TAGS, revalidateCacheTags } from '@/lib/cache'
import { normalizeOpinions, type OpinionItem } from '@/lib/site-content'

const SETTINGS_KEY = 'opinions'

async function readOpinions(): Promise<OpinionItem[]> {
  const saved = await prisma.siteSettings.findUnique({
    where: { key: SETTINGS_KEY },
    select: { value: true },
  })
  return saved ? normalizeOpinions(saved.value) : []
}

async function writeOpinions(items: OpinionItem[]) {
  await prisma.siteSettings.upsert({
    where: { key: SETTINGS_KEY },
    update: { value: items },
    create: { key: SETTINGS_KEY, value: items },
  })
  revalidateCacheTags(CACHE_TAGS.settings)
}

const OpinionFieldsSchema = z.object({
  titleAr: z.string().max(300).optional(),
  titleEn: z.string().max(300).optional(),
  authorName: z.string().max(120).optional(),
  authorRole: z.string().max(120).optional(),
  imageUrl: z.string().max(2000).optional(),
  sortOrder: z.number().int().optional(),
  enabled: z.boolean().optional(),
})

function toOpinionItem(
  id: string,
  data: z.infer<typeof OpinionFieldsSchema>,
  fallback: OpinionItem,
): OpinionItem {
  const titleAr = data.titleAr ?? fallback.title.ar
  const titleEn = data.titleEn ?? fallback.title.en
  return {
    id,
    title: { ar: titleAr, en: titleEn },
    authorName: data.authorName ?? fallback.authorName,
    authorRole: data.authorRole ?? fallback.authorRole,
    imageUrl: data.imageUrl ?? fallback.imageUrl,
    sortOrder: data.sortOrder ?? fallback.sortOrder,
    enabled: data.enabled ?? fallback.enabled,
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'page_content.manage')
    const { id } = await params
    const body = await req.json()
    const parsed = OpinionFieldsSchema.safeParse(body)
    if (!parsed.success) {
      return handleApiError(new Error('VALIDATION_ERROR'))
    }
    const items = await readOpinions()
    const index = items.findIndex((item) => item.id === id)
    if (index === -1) return handleApiError(new Error('NOT_FOUND'))
    items[index] = toOpinionItem(id, parsed.data, items[index])
    await writeOpinions(items)
    return apiSuccess({ id })
  } catch (err) {
    return handleApiError(err)
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'page_content.manage')
    const { id } = await params
    const items = await readOpinions()
    await writeOpinions(items.filter((item) => item.id !== id))
    return apiSuccess({ ok: true })
  } catch (err) {
    return handleApiError(err)
  }
}
