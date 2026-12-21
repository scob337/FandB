import 'server-only'
import prisma from '@/lib/db'

type SyncableUser = {
  id: string
  name: string
  username: string | null
  bio: string | null
  avatarUrl: string | null
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

// Keeps a public Author profile in sync with the CMS
// account so articles always show the account owner's
// name, bio and avatar.
export async function syncUserAuthor(user: SyncableUser) {
  const existing = await prisma.author.findUnique({
    where: { userId: user.id },
    select: { id: true, slug: true },
  })

  let slug = existing?.slug ?? null
  if (!slug) {
    const base =
      slugify(user.username ?? '') || `user-${user.id.slice(0, 8)}`
    const taken = await prisma.author.findUnique({
      where: { slug: base },
      select: { id: true },
    })
    slug = taken ? `${base}-${user.id.slice(0, 4)}` : base
  }

  const author = await prisma.author.upsert({
    where: { userId: user.id },
    update: {
      avatarUrl: user.avatarUrl,
      isActive: true,
    },
    create: {
      userId: user.id,
      slug,
      avatarUrl: user.avatarUrl,
    },
  })

  for (const locale of ['ar', 'en'] as const) {
    await prisma.authorTranslation.upsert({
      where: { authorId_locale: { authorId: author.id, locale } },
      update: { name: user.name, bio: user.bio },
      create: { authorId: author.id, locale, name: user.name, bio: user.bio },
    })
  }

  return author
}
