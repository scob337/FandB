import 'server-only'
import prisma from '@/lib/db'
import type { AdPlacementType } from '@prisma/client'
import type { PublicAdvertisement } from '@/lib/advertisement-types'
import { CACHE_TAGS, cachedQuery } from '@/lib/cache'

export async function getActiveAdvertisement(
  placement: AdPlacementType,
): Promise<PublicAdvertisement | null> {
  const ads = await getActiveAdvertisements([placement])
  return ads[placement] ?? null
}

const getCachedActiveAds = cachedQuery(
  async (
    sortedPlacementsKey: string,
  ): Promise<Partial<Record<AdPlacementType, PublicAdvertisement>>> => {
    const placements = sortedPlacementsKey
      .split(',')
      .filter(Boolean) as AdPlacementType[]
    if (!placements.length) return {}
    const now = new Date()
    try {
      const ads = await prisma.advertisement.findMany({
        where: {
          placement: { in: placements },
          status: 'ACTIVE',
          AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
            { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
          ],
        },
        orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
        select: {
          id: true,
          title: true,
          titleAr: true,
          titleEn: true,
          descriptionAr: true,
          descriptionEn: true,
          buttonTextAr: true,
          buttonTextEn: true,
          imageUrl: true,
          targetUrl: true,
          placement: true,
          format: true,
        },
      })
      return ads.reduce<Partial<Record<AdPlacementType, PublicAdvertisement>>>(
        (result, ad) => {
          if (!result[ad.placement]) {
            result[ad.placement] = {
              id: ad.id,
              title: ad.title,
              titleAr: ad.titleAr,
              titleEn: ad.titleEn,
              descriptionAr: ad.descriptionAr,
              descriptionEn: ad.descriptionEn,
              buttonTextAr: ad.buttonTextAr,
              buttonTextEn: ad.buttonTextEn,
              imageUrl: ad.imageUrl,
              targetUrl: ad.targetUrl,
              format: ad.format,
              placement: ad.placement,
            }
          }
          return result
        },
        {},
      )
    } catch {
      return {}
    }
  },
  ['active-advertisements'],
  [CACHE_TAGS.ads],
  300,
)

export async function getActiveAdvertisements(
  placements: readonly AdPlacementType[],
): Promise<Partial<Record<AdPlacementType, PublicAdvertisement>>> {
  if (!placements.length) return {}
  const key = [...new Set(placements)].sort().join(',')
  return getCachedActiveAds(key)
}
