// Inserts the "family companies / public shareholding" article with
// TipTap JSON content formatted like the dashboard rich editor output.
const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')
const { Pool } = require('pg')

const pool = new Pool({ connectionString: 'postgresql://postgres:Scob1337@localhost:5432/mal_amal_db' })
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) })

// ─── HTML renderer (port of lib/article-content.ts) ──────────────────────────
function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
function safeUrl(value) {
  if (typeof value !== 'string' || !value.trim() || value.includes('\\')) return null
  const url = value.trim()
  if (url.startsWith('/') && !url.startsWith('//')) return url
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return url
  } catch { return null }
  return null
}
function renderTextStyle(attrs) {
  const styles = []
  if (typeof attrs.color === 'string' && /^(#[\da-f]{3,8}|[a-z]{1,24})$/i.test(attrs.color)) styles.push(`color:${attrs.color}`)
  if (typeof attrs.fontSize === 'string' && /^\d{1,3}(px|em|rem)$/.test(attrs.fontSize)) styles.push(`font-size:${attrs.fontSize}`)
  return styles.join(';')
}
function renderMarks(text, marks) {
  if (!Array.isArray(marks)) return text
  return marks.reduce((html, rawMark) => {
    if (!rawMark || typeof rawMark !== 'object') return html
    const mark = rawMark
    switch (mark.type) {
      case 'bold': return `<strong>${html}</strong>`
      case 'italic': return `<em>${html}</em>`
      case 'underline': return `<u>${html}</u>`
      case 'strike': return `<s>${html}</s>`
      case 'code': return `<code>${html}</code>`
      case 'link': {
        const href = safeUrl(mark.attrs && mark.attrs.href)
        return href ? `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${html}</a>` : html
      }
      case 'textStyle': {
        const style = renderTextStyle(mark.attrs || {})
        return style ? `<span style="${escapeHtml(style)}">${html}</span>` : html
      }
      case 'highlight': return `<mark>${html}</mark>`
      default: return html
    }
  }, text)
}
function renderNode(value) {
  if (!value || typeof value !== 'object') return ''
  const node = value
  const children = Array.isArray(node.content) ? node.content.map(renderNode).join('') : ''
  const attrs = node.attrs || {}
  const dir = attrs.dir === 'rtl' || attrs.dir === 'ltr' ? ` dir="${attrs.dir}"` : ''
  const textAlign = ['left', 'right', 'center', 'justify'].includes(attrs.textAlign) ? ` style="text-align:${attrs.textAlign}"` : ''
  switch (node.type) {
    case 'doc': return children
    case 'text': return renderMarks(escapeHtml(typeof node.text === 'string' ? node.text : ''), node.marks)
    case 'paragraph': return `<p${dir}${textAlign}>${children}</p>`
    case 'heading': {
      const level = Number(attrs.level)
      const tag = Number.isInteger(level) && level >= 1 && level <= 6 ? `h${level}` : 'h2'
      return `<${tag}${dir}${textAlign}>${children}</${tag}>`
    }
    case 'blockquote': return `<blockquote>${children}</blockquote>`
    case 'bulletList': return `<ul>${children}</ul>`
    case 'orderedList': return `<ol>${children}</ol>`
    case 'listItem': return `<li>${children}</li>`
    case 'horizontalRule': return '<hr>'
    default: return children
  }
}
function renderArticleContent(value) {
  const html = renderNode(value).trim()
  return html || null
}

// ─── TipTap helpers (same marks/attrs the editor produces) ───────────────────
const RED = '#b20f3a'
const LEAD_COLOR = '#45504e'
const QUOTE_COLOR = '#182b2c'

const t = (text, marks) => (marks ? { type: 'text', text, marks } : { type: 'text', text })
const p = (...content) => ({ type: 'paragraph', content })
const redHeading = (text) => ({
  type: 'heading',
  attrs: { level: 2 },
  content: [t(text, [{ type: 'textStyle', attrs: { color: RED } }])],
})
const lead = (text) =>
  p(t(text, [{ type: 'textStyle', attrs: { fontSize: '20px', color: LEAD_COLOR } }]))
const quote = (text) => ({
  type: 'blockquote',
  content: [
    {
      type: 'paragraph',
      attrs: { textAlign: 'center' },
      content: [t(text, [{ type: 'textStyle', attrs: { fontSize: '20px', color: QUOTE_COLOR } }])],
    },
  ],
})

const content = {
  type: 'doc',
  content: [
    lead('تحاول كثير من إدارات المؤتمرات وتسويق الأفكار الجديدة، وترسيخ المفاهيم الإدارية والتسويقية والعلاقات المتبادلة في مجالات عديدة، أن تبرز من خلال أعمالها.. عبر إعطاء المجتمع أو المديرين.. ورؤساء الشركات.. والعاملين في الشركات الخاصة.. جرعات قد تفيد البعض في الخروج بفائدة لشركة.. أو مؤسسة.. أو علاقات عامة.'),
    p(t('من ضمن هذه الأعمال الترويجية التي تقوم بها هذه المؤسسات الربحية.. تناول مشاكل الشركات العائلية ومحاولة علاجها وإنارة طريق استمرارها.. وإشاعة التواد بين أفراد العائلة المالكين للشركة..')),
    p(t('وقد كتبت كثيراً في هذا المجال.. وألقيت محاضرات في كثير من المدن العربية..')),
    p(t('كل تلك الاجتماعات والمؤتمرات والدعوات لها.. والمتحدثون فيها لا يمارسون العمل الاقتصادي أو التجاري.. وهناك فرق بين الممارسة والتنظير..')),
    redHeading('الحل الموفق والناجح'),
    p(t('في رأيي الشخصي أن هذه اللقاءات لا تنفع من اشترك فيها.. ولا تفيد من استمع إليها..')),
    quote('لذا.. فإني أؤكد أن الحل الموفق والناجح للمؤسسات والشركات العائلية هو الشركة المساهمة العامة المتداولة..'),
    p(t('وعليهم أن يحولوا شركاتهم قبل فوات الأوان وقبل أن تدب الخلافات وتبدد الشركة..')),
    p(t('والمؤسس عليه أن يكرس وقته لاستمرار شركته التي بناها بعزيمة وقوة ومبادئ وقدرة إدارية..')),
    p(t('ومن أهم ما تنتجه الشركات المساهمة للشركات العائلية.. التواد والتراحم بين أفرادها.. وإبقاء الروح العائلية تسودها المحبة..')),
    redHeading('شركات وسيطة انتقالية'),
    p(t('إن الشركات ذات المسؤولية المحدودة والتضامنية والتوصية البسيطة التي تتكون منها الشركات العائلية.. هي شركات وسيطة.. وانتقالية.. ولا يمكن أن تكون شركات تعمر مدداً طويلة وتبقى..')),
    p(t('كما أنها تُحل وتصفى عند انتكاسها.. أو وفاة مؤسسها.. أو أحد عناصر إدارته الفاعلين.. أو خلافات شركائها..')),
    redHeading('تحديات الاستمرار'),
    p(t('الشركات العائلية.. يطغى على أفرادها حب الذات.. والبعد الثقافي.. واختلاف وجهات النظر.. وتباين الأفكار.. وطرق التنفيذ.. وبعض النساء مسببات.. تجعل الاستمرار أمراً غير منطقي..')),
    p(t('آمل أن يفكر المؤسس في دعاء من ورثوه..')),
    { type: 'horizontalRule' },
    p(t('أحمد حسن فتيحي', [{ type: 'bold' }])),
    p(t('مقال سابق/ متجدد', [{ type: 'textStyle', attrs: { color: LEAD_COLOR } }])),
  ],
}

const TITLE = 'شركات عائلية مساهمة..'
const SLUG = 'family-companies-public-shareholding'
const EXCERPT =
  'في رأيي الشخصي أن هذه اللقاءات لا تنفع من اشترك فيها.. ولا تفيد من استمع إليها.. لذا.. فإني أؤكد أن الحل الموفق والناجح للمؤسسات والشركات العائلية هو الشركة المساهمة العامة المتداولة..'

async function ensureAuthor() {
  const existing = await prisma.author.findFirst({
    where: {
      OR: [
        { slug: 'ahmed-hassan-fitaihi' },
        { translations: { some: { name: { contains: 'فتيحي' } } } },
      ],
    },
  })
  if (existing) return existing

  return prisma.author.create({
    data: {
      slug: 'ahmed-hassan-fitaihi',
      isActive: true,
      translations: {
        create: [
          {
            locale: 'ar',
            name: 'أحمد حسن فتيحي',
            title: 'كاتب ومحلل اقتصادي',
            bio: 'رجل أعمال وكاتب اقتصادي سعودي مهتم بقضايا الشركات العائلية والحوكمة والتحول إلى شركات مساهمة عامة.',
          },
          {
            locale: 'en',
            name: 'Ahmed Hassan Fitaihi',
            title: 'Economic Writer & Analyst',
            bio: 'Saudi businessman and economic writer focusing on family businesses, governance, and public shareholding transformation.',
          },
        ],
      },
    },
  })
}

async function main() {
  const user = await prisma.user.findFirst({ orderBy: { createdAt: 'asc' } })
  if (!user) throw new Error('No user found to own the article')

  const author = await ensureAuthor()
  const category = await prisma.category.findUnique({ where: { slug: 'companies' } })
  const now = new Date()
  const contentHtml = renderArticleContent(content)

  const existing = await prisma.articleTranslation.findFirst({
    where: { slug: SLUG, locale: 'ar' },
  })

  if (existing) {
    await prisma.article.update({
      where: { id: existing.articleId },
      data: {
        status: 'PUBLISHED',
        isFeatured: true,
        readingTime: 3,
        publishedAt: now,
        authorId: author.id,
        translations: {
          update: {
            where: { id: existing.id },
            data: {
              title: TITLE,
              excerpt: EXCERPT,
              content,
              contentHtml,
              status: 'PUBLISHED',
              publishedAt: now,
            },
          },
        },
      },
    })
    console.log('Updated article:', existing.articleId)
    console.log('Author attached:', author.id)
    console.log('Category:', category ? category.slug : 'none')
    return
  }

  const article = await prisma.article.create({
    data: {
      status: 'PUBLISHED',
      isFeatured: true,
      readingTime: 3,
      publishedAt: now,
      userId: user.id,
      authorId: author.id,
      translations: {
        create: {
          locale: 'ar',
          title: TITLE,
          slug: SLUG,
          excerpt: EXCERPT,
          content,
          contentHtml,
          status: 'PUBLISHED',
          publishedAt: now,
        },
      },
      ...(category ? { categories: { create: { categoryId: category.id } } } : {}),
    },
  })

  console.log('Created article:', article.id)
  console.log('Author attached:', author.id)
  console.log('Category attached:', category ? category.slug : 'none')
}

main().finally(async () => { await prisma.$disconnect(); await pool.end() })
