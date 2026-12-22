const arabicMap: Record<string, string> = {
  ا: 'a', أ: 'a', إ: 'e', آ: 'a', ب: 'b', ت: 't', ث: 'th',
  ج: 'j', ح: 'h', خ: 'kh', د: 'd', ذ: 'dh', ر: 'r', ز: 'z',
  س: 's', ش: 'sh', ص: 's', ض: 'd', ط: 't', ظ: 'z', ع: 'a',
  غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n',
  ه: 'h', و: 'w', ي: 'y', ى: 'a', ة: 'h', ء: 'a',
}

export function slugify(value: string): string {
  const transliterated = Array.from(value.trim()).map((char) =>
    arabicMap[char] ?? char,
  ).join('')
  const slug = transliterated
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)
  return slug || `item-${Date.now().toString(36)}`
}

export async function uniqueSlug(
  value: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  const base = slugify(value)
  let candidate = base
  let suffix = 2
  while (await exists(candidate)) {
    candidate = `${base}-${suffix}`
    suffix += 1
  }
  return candidate
}
