type JsonNode = {
  type?: unknown
  text?: unknown
  attrs?: Record<string, unknown>
  content?: unknown
  marks?: unknown
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function safeUrl(value: unknown, allowMail = false): string | null {
  if (typeof value !== 'string' || !value.trim() || value.includes('\\')) return null
  const url = value.trim()
  if (url.startsWith('/') && !url.startsWith('//')) return url
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return url
    if (allowMail && (parsed.protocol === 'mailto:' || parsed.protocol === 'tel:')) return url
  } catch {
    return null
  }
  return null
}

function renderTextStyle(attrs: Record<string, unknown>): string {
  const styles: string[] = []
  const color = attrs.color
  if (typeof color === 'string' && /^(#[\da-f]{3,8}|[a-z]{1,24})$/i.test(color)) {
    styles.push(`color:${color}`)
  }
  const fontFamily = attrs.fontFamily
  if (typeof fontFamily === 'string' && /^[\w\s,'"()-]{1,120}$/.test(fontFamily)) {
    styles.push(`font-family:${fontFamily}`)
  }
  const fontSize = attrs.fontSize
  if (typeof fontSize === 'string' && /^\d{1,3}(px|em|rem)$/.test(fontSize)) {
    styles.push(`font-size:${fontSize}`)
  }
  return styles.join(';')
}

function renderMarks(text: string, marks: unknown): string {
  if (!Array.isArray(marks)) return text
  return marks.reduce((html, rawMark) => {
    if (!rawMark || typeof rawMark !== 'object') return html
    const mark = rawMark as { type?: unknown; attrs?: Record<string, unknown> }
    switch (mark.type) {
      case 'bold':
        return `<strong>${html}</strong>`
      case 'italic':
        return `<em>${html}</em>`
      case 'underline':
        return `<u>${html}</u>`
      case 'strike':
        return `<s>${html}</s>`
      case 'code':
        return `<code>${html}</code>`
      case 'link': {
        const href = safeUrl(mark.attrs?.href, true)
        return href
          ? `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${html}</a>`
          : html
      }
      case 'textStyle': {
        const style = renderTextStyle(mark.attrs ?? {})
        return style ? `<span style="${escapeHtml(style)}">${html}</span>` : html
      }
      case 'highlight': {
        const color = mark.attrs?.color
        const style =
          typeof color === 'string' && /^(#[\da-f]{3,8}|[a-z]{1,24})$/i.test(color)
            ? `background-color:${color}`
            : 'background-color:#ffff00'
        return `<mark style="${escapeHtml(style)}">${html}</mark>`
      }
      default:
        return html
    }
  }, text)
}

function renderNode(value: unknown): string {
  if (!value || typeof value !== 'object') return ''
  const node = value as JsonNode
  const children = Array.isArray(node.content)
    ? node.content.map(renderNode).join('')
    : ''
  const attrs = node.attrs ?? {}
  const dir = attrs.dir === 'rtl' || attrs.dir === 'ltr' ? ` dir="${attrs.dir}"` : ''
  const textAlign =
    attrs.textAlign === 'left' ||
    attrs.textAlign === 'right' ||
    attrs.textAlign === 'center' ||
    attrs.textAlign === 'justify'
      ? ` style="text-align:${attrs.textAlign}"`
      : ''

  switch (node.type) {
    case 'doc':
      return children
    case 'text':
      return renderMarks(escapeHtml(typeof node.text === 'string' ? node.text : ''), node.marks)
    case 'paragraph':
      return `<p${dir}${textAlign}>${children}</p>`
    case 'heading': {
      const level = Number(attrs.level)
      const tag = Number.isInteger(level) && level >= 1 && level <= 6 ? `h${level}` : 'h2'
      return `<${tag}${dir}${textAlign}>${children}</${tag}>`
    }
    case 'blockquote':
      return `<blockquote>${children}</blockquote>`
    case 'bulletList':
      return `<ul>${children}</ul>`
    case 'orderedList': {
      const start = Number(attrs.start)
      const startAttr = Number.isInteger(start) && start > 1 ? ` start="${start}"` : ''
      return `<ol${startAttr}>${children}</ol>`
    }
    case 'listItem':
      return `<li>${children}</li>`
    case 'codeBlock':
      return `<pre><code>${children}</code></pre>`
    case 'hardBreak':
      return '<br>'
    case 'horizontalRule':
      return '<hr>'
    case 'gridLayout': {
      const cols =
        attrs.columns === '3' ||
        attrs.columns === '4' ||
        attrs.columns === '2-1' ||
        attrs.columns === '1-2'
          ? attrs.columns
          : '2'
      const templates: Record<string, string> = {
        '2': 'repeat(2, minmax(0, 1fr))',
        '3': 'repeat(3, minmax(0, 1fr))',
        '4': 'repeat(4, minmax(0, 1fr))',
        '2-1': 'minmax(0, 2fr) minmax(0, 1fr)',
        '1-2': 'minmax(0, 1fr) minmax(0, 2fr)',
      }
      const template = templates[cols] ?? templates['2']
      return `<div class="article-grid-span" style="display:block;width:100%;max-width:100%;height:auto;column-span:all;overflow:visible"><div class="article-grid-layout" data-columns="${cols}" style="display:grid;grid-template-columns:${template};gap:16px;align-items:stretch;width:100%;max-width:100%;height:auto;overflow:visible;writing-mode:horizontal-tb">${children}</div></div>`
    }
    case 'gridCell':
      return `<div class="article-grid-cell">${children}</div>`
    case 'image': {
      const src = safeUrl(attrs.src)
      if (!src) return ''
      const alt = typeof attrs.alt === 'string' ? attrs.alt : ''
      const requestedWidth = Number(attrs.widthPercent)
      const width = Number.isInteger(requestedWidth) && requestedWidth >= 25 && requestedWidth <= 100
        ? requestedWidth
        : 100
      const alignment =
        attrs.alignment === 'left' || attrs.alignment === 'right'
          ? attrs.alignment
          : 'center'
      const alignmentStyle =
        alignment === 'left'
          ? 'margin-left:0;margin-right:auto'
          : alignment === 'right'
            ? 'margin-left:auto;margin-right:0'
            : 'margin-left:auto;margin-right:auto'
      const style = `display:block;width:${width}%;max-width:100%;height:auto;${alignmentStyle}`
      return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" data-width-percent="${width}" data-image-alignment="${alignment}" style="${escapeHtml(style)}">`
    }
    case 'youtube': {
      const src = typeof attrs.src === 'string' ? attrs.src : ''
      try {
        const url = new URL(src)
        const isYoutube =
          ['youtube.com', 'www.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com']
            .includes(url.hostname)
        const videoId = url.pathname.match(/^\/embed\/([a-zA-Z0-9_-]{6,20})$/)?.[1]
        if (!isYoutube || !videoId) return ''
        const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`
        return `<div class="article-video-embed"><iframe src="${embedUrl}" title="Embedded video" loading="lazy" allowfullscreen></iframe></div>`
      } catch {
        return ''
      }
    }
    default:
      return children
  }
}

export function renderArticleContent(value: unknown): string | null {
  const html = renderNode(value).trim()
  return html || null
}
