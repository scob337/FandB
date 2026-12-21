import type { AdPlacementType } from '@prisma/client'
import type { Locale } from '@/lib/types'
import { getActiveAdvertisement } from '@/lib/server/advertisements'
import { AdBanner } from './ad-banner'

export async function AdSlot({
  placement,
  locale,
}: {
  placement: AdPlacementType
  locale: Locale
}) {
  const ad = await getActiveAdvertisement(placement)
  return <AdBanner ad={ad} locale={locale} />
}
