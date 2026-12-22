'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  DEFAULT_SITE_COPY,
  type FooterLink,
  type FooterLinkGroup,
  type LocalizedCopy,
  type PublicSiteContent,
  type SiteCopyKey,
} from '@/lib/site-content'
import { ImagePicker } from '@/components/dashboard/image-picker'

const sectionLabels: Record<string, string> = {
  'header.': 'رأس الموقع',
  'footer.': 'الفوتر',
  'page.about.': 'صفحة عن المجلة',
  'page.contact.': 'صفحة التواصل',
  'page.privacy.': 'سياسة الخصوصية',
  'page.terms.': 'الشروط والأحكام',
  'page.events.': 'صفحة الفعاليات',
  'page.videos.': 'صفحة الفيديو',
  'page.magazine.': 'صفحة المجلة',
  'home.': 'الصفحة الرئيسية',
}

const copyLabels: Partial<Record<SiteCopyKey, string>> = {
  'header.tagline': 'الشعار التعريفي',
  'header.subtag': 'الوصف المختصر',
  'header.edition': 'شارة النسخة الرقمية',
  'header.marketLabel': 'عنوان تغطية الأسواق',
  'header.marketSummary': 'وصف تغطية الأسواق',
  'header.searchPlaceholder': 'نص البحث',
  'header.trendingLabel': 'عنوان الموضوعات الرائجة',
  'header.mobileMenuLabel': 'عنوان قائمة الأقسام للجوال',
  'footer.badge': 'الشارة المؤسسية',
  'footer.description': 'وصف المؤسسة',
  'footer.followLabel': 'عبارة متابعة المنصة',
  'footer.newsletterTag': 'شارة النشرة',
  'footer.newsletterTitle': 'عنوان النشرة',
  'footer.newsletterDescription': 'وصف النشرة',
  'footer.newsletterButton': 'زر النشرة',
  'footer.newsletterNote': 'ملاحظة النشرة',
  'footer.categoriesHeading': 'عنوان عمود القطاعات',
  'footer.bureausTitle': 'عنوان المكاتب الإقليمية',
  'footer.bureauCities': 'المدن والمكاتب',
  'footer.contactLabel': 'عنوان التواصل',
  'footer.contactEmail': 'بريد التواصل التحريري',
  'footer.copyright': 'نص حقوق النشر',
  'page.about.eyebrow': 'العنوان التمهيدي',
  'page.about.title': 'عنوان الصفحة',
  'page.about.introOne': 'الفقرة الأولى',
  'page.about.introTwo': 'الفقرة الثانية',
  'page.about.missionTitle': 'عنوان الرؤية والرسالة',
  'page.about.missionDescription': 'وصف الرؤية والرسالة',
  'page.contact.eyebrow': 'العنوان التمهيدي',
  'page.contact.title': 'عنوان الصفحة',
  'page.contact.description': 'وصف صفحة التواصل',
  'page.privacy.title': 'عنوان سياسة الخصوصية',
  'page.privacy.body': 'محتوى سياسة الخصوصية',
  'page.privacy.collection': 'البيانات التي نجمعها',
  'page.privacy.usage': 'كيفية استخدام البيانات',
  'page.privacy.cookies': 'ملفات تعريف الارتباط',
  'page.privacy.sharing': 'مشاركة البيانات',
  'page.privacy.security': 'حماية البيانات',
  'page.privacy.rights': 'حقوق الزوار والتحديثات',
  'page.privacy.contact': 'الاستفسارات المتعلقة بالخصوصية',
  'page.terms.title': 'عنوان الشروط والأحكام',
  'page.terms.body': 'محتوى الشروط والأحكام',
  'page.events.eyebrow': 'العنوان التمهيدي',
  'page.events.title': 'عنوان الصفحة',
  'page.videos.eyebrow': 'العنوان التمهيدي',
  'page.videos.title': 'عنوان الصفحة',
  'page.magazine.eyebrow': 'العنوان التمهيدي',
  'page.magazine.title': 'عنوان الصفحة',
  'home.breakingLabel': 'شارة الأخبار العاجلة',
  'home.topStories': 'عنوان أحدث المقالات',
  'home.editorsPicks': 'عنوان اختيارات المحرر',
  'home.marketsSection': 'عنوان قسم الأسواق',
  'home.companiesSection': 'عنوان قسم الشركات',
  'home.multimediaSection': 'عنوان قسم الوسائط',
  'home.opinionSection': 'عنوان قسم الآراء',
  'home.magazineBannerTitle': 'عنوان شريط المجلة',
  'home.magazineBannerDescription': 'وصف شريط المجلة',
  'home.readIssue': 'زر قراءة العدد',
  'home.viewAll': 'نص رابط عرض الكل',
  'home.minRead': 'نص مدة القراءة',
  'home.contactTitle': 'عنوان التواصل في الرئيسية',
  'home.contactDescription': 'وصف التواصل في الرئيسية',
  'home.contactButton': 'زر التواصل في الرئيسية',
  'home.leadTitle': 'العنوان الافتراضي للقصة الرئيسية',
  'home.leadDescription': 'الوصف الافتراضي للقصة الرئيسية',
  'home.readFullAnalysis': 'زر قراءة التحليل الكامل',
  'home.categoryFallback': 'اسم القسم الافتراضي',
  'home.articleLabel': 'نوع المحتوى الافتراضي',
  'home.noPublishedArticles': 'رسالة عدم وجود مقالات',
  'home.noPublishedArticlesSection': 'رسالة القسم فارغ',
  'home.archiveButton': 'زر أرشيف المجلة',
  'home.digitalIssues': 'عنوان الأعداد الرقمية',
  'home.archiveFallback': 'نص أرشيف المجلة',
  'home.digitalMagazine': 'شارة المجلة الرقمية',
  'home.contributorLabel': 'وصف المساهم التحريري',
  'contact.nameLabel': 'عنوان حقل الاسم',
  'contact.emailLabel': 'عنوان حقل البريد الإلكتروني',
  'contact.subjectLabel': 'عنوان حقل الموضوع',
  'contact.messageLabel': 'عنوان حقل الرسالة',
  'contact.submitLabel': 'زر إرسال الرسالة',
  'contact.sendingLabel': 'نص الإرسال الجاري',
  'contact.successMessage': 'رسالة نجاح إرسال النموذج',
  'contact.errorMessage': 'رسالة فشل إرسال النموذج',
}

