'use client'

import { useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import {
  DEFAULT_SITE_COPY,
  type FooterLink,
  type FooterLinkGroup,
  type LocalizedCopy,
  type PublicSiteContent,
  type SiteCopyKey,
} from '@/lib/site-content'
import { CmsAccordionCard } from '@/components/admin/cms/cms-accordion-card'
import { CmsField } from '@/components/admin/cms/cms-field'
import { toast } from '@/lib/toast'
import { CmsItemCard } from '@/components/admin/cms/cms-item-card'
import { CmsImageField } from '@/components/admin/cms/cms-image-field'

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
  'home.multimediaDescription': 'وصف قسم الوسائط',
  'home.opinionSection': 'عنوان قسم الآراء',
  'home.opinionDescription': 'وصف قسم الآراء',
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
  homeHeroSlot,
  homeOpinionsSlot,
}: {
  initialContent: PublicSiteContent
  sectionFilter?: 'header' | 'home' | 'about' | 'contact' | 'events' | 'videos' | 'magazine' | 'privacy' | 'terms' | 'footer'
  categoryOptions?: Array<{ id: string; name: string }>
  homeHeroSlot?: ReactNode
  homeOpinionsSlot?: ReactNode
}) {
  const router = useRouter()
  const [content, setContent] = useState(initialContent)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [fieldStatuses, setFieldStatuses] = useState<Record<string, 'valid' | 'invalid'>>({})

  function validateField(
    fieldId: string,
    value: string,
    kind: 'text' | 'email' | 'url' | 'optional' = 'text',
  ) {
    const trimmed = value.trim()
    let error = ''
    if (kind === 'email' && trimmed) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) error = 'أدخل بريدًا إلكترونيًا صالحًا'
    } else if (kind === 'url' && trimmed) {
      if (!/^https?:\/\/|^\/\{locale\}\//i.test(trimmed)) error = 'أدخل رابطًا صحيحًا يبدأ بـ http أو https'
    } else if (kind === 'text' && !trimmed) {
      error = 'لا يمكن ترك هذا الحقل فارغًا'
    }

    setFieldErrors((current) => {
      const next = { ...current }
      if (error) next[fieldId] = error
      else delete next[fieldId]
      return next
    })
    setFieldStatuses((current) => {
      const next = { ...current }
      if (!trimmed && kind === 'optional') delete next[fieldId]
      else next[fieldId] = error ? 'invalid' : 'valid'
      return next
    })
  }

  function validationClass(fieldId: string) {
    const status = fieldStatuses[fieldId]
    return status ? ` cms-field-${status}` : ''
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
      const successMsg = 'تم حفظ محتوى الموقع'
      setMessage(successMsg)
      toast.success(successMsg)
      router.refresh()
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'تعذر حفظ المحتوى'
      setMessage(errorMsg)
      toast.error(errorMsg)
    } finally {
      setSaving(false)
    }
  }

  const keys = Object.keys(DEFAULT_SITE_COPY) as SiteCopyKey[]
  const opinionCopyKeys: SiteCopyKey[] = ['home.opinionSection', 'home.opinionDescription']
  const sections = Object.entries(sectionLabels).map(([prefix, title]) => ({
    prefix,
    title,
    keys: keys.filter(
      (key) =>
        key.startsWith(prefix) &&
        !(prefix === 'home.' && opinionCopyKeys.includes(key)),
    ),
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
  const imageFields: Array<[keyof PublicSiteContent['images'], string]> =
    sectionFilter === 'header'
      ? [
          ['navbarLogo', 'شعار شريط التنقل'],
          ['footerLogo', 'شعار الفوتر'],
        ]
      : sectionFilter === 'home'
        ? [['home', 'بانر الصفحة الرئيسية']]
      : sectionFilter === 'about'
        ? [['about', 'بانر صفحة من نحن']]
        : sectionFilter === 'contact'
          ? [['contact', 'بانر صفحة التواصل']]
          : sectionFilter === 'privacy'
            ? [['privacy', 'بانر سياسة الخصوصية']]
            : sectionFilter === 'terms'
              ? [['terms', 'بانر الشروط والأحكام']]
          : sectionFilter === 'events'
            ? [['events', 'بانر صفحة الفعاليات']]
            : sectionFilter === 'videos'
              ? [['videos', 'بانر صفحة الفيديو']]
              : sectionFilter === 'magazine'
                ? [['magazine', 'بانر أرشيف المجلة']]
                : []
  const showImages = imageFields.length > 0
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

  function renderCopyField(key: SiteCopyKey) {
    const longText =
      /Description|Summary|subtag|bureauCities|intro|leadDescription|\.body$|page\.privacy\.|opinionDescription/i.test(key)
    const Field = longText ? 'textarea' : 'input'
    return (
      <div className="public-copy-field grid content-start gap-scale-10px-933cc7 min-w-0 p-scale-14px-d65225 border border-tone-e8e5dc rounded-radius-8px bg-tone-fbfaf7" key={key}>
        <span className="public-copy-field-title text-navy text-13 font-bold">{copyLabels[key] ?? key}</span>
        <div className="public-copy-languages grid grid-cols-1 gap-3">
          <label>
            <span>العربية</span>
            <Field
              className={`${longText ? 'dash-textarea' : 'dash-input'} w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent${longText ? ' min-h-28 resize-y' : ''}${validationClass(`${key}-ar`)}`}
              value={content.copy[key].ar}
              rows={longText ? 3 : undefined}
              onChange={(event) => updateCopy(key, 'ar', event.target.value)}
              onBlur={(event) => validateField(`${key}-ar`, event.target.value)}
            />
            {fieldErrors[`${key}-ar`] && <small className="cms-field-error">{fieldErrors[`${key}-ar`]}</small>}
          </label>
          <label>
            <span>English</span>
            <Field
              className={`${longText ? 'dash-textarea' : 'dash-input'} w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent${longText ? ' min-h-28 resize-y' : ''}${validationClass(`${key}-en`)}`}
              value={content.copy[key].en}
              rows={longText ? 3 : undefined}
              dir="auto"
              onChange={(event) => updateCopy(key, 'en', event.target.value)}
              onBlur={(event) => validateField(`${key}-en`, event.target.value)}
            />
            {fieldErrors[`${key}-en`] && <small className="cms-field-error">{fieldErrors[`${key}-en`]}</small>}
          </label>
        </div>
      </div>
    )
  }

  return (
    <div className="dash-form public-content-form grid w-full gap-6">
      <p className="dash-form-hint text-muted text-13 leading-line-1-7-58e6d3">
        التغييرات تظهر على الموقع العام باللغتين. اترك الحقل كما هو إذا لم ترغب في تغييره.
      </p>
      {message && (
        <p
          className={message.includes('تم حفظ') ? 'dash-form-success m-0 rounded-xl px-4 py-3 text-sm' : 'dash-form-error m-0 rounded-xl px-4 py-3 text-sm'}
          role="status"
        >
          {message}
        </p>
      )}

      {visibleSeoPages.map((page) => (
        <CmsAccordionCard
          id={`seo-${page}`}
          title={`بيانات SEO — ${seoPageLabels[page]}`}
          subtitle="العنوان والوصف والكلمات المفتاحية لمحركات البحث باللغتين."
          key={`seo-${page}`}
          open={visibleSeoPages.length === 1}
          className={sectionFilter === 'home' ? 'order-7' : ''}
        >
          <div className="cms-fields-grid grid grid-cols-1 gap-5 md:grid-cols-2">
            {(['title', 'description', 'keywords'] as const).map((field) => (
              <div className="grid gap-2" key={field}>
                <strong className="text-12">{seoFieldLabels[field]}</strong>
                {(['ar', 'en'] as const).map((locale) => (
                  <label className="grid gap-1 text-12" key={locale}>
                    {locale === 'ar' ? 'العربية' : 'English'}
                    <textarea
                      className={`dash-textarea w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-6px text-sm text-tone-192324 bg-white box-border focus:outline-offset-[1px] focus:border-transparent min-h-24 resize-y${validationClass(`seo-${page}-${field}-${locale}`)}`}
                      dir={locale === 'ar' ? 'rtl' : 'ltr'}
                      value={content.seo[page][field][locale]}
                      onBlur={(event) => validateField(`seo-${page}-${field}-${locale}`, event.target.value, 'optional')}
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
                    {fieldErrors[`seo-${page}-${field}-${locale}`] && (
                      <small className="cms-field-error">
                        {fieldErrors[`seo-${page}-${field}-${locale}`]}
                      </small>
                    )}
                  </label>
                ))}
              </div>
            ))}
          </div>
        </CmsAccordionCard>
      ))}

      <div className={`grid gap-3${sectionFilter === 'home' ? ' order-2' : ''}`}>
      {sections.map((section) => (
        <CmsAccordionCard key={section.prefix} id={`section-${section.prefix}`} title={section.title} open={sections.length === 1}>
        <div className="cms-fields-grid grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="public-copy-grid col-span-full grid grid-cols-1 gap-4 sm:grid-cols-2">
            {section.keys.map((key) => renderCopyField(key))}
          </div>
        </div>
        </CmsAccordionCard>
      ))}
      </div>

      {showHomeSections && (
      <CmsAccordionCard id="opinion-section" title="قسم الآراء" subtitle="عنوان ووصف وقابلية ظهور قسم الآراء في الصفحة الرئيسية." open={sectionFilter === 'home'} className={sectionFilter === 'home' ? 'order-5' : ''}>
        <div className="cms-fields-grid grid grid-cols-1 gap-5 md:grid-cols-2">
          <label className="cms-visibility-toggle col-span-full">
            <input
              type="checkbox"
              checked={content.opinionSectionEnabled}
              onChange={(event) =>
                setContent((current) => ({
                  ...current,
                  opinionSectionEnabled: event.target.checked,
                }))
              }
            />
            <span className="cms-visibility-copy">
              <strong>إظهار قسم الآراء</strong>
              <small>{content.opinionSectionEnabled ? 'قسم الآراء ظاهر للزوار في الرئيسية' : 'قسم الآراء مخفي عن الزوار'}</small>
            </span>
          </label>
          {opinionCopyKeys.map((key) => renderCopyField(key))}
        </div>
      </CmsAccordionCard>
      )}

      {showHomeSections && (
      <CmsAccordionCard id="home-sections" title="أقسام الصفحة الرئيسية حسب التصنيف" subtitle="حدد الأقسام وترتيبها وطريقة عرضها." open={sectionFilter === 'home'} className={sectionFilter === 'home' ? 'order-4' : ''}>
      <div className="cms-fields-grid grid grid-cols-1 gap-5 md:grid-cols-2">
        <p className="dash-form-hint text-muted text-13 leading-line-1-7-58e6d3">
          اختر التصنيفات وترتيبها ونمط عرضها. اسحبها عبر أزرار الترتيب لتغيير موضع كل قسم.
        </p>
        <div className="col-span-full grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
          <p className="m-0 text-12 font-semibold text-slate-600 md:col-span-2">إظهار أقسام الصفحة الرئيسية الأخرى</p>
          {([
            ['breaking', 'شريط الأخبار العاجلة'],
            ['hero', 'القصة الرئيسية والأخبار البارزة'],
            ['picks', 'اختيارات المحرر'],
            ['multimedia', 'مرئيات مال وأعمال'],
            ['magazineBanner', 'شريط أرشيف المجلة'],
            ['newsletter', 'صندوق التواصل والنشرة'],
          ] as const).map(([key, label]) => (
            <label className="cms-visibility-toggle" key={key}>
              <input
                type="checkbox"
                checked={content.homeBlocksEnabled[key] !== false}
                onChange={(event) =>
                  setContent((current) => ({
                    ...current,
                    homeBlocksEnabled: {
                      ...current.homeBlocksEnabled,
                      [key]: event.target.checked,
                    },
                  }))
                }
              />
              <span className="cms-visibility-copy">
                <strong>{label}</strong>
                <small>{content.homeBlocksEnabled[key] !== false ? 'ظاهر للزوار' : 'مخفي عن الزوار'}</small>
              </span>
            </label>
          ))}
        </div>
        <div className="col-span-full grid gap-4">
          {content.homeSections.map((section, index) => (
            <CmsItemCard
              key={section.id}
              index={index}
              title={section.title.ar || `القسم ${index + 1}`}
              onMoveUp={index > 0 ? () => setContent((current) => ({ ...current, homeSections: moveItem(current.homeSections, index, index - 1) })) : undefined}
              onMoveDown={index < content.homeSections.length - 1 ? () => setContent((current) => ({ ...current, homeSections: moveItem(current.homeSections, index, index + 1) })) : undefined}
              onDelete={() => setContent((current) => ({ ...current, homeSections: current.homeSections.filter((_, sectionIndex) => sectionIndex !== index) }))}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong>القسم {index + 1}</strong>
              </div>
              <CmsField label="التصنيف">
                <select className="dash-select" value={section.categoryId} onChange={(event) => updateHomeSection(index, (current) => ({ ...current, categoryId: event.target.value }))}>
                  <option value="">اختر تصنيفاً</option>
                  {categoryOptions.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}
                </select>
              </CmsField>
              {(['ar', 'en'] as const).map((locale) => (
                <label className="grid gap-1 text-12" key={locale}>
                  {locale === 'ar' ? 'عنوان القسم بالعربية' : 'Section title in English'}
                  <input className="dash-input" value={section.title[locale]} onChange={(event) => updateHomeSection(index, (current) => ({ ...current, title: { ...current.title, [locale]: event.target.value } }))} />
                </label>
              ))}
              <CmsField label="طريقة العرض">
                <select className="dash-select" value={section.layout} onChange={(event) => updateHomeSection(index, (current) => ({ ...current, layout: event.target.value as 'grid' | 'split' | 'carousel' }))}>
                  <option value="grid">شبكة</option>
                  <option value="split">مقسوم</option>
                  <option value="carousel">شريط أفقي</option>
                </select>
              </CmsField>
              <label className="cms-visibility-toggle">
                <input type="checkbox" checked={section.enabled} onChange={(event) => updateHomeSection(index, (current) => ({ ...current, enabled: event.target.checked }))} />
                <span className="cms-visibility-copy">
                  <strong>إظهار القسم</strong>
                  <small>{section.enabled ? 'القسم ظاهر للزوار' : 'القسم مخفي عن الزوار'}</small>
                </span>
              </label>
            </CmsItemCard>
          ))}
        </div>
        <button type="button" className="btn-secondary mt-3" onClick={() => setContent((current) => ({ ...current, homeSections: [...current.homeSections, { id: `home-section-${Date.now()}`, categoryId: '', title: { ar: '', en: '' }, layout: 'grid', enabled: true }] }))}>
          + إضافة قسم
        </button>
      </div>
      </CmsAccordionCard>
      )}

      {showHomeSections && homeHeroSlot}
      {showHomeSections && homeOpinionsSlot}

      {showContactInfo && (
      <CmsAccordionCard id="contact-info" title="بيانات التواصل" open={sectionFilter === 'contact'}>
      <div className="cms-fields-grid grid grid-cols-1 gap-5 md:grid-cols-2">
        <label className="grid gap-1 text-12">البريد الإلكتروني
          <input type="email" className={`dash-input${validationClass('contact-email')}`} value={content.contactInfo.email} onBlur={(event) => validateField('contact-email', event.target.value, 'email')} onChange={(event) => setContent((current) => ({ ...current, contactInfo: { ...current.contactInfo, email: event.target.value } }))} />
          {fieldErrors['contact-email'] && <small className="cms-field-error">{fieldErrors['contact-email']}</small>}
        </label>
        <label className="grid gap-1 text-12">رقم الهاتف
          <input type="tel" className={`dash-input${validationClass('contact-phone')}`} dir="ltr" value={content.contactInfo.phone} onBlur={(event) => validateField('contact-phone', event.target.value, 'optional')} onChange={(event) => setContent((current) => ({ ...current, contactInfo: { ...current.contactInfo, phone: event.target.value } }))} />
          {fieldErrors['contact-phone'] && <small className="cms-field-error">{fieldErrors['contact-phone']}</small>}
        </label>
        <label className="grid gap-1 text-12">رابط واتساب
          <input type="url" className={`dash-input${validationClass('contact-whatsapp')}`} dir="ltr" value={content.contactInfo.whatsapp} onBlur={(event) => validateField('contact-whatsapp', event.target.value, 'url')} onChange={(event) => setContent((current) => ({ ...current, contactInfo: { ...current.contactInfo, whatsapp: event.target.value } }))} />
          {fieldErrors['contact-whatsapp'] && <small className="cms-field-error">{fieldErrors['contact-whatsapp']}</small>}
        </label>
        {(['ar', 'en'] as const).map((locale) => (
          <label className="grid gap-1 text-12" key={locale}>
            {locale === 'ar' ? 'العنوان بالعربية' : 'Address in English'}
            <input className="dash-input" value={content.contactInfo.address[locale]} onChange={(event) => setContent((current) => ({ ...current, contactInfo: { ...current.contactInfo, address: { ...current.contactInfo.address, [locale]: event.target.value } } }))} />
          </label>
        ))}
      </div>
      </CmsAccordionCard>
      )}

      {showImages && (
        <CmsAccordionCard
          id="site-images"
          title={sectionFilter === 'header' ? 'الهوية البصرية والعلامة التجارية' : 'بانر الصفحة'}
          subtitle={sectionFilter === 'header'
            ? 'ارفع شعاراً مستقلاً لشريط التنقل وآخر للفوتر.'
            : 'اختر بانر الصفحة من جهازك أو من مكتبة الوسائط، مع معاينة قبل الحفظ.'}
          open
          className={sectionFilter === 'home' ? 'order-1' : ''}
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {imageFields.map(([key, label]) => (
              <CmsImageField
                key={key}
                label={label}
                value={content.images[key]}
                aspect={key === 'navbarLogo' || key === 'footerLogo' ? 'square' : 'video'}
                hint={key === 'navbarLogo' || key === 'footerLogo'
                  ? 'مقاس مقترح: 400×120 بكسل — يفضل شعار بخلفية شفافة بصيغة PNG أو SVG.'
                  : 'مقاس مقترح: 1600×500 بكسل (نسبة 16:5) بصيغة JPG أو WebP.'}
                onChange={(value) =>
                  setContent((current) => ({
                    ...current,
                    images: { ...current.images, [key]: value },
                  }))
                }
              />
            ))}
          </div>
        </CmsAccordionCard>
      )}

      {showFooter && <CmsAccordionCard id="footer-groups" title="مجموعات روابط الفوتر" open={sectionFilter === 'footer'}>
      <div className="cms-fields-grid grid grid-cols-1 gap-5 md:grid-cols-2">
        <label className="cms-toggle-row col-span-full">
          <input
            type="checkbox"
            checked={content.footerCategoriesVisible}
            onChange={(event) =>
              setContent((current) => ({
                ...current,
                footerCategoriesVisible: event.target.checked,
              }))
            }
          />
          <span>إظهار عنوان قسم التصنيفات في الفوتر (بدون عرض روابط الأقسام)</span>
        </label>
        <p className="dash-form-hint text-muted text-13 leading-line-1-7-58e6d3">
          اكتب المسار الداخلي مثل /{`{locale}`}/about أو رابطًا كاملًا يبدأ بـ https://.
          ترتيب الروابط في هذه القائمة هو ترتيب ظهورها.
        </p>
        <div className="public-footer-groups-grid col-span-full grid grid-cols-1 gap-4 lg:grid-cols-2">
          {content.footerGroups.map((group, groupIndex) => (
            <section className="public-footer-group grid gap-scale-14px-d65225 min-w-0 p-4 border border-tone-e8e5dc rounded-radius-8px bg-tone-fbfaf7" key={group.id}>
            <div className="public-footer-group-header flex flex-wrap items-center gap-2 justify-between">
              <h3>{groupTitles[group.id] ?? `عمود ${groupIndex + 1}`}</h3>
              <div>
                <button
                  type="button"
                  className="cms-icon-action"
                  onClick={() =>
                    setContent((current) => ({
                      ...current,
                      footerGroups: moveItem(current.footerGroups, groupIndex, groupIndex - 1),
                    }))
                  }
                  disabled={groupIndex === 0}
                  aria-label="تحريك العمود لأعلى"
                >
                  <ArrowUp size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="cms-icon-action"
                  onClick={() =>
                    setContent((current) => ({
                      ...current,
                      footerGroups: moveItem(current.footerGroups, groupIndex, groupIndex + 1),
                    }))
                  }
                  disabled={groupIndex === content.footerGroups.length - 1}
                  aria-label="تحريك العمود لأسفل"
                >
                  <ArrowDown size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="cms-icon-action cms-icon-action-danger"
                  aria-label="حذف العمود"
                  onClick={() =>
                    setContent((current) => ({
                      ...current,
                      footerGroups: current.footerGroups.filter((_, i) => i !== groupIndex),
                    }))
                  }
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="public-copy-languages grid grid-cols-1 gap-3">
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
              <div className="public-footer-link grid grid-cols-1 items-end gap-scale-10px-933cc7 p-3 border border-line rounded-radius-8px bg-white" key={item.id}>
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
                    className="cms-icon-action"
                    disabled={linkIndex === 0}
                    onClick={() =>
                      updateGroup(groupIndex, (current) => ({
                        ...current,
                        links: moveItem(current.links, linkIndex, linkIndex - 1),
                      }))
                    }
                    aria-label="تحريك الرابط لأعلى"
                  >
                    <ArrowUp size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="cms-icon-action"
                    disabled={linkIndex === group.links.length - 1}
                    onClick={() =>
                      updateGroup(groupIndex, (current) => ({
                        ...current,
                        links: moveItem(current.links, linkIndex, linkIndex + 1),
                      }))
                    }
                    aria-label="تحريك الرابط لأسفل"
                  >
                    <ArrowDown size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="cms-icon-action cms-icon-action-danger"
                    aria-label="حذف الرابط"
                    onClick={() =>
                      updateGroup(groupIndex, (current) => ({
                        ...current,
                        links: current.links.filter((_, i) => i !== linkIndex),
                      }))
                    }
                  >
                    <Trash2 size={16} aria-hidden="true" />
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
      </div>
      </CmsAccordionCard>
      }

      {showFooter && <CmsAccordionCard id="social-links" title="روابط التواصل الاجتماعي" open={sectionFilter === 'footer'}>
      <div className="cms-fields-grid grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="public-social-links-grid col-span-full grid grid-cols-1 gap-3 sm:grid-cols-3">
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
      </div>
      </CmsAccordionCard>}

      {showFooter && (
      <CmsAccordionCard id="legal-links" title="روابط الشروط والخصوصية" open={sectionFilter === 'footer'}>
      <div className="cms-fields-grid grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="public-legal-links-grid col-span-full grid grid-cols-1 gap-3 lg:grid-cols-2">
          {content.legalLinks.map((item, index) => (
            <div className="public-footer-link public-legal-link grid grid-cols-1 items-end gap-scale-10px-933cc7 p-3 border border-line rounded-radius-8px bg-white" key={item.id}>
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
      </div>
      </CmsAccordionCard>
      )}

      <button
        type="button"
        className="public-content-save-button sr-only"
        onClick={saveContent}
        disabled={saving}
        tabIndex={-1}
        aria-hidden="true"
      >
        {saving ? 'جارٍ الحفظ...' : 'حفظ التغييرات'}
      </button>
    </div>
  )
}
