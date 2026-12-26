import { z } from 'zod'

export type LocalizedCopy = {
  ar: string
  en: string
}

const localized = (ar: string, en: string): LocalizedCopy => ({ ar, en })

export const DEFAULT_SITE_COPY = {
  'header.tagline': localized(
    'الصحافة الاقتصادية والمالية المستقلة',
    'Independent Business & Financial Journalism',
  ),
  'header.subtag': localized(
    'تغطية تحليلية تصنع الفارق لدى صناع القرار',
    'Authoritative insight for executives & decision makers',
  ),
  'header.edition': localized('النسخة الرقمية المعتمدة', 'Official Digital Edition'),
  'header.marketLabel': localized('تغطية الأسواق', 'MARKET COVERAGE'),
  'header.marketSummary': localized(
    'أخبار وتحليلات اقتصادية ومالية',
    'Business and financial reporting',
  ),
  'footer.badge': localized(
    'المؤسسة الصحفية الرائدة للاقتصاد والمال',
    'The Leading Financial & Business Journal',
  ),
  'footer.description': localized(
    'منصة النشر الرقمية والتحليل الاقتصادي المرجعي للمستثمرين وصناع القرار والشركات القيادية في الشرق الأوسط وشمال إفريقيا والعالم.',
    'Authoritative financial intelligence, market dynamics, venture capital, and strategic economic analysis for decision-makers across MENA and global hubs.',
  ),
  'footer.followLabel': localized('تابع المنصة:', 'Follow Us:'),
  'footer.newsletterTag': localized('النشرة الحصرية', 'EXCLUSIVE DISPATCH'),
  'footer.newsletterTitle': localized(
    'الملخص التنفيذي الصباحي',
    'The Morning Executive Brief',
  ),
  'footer.newsletterDescription': localized(
    'أهم صفقات الأعمال، قرارات المصارف المركزية، وحركة الأسواق المالية مباشرة إلى صندوق بريدك.',
    'Institutional dealflow, central bank developments, and equity movements curated for C-suites.',
  ),
  'footer.newsletterButton': localized('تواصل معنا', 'Contact us'),
  'footer.newsletterNote': localized(
    'يرسل نموذج التواصل رسالتك مباشرة إلى فريق المجلة.',
    'Use the contact form to send a message to our team.',
  ),
  'footer.categoriesHeading': localized('القطاعات والأسواق', 'Markets & Sectors'),
  'footer.bureausTitle': localized('المكاتب الإقليمية:', 'Regional Bureaus:'),
  'footer.bureauCities': localized(
    'الرياض (المقر الإقليمي) • دبي (مركز أسواق المال) • القاهرة (مكتب شمال إفريقيا) • المنامة • لندن',
    'Riyadh (Headquarters) • Dubai (Capital Markets) • Cairo (North Africa Bureau) • Manama • London',
  ),
  'footer.contactLabel': localized('التواصل التحريري:', 'Editorial Contact:'),
  'footer.contactEmail': localized('editorial@malaw3mal.com', 'editorial@malaw3mal.com'),
  'footer.copyright': localized(
    'مجلة مال وأعمال الرقمية. كافة حقوق النشر والتوزيع محفوظة.',
    "Mal & A'mal Digital Magazine. All rights reserved.",
  ),
  'header.searchPlaceholder': localized(
    'بحث في التحليلات والأخبار...',
    'Search news & insights...',
  ),
  'header.trendingLabel': localized('الموضوعات الرائجة:', 'Trending:'),
  'header.mobileMenuLabel': localized('الأقسام', 'Sections'),
  'page.about.eyebrow': localized('عن المجلة والمنصة', 'ABOUT THE PUBLICATION'),
  'page.about.title': localized(
    'مجلة مال وأعمال: صحافة اقتصادية تصنع الفارق',
    "Mal & A'mal: Business Journalism with Perspective",
  ),
  'page.about.introOne': localized(
    'تعد مجلة "مال وأعمال" وجهة النشر والتحليل المالي والاقتصادي الرائدة، التي تغطي تحولات الأسواق، وفرص الاستثمار، وتطورات قطاعات العقارات، والشركات، والتكنولوجيا والابتكار في العالم العربي والأسواق الدولية.',
    "Mal & A'mal Magazine is a premier financial and business journalism destination, offering comprehensive analysis of market movements, investment landscapes, corporate strategy, real estate, and disruptive technologies across the region and global markets.",
  ),
  'page.about.introTwo': localized(
    'نحن لا ننقل الأرقام مجردة؛ بل نغوص فيما وراءها لتقديم قراءة تحليلية معمّقة تمكّن قادة الأعمال، وصناع القرار، والمستثمرين من اتخاذ خياراتهم الاستراتيجية بثقة وبصيرة.',
    'We go beyond raw statistics to deliver nuanced economic context, empowering executives, entrepreneurs, policymakers, and investors to make informed decisions with clarity and vision.',
  ),
  'page.about.missionTitle': localized('رؤيتنا ورسالتنا', 'Our Mission & Vision'),
  'page.about.missionDescription': localized(
    'تقديم محتوى صحفي وتحليلي مهني بأعلى معايير المصداقية والدقة، مع الالتزام التام باستقلالية التحليل وعمق التغطية.',
    'Delivering authoritative business journalism and intelligence with the highest standards of accuracy, editorial independence, and strategic insight.',
  ),
  'page.contact.eyebrow': localized('نحن هنا للاستماع إليك', 'WE WOULD LIKE TO HEAR FROM YOU'),
  'page.contact.title': localized('تواصل مع فريق مال وأعمال', "Contact the Mal & A'mal team"),
  'page.contact.description': localized(
    'للاستفسارات التحريرية أو التجارية أو التقنية، أرسل رسالتك وسيتواصل معك الفريق المختص.',
    'For editorial, business, or technical enquiries, send us a message and the relevant team will follow up.',
  ),
  'page.privacy.title': localized('سياسة الخصوصية', 'Privacy Policy'),
  'page.privacy.body': localized(
    'هذه سياسة خصوصية مؤقتة قابلة للتعديل بالكامل من لوحة التحكم. نوضح فيها البيانات التي قد نجمعها، وكيفية استخدامها وحمايتها، والخيارات المتاحة للزوار.',
    'This is temporary privacy policy content and can be edited in full from the dashboard. It explains the data we may collect, how it is used and protected, and the choices available to visitors.',
  ),
  'page.privacy.collection': localized(
    'قد نجمع المعلومات التي ترسلها طوعاً عبر نماذج التواصل، إضافة إلى بيانات تقنية أساسية مثل نوع المتصفح والصفحات التي تزورها، وذلك لتشغيل الموقع وتحسينه.',
    'We may collect information you voluntarily provide through contact forms, along with basic technical data such as browser type and pages visited to operate and improve the website.',
  ),
  'page.privacy.usage': localized(
    'نستخدم البيانات للرد على الاستفسارات، وتشغيل خدمات الموقع، وقياس الأداء، وتحسين المحتوى وتجربة الاستخدام. لا نبيع البيانات الشخصية.',
    'We use data to respond to enquiries, operate website services, measure performance, and improve content and user experience. We do not sell personal data.',
  ),
  'page.privacy.cookies': localized(
    'قد يستخدم الموقع ملفات تعريف الارتباط أو تقنيات مشابهة للوظائف الأساسية وقياس الاستخدام. يمكنك إدارة ملفات تعريف الارتباط من إعدادات المتصفح.',
    'The website may use cookies or similar technologies for essential functions and usage measurement. You can manage cookies in your browser settings.',
  ),
  'page.privacy.sharing': localized(
    'لا نشارك البيانات إلا عند الحاجة لتشغيل الخدمة عبر مزودي استضافة أو خدمات تقنية موثوقين، أو عند وجود التزام نظامي. ونطلب من مزودي الخدمات حماية البيانات.',
    'We share data only when needed to operate services through trusted hosting or technology providers, or when legally required. Service providers are expected to protect the data.',
  ),
  'page.privacy.security': localized(
    'نتخذ تدابير إدارية وتقنية مناسبة لحماية المعلومات من الوصول أو الاستخدام غير المصرح به. لا توجد وسيلة نقل أو تخزين إلكترونية مضمونة بالكامل.',
    'We use appropriate administrative and technical safeguards to protect information from unauthorized access or use. No electronic transmission or storage method is completely secure.',
  ),
  'page.privacy.rights': localized(
    'يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها، حيثما تسمح الأنظمة بذلك، عبر التواصل معنا. قد نحدّث هذه السياسة من وقت لآخر وننشر النسخة المعدلة هنا.',
    'You may request access to, correction of, or deletion of your data where permitted by applicable law by contacting us. We may update this policy and publish the revised version here.',
  ),
  'page.privacy.contact': localized(
    'للاستفسارات المتعلقة بالخصوصية، تواصل معنا عبر صفحة تواصل معنا أو البريد الإلكتروني الموضح في الموقع.',
    'For privacy enquiries, contact us through the Contact page or the email address shown on this website.',
  ),
  'page.terms.title': localized('الشروط والأحكام', 'Terms & Conditions'),
  'page.terms.body': localized(
    'باستخدامك هذا الموقع، فإنك توافق على استخدام محتواه لأغراض معلوماتية وشخصية مع احترام حقوق النشر والملكية الفكرية.',
    'By using this website, you agree to use its content for informational and personal purposes while respecting copyright and intellectual property.',
  ),
  'page.events.eyebrow': localized('أجندة الأعمال', 'BUSINESS CALENDAR'),
  'page.events.title': localized(
    'الفعاليات والمؤتمرات الاقتصادية',
    'Events & Economic Conferences',
  ),
  'page.videos.eyebrow': localized('مرئيات مال وأعمال', 'MULTIMEDIA & VIDEO'),
  'page.videos.title': localized('تقارير وحوارات مرئية', 'Reports & Video Interviews'),
  'page.magazine.eyebrow': localized(
    'الأعداد المطبوعة والرقمية',
    'PRINT & DIGITAL EDITIONS',
  ),
  'page.magazine.title': localized('أرشيف مجلة مال وأعمال', "Mal & A'mal Magazine Archive"),
  'home.breakingLabel': localized('عاجل', 'BREAKING'),
  'home.topStories': localized('أحدث المقالات', 'Latest Stories'),
  'home.editorsPicks': localized('اختيارات المحرر', "Editor's Picks"),
  'home.marketsSection': localized('أسواق واستثمار', 'Markets & Investment'),
  'home.companiesSection': localized(
    'شركات وريادة أعمال',
    'Companies & Leadership',
  ),
  'home.multimediaSection': localized(
    'مرئيات مال وأعمال',
    "Mal & A'mal Multimedia",
  ),
  'home.multimediaDescription': localized(
    'تقارير مرئية وحوارات حصرية مع صناع القرار وقادة الأعمال.',
    'Exclusive video reports and interviews with decision-makers and business leaders.',
  ),
  'home.opinionSection': localized('آراء وتحليلات', 'Opinion & Perspectives'),
  'home.opinionDescription': localized(
    'مقالات رأي وتحليلات معمقة من نخبة الكتّاب والمحللين.',
    'Opinion pieces and in-depth analysis from leading writers and analysts.',
  ),
  'home.magazineBannerTitle': localized(
    'أرشيف مجلة مال وأعمال',
    "Mal & A'mal Magazine Archive",
  ),
  'home.magazineBannerDescription': localized(
    'تصفح الأعداد الرقمية المنشورة من المجلة.',
    'Browse the digital issues published by the magazine.',
  ),
  'home.readIssue': localized('تصفح وتحميل العدد (PDF)', 'Browse & Download Issue (PDF)'),
  'home.viewAll': localized('عرض كل المقالات', 'View All Stories'),
  'home.minRead': localized('دقائق للقراءة', 'min read'),
  'home.contactTitle': localized('تواصل مع فريق التحرير', 'Contact the editorial team'),
  'home.contactDescription': localized(
    'للاستفسارات والاقتراحات، أرسل رسالة مباشرة إلى فريق مال وأعمال.',
    'Send the Mal & A’mal team your editorial or business enquiry.',
  ),
  'home.contactButton': localized('تواصل معنا', 'Contact us'),
  'home.leadTitle': localized(
    'تابع أحدث أخبار وتحليلات مال وأعمال',
    "Explore Mal & A'mal's latest reporting",
  ),
  'home.leadDescription': localized(
    'مقالات وتحليلات اقتصادية ومالية يحررها فريق مال وأعمال.',
    'Business and financial reporting from the Mal & A’mal editorial team.',
  ),
  'home.readFullAnalysis': localized('اقرأ التحليل الكامل', 'Read Full Analysis'),
  'home.categoryFallback': localized('أخبار', 'News'),
  'home.articleLabel': localized('مقال', 'Article'),
  'home.noPublishedArticles': localized(
    'لا توجد مقالات منشورة حالياً.',
    'No published articles yet.',
  ),
  'home.noPublishedArticlesSection': localized(
    'ستظهر المقالات هنا بعد نشرها من لوحة التحكم.',
    'Articles will appear here after they are published from the dashboard.',
  ),
  'home.archiveButton': localized(
    'استعراض الأرشيف الكامل',
    'Browse Complete Archive',
  ),
  'home.digitalIssues': localized('الأعداد الرقمية', 'DIGITAL ISSUES'),
  'home.archiveFallback': localized(
    'تصفح أرشيف المجلة',
    'Browse the magazine archive',
  ),
  'home.digitalMagazine': localized('المجلة الرقمية', 'DIGITAL MAGAZINE'),
  'home.contributorLabel': localized('كاتب مال وأعمال', "Mal & A'mal contributor"),
  'contact.nameLabel': localized('الاسم', 'Name'),
  'contact.emailLabel': localized('البريد الإلكتروني', 'Email address'),
  'contact.subjectLabel': localized('الموضوع', 'Subject'),
  'contact.messageLabel': localized('الرسالة', 'Message'),
  'contact.submitLabel': localized('إرسال الرسالة', 'Send message'),
  'contact.sendingLabel': localized('جارٍ الإرسال...', 'Sending...'),
  'contact.successMessage': localized(
    'تم إرسال رسالتك بنجاح. شكراً لتواصلك معنا.',
    'Your message was sent successfully. Thank you for contacting us.',
  ),
  'contact.errorMessage': localized(
    'تعذر إرسال الرسالة. حاول مرة أخرى.',
    'Unable to send your message. Please try again.',
  ),
} as const satisfies Record<string, LocalizedCopy>

