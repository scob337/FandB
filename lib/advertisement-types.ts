export type PublicAdvertisement = {
  id: string
  title: string
  titleAr: string | null
  titleEn: string | null
  descriptionAr: string | null
  descriptionEn: string | null
  buttonTextAr: string | null
  buttonTextEn: string | null
  imageUrl: string | null
  targetUrl: string | null
  format: 'BANNER' | 'CARD' | 'SIDEBAR' | 'INLINE' | 'POPUP'
  placement: 'HOMEPAGE_HERO' | 'HOMEPAGE_SIDEBAR' | 'HOMEPAGE_POPUP' | 'GLOBAL_POPUP' | 'CATEGORY_TOP' | 'CATEGORY_SIDEBAR' | 'ARTICLE_TOP' | 'ARTICLE_INLINE' | 'ARTICLE_SIDEBAR' | 'VIDEO' | 'SPONSORSHIP'
}
