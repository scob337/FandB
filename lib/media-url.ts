import { z } from 'zod'

export const mediaUrlSchema = z.string().trim().min(1).refine(
  (value) => {
    if (value.startsWith('/')) return !value.startsWith('//') && !value.includes('\\')
    try {
      return ['http:', 'https:'].includes(new URL(value).protocol)
    } catch {
      return false
    }
  },
  { message: 'Expected a local media path or an http(s) URL' },
)