export type SiteCopyKey = keyof typeof DEFAULT_SITE_COPY
export type SiteCopy = Record<SiteCopyKey, LocalizedCopy>

export type FooterLink = {
  id: string
  label: LocalizedCopy
  href: string
}

export type FooterLinkGroup = {
  id: string
  title: LocalizedCopy
  links: FooterLink[]
}

export type PublicSiteContent = {
  copy: SiteCopy
  footerGroups: FooterLinkGroup[]
  footerCategoriesVisible: boolean
  opinionSectionEnabled: boolean
  homeBlocksEnabled: Record<string, boolean>
  legalLinks: FooterLink[]
  socialLinks: Array<{ platform: 'x' | 'linkedin' | 'youtube'; href: string }>
  contactInfo: {
    email: string
    phone: string
    address: LocalizedCopy
    whatsapp: string
  }
  homeSections: Array<{
    id: string
    categoryId: string
    title: LocalizedCopy
    layout: 'grid' | 'split' | 'carousel'
    enabled: boolean
  }>
  heroArticleIds: string[]
  seo: Record<
    'home' | 'about' | 'contact' | 'privacy' | 'terms' | 'events' | 'videos' | 'magazine',
    { title: LocalizedCopy; description: LocalizedCopy; keywords: LocalizedCopy }
  >
  images: {
    logo: string
    navbarLogo: string
    footerLogo: string
    home: string
    about: string
    contact: string
    privacy: string
    terms: string
    events: string
    videos: string
    magazine: string
  }
}