const groupTitles: Record<string, string> = {
  editorial: 'التحليلات والمحتوى',
  editions: 'المجلة والنسخة المطبوعة',
  institution: 'المؤسسة والتحرير',
}

function moveItem<T>(items: T[], from: number, to: number) {
  if (to < 0 || to >= items.length) return items
  const updated = [...items]
  const [item] = updated.splice(from, 1)
  updated.splice(to, 0, item)
  return updated
}

function newLink(): FooterLink {
  return {
    id: `link-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    label: { ar: '', en: '' },
    href: '/{locale}',
  }
}

function newGroup(): FooterLinkGroup {
  return {
    id: `group-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: { ar: '', en: '' },
    links: [],
  }
}

export function PublicContentForm({
  initialContent,
  sectionFilter,
  categoryOptions = [],
}: {
  initialContent: PublicSiteContent
  sectionFilter?: 'header' | 'home' | 'about' | 'contact' | 'events' | 'videos' | 'magazine' | 'privacy' | 'terms' | 'footer'
  categoryOptions?: Array<{ id: string; name: string }>
}) {
  const router = useRouter()
  const [content, setContent] = useState(initialContent)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const sectionsContainer = useRef<HTMLDivElement>(null)

  function setSectionsExpanded(open: boolean) {
    sectionsContainer.current
      ?.closest('.public-content-form')
      ?.querySelectorAll('details[data-editor-section]')
      .forEach((element) => {
        if (element instanceof HTMLDetailsElement) element.open = open
      })
  }

  function updateCopy(key: SiteCopyKey, locale: keyof LocalizedCopy, value: string) {
    setContent((current) => ({
      ...current,
      copy: {
        ...current.copy,
        [key]: { ...current.copy[key], [locale]: value },
      },
    }))
  }

  function updateGroup(index: number, update: (group: FooterLinkGroup) => FooterLinkGroup) {
    setContent((current) => ({
      ...current,
      footerGroups: current.footerGroups.map((group, i) =>
        i === index ? update(group) : group,
      ),
    }))
  }

  function updateLink(
    links: FooterLink[],
    index: number,
    update: (link: FooterLink) => FooterLink,
  ) {
    return links.map((link, i) => (i === index ? update(link) : link))
  }

  function updateHomeSection(
    index: number,
    update: (section: PublicSiteContent['homeSections'][number]) => PublicSiteContent['homeSections'][number],
  ) {
    setContent((current) => ({
      ...current,
      homeSections: current.homeSections.map((section, i) =>
        i === index ? update(section) : section,
      ),
    }))
  }

  async function saveContent() {
    setSaving(true)
    setMessage('')
    try {
      const response = await fetch('/api/v1/dashboard/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'publicSiteContent', value: content }),
      })
      if (!response.ok) {
        const result = await response.json().catch(() => null)
        throw new Error(result?.error?.message ?? 'تعذر حفظ المحتوى')
      }
      setMessage('تم حفظ محتوى الموقع')
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر حفظ المحتوى')
    } finally {
      setSaving(false)
    }
  }

  const keys = Object.keys(DEFAULT_SITE_COPY) as SiteCopyKey[]
  const sections = Object.entries(sectionLabels).map(([prefix, title]) => ({
    prefix,
    title,
    keys: keys.filter((key) => key.startsWith(prefix)),
  })).filter((section) => {
    if (!sectionFilter) return true
    const sectionKey = section.prefix === 'page.about.' ? 'about'
      : section.prefix === 'page.contact.' ? 'contact'
        : section.prefix === 'page.privacy.' ? 'privacy'
          : section.prefix === 'page.terms.' ? 'terms'
        : section.prefix === 'page.events.' ? 'events'
          : section.prefix === 'page.videos.' ? 'videos'
            : section.prefix === 'page.magazine.' ? 'magazine'
              : section.prefix.replace('.', '')
    return sectionKey === sectionFilter
  })
  const showImages = !sectionFilter || ['header', 'about', 'contact', 'events', 'videos', 'magazine'].includes(sectionFilter)
  const showFooter = !sectionFilter || sectionFilter === 'footer'
  const showContactInfo = !sectionFilter || sectionFilter === 'footer' || sectionFilter === 'contact'
  const showHomeSections = !sectionFilter || sectionFilter === 'home'
  const seoPageKeys = Object.keys(content.seo) as Array<keyof PublicSiteContent['seo']>
  const visibleSeoPages = seoPageKeys.filter(
    (page) => !sectionFilter || page === sectionFilter,
  )
  const seoPageLabels: Record<keyof PublicSiteContent['seo'], string> = {
    home: 'الصفحة الرئيسية',
    about: 'من نحن',
    contact: 'تواصل معنا',
    privacy: 'سياسة الخصوصية',
    terms: 'الشروط والأحكام',
    events: 'الفعاليات',
    videos: 'الفيديو',
    magazine: 'أرشيف المجلة',
  }
  const seoFieldLabels = {
    title: 'عنوان SEO',
    description: 'وصف SEO',
    keywords: 'الكلمات المفتاحية',
  } as const

  return (
    <div className="dash-form public-content-form grid gap-1">
      <p className="dash-form-hint text-muted text-13 leading-line-1-7-58e6d3">
        التغييرات تظهر على الموقع العام باللغتين. اترك الحقل كما هو إذا لم ترغب في تغييره.
      </p>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-secondary" onClick={() => setSectionsExpanded(true)}>توسيع الكل</button>
        <button type="button" className="btn-secondary" onClick={() => setSectionsExpanded(false)}>طي الكل</button>
      </div>

      {visibleSeoPages.map((page) => (
        <details
          data-editor-section
          className="public-content-editor-accordion"
          key={`seo-${page}`}
          open={visibleSeoPages.length === 1}
        >
          <summary className="cursor-pointer font-bold">
            بيانات SEO — {seoPageLabels[page]}
          </summary>
          <fieldset className="dash-social-fields public-content-section grid grid-cols-2 [gap:0_16px] mt-3 mr-0 mb-3 ml-0 p-scale-18px-6d27d5 border border-tone-e2dfd5 rounded-radius-10px bg-tone-fbfaf7 max-768:grid-cols-1">
            <legend>بيانات محركات البحث</legend>
            {(['title', 'description', 'keywords'] as const).map((field) => (
              <div className="grid gap-2" key={field}>
                <strong className="text-12">{seoFieldLabels[field]}</strong>
                {(['ar', 'en'] as const).map((locale) => (
                  <label className="grid gap-1 text-12" key={locale}>
                    {locale === 'ar' ? 'العربية' : 'English'}
                    <textarea
                      className="dash-textarea w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent min-h-20 resize-y"
                      dir={locale === 'ar' ? 'rtl' : 'ltr'}
                      value={content.seo[page][field][locale]}
                      onChange={(event) =>
                        setContent((current) => ({
                          ...current,
                          seo: {
                            ...current.seo,
                            [page]: {
                              ...current.seo[page],
                              [field]: {
                                ...current.seo[page][field],
                                [locale]: event.target.value,
                              },
                            },
                          },
                        }))
                      }
                    />
                  </label>
                ))}
              </div>
            ))}
          </fieldset>
        </details>
      ))}

      <div ref={sectionsContainer} className="grid gap-3">
      {sections.map((section) => (
        <details data-editor-section className="public-content-editor-accordion" key={section.prefix} open={sections.length === 1}>
        <summary className="cursor-pointer font-bold">{section.title}</summary>
        <fieldset className="dash-social-fields public-content-section public-copy-section grid grid-cols-2 [gap:0_16px] mt-3 mr-0 mb-3 ml-0 p-scale-18px-6d27d5 border border-tone-e2dfd5 rounded-radius-10px bg-tone-fbfaf7 max-768:grid-cols-1">
          <legend>{section.title}</legend>
          <div className="public-copy-grid grid grid-cols-2 gap-scale-14px-d65225 max-768:grid-cols-1">
            {section.keys.map((key) => {
              const longText =
                /Description|Summary|subtag|bureauCities|intro|leadDescription|\.body$|page\.privacy\./i.test(key)
              const Field = longText ? 'textarea' : 'input'
              return (
                <div className="public-copy-field grid content-start gap-scale-10px-933cc7 min-w-0 p-scale-14px-d65225 border border-tone-e8e5dc rounded-radius-8px bg-tone-fbfaf7" key={key}>
                  <span className="public-copy-field-title text-navy text-13 font-bold">{copyLabels[key] ?? key}</span>
                  <div className="public-copy-languages public-copy-languages-stacked grid gap-3 max-768:grid-cols-1">
                    <label>
                      <span>العربية</span>
                      <Field
                        className={longText ? 'dash-textarea w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent min-h-25 resize-y' : 'dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent'}
                        value={content.copy[key].ar}
                        rows={longText ? 3 : undefined}
                        onChange={(event) => updateCopy(key, 'ar', event.target.value)}
                      />
                    </label>
                    <label>
                      <span>English</span>
                      <Field
                        className={longText ? 'dash-textarea w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent min-h-25 resize-y' : 'dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent'}
                        value={content.copy[key].en}
                        rows={longText ? 3 : undefined}
                        dir="auto"
                        onChange={(event) => updateCopy(key, 'en', event.target.value)}
                      />
                    </label>
                  </div>
                </div>
              )
            })}
          </div>
        </fieldset>
        </details>
      ))}
      </div>

      {showHomeSections && (
      <details data-editor-section className="public-content-editor-accordion" open={sectionFilter === 'home'}>
      <summary className="cursor-pointer font-bold">أقسام الصفحة الرئيسية حسب التصنيف</summary>
      <fieldset className="dash-social-fields public-content-section grid grid-cols-2 [gap:0_16px] mt-6 mr-0 mb-5 ml-0 p-scale-18px-6d27d5 border border-tone-e2dfd5 rounded-radius-10px bg-tone-fbfaf7 max-768:grid-cols-1">
        <legend>أقسام الصفحة الرئيسية حسب التصنيف</legend>
        <p className="dash-form-hint text-muted text-13 leading-line-1-7-58e6d3">
          اختر التصنيفات وترتيبها ونمط عرضها. اسحبها عبر أزرار الترتيب لتغيير موضع كل قسم.
        </p>
        <div className="grid gap-3">
          {content.homeSections.map((section, index) => (
            <section className="grid gap-3 rounded-radius-8px border border-tone-e2dfd5 bg-white p-4" key={section.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong>القسم {index + 1}</strong>
                <div className="flex gap-2">
                  <button type="button" className="btn-secondary" disabled={index === 0} onClick={() => setContent((current) => ({ ...current, homeSections: moveItem(current.homeSections, index, index - 1) }))}>↑</button>
                  <button type="button" className="btn-secondary" disabled={index === content.homeSections.length - 1} onClick={() => setContent((current) => ({ ...current, homeSections: moveItem(current.homeSections, index, index + 1) }))}>↓</button>
                  <button type="button" className="btn-secondary" onClick={() => setContent((current) => ({ ...current, homeSections: current.homeSections.filter((_, sectionIndex) => sectionIndex !== index) }))}>حذف</button>
                </div>
              </div>
              <label className="grid gap-1 text-12">
                التصنيف
                <select className="dash-select" value={section.categoryId} onChange={(event) => updateHomeSection(index, (current) => ({ ...current, categoryId: event.target.value }))}>
                  <option value="">اختر تصنيفاً</option>
                  {categoryOptions.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}
                </select>
              </label>
              {(['ar', 'en'] as const).map((locale) => (
                <label className="grid gap-1 text-12" key={locale}>
                  {locale === 'ar' ? 'عنوان القسم بالعربية' : 'Section title in English'}
                  <input className="dash-input" value={section.title[locale]} onChange={(event) => updateHomeSection(index, (current) => ({ ...current, title: { ...current.title, [locale]: event.target.value } }))} />
                </label>
              ))}
              <label className="grid gap-1 text-12">
                طريقة العرض
                <select className="dash-select" value={section.layout} onChange={(event) => updateHomeSection(index, (current) => ({ ...current, layout: event.target.value as 'grid' | 'split' | 'carousel' }))}>
                  <option value="grid">شبكة</option>
                  <option value="split">مقسوم</option>
                  <option value="carousel">شريط أفقي</option>
                </select>
              </label>
              <label className="flex items-center gap-2 text-13">
                <input type="checkbox" checked={section.enabled} onChange={(event) => updateHomeSection(index, (current) => ({ ...current, enabled: event.target.checked }))} />
                إظهار القسم
              </label>
            </section>
          ))}
        </div>
        <button type="button" className="btn-secondary mt-3" onClick={() => setContent((current) => ({ ...current, homeSections: [...current.homeSections, { id: `home-section-${Date.now()}`, categoryId: '', title: { ar: '', en: '' }, layout: 'grid', enabled: true }] }))}>
          + إضافة قسم
        </button>
      </fieldset>
      </details>
      )}

      {showContactInfo && (
      <details data-editor-section className="public-content-editor-accordion" open={sectionFilter === 'contact'}>
      <summary className="cursor-pointer font-bold">بيانات التواصل</summary>
      <fieldset className="dash-social-fields public-content-section grid grid-cols-2 [gap:0_16px] mt-6 mr-0 mb-5 ml-0 p-scale-18px-6d27d5 border border-tone-e2dfd5 rounded-radius-10px bg-tone-fbfaf7 max-768:grid-cols-1">
        <legend>بيانات التواصل</legend>
        <label className="grid gap-1 text-12">البريد الإلكتروني<input type="email" className="dash-input" value={content.contactInfo.email} onChange={(event) => setContent((current) => ({ ...current, contactInfo: { ...current.contactInfo, email: event.target.value } }))} /></label>
        <label className="grid gap-1 text-12">رقم الهاتف<input type="tel" className="dash-input" dir="ltr" value={content.contactInfo.phone} onChange={(event) => setContent((current) => ({ ...current, contactInfo: { ...current.contactInfo, phone: event.target.value } }))} /></label>
        <label className="grid gap-1 text-12">رابط واتساب<input type="url" className="dash-input" dir="ltr" value={content.contactInfo.whatsapp} onChange={(event) => setContent((current) => ({ ...current, contactInfo: { ...current.contactInfo, whatsapp: event.target.value } }))} /></label>
        {(['ar', 'en'] as const).map((locale) => (
          <label className="grid gap-1 text-12" key={locale}>
            {locale === 'ar' ? 'العنوان بالعربية' : 'Address in English'}
            <input className="dash-input" value={content.contactInfo.address[locale]} onChange={(event) => setContent((current) => ({ ...current, contactInfo: { ...current.contactInfo, address: { ...current.contactInfo.address, [locale]: event.target.value } } }))} />
          </label>
        ))}
      </fieldset>
      </details>
      )}

      {showImages && <details data-editor-section className="public-content-editor-accordion" open={Boolean(sectionFilter)}>
      <summary className="cursor-pointer font-bold">صور الموقع والوسائط</summary>
      <fieldset className="dash-social-fields public-content-section grid grid-cols-2 [gap:0_16px] mt-6 mr-0 mb-5 ml-0 p-scale-18px-6d27d5 border border-tone-e2dfd5 rounded-radius-10px bg-tone-fbfaf7 max-768:grid-cols-1">
        <legend>صور الموقع</legend>
        <p className="dash-form-hint text-muted text-13 leading-line-1-7-58e6d3">
          ارفع صورة من جهازك أو اختر صورة سبق رفعها إلى مكتبة الوسائط.
        </p>
        <div className="public-site-images-grid grid grid-cols-3 gap-3 max-768:grid-cols-1">
          {(
            [
              ['logo', 'شعار الموقع'],
              ['about', 'صورة صفحة عن المجلة'],
              ['contact', 'صورة صفحة التواصل'],
              ['events', 'صورة صفحة الفعاليات'],
              ['videos', 'صورة صفحة الفيديو'],
              ['magazine', 'صورة صفحة المجلة'],
            ] as const
          ).map(([key, label]) => (
            <div className="public-site-image-item min-w-0 p-3 border border-tone-e8e5dc rounded-radius-8px bg-tone-fbfaf7" key={key}>
              <ImagePicker
                label={label}
                value={content.images[key]}
                onChange={(value) =>
                  setContent((current) => ({
                    ...current,
                    images: { ...current.images, [key]: value },
                  }))
                }
              />
            </div>
          ))}
        </div>
      </fieldset>
      </details>
      }

      {showFooter && <details data-editor-section className="public-content-editor-accordion" open={sectionFilter === 'footer'}>
      <summary className="cursor-pointer font-bold">مجموعات روابط الفوتر</summary>
      <fieldset className="dash-social-fields public-content-section grid grid-cols-2 [gap:0_16px] mt-6 mr-0 mb-5 ml-0 p-scale-18px-6d27d5 border border-tone-e2dfd5 rounded-radius-10px bg-tone-fbfaf7 max-768:grid-cols-1">
        <legend>روابط الفوتر</legend>
        <p className="dash-form-hint text-muted text-13 leading-line-1-7-58e6d3">
          اكتب المسار الداخلي مثل /{`{locale}`}/about أو رابطًا كاملًا يبدأ بـ https://.
          ترتيب الروابط في هذه القائمة هو ترتيب ظهورها.
        </p>
        <div className="public-footer-groups-grid grid grid-cols-2 gap-scale-14px-d65225 max-768:grid-cols-1">
          {content.footerGroups.map((group, groupIndex) => (
            <section className="public-footer-group grid gap-scale-14px-d65225 min-w-0 p-4 border border-tone-e8e5dc rounded-radius-8px bg-tone-fbfaf7" key={group.id}>
            <div className="public-footer-group-header flex flex-wrap items-center gap-2 justify-between">
              <h3>{groupTitles[group.id] ?? `عمود ${groupIndex + 1}`}</h3>
              <div>
                <button
                  type="button"
                  className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6"
                  onClick={() =>
                    setContent((current) => ({
                      ...current,
                      footerGroups: moveItem(current.footerGroups, groupIndex, groupIndex - 1),
                    }))
                  }
                  disabled={groupIndex === 0}
                  aria-label="تحريك العمود لأعلى"
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6"
                  onClick={() =>
                    setContent((current) => ({
                      ...current,
                      footerGroups: moveItem(current.footerGroups, groupIndex, groupIndex + 1),
                    }))
                  }
                  disabled={groupIndex === content.footerGroups.length - 1}
                  aria-label="تحريك العمود لأسفل"
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6"
                  onClick={() =>
                    setContent((current) => ({
                      ...current,
                      footerGroups: current.footerGroups.filter((_, i) => i !== groupIndex),
                    }))
                  }
                >
                  حذف العمود
                </button>
              </div>
            </div>
            <div className="public-copy-languages grid gap-3 max-768:grid-cols-1">
              {(['ar', 'en'] as const).map((locale) => (
                <label key={locale}>
                  <span>{locale === 'ar' ? 'عنوان العمود بالعربية' : 'Column heading in English'}</span>
                  <input
                    className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent"
                    value={group.title[locale]}
                    onChange={(event) =>
                      updateGroup(groupIndex, (current) => ({
                        ...current,
                        title: { ...current.title, [locale]: event.target.value },
                      }))
                    }
                  />
                </label>
              ))}
            </div>
            {group.links.map((item, linkIndex) => (
              <div className="public-footer-link grid grid-cols-2 items-end gap-scale-10px-933cc7 p-3 border border-line rounded-radius-8px bg-white max-768:grid-cols-1" key={item.id}>
                <label>
                  <span>النص بالعربية</span>
                  <input
                    className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent"
                    value={item.label.ar}
                    onChange={(event) =>
                      updateGroup(groupIndex, (current) => ({
                        ...current,
                        links: updateLink(current.links, linkIndex, (link) => ({
                          ...link,
                          label: { ...link.label, ar: event.target.value },
                        })),
                      }))
                    }
                  />
                </label>
                <label>
                  <span>Link label in English</span>
                  <input
                    className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent"
                    value={item.label.en}
                    onChange={(event) =>
                      updateGroup(groupIndex, (current) => ({
                        ...current,
                        links: updateLink(current.links, linkIndex, (link) => ({
                          ...link,
                          label: { ...link.label, en: event.target.value },
                        })),
                      }))
                    }
                  />
                </label>
                <label>
                  <span>الرابط</span>
                  <input
                    className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent"
                    dir="ltr"
                    value={item.href}
                    onChange={(event) =>
                      updateGroup(groupIndex, (current) => ({
                        ...current,
                        links: updateLink(current.links, linkIndex, (link) => ({
                          ...link,
                          href: event.target.value,
                        })),
                      }))
                    }
                  />
                </label>
                <div className="public-footer-link-actions flex flex-wrap items-center gap-2 justify-end">
                  <button
                    type="button"
                    className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6"
                    disabled={linkIndex === 0}
                    onClick={() =>
                      updateGroup(groupIndex, (current) => ({
                        ...current,
                        links: moveItem(current.links, linkIndex, linkIndex - 1),
                      }))
                    }
                    aria-label="تحريك الرابط لأعلى"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6"
                    disabled={linkIndex === group.links.length - 1}
                    onClick={() =>
                      updateGroup(groupIndex, (current) => ({
                        ...current,
                        links: moveItem(current.links, linkIndex, linkIndex + 1),
                      }))
                    }
                    aria-label="تحريك الرابط لأسفل"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6"
                    onClick={() =>
                      updateGroup(groupIndex, (current) => ({
                        ...current,
                        links: current.links.filter((_, i) => i !== linkIndex),
                      }))
                    }
                  >
                    حذف الرابط
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6"
              onClick={() =>
                updateGroup(groupIndex, (current) => ({
                  ...current,
                  links: [...current.links, newLink()],
                }))
              }
            >
              + إضافة رابط
            </button>
            </section>
          ))}
        </div>
        <button
          type="button"
          className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6"
          onClick={() =>
            setContent((current) => ({
              ...current,
              footerGroups: [...current.footerGroups, newGroup()],
            }))
          }
        >
          + إضافة عمود فوتر
        </button>
      </fieldset>
      </details>
      }

      {showFooter && <details data-editor-section className="public-content-editor-accordion" open={sectionFilter === 'footer'}>
      <summary className="cursor-pointer font-bold">روابط التواصل الاجتماعي</summary>
      <fieldset className="dash-social-fields public-content-section grid grid-cols-2 [gap:0_16px] mt-6 mr-0 mb-5 ml-0 p-scale-18px-6d27d5 border border-tone-e2dfd5 rounded-radius-10px bg-tone-fbfaf7 max-768:grid-cols-1">
        <legend>روابط التواصل الاجتماعي</legend>
        <div className="public-social-links-grid grid grid-cols-3 gap-3 max-768:grid-cols-1">
          {content.socialLinks.map((item, index) => (
            <div className="dash-form-group mb-5" key={item.platform}>
              <label className="dash-label block text-xs font-semibold text-tone-56615f mb-scale-6px-d6eb23 tracking-tracking-0-04em-a3adac" htmlFor={`social-${item.platform}`}>
                {item.platform === 'x' ? 'X' : item.platform === 'linkedin' ? 'LinkedIn' : 'YouTube'}
              </label>
              <input
                id={`social-${item.platform}`}
                className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent"
                type="url"
                dir="ltr"
                value={item.href}
                onChange={(event) =>
                  setContent((current) => ({
                    ...current,
                    socialLinks: current.socialLinks.map((social, i) =>
                      i === index ? { ...social, href: event.target.value } : social,
                    ),
                  }))
                }
              />
            </div>
          ))}
        </div>
      </fieldset>
      </details>}

      {showFooter && (
      <details data-editor-section className="public-content-editor-accordion" open={sectionFilter === 'footer'}>
      <summary className="cursor-pointer font-bold">روابط الشروط والخصوصية</summary>
      <fieldset className="dash-social-fields public-content-section grid grid-cols-2 [gap:0_16px] mt-6 mr-0 mb-5 ml-0 p-scale-18px-6d27d5 border border-tone-e2dfd5 rounded-radius-10px bg-tone-fbfaf7 max-768:grid-cols-1">
        <legend>روابط الشروط والخصوصية أسفل الفوتر</legend>
        <div className="public-legal-links-grid grid grid-cols-2 gap-3 max-768:grid-cols-1">
          {content.legalLinks.map((item, index) => (
            <div className="public-footer-link public-legal-link grid grid-cols-2 items-end gap-scale-10px-933cc7 p-3 border border-line rounded-radius-8px bg-white max-768:grid-cols-1" key={item.id}>
            <label>
              <span>النص بالعربية</span>
              <input
                className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent"
                value={item.label.ar}
                onChange={(event) =>
                  setContent((current) => ({
                    ...current,
                    legalLinks: updateLink(current.legalLinks, index, (link) => ({
                      ...link,
                      label: { ...link.label, ar: event.target.value },
                    })),
                  }))
                }
              />
            </label>
            <label>
              <span>Link label in English</span>
              <input
                className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent"
                value={item.label.en}
                onChange={(event) =>
                  setContent((current) => ({
                    ...current,
                    legalLinks: updateLink(current.legalLinks, index, (link) => ({
                      ...link,
                      label: { ...link.label, en: event.target.value },
                    })),
                  }))
                }
              />
            </label>
            <label>
              <span>الرابط</span>
              <input
                className="dash-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent"
                dir="ltr"
                value={item.href}
                onChange={(event) =>
                  setContent((current) => ({
                    ...current,
                    legalLinks: updateLink(current.legalLinks, index, (link) => ({
                      ...link,
                      href: event.target.value,
                    })),
                  }))
                }
              />
            </label>
            <button
              type="button"
              className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6"
              onClick={() =>
                setContent((current) => ({
                  ...current,
                  legalLinks: current.legalLinks.filter((_, i) => i !== index),
                }))
              }
            >
              حذف الرابط
            </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn-secondary inline-flex items-center gap-scale-6px-d6eb23 py-2 px-4 bg-transparent text-tone-182b2c text-13 border border-tone-d9d7d0 rounded-radius-6px cursor-pointer transition-[background_0.15s] no-underline hover:bg-tone-f0ede6"
          onClick={() =>
            setContent((current) => ({
              ...current,
              legalLinks: [...current.legalLinks, newLink()],
            }))
          }
        >
          + إضافة رابط قانوني
        </button>
      </fieldset>
      </details>
      )}

      <div className="public-content-save-row flex items-center justify-between gap-4 mt-2 max-768:items-stretch max-768:flex-col">
        {message && (
          <p
            className={message.includes('تم حفظ') ? 'dash-form-success mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs' : 'dash-form-error mt-0 mr-0 mb-3 ml-0 rounded-radius-6px py-2 px-scale-10px-933cc7 text-xs'}
            role="status"
          >
            {message}
          </p>
        )}
        <button type="button" className="public-content-save-button btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait" onClick={saveContent} disabled={saving}>
          {saving ? 'جارٍ الحفظ...' : 'حفظ محتوى الموقع'}
        </button>
      </div>
    </div>
  )
}
