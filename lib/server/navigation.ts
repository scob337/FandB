import 'server-only'
import prisma from '@/lib/db'
import type { Locale } from '@/lib/types'
import { CACHE_TAGS, cachedQuery } from '@/lib/cache'

export const getNavigationItems = cachedQuery(
  async (locale: Locale) => {
    const items = await prisma.navigationItem.findMany({
      where: { locale, isActive: true, parentId: null },
      orderBy: { sortOrder: 'asc' },
      include: {
        children: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    })

    return items.map((item) => ({
      id: item.id,
      label: item.label,
      href: item.href,
      sortOrder: item.sortOrder,
      isExternal: item.isExternal,
      children: item.children.map((c) => ({
        id: c.id,
        label: c.label,
        href: c.href,
        sortOrder: c.sortOrder,
        isExternal: c.isExternal,
      })),
    }))
  },
  ['navigation-items'],
  [CACHE_TAGS.navigation, CACHE_TAGS.settings],
)