const link = (id: string, ar: string, en: string, href: string): FooterLink => ({
  id,
  label: localized(ar, en),
  href,
})

export const DEFAULT_PUBLIC_SITE_CONTENT: PublicSiteContent = {
  copy: DEFAULT_SITE_COPY,
  footerCategoriesVisible: true,
  opinionSectionEnabled: true,
  homeBlocksEnabled: {},
  footerGroups: [
    {
      id: 'editorial',
      title: localized('التحليلات والمحتوى', 'Editorial & Media'),
      links: [
        link('interviews', 'حوارات ومقابلات قادة الأعمال', 'Executive Interviews', '/{locale}/category/interviews'),
        link('reports', 'تقارير ودراسات قطاعية معمّقة', 'In-depth Reports & Studies', '/{locale}/category/reports'),
        link('videos', 'مرئيات وبودكاست مال وأعمال', 'Video Reports & Podcast', '/{locale}/videos'),
        link('events', 'أجندة المؤتمرات والمنتديات', 'Global Summits & Events', '/{locale}/events'),
        link('search', 'الأرشيف ومحرك البحث المتخصص', 'Research & Search Index', '/{locale}/search'),
      ],
    },
    {
      id: 'editions',
      title: localized('المجلة والنسخة المطبوعة', 'Print & Digital Editions'),
      links: [
        link('latest-issue', 'أحدث عدد من المجلة (PDF)', 'Latest Digital Issue (PDF)', '/{locale}/magazine'),
        link('archive', 'أرشيف الأعداد السابقة', 'Magazine Archive', '/{locale}/magazine'),
        link('subscriptions', 'الاشتراكات المؤسسية للمكاتب', 'Corporate Subscriptions', '/{locale}/about'),
        link('advertise', 'دليل الإعلان والرعاية التحريرية', 'Advertise & Sponsorships', '/{locale}/about'),
        link('print-copies', 'طلب أعداد مطبوعة خاصة', 'Order Print Copies', '/{locale}/about'),
      ],
    },
    {
      id: 'institution',
      title: localized('المؤسسة والتحرير', 'Institution & Governance'),
      links: [
        link('about', 'عن مجلة مال وأعمال', 'About the Publication', '/{locale}/about'),
        link('editorial', 'مجلس التحرير والسياسة التحريرية', 'Editorial Board & Standards', '/{locale}/about'),
        link('ethics', 'ميثاق الشرف الصحفي والمصداقية', 'Code of Ethics', '/{locale}/about'),
        link('privacy', 'سياسة الخصوصية وحماية البيانات', 'Privacy & Data Protection', '/{locale}/about'),
        link('newsroom', 'تواصل مع غرفة الأخبار', 'Contact Newsroom', '/{locale}/contact'),
      ],
    },
  ],
  legalLinks: [
    link('terms', 'الشروط والأحكام', 'Terms', '/{locale}/terms'),
    link('privacy', 'سياسة الخصوصية', 'Privacy', '/{locale}/privacy'),
    link('disclaimer', 'إخلاء المسؤولية المالية', 'Financial Disclaimer', '/{locale}/about'),
    link('sitemap', 'خريطة الموقع', 'Sitemap', '/{locale}/search'),
  ],
  socialLinks: [
    { platform: 'x', href: 'https://twitter.com' },
    { platform: 'linkedin', href: 'https://linkedin.com' },
    { platform: 'youtube', href: 'https://youtube.com' },
  ],
  contactInfo: {
    email: 'editorial@malaw3mal.com',
    phone: '',
    address: localized('', ''),
    whatsapp: '',
  },
  homeSections: [],
  heroArticleIds: [],
  seo: {
    home: {
      title: localized('مال وأعمال | أخبار وتحليلات اقتصادية', "Mal & A'mal | Business & Financial News"),
      description: localized('أخبار وتحليلات اقتصادية ومالية من مال وأعمال.', 'Business and financial news and analysis from Mal & A’mal.'),
      keywords: localized('اقتصاد، أعمال، أسواق، استثمار', 'economy, business, markets, investment'),
    },
    about: {
      title: DEFAULT_SITE_COPY['page.about.title'],
      description: DEFAULT_SITE_COPY['page.about.introOne'],
      keywords: localized('عن مال وأعمال، صحافة اقتصادية', "about Mal & A'mal, business journalism"),
    },
    contact: {
      title: DEFAULT_SITE_COPY['page.contact.title'],
      description: DEFAULT_SITE_COPY['page.contact.description'],
      keywords: localized('تواصل، مال وأعمال', "contact, Mal & A'mal"),
    },
    privacy: {
      title: DEFAULT_SITE_COPY['page.privacy.title'],
      description: DEFAULT_SITE_COPY['page.privacy.body'],
      keywords: localized('الخصوصية، البيانات', 'privacy, data'),
    },
    terms: {
      title: DEFAULT_SITE_COPY['page.terms.title'],
      description: DEFAULT_SITE_COPY['page.terms.body'],
      keywords: localized('الشروط، الاستخدام', 'terms, use'),
    },
    events: {
      title: DEFAULT_SITE_COPY['page.events.title'],
      description: localized('الفعاليات والمؤتمرات الاقتصادية.', 'Economic events and conferences.'),
      keywords: localized('فعاليات، مؤتمرات', 'events, conferences'),
    },
    videos: {
      title: DEFAULT_SITE_COPY['page.videos.title'],
      description: localized('تقارير وحوارات مرئية من مال وأعمال.', 'Video reports and interviews from Mal & A’mal.'),
      keywords: localized('فيديو، مرئيات', 'video, multimedia'),
    },
    magazine: {
      title: DEFAULT_SITE_COPY['page.magazine.title'],
      description: localized('تصفح أرشيف مجلة مال وأعمال.', "Browse the Mal & A'mal magazine archive."),
      keywords: localized('مجلة، أرشيف، أعداد', 'magazine, archive, issues'),
    },
  },
  images: {
    logo: '/logo.png',
    navbarLogo: '/logo.png',
    footerLogo: '/logo.png',
    home: '',
    about: '',
    contact: '',
    privacy: '',
    terms: '',
    events: '',
    videos: '',
    magazine: '',
  },
}

