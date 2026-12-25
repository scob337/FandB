// GET & POST /api/v1/dashboard/opinions
import { type NextRequest } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth, requirePermission } from '@/lib/auth'
import { apiSuccess, apiFailure, handleApiError } from '@/lib/server/api-response'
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
  fallback: OpinionItem | null,
): OpinionItem {
  const titleAr = data.titleAr ?? fallback?.title.ar ?? ''
  const titleEn = data.titleEn ?? fallback?.title.en ?? titleAr
  return {
    id,
    title: { ar: titleAr, en: titleEn },
    authorName: data.authorName ?? fallback?.authorName ?? '',
    authorRole: data.authorRole ?? fallback?.authorRole ?? '',
    imageUrl: data.imageUrl ?? fallback?.imageUrl ?? '',
    sortOrder: data.sortOrder ?? fallback?.sortOrder ?? 0,
    enabled: data.enabled ?? fallback?.enabled ?? true,
  }
}

export async function GET() {
  try {
    await requireAuth()
    const items = await readOpinions()
    return apiSuccess(
      items.map((item) => ({
        ...item,
        titleAr: item.title.ar,
        titleEn: item.title.en,
      })),
    )
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return apiFailure(401, 'UNAUTHORIZED', 'Authentication required')
    return handleApiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth()
    requirePermission(user, 'page_content.manage')
    const body = await req.json()
    const parsed = OpinionFieldsSchema.safeParse(body)
    if (!parsed.success || !parsed.data.titleAr) {
      return apiFailure(400, 'VALIDATION_ERROR', 'Invalid opinion data', parsed.success ? undefined : parsed.error.flatten())
    }
    const items = await readOpinions()
    const item = toOpinionItem(crypto.randomUUID(), parsed.data, null)
    item.sortOrder = parsed.data.sortOrder ?? items.length
    await writeOpinions([...items, item])
    return apiSuccess({ ...item, titleAr: item.title.ar, titleEn: item.title.en }, 201)
  } catch (err) {
    return handleApiError(err)
  }
}