const localizedCopySchema = z.object({
  ar: z.string().max(5000),
  en: z.string().max(5000),
})

const footerLinkSchema = z.object({
  id: z.string().min(1).max(80),
  label: localizedCopySchema,
  href: z
    .string()
    .min(1)
    .max(500)
    .refine(
      (href) =>
        (href.startsWith('/') && !href.startsWith('//')) ||
        /^https?:\/\//i.test(href) ||
        /^mailto:/i.test(href) ||
        /^tel:/i.test(href),
      'Use a relative path, http(s), mailto, or tel URL',
    ),
})

export const DEFAULT_VIDEO_ASIDE_SETTINGS = {
  enabled: true,
  title: localized('مرئيات مال وأعمال', "Mal & A'mal Videos"),
  pages: { home: true, listing: true, article: true },
  limit: 4,
  selectedVideoIds: [] as string[],
}

export type VideoAsideSettings = {
  enabled: boolean
  title: LocalizedCopy
  pages: { home: boolean; listing: boolean; article: boolean }
  limit: number
  selectedVideoIds: string[]
}

export const videoAsideSettingsSchema = z.object({
  enabled: z.boolean(),
  title: localizedCopySchema,
  pages: z.object({
    home: z.boolean(),
    listing: z.boolean(),
    article: z.boolean(),
  }),
  limit: z.number().int().min(1).max(12),
  selectedVideoIds: z.array(z.string().max(80)).max(12).default([]),
})

export function normalizeVideoAsideSettings(value: unknown): VideoAsideSettings {
  const parsed = videoAsideSettingsSchema.safeParse(value)
  return parsed.success ? parsed.data : DEFAULT_VIDEO_ASIDE_SETTINGS
}

export const publicSiteContentSchema = z.object({
  copy: z.record(z.string(), localizedCopySchema),
  footerGroups: z.array(
    z.object({
      id: z.string().min(1).max(80),
      title: localizedCopySchema,
      links: z.array(footerLinkSchema).max(30),
    }),
  ).max(8),
  footerCategoriesVisible: z.boolean().default(true),
  opinionSectionEnabled: z.boolean().default(true),
  homeBlocksEnabled: z.record(z.string(), z.boolean()).default({}),
  legalLinks: z.array(footerLinkSchema).max(12),
  socialLinks: z.array(
    z.object({
      platform: z.enum(['x', 'linkedin', 'youtube']),
      href: z.string().max(500).refine(
        (href) => !href || /^https?:\/\//i.test(href),
        'Social links must use http or https',
      ),
    }),
  ).max(3),
  contactInfo: z.object({
    email: z.string().max(320),
    phone: z.string().max(80),
    address: localizedCopySchema,
    whatsapp: z.string().max(500).refine(
      (value) => !value || /^https:\/\//i.test(value),
      'WhatsApp links must use https',
    ),
  }).default(DEFAULT_PUBLIC_SITE_CONTENT.contactInfo),
  homeSections: z.array(
    z.object({
      id: z.string().min(1).max(80),
      categoryId: z.string().max(80),
      title: localizedCopySchema,
      layout: z.enum(['grid', 'split', 'carousel']),
      enabled: z.boolean(),
    }),
  ).max(20).default([]),
  heroArticleIds: z.array(z.string().max(80)).max(10).default([]),
  seo: z.object({
    home: z.object({ title: localizedCopySchema, description: localizedCopySchema, keywords: localizedCopySchema }),
    about: z.object({ title: localizedCopySchema, description: localizedCopySchema, keywords: localizedCopySchema }),
    contact: z.object({ title: localizedCopySchema, description: localizedCopySchema, keywords: localizedCopySchema }),
    privacy: z.object({ title: localizedCopySchema, description: localizedCopySchema, keywords: localizedCopySchema }),
    terms: z.object({ title: localizedCopySchema, description: localizedCopySchema, keywords: localizedCopySchema }),
    events: z.object({ title: localizedCopySchema, description: localizedCopySchema, keywords: localizedCopySchema }),
    videos: z.object({ title: localizedCopySchema, description: localizedCopySchema, keywords: localizedCopySchema }),
    magazine: z.object({ title: localizedCopySchema, description: localizedCopySchema, keywords: localizedCopySchema }),
  }).default(DEFAULT_PUBLIC_SITE_CONTENT.seo),
  images: z.object({
    logo: z.string().max(2000),
    navbarLogo: z.string().max(2000).default(''),
    footerLogo: z.string().max(2000).default(''),
    home: z.string().max(2000).default(''),
    about: z.string().max(2000),
    contact: z.string().max(2000),
    privacy: z.string().max(2000).default(''),
    terms: z.string().max(2000).default(''),
    events: z.string().max(2000),
    videos: z.string().max(2000),
    magazine: z.string().max(2000),
  }),
})

export function normalizePublicSiteContent(value: unknown): PublicSiteContent {
  const parsed = publicSiteContentSchema.safeParse(value)
  if (!parsed.success) {
    return DEFAULT_PUBLIC_SITE_CONTENT
  }

  const copy = { ...DEFAULT_SITE_COPY }
  for (const key of Object.keys(DEFAULT_SITE_COPY) as SiteCopyKey[]) {
    const saved = parsed.data.copy[key]
    if (saved) copy[key] = saved
  }

  return {
    copy,
    footerGroups: parsed.data.footerGroups,
    footerCategoriesVisible: parsed.data.footerCategoriesVisible,
    opinionSectionEnabled: parsed.data.opinionSectionEnabled,
    homeBlocksEnabled: parsed.data.homeBlocksEnabled,
    legalLinks: parsed.data.legalLinks,
    socialLinks: parsed.data.socialLinks,
    contactInfo: parsed.data.contactInfo,
    homeSections: parsed.data.homeSections,
    heroArticleIds: parsed.data.heroArticleIds,
    seo: parsed.data.seo,
    images: {
      ...parsed.data.images,
      navbarLogo: parsed.data.images.navbarLogo || parsed.data.images.logo,
      footerLogo: parsed.data.images.footerLogo || parsed.data.images.logo,
    },
  }
}

// ─── Opinions (الآراء) ────────────────────────────────────────────────────────

export type OpinionItem = {
  id: string
  title: LocalizedCopy
  authorName: string
  authorRole: string
  imageUrl: string
  sortOrder: number
  enabled: boolean
}

export const opinionItemSchema = z.object({
  id: z.string().min(1).max(80),
  title: localizedCopySchema,
  authorName: z.string().max(120).default(''),
  authorRole: z.string().max(120).default(''),
  imageUrl: z.string().max(2000).default(''),
  sortOrder: z.number().int().default(0),
  enabled: z.boolean().default(true),
})

export const opinionsSchema = z.array(opinionItemSchema).max(50)

export function normalizeOpinions(value: unknown): OpinionItem[] {
  const parsed = opinionsSchema.safeParse(value)
  if (!parsed.success) return []
  return [...parsed.data].sort((a, b) => a.sortOrder - b.sortOrder)
}
