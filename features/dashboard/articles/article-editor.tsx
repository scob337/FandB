'use client'
// TipTap Article Editor — full featured
import { useMemo, useRef, useState } from 'react'
import type { EditorView } from '@tiptap/pm/view'
import { Node } from '@tiptap/core'
import { toast } from '@/lib/toast'
import {
  useEditor,
  useEditorState,
  EditorContent,
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type Editor,
  type JSONContent,
  type NodeViewProps,
} from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import TextAlign from '@tiptap/extension-text-align'
import Placeholder from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'
import Youtube from '@tiptap/extension-youtube'
import { TextStyle, FontFamily, FontSize } from '@tiptap/extension-text-style'
import Color from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import Underline from '@tiptap/extension-underline'
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Quote,
  Minus,
  Link as LinkIcon,
  Image as ImageIcon,
  Video as VideoIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Heading1,
  Heading2,
  Heading3,
  Undo,
  Redo,
  Code2,
  Palette,
  Highlighter,
  LayoutGrid,
  Trash2,
  Type,
  Ungroup,
} from 'lucide-react'


type ArticleEditorProps = {
  content: unknown
  locale: 'ar' | 'en'
  onChange: (content: unknown) => void
  editable?: boolean
}

type ImageAlignment = 'left' | 'center' | 'right'

function getImageWidth(value: unknown): number {
  const width = Number(value)
  return Number.isInteger(width) && width >= 25 && width <= 100 ? width : 100
}

function getImageAlignment(value: unknown): ImageAlignment {
  return value === 'left' || value === 'right' ? value : 'center'
}

function ArticleImageView({ node, updateAttributes, selected, editor }: NodeViewProps) {
  const width = getImageWidth(node.attrs.widthPercent)
  const alignment = getImageAlignment(node.attrs.alignment)
  const [resizeWidth, setResizeWidth] = useState<number | null>(null)
  const displayedWidth = resizeWidth ?? width
  const frameAlignment =
    alignment === 'left'
      ? { marginLeft: 0, marginRight: 'auto' }
      : alignment === 'right'
        ? { marginLeft: 'auto', marginRight: 0 }
        : { marginLeft: 'auto', marginRight: 'auto' }

  const startResize = (event: React.PointerEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.stopPropagation()

    const wrapper = event.currentTarget.closest('.article-image-node')
    if (!(wrapper instanceof HTMLElement) || wrapper.clientWidth === 0) return

    const pointerId = event.pointerId
    const startX = event.clientX
    const wrapperWidth = wrapper.clientWidth
    const isRtl = getComputedStyle(wrapper).direction === 'rtl'
    let nextWidth = width

    const stopResizing = () => {
      window.removeEventListener('pointermove', resize)
      window.removeEventListener('pointerup', stopResizing)
      window.removeEventListener('pointercancel', stopResizing)
      if (nextWidth !== width) updateAttributes({ widthPercent: nextWidth })
      setResizeWidth(null)
    }

    const resize = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) return
      moveEvent.preventDefault()
      const direction = isRtl ? -1 : 1
      const delta = Math.round((((moveEvent.clientX - startX) * direction) / wrapperWidth * 100) / 5) * 5
      nextWidth = getImageWidth(Math.min(100, Math.max(25, width + delta)))
      setResizeWidth(nextWidth)
    }

    window.addEventListener('pointermove', resize, { passive: false })
    window.addEventListener('pointerup', stopResizing, { once: true })
    window.addEventListener('pointercancel', stopResizing, { once: true })
  }

  return (
    <NodeViewWrapper className="article-image-node">
      <span className="article-image-frame" style={{ ...frameAlignment, width: `${displayedWidth}%` }}>
        <img
          src={typeof node.attrs.src === 'string' ? node.attrs.src : ''}
          alt={typeof node.attrs.alt === 'string' ? node.attrs.alt : ''}
          draggable={false}
        />
        {selected && editor.isEditable && (
          <button
            type="button"
            className="article-image-resize-handle"
            aria-label="اسحب لتغيير حجم الصورة"
            title="اسحب لتغيير حجم الصورة"
            onPointerDown={startResize}
          />
        )}
      </span>
    </NodeViewWrapper>
  )
}

const ArticleImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      widthPercent: {
        default: 100,
        parseHTML: (element) => getImageWidth(element.getAttribute('data-width-percent')),
        renderHTML: (attributes) => ({
          'data-width-percent': getImageWidth(attributes.widthPercent),
          style: `display:block;width:${getImageWidth(attributes.widthPercent)}%;max-width:100%;height:auto`,
        }),
      },
      alignment: {
        default: 'center',
        parseHTML: (element) => getImageAlignment(element.getAttribute('data-image-alignment')),
        renderHTML: (attributes) => {
          const alignment = getImageAlignment(attributes.alignment)
          return {
            'data-image-alignment': alignment,
            style:
              alignment === 'left'
                ? 'margin-left:0;margin-right:auto'
                : alignment === 'right'
                  ? 'margin-left:auto;margin-right:0'
                  : 'margin-left:auto;margin-right:auto',
          }
        },
      },
    }
  },
  addNodeView() {
    return ReactNodeViewRenderer(ArticleImageView)
  },
})

function hasEditorContent(value: unknown): value is JSONContent {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    value.type === 'doc' &&
    'content' in value &&
    Array.isArray(value.content) &&
    value.content.length > 0
  )
}

const FONT_SIZE_OPTIONS = [12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 48] as const

const FONT_ARABIC = 'var(--font-arabic), sans-serif'

const FONT_FAMILY_OPTIONS = [
  { value: FONT_ARABIC, label: 'Alexandria' },
  { value: 'Amiri, serif', label: 'Amiri' },
  { value: 'Cairo, sans-serif', label: 'Cairo' },
  { value: 'Tajawal, sans-serif', label: 'Tajawal' },
  { value: '"Noto Kufi Arabic", sans-serif', label: 'Noto Kufi' },
  { value: 'Almarai, sans-serif', label: 'Almarai' },
  { value: '"El Messiri", serif', label: 'El Messiri' },
  { value: 'var(--font-english), sans-serif', label: 'Poppins' },
  { value: 'var(--font-dashboard), sans-serif', label: 'IBM Plex' },
  { value: 'Georgia, serif', label: 'Serif' },
  { value: 'Arial, sans-serif', label: 'Sans' },
  { value: 'Consolas, monospace', label: 'Mono' },
] as const

const GRID_PRESETS = [
  { id: '2', labelAr: 'عمودان (50 / 50)', labelEn: '2 Cols (50/50)', count: 2 },
  { id: '3', labelAr: '3 أعمدة', labelEn: '3 Cols', count: 3 },
  { id: '4', labelAr: '4 أعمدة', labelEn: '4 Cols', count: 4 },
  { id: '2-1', labelAr: '2 : 1', labelEn: '2 : 1', count: 2 },
  { id: '1-2', labelAr: '1 : 2', labelEn: '1 : 2', count: 2 },
] as const

type GridPresetId = (typeof GRID_PRESETS)[number]['id']

function getGridColumns(value: unknown): GridPresetId {
  return value === '3' || value === '4' || value === '2-1' || value === '1-2' ? value : '2'
}

function GridLayoutView({ node, updateAttributes, deleteNode, getPos, editor }: NodeViewProps) {
  const columns = getGridColumns(node.attrs.columns)
  const isEditable = editor.isEditable

  const changeColumns = (presetId: GridPresetId, targetCount: number) => {
    updateAttributes({ columns: presetId })
    const currentCount = node.childCount
    const pos = typeof getPos === 'function' ? getPos() : undefined
    if (pos === undefined) return

    if (targetCount > currentCount) {
      // Append empty cells to match the new column count
      const insertAt = pos + node.nodeSize - 1
      const cells = Array.from({ length: targetCount - currentCount }, () => ({
        type: 'gridCell',
        content: [{ type: 'paragraph' }],
      }))
      editor.chain().focus().insertContentAt(insertAt, cells).run()
    } else if (targetCount < currentCount) {
      // Remove trailing empty cells when shrinking (e.g. 4 -> 2)
      for (let i = currentCount; i > targetCount; i--) {
        const lastChild = node.lastChild
        if (!lastChild || lastChild.textContent.trim() !== '' || lastChild.childCount > 1) break
        const from = pos + node.nodeSize - 1 - lastChild.nodeSize
        const to = pos + node.nodeSize - 1
        editor.chain().focus().deleteRange({ from, to }).run()
      }
    }
  }

  const unwrapGrid = () => {
    const pos = typeof getPos === 'function' ? getPos() : undefined
    if (pos === undefined) return
    const blocks: JSONContent[] = []
    node.forEach((cell) => {
      cell.forEach((child) => {
        blocks.push(child.toJSON() as JSONContent)
      })
    })
    editor
      .chain()
      .focus()
      .insertContentAt({ from: pos, to: pos + node.nodeSize }, blocks)
      .run()
  }

  return (
    <NodeViewWrapper className="editor-grid-node my-2 rounded-radius-8px border border-tone-d9d7d0 bg-tone-faf9f6 p-2">
      {isEditable && (
        <button
          type="button"
          className="editor-grid-delete-fab"
          contentEditable={false}
          onClick={deleteNode}
          title="حذف الشبكة"
          aria-label="حذف الشبكة"
        >
          <Trash2 size={13} />
        </button>
      )}
      <div className="editor-grid-cells-stage">
        {isEditable && (
          <div className="editor-grid-controls" contentEditable={false}>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-11 font-bold text-tone-56615f me-1">
              <LayoutGrid size={13} />
              تقسيم الشبكة:
            </span>
            {GRID_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => changeColumns(preset.id, preset.count)}
                className={`px-2 py-1 text-11 font-semibold rounded-radius-4px border cursor-pointer transition-[all_0.12s] ${
                  columns === preset.id
                    ? 'bg-tone-182b2c text-white border-tone-182b2c'
                    : 'bg-white text-tone-56615f border-tone-d9d7d0 hover:border-tone-b20f3a hover:text-tone-b20f3a'
                }`}
              >
                {preset.labelAr}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={unwrapGrid}
            title="فك الشبكة مع الإبقاء على المحتوى"
            className="inline-flex items-center gap-1 px-2 py-1 text-11 font-semibold rounded-radius-4px border border-tone-d9d7d0 bg-white text-tone-182b2c hover:bg-tone-f0ede6 cursor-pointer"
          >
            <Ungroup size={12} />
            فك الشبكة
          </button>
          <button
            type="button"
            onClick={deleteNode}
            title="حذف الشبكة بالكامل"
            className="inline-flex items-center gap-1 px-2 py-1 text-11 font-semibold rounded-radius-4px border border-tone-d9d7d0 bg-white text-tone-81201a hover:bg-tone-fde8e6 cursor-pointer"
          >
            <Trash2 size={12} />
            حذف الكل
          </button>
          </div>
        )}
        <NodeViewContent
          className={`article-grid-layout editor-grid-cells grid-cols-${columns}`}
          data-columns={columns}
        />
      </div>
    </NodeViewWrapper>
  )
}

function GridCellView({ node, editor, getPos }: NodeViewProps) {
  const isEditable = editor.isEditable

  const insertBlock = (type: ArticleBlockType) => {
    const pos = typeof getPos === 'function' ? getPos() : undefined
    if (pos === undefined) return
    const end = pos + node.nodeSize - 1
    if (type === 'image') {
      insertCellImage(editor, end)
      return
    }
    const block = getMagazineBlockContent(type)
    if (block) editor.chain().focus().insertContentAt(end, block).run()
  }

  const cellBlocks = magazineBlocks.filter((block) => block.type !== 'grid')

  return (
    <NodeViewWrapper className="article-grid-cell editor-grid-cell-node">
      {isEditable && (
        <div className="grid-cell-palette" contentEditable={false}>
          {cellBlocks.map((block) => (
            <button
              key={block.type}
              type="button"
              className="grid-cell-palette-item"
              title={block.label}
              aria-label={block.label}
              data-label={block.label}
              draggable
              onClick={() => insertBlock(block.type)}
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = 'copy'
                event.dataTransfer.setData(ARTICLE_BLOCK_MIME, block.type)
                event.dataTransfer.setData('text/plain', '')
              }}
            >
              <span aria-hidden="true">{block.icon}</span>
            </button>
          ))}
        </div>
      )}
      <NodeViewContent />
    </NodeViewWrapper>
  )
}

const GridCell = Node.create({
  name: 'gridCell',
  content: 'block+',
  isolating: true,
  renderHTML() {
    return ['div', { 'data-type': 'grid-cell', class: 'article-grid-cell' }, 0]
  },
  addNodeView() {
    return ReactNodeViewRenderer(GridCellView)
  },
})

const GridLayout = Node.create({
  name: 'gridLayout',
  group: 'block',
  content: 'gridCell+',
  isolating: true,
  addAttributes() {
    return {
      columns: {
        default: '2',
        parseHTML: (element) => getGridColumns(element.getAttribute('data-columns')),
        renderHTML: (attributes) => ({
          'data-columns': getGridColumns(attributes.columns),
          class: 'article-grid-layout',
        }),
      },
    }
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', HTMLAttributes, 0]
  },
  addNodeView() {
    return ReactNodeViewRenderer(GridLayoutView)
  },
})

const EMPTY_EDITOR_DOCUMENT: JSONContent = { type: 'doc', content: [{ type: 'paragraph' }] }

const ARTICLE_BLOCK_MIME = 'application/x-money-bag-article-block'
const ARTICLE_BLOCK_TYPES = [
  'paragraph',
  'redHeading',
  'subheading',
  'lead',
  'caption',
  'quote',
  'divider',
  'image',
  'grid',
] as const
type ArticleBlockType = (typeof ARTICLE_BLOCK_TYPES)[number]

const magazineBlocks: Array<{
  type: ArticleBlockType
  label: string
  englishLabel: string
  icon: React.ReactNode
}> = [
  { type: 'paragraph', label: 'نص عادي', englishLabel: 'Paragraph', icon: <AlignLeft size={15} /> },
  { type: 'redHeading', label: 'عنوان أحمر', englishLabel: 'Red heading', icon: <Heading2 size={15} /> },
  { type: 'subheading', label: 'عنوان فرعي', englishLabel: 'Subheading', icon: <Heading3 size={15} /> },
  { type: 'lead', label: 'مقدمة بارزة', englishLabel: 'Lead paragraph', icon: <AlignLeft size={15} /> },
  { type: 'caption', label: 'تعليق / كابشن', englishLabel: 'Caption', icon: <Type size={15} /> },
  { type: 'quote', label: 'اقتباس', englishLabel: 'Pull quote', icon: <Quote size={15} /> },
  { type: 'grid', label: 'شبكة تقسيم', englishLabel: 'Grid layout', icon: <LayoutGrid size={15} /> },
  { type: 'image', label: 'صورة', englishLabel: 'Image', icon: <ImageIcon size={15} /> },
  { type: 'divider', label: 'فاصل', englishLabel: 'Divider', icon: <Minus size={15} /> },
]

function buildGridContent(columns: 2 | 3 | 4): JSONContent {
  return {
    type: 'gridLayout',
    attrs: { columns: String(columns) },
    content: Array.from({ length: columns }, () => ({
      type: 'gridCell',
      content: [{ type: 'paragraph' }],
    })),
  }
}

function getMagazineBlockContent(type: ArticleBlockType): JSONContent | null {
  switch (type) {
    case 'paragraph':
      return { type: 'paragraph' }
    case 'redHeading':
      return {
        type: 'heading',
        attrs: { level: 2 },
      }
    case 'subheading':
      return {
        type: 'heading',
        attrs: { level: 3 },
      }
    case 'caption':
      return { type: 'paragraph' }
    case 'lead':
      return { type: 'paragraph' }
    case 'quote':
      return {
        type: 'blockquote',
        content: [{
          type: 'paragraph',
          attrs: { textAlign: 'center' },
        }],
      }
    case 'grid':
      return buildGridContent(2)
    case 'divider':
      return { type: 'horizontalRule' }
    case 'image':
      return null
  }
}

function isArticleBlockType(value: string): value is ArticleBlockType {
  return ARTICLE_BLOCK_TYPES.some((type) => type === value)
}

async function uploadArticleImage(file: File): Promise<string | null> {
  const form = new FormData()
  form.set('file', file)
  form.set('altText', file.name)
  try {
    const response = await fetch('/api/v1/dashboard/upload', { method: 'POST', body: form })
    const body = await response.json().catch(() => null)
    if (!response.ok || !body?.data?.url) {
      throw new Error(body?.error?.message || 'تعذر رفع الصورة')
    }
    return body.data.url as string
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'تعذر رفع الصورة')
    return null
  }
}

function pickArticleImage(onPicked: (file: File) => void) {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = () => {
    const file = input.files?.[0]
    if (file) onPicked(file)
  }
  input.click()
}

function openImagePicker(editor: Editor) {
  pickArticleImage(async (file) => {
    const url = await uploadArticleImage(file)
    if (url) editor.chain().focus().setImage({ src: url, alt: file.name }).run()
  })
}

function insertCellImage(editor: Editor, pos: number) {
  pickArticleImage(async (file) => {
    const url = await uploadArticleImage(file)
    if (url) {
      editor
        .chain()
        .focus()
        .insertContentAt(pos, { type: 'image', attrs: { src: url, alt: file.name } })
        .run()
    }
  })
}

function insertBlockAtPosition(
  editor: Editor,
  type: ArticleBlockType,
  clientX: number,
  clientY: number,
) {
  const coordsPos = editor.view.posAtCoords({ left: clientX, top: clientY })?.pos

  let insertPos = editor.state.doc.content.size
  if (coordsPos !== undefined) {
    const resolved = editor.state.doc.resolve(coordsPos)
    let gridCellDepth = -1
    for (let d = resolved.depth; d >= 1; d--) {
      if (resolved.node(d).type.name === 'gridCell') {
        gridCellDepth = d
        break
      }
    }
    if (gridCellDepth !== -1) {
      // Drop inside the targeted grid cell (after the block inside that cell, or at cell end)
      insertPos =
        resolved.depth > gridCellDepth
          ? resolved.after(gridCellDepth + 1)
          : resolved.end(gridCellDepth)
    } else {
      insertPos = resolved.depth >= 1 ? resolved.after(1) : coordsPos
    }
  }

  if (type === 'image') {
    editor.chain().focus().setTextSelection(Math.min(insertPos, editor.state.doc.content.size)).run()
    openImagePicker(editor)
    return
  }

  const blockContent = getMagazineBlockContent(type)
  if (!blockContent) return

  editor
    .chain()
    .focus()
    .insertContentAt(Math.min(insertPos, editor.state.doc.content.size), blockContent)
    .run()
}

function ToolbarButton({
  onClick,
  active,
  disabled,
  title,
  dragMime,
  children,
}: {
  onClick: () => void
  active?: boolean
  disabled?: boolean
  title: string
  dragMime?: ArticleBlockType
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-pressed={active ? true : undefined}
      draggable={dragMime ? true : undefined}
      onDragStart={
        dragMime
          ? (event) => {
              event.dataTransfer.effectAllowed = 'copy'
              event.dataTransfer.setData(ARTICLE_BLOCK_MIME, dragMime)
              event.dataTransfer.setData('text/plain', '')
            }
          : undefined
      }
      className={`editor-toolbar-btn inline-flex items-center justify-center min-w-[30px] h-[30px] px-1.5 border-0 rounded-radius-4px bg-transparent text-tone-56615f text-xs font-semibold whitespace-nowrap cursor-pointer transition-[background_0.12s,_color_0.12s] hover:bg-tone-e8e6e0 hover:text-tone-182b2c disabled:opacity-[0.35] disabled:cursor-not-allowed ${active ? 'editor-toolbar-btn-active' : ''}`}
    >
      {children}
    </button>
  )
}

function Toolbar({
  editor,
  defaultDirection,
  isArabic,
}: {
  editor: Editor
  defaultDirection: 'rtl' | 'ltr'
  isArabic: boolean
}) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const imageAttrs = e.getAttributes('image')
      const textStyleAttrs = e.getAttributes('textStyle')
      const activeBlock = e.isActive('heading') ? 'heading' : 'paragraph'
      const blockDirection = e.getAttributes(activeBlock).dir
      return {
        imageSelected: e.isActive('image'),
        imageAlignment: getImageAlignment(imageAttrs.alignment),
        isH1: e.isActive('heading', { level: 1 }),
        isH2: e.isActive('heading', { level: 2 }),
        isH3: e.isActive('heading', { level: 3 }),
        isRedHeading:
          e.isActive('heading', { level: 2 }) && textStyleAttrs.color === '#b20f3a',
        isLead:
          !e.isActive('heading') &&
          !e.isActive('blockquote') &&
          textStyleAttrs.fontSize === '20px',
        isCaption:
          !e.isActive('heading') &&
          !e.isActive('blockquote') &&
          textStyleAttrs.fontSize === '14px',
        isBold: e.isActive('bold'),
        isItalic: e.isActive('italic'),
        isUnderline: e.isActive('underline'),
        isStrike: e.isActive('strike'),
        isCode: e.isActive('code'),
        isCodeBlock: e.isActive('codeBlock'),
        isBulletList: e.isActive('bulletList'),
        isOrderedList: e.isActive('orderedList'),
        isBlockquote: e.isActive('blockquote'),
        isHighlight: e.isActive('highlight'),
        highlightColor:
          typeof e.getAttributes('highlight').color === 'string'
            ? (e.getAttributes('highlight').color as string)
            : '#fef3d1',
        isLink: e.isActive('link'),
        alignLeft: e.isActive({ textAlign: 'left' }),
        alignCenter: e.isActive({ textAlign: 'center' }),
        alignRight: e.isActive({ textAlign: 'right' }),
        fontSize: typeof textStyleAttrs.fontSize === 'string' ? textStyleAttrs.fontSize : '',
        fontFamily: typeof textStyleAttrs.fontFamily === 'string' ? textStyleAttrs.fontFamily : '',
        color:
          typeof textStyleAttrs.color === 'string' && /^#[\da-f]{6}$/i.test(textStyleAttrs.color)
            ? textStyleAttrs.color
            : '#192324',
        activeDirection:
          blockDirection === 'rtl' || blockDirection === 'ltr'
            ? (blockDirection as 'rtl' | 'ltr')
            : defaultDirection,
        canUndo: e.can().undo(),
        canRedo: e.can().redo(),
      }
    },
  })

  const setDirection = (direction: 'rtl' | 'ltr') => {
    editor.chain().focus().setTextDirection(direction).run()
  }

  const applyHeading = (level: 1 | 2 | 3, size: string) => {
    if (editor.isActive('heading', { level })) {
      editor.chain().focus().setParagraph().run()
    } else {
      editor
        .chain()
        .focus()
        .setHeading({ level })
        .setFontFamily(FONT_ARABIC)
        .setFontSize(size)
        .run()
    }
  }

  const toggleRedHeading = () => {
    if (state.isRedHeading) {
      editor.chain().focus().setParagraph().unsetColor().run()
    } else {
      editor
        .chain()
        .focus()
        .setHeading({ level: 2 })
        .setColor('#b20f3a')
        .setFontFamily(FONT_ARABIC)
        .setFontSize('30px')
        .run()
    }
  }

  const toggleLead = () => {
    if (state.isLead) {
      editor.chain().focus().unsetFontSize().unsetColor().run()
    } else {
      editor.chain().focus().setParagraph().setFontSize('20px').setColor('#45504e').setFontFamily(FONT_ARABIC).run()
    }
  }

  const togglePullQuote = () => {
    if (state.isBlockquote) {
      editor.chain().focus().toggleBlockquote().unsetFontSize().unsetColor().unsetTextAlign().run()
    } else {
      editor.chain().focus().toggleBlockquote().setFontSize('20px').setColor('#182b2c').setFontFamily(FONT_ARABIC).setTextAlign('center').run()
    }
  }

  const toggleCaption = () => {
    if (state.isCaption) {
      editor.chain().focus().unsetFontSize().unsetColor().run()
    } else {
      editor.chain().focus().setParagraph().setFontSize('14px').setColor('#7c8580').setFontFamily(FONT_ARABIC).run()
    }
  }

  const [gridPickerOpen, setGridPickerOpen] = useState(false)
  const [fontPickerOpen, setFontPickerOpen] = useState(false)
  const [fontHighlight, setFontHighlight] = useState(0)
  const [sizePickerOpen, setSizePickerOpen] = useState(false)
  const [sizeHighlight, setSizeHighlight] = useState(0)

  const fontMenuOptions = useMemo(
    () => [
      { value: '', label: isArabic ? 'الخط الافتراضي' : 'Default font' },
      ...FONT_FAMILY_OPTIONS,
    ],
    [isArabic],
  )

  const sizeMenuOptions = useMemo(
    () => [
      { value: '', label: isArabic ? 'الحجم الافتراضي' : 'Default size' },
      ...FONT_SIZE_OPTIONS.map((size) => ({ value: `${size}px`, label: `${size}px` })),
    ],
    [isArabic],
  )

  const previewFontOption = (value: string) => {
    const chain = editor.chain()
    if (value) chain.setFontFamily(value)
    else chain.unsetFontFamily()
    chain.run()
  }

  const applyFontOption = (value: string) => {
    const chain = editor.chain().focus()
    if (value) chain.setFontFamily(value)
    else chain.unsetFontFamily()
    chain.run()
  }

  const previewSizeOption = (value: string) => {
    const chain = editor.chain()
    if (value) chain.setFontSize(value)
    else chain.unsetFontSize()
    chain.run()
  }

  const applySizeOption = (value: string) => {
    const chain = editor.chain().focus()
    if (value) chain.setFontSize(value)
    else chain.unsetFontSize()
    chain.run()
  }

  const currentFontLabel =
    FONT_FAMILY_OPTIONS.find((font) => font.value === state.fontFamily)?.label ??
    (isArabic ? 'الخط' : 'Font')

  const currentSizeLabel =
    sizeMenuOptions.find((option) => option.value === state.fontSize)?.label ??
    (isArabic ? 'الحجم' : 'Size')

  const insertGrid = (columns: 2 | 3 | 4) => {
    setGridPickerOpen(false)
    editor.chain().focus().insertContent(buildGridContent(columns)).run()
  }

  const addLink = () => {
    const previousUrl = editor.getAttributes('link').href as string | undefined
    const url = window.prompt('URL', previousUrl ?? '')
    if (url === null) return
    if (url.trim()) {
      editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run()
    } else {
      editor.chain().focus().unsetLink().run()
    }
  }

  const addYoutube = () => {
    const url = window.prompt('YouTube URL')
    if (url?.trim()) editor.commands.setYoutubeVideo({ src: url.trim() })
  }

  return (
    <div className="editor-toolbar relative z-10 flex flex-wrap border-b border-tone-e8e6e0 items-center backdrop-blur-[8px]" role="toolbar" aria-label={isArabic ? 'تنسيق المقال' : 'Article formatting'}>
      <div className="toolbar-group flex gap-px">
        <ToolbarButton title="Heading 1" onClick={() => applyHeading(1, '36px')} active={state.isH1}>
          <Heading1 size={15} />
        </ToolbarButton>
        <ToolbarButton title="Heading 2" onClick={() => applyHeading(2, '28px')} active={state.isH2}>
          <Heading2 size={15} />
        </ToolbarButton>
        <ToolbarButton title="Heading 3" onClick={() => applyHeading(3, '22px')} active={state.isH3}>
          <Heading3 size={15} />
        </ToolbarButton>
      </div>
      <div className="toolbar-sep w-px my-scale-2px-a0179b mx-1 bg-tone-d9d7d0 self-stretch" />
      <div className="toolbar-group flex gap-px">
        <ToolbarButton
          title={isArabic ? 'عنوان تحريري أحمر' : 'Red editorial heading'}
          onClick={toggleRedHeading}
          active={state.isRedHeading}
        >
          {isArabic ? 'عنوان أحمر' : 'Red heading'}
        </ToolbarButton>
        <ToolbarButton
          title={isArabic ? 'مقدمة بارزة' : 'Magazine lead paragraph'}
          onClick={toggleLead}
          active={state.isLead}
        >
          {isArabic ? 'مقدمة' : 'Lead'}
        </ToolbarButton>
        <ToolbarButton
          title={isArabic ? 'اقتباس بارز' : 'Pull quote'}
          onClick={togglePullQuote}
          active={state.isBlockquote}
        >
          {isArabic ? 'اقتباس' : 'Quote'}
        </ToolbarButton>
        <ToolbarButton
          title={isArabic ? 'تعليق / كابشن صورة' : 'Caption / image credit'}
          onClick={toggleCaption}
          active={state.isCaption}
        >
          {isArabic ? 'كابشن' : 'Caption'}
        </ToolbarButton>
      </div>
      <div className="toolbar-sep w-px my-scale-2px-a0179b mx-1 bg-tone-d9d7d0 self-stretch" />
      <div className="toolbar-group flex gap-px">
        <ToolbarButton title="Bold" onClick={() => editor.chain().focus().toggleBold().run()} active={state.isBold}>
          <Bold size={15} />
        </ToolbarButton>
        <ToolbarButton title="Italic" onClick={() => editor.chain().focus().toggleItalic().run()} active={state.isItalic}>
          <Italic size={15} />
        </ToolbarButton>
        <ToolbarButton title="Underline" onClick={() => editor.chain().focus().toggleUnderline().run()} active={state.isUnderline}>
          <UnderlineIcon size={15} />
        </ToolbarButton>
        <ToolbarButton title="Strike" onClick={() => editor.chain().focus().toggleStrike().run()} active={state.isStrike}>
          <span className="line-through text-xs font-bold">S</span>
        </ToolbarButton>
        <ToolbarButton
          title={isArabic ? 'مسح التنسيق' : 'Clear formatting'}
          onClick={() =>
            editor
              .chain()
              .focus()
              .unsetAllMarks()
              .unsetFontSize()
              .unsetColor()
              .unsetFontFamily()
              .unsetTextAlign()
              .run()
          }
        >
          {isArabic ? 'مسح' : 'Clear'}
        </ToolbarButton>
        <ToolbarButton title="Inline code" onClick={() => editor.chain().focus().toggleCode().run()} active={state.isCode}>
          <Code2 size={15} />
        </ToolbarButton>
        <ToolbarButton title="Code block" onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={state.isCodeBlock}>
          {'<>'}
        </ToolbarButton>
      </div>
      {state.imageSelected && (
        <>
          <div className="toolbar-sep w-px my-scale-2px-a0179b mx-1 bg-tone-d9d7d0 self-stretch" />
          <div className="editor-image-toolbar flex flex-wrap items-center gap-1">
            <ToolbarButton
              title={isArabic ? 'محاذاة الصورة لليسار' : 'Align image left'}
              onClick={() => editor.chain().focus().updateAttributes('image', { alignment: 'left' }).run()}
              active={state.imageAlignment === 'left'}
            >
              <AlignLeft size={15} />
            </ToolbarButton>
            <ToolbarButton
              title={isArabic ? 'توسيط الصورة' : 'Center image'}
              onClick={() => editor.chain().focus().updateAttributes('image', { alignment: 'center' }).run()}
              active={state.imageAlignment === 'center'}
            >
              <AlignCenter size={15} />
            </ToolbarButton>
            <ToolbarButton
              title={isArabic ? 'محاذاة الصورة لليمين' : 'Align image right'}
              onClick={() => editor.chain().focus().updateAttributes('image', { alignment: 'right' }).run()}
              active={state.imageAlignment === 'right'}
            >
              <AlignRight size={15} />
            </ToolbarButton>
          </div>
        </>
      )}
      <div className="toolbar-sep w-px my-scale-2px-a0179b mx-1 bg-tone-d9d7d0 self-stretch" />
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            const currentIndex = sizeMenuOptions.findIndex((option) => option.value === state.fontSize)
            setSizeHighlight(currentIndex === -1 ? 0 : currentIndex)
            setSizePickerOpen((value) => !value)
          }}
          className="editor-toolbar-select h-[30px] border border-tone-e2e0d8 rounded-radius-5px bg-white inline-flex items-center px-2 text-12 font-semibold text-tone-56615f cursor-pointer hover:bg-tone-f0ede6"
          title="حجم الخط"
        >
          {currentSizeLabel}
        </button>
        {sizePickerOpen && (
          <>
            <button
              type="button"
              className="fixed inset-0 z-10 cursor-default"
              aria-label={isArabic ? 'إغلاق' : 'Close'}
              onClick={() => setSizePickerOpen(false)}
            />
            <div
              className="absolute end-0 top-full z-20 mt-1 grid min-w-28 gap-0.5 rounded-lg border border-tone-d9d7d0 bg-white p-1.5 shadow-elevation-0-8px-24px-rgba-0-0-0-0--1a1d1c max-h-64 overflow-y-auto"
              role="listbox"
              aria-label="حجم الخط"
              onKeyDown={(event) => {
                const count = sizeMenuOptions.length
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  event.preventDefault()
                  const next =
                    event.key === 'ArrowDown'
                      ? (sizeHighlight + 1) % count
                      : (sizeHighlight - 1 + count) % count
                  setSizeHighlight(next)
                  previewSizeOption(sizeMenuOptions[next].value)
                } else if (event.key === 'Enter') {
                  event.preventDefault()
                  applySizeOption(sizeMenuOptions[sizeHighlight].value)
                  setSizePickerOpen(false)
                } else if (event.key === 'Escape') {
                  setSizePickerOpen(false)
                }
              }}
            >
              {sizeMenuOptions.map((option, index) => (
                <button
                  key={option.value || 'default'}
                  type="button"
                  role="option"
                  aria-selected={index === sizeHighlight}
                  onMouseEnter={() => {
                    setSizeHighlight(index)
                    previewSizeOption(option.value)
                  }}
                  onClick={() => {
                    applySizeOption(option.value)
                    setSizePickerOpen(false)
                  }}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-start text-12 font-semibold transition-colors ${
                    index === sizeHighlight
                      ? 'bg-tone-182b2c text-white'
                      : 'text-tone-182b2c hover:bg-tone-f0ede6'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            const currentIndex = fontMenuOptions.findIndex((font) => font.value === state.fontFamily)
            setFontHighlight(currentIndex === -1 ? 0 : currentIndex)
            setFontPickerOpen((value) => !value)
          }}
          className="editor-toolbar-select h-[30px] border border-tone-e2e0d8 rounded-radius-5px bg-white inline-flex items-center px-2 text-12 font-semibold text-tone-56615f cursor-pointer hover:bg-tone-f0ede6"
          title="نوع الخط"
        >
          {currentFontLabel}
        </button>
        {fontPickerOpen && (
          <>
            <button
              type="button"
              className="fixed inset-0 z-10 cursor-default"
              aria-label={isArabic ? 'إغلاق' : 'Close'}
              onClick={() => setFontPickerOpen(false)}
            />
            <div
              className="absolute end-0 top-full z-20 mt-1 grid min-w-36 gap-0.5 rounded-lg border border-tone-d9d7d0 bg-white p-1.5 shadow-elevation-0-8px-24px-rgba-0-0-0-0--1a1d1c max-h-64 overflow-y-auto"
              role="listbox"
              aria-label="نوع الخط"
              onKeyDown={(event) => {
                const count = fontMenuOptions.length
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  event.preventDefault()
                  const next =
                    event.key === 'ArrowDown'
                      ? (fontHighlight + 1) % count
                      : (fontHighlight - 1 + count) % count
                  setFontHighlight(next)
                  previewFontOption(fontMenuOptions[next].value)
                } else if (event.key === 'Enter') {
                  event.preventDefault()
                  applyFontOption(fontMenuOptions[fontHighlight].value)
                  setFontPickerOpen(false)
                } else if (event.key === 'Escape') {
                  setFontPickerOpen(false)
                }
              }}
            >
              {fontMenuOptions.map((font, index) => (
                <button
                  key={font.value || 'default'}
                  type="button"
                  role="option"
                  aria-selected={index === fontHighlight}
                  onMouseEnter={() => {
                    setFontHighlight(index)
                    previewFontOption(font.value)
                  }}
                  onClick={() => {
                    applyFontOption(font.value)
                    setFontPickerOpen(false)
                  }}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-start text-12 font-semibold transition-colors ${
                    index === fontHighlight
                      ? 'bg-tone-182b2c text-white'
                      : 'text-tone-182b2c hover:bg-tone-f0ede6'
                  }`}
                  style={font.value ? { fontFamily: font.value } : undefined}
                >
                  {font.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <label className="editor-toolbar-color h-[30px] border border-tone-e2e0d8 rounded-radius-5px bg-white inline-flex items-center py-0 px-scale-5px-d176fd relative text-tone-56615f" title="لون النص">
        <Palette size={15} />
        <input
          type="color"
          aria-label="لون النص"
          value={state.color}
          onChange={(event) => editor.chain().focus().setColor(event.target.value).run()}
        />
      </label>
      <ToolbarButton title="تمييز النص" onClick={() => editor.chain().focus().toggleHighlight({ color: state.highlightColor }).run()} active={state.isHighlight}>
        <Highlighter size={15} />
      </ToolbarButton>
      <label className="editor-toolbar-color h-[30px] border border-tone-e2e0d8 rounded-radius-5px bg-white inline-flex items-center py-0 px-scale-5px-d176fd relative text-tone-56615f" title="لون تمييز النص">
        <Highlighter size={15} />
        <input
          type="color"
          aria-label="لون تمييز النص"
          value={state.highlightColor}
          onChange={(event) => editor.chain().focus().setHighlight({ color: event.target.value }).run()}
        />
      </label>
      <div className="toolbar-sep w-px my-scale-2px-a0179b mx-1 bg-tone-d9d7d0 self-stretch" />
      <div className="toolbar-group flex gap-px">
        <ToolbarButton title="اتجاه الكتابة من اليمين لليسار" onClick={() => setDirection('rtl')} active={state.activeDirection === 'rtl'}>
          RTL
        </ToolbarButton>
        <ToolbarButton title="اتجاه الكتابة من اليسار لليمين" onClick={() => setDirection('ltr')} active={state.activeDirection === 'ltr'}>
          LTR
        </ToolbarButton>
      </div>
      <div className="toolbar-sep w-px my-scale-2px-a0179b mx-1 bg-tone-d9d7d0 self-stretch" />
      <div className="toolbar-group flex gap-px">
        <ToolbarButton title="Align Left" onClick={() => editor.chain().focus().setTextAlign('left').run()} active={state.alignLeft}>
          <AlignLeft size={15} />
        </ToolbarButton>
        <ToolbarButton title="Align Center" onClick={() => editor.chain().focus().setTextAlign('center').run()} active={state.alignCenter}>
          <AlignCenter size={15} />
        </ToolbarButton>
        <ToolbarButton title="Align Right" onClick={() => editor.chain().focus().setTextAlign('right').run()} active={state.alignRight}>
          <AlignRight size={15} />
        </ToolbarButton>
      </div>
      <div className="toolbar-sep w-px my-scale-2px-a0179b mx-1 bg-tone-d9d7d0 self-stretch" />
      <div className="toolbar-group flex gap-px">
        <ToolbarButton title="Bullet list" onClick={() => editor.chain().focus().toggleBulletList().run()} active={state.isBulletList}>
          <List size={15} />
        </ToolbarButton>
        <ToolbarButton title="Numbered list" onClick={() => editor.chain().focus().toggleOrderedList().run()} active={state.isOrderedList}>
          <ListOrdered size={15} />
        </ToolbarButton>
        <ToolbarButton title="Blockquote" onClick={() => editor.chain().focus().toggleBlockquote().run()} active={state.isBlockquote}>
          <Quote size={15} />
        </ToolbarButton>
        <ToolbarButton title="Horizontal rule" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          <Minus size={15} />
        </ToolbarButton>
      </div>
      <div className="toolbar-sep w-px my-scale-2px-a0179b mx-1 bg-tone-d9d7d0 self-stretch" />
      <div className="toolbar-group flex gap-px">
        <ToolbarButton title="Add link" onClick={addLink} active={state.isLink}>
          <LinkIcon size={15} />
        </ToolbarButton>
        <ToolbarButton title="Add image" onClick={() => openImagePicker(editor)}>
          <ImageIcon size={15} />
        </ToolbarButton>
        <ToolbarButton title="Embed YouTube" onClick={addYoutube}>
          <VideoIcon size={15} />
        </ToolbarButton>
        <div className="relative">
          <ToolbarButton
            title={isArabic ? 'أضف شبكة — اسحبها لموضعها أو اضغط لاختيار عدد الأعمدة' : 'Add grid — drag it into place or click to pick column count'}
            onClick={() => setGridPickerOpen((value) => !value)}
            dragMime="grid"
          >
            <LayoutGrid size={15} />
          </ToolbarButton>
          {gridPickerOpen && (
            <>
              <button
                type="button"
                className="fixed inset-0 z-10 cursor-default"
                aria-label={isArabic ? 'إغلاق' : 'Close'}
                onClick={() => setGridPickerOpen(false)}
              />
              <div className="absolute end-0 top-full z-20 mt-1 grid min-w-32 gap-1 rounded-lg border border-tone-d9d7d0 bg-white p-1.5 shadow-elevation-0-8px-24px-rgba-0-0-0-0--1a1d1c">
                {([2, 3, 4] as const).map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => insertGrid(count)}
                    className="cursor-pointer rounded-md px-3 py-1.5 text-start text-12 font-semibold text-tone-182b2c transition-colors hover:bg-tone-f0ede6"
                  >
                    {count === 2
                      ? (isArabic ? 'عمودان (50/50)' : '2 columns (50/50)')
                      : isArabic
                        ? `${count} أعمدة`
                        : `${count} columns`}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <div className="toolbar-sep w-px my-scale-2px-a0179b mx-1 bg-tone-d9d7d0 self-stretch" />
      <div className="toolbar-group flex gap-px">
        <ToolbarButton title="Undo" onClick={() => editor.chain().focus().undo().run()} disabled={!state.canUndo}>
          <Undo size={15} />
        </ToolbarButton>
        <ToolbarButton title="Redo" onClick={() => editor.chain().focus().redo().run()} disabled={!state.canRedo}>
          <Redo size={15} />
        </ToolbarButton>
      </div>
    </div>
  )
}

export function ArticleEditor({ content, locale, onChange, editable = true }: ArticleEditorProps) {
  const isArabic = locale === 'ar'
  const [initialContent] = useState(
    () => hasEditorContent(content) ? content : EMPTY_EDITOR_DOCUMENT,
  )
  const [isDragOver, setIsDragOver] = useState(false)
  const editorRef = useRef<Editor | null>(null)

  const extensions = useMemo(() => [
    StarterKit.configure({ link: { openOnClick: false } }),
    GridLayout,
    GridCell,
    ArticleImage.configure({ allowBase64: false }),
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    TextStyle,
    FontFamily,
    Color,
    Highlight.configure({ multicolor: true }),
    Underline,
    FontSize,
    Placeholder.configure({
      placeholder: isArabic ? 'ابدأ الكتابة هنا…' : 'Start writing here…',
    }),
    CharacterCount,
    Youtube.configure({ controls: true }),
  ], [isArabic])

  const editorProps = useMemo(() => ({
    attributes: {
      class: 'editor-content-area',
      dir: 'auto',
      lang: isArabic ? 'ar' : 'en',
      spellcheck: 'true',
    },
    handleDOMEvents: {
      dragover: (_view: EditorView, event: DragEvent) => {
        if (event.dataTransfer && Array.from(event.dataTransfer.types).includes(ARTICLE_BLOCK_MIME)) {
          event.preventDefault()
          event.dataTransfer.dropEffect = 'copy'
          setIsDragOver(true)
          return true
        }
        return false
      },
      drop: (_view: EditorView, event: DragEvent) => {
        const type = event.dataTransfer?.getData(ARTICLE_BLOCK_MIME)
        if (!type || !isArticleBlockType(type) || !editorRef.current) return false
        event.preventDefault()
        event.stopPropagation()
        setIsDragOver(false)
        insertBlockAtPosition(editorRef.current, type, event.clientX, event.clientY)
        return true
      },
    },
  }), [isArabic])

  const editor = useEditor({
    immediatelyRender: false,
    editable,
    extensions,
    content: initialContent,
    textDirection: 'auto',
    onCreate: ({ editor }) => {
      editorRef.current = editor
    },
    onDestroy: () => {
      editorRef.current = null
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getJSON())
    },
    editorProps,
  })

  const wordCount = useEditorState({
    editor,
    selector: ({ editor: e }) => e?.storage.characterCount.words() ?? 0,
  }) ?? 0
  const readingTime = Math.max(1, Math.ceil(wordCount / 200))

  const handleBlockDrop = (event: React.DragEvent<HTMLDivElement>) => {
    setIsDragOver(false)
    if (!editor) return
    const type = event.dataTransfer.getData(ARTICLE_BLOCK_MIME)
    if (!isArticleBlockType(type)) return

    event.preventDefault()
    insertBlockAtPosition(editor, type, event.clientX, event.clientY)
  }

  return (
    <div className="tiptap-editor border border-tone-d9d7d0 rounded-radius-8px overflow-hidden bg-white">
      {editor && editable && (
        <Toolbar editor={editor} defaultDirection={isArabic ? 'rtl' : 'ltr'} isArabic={isArabic} />
      )}
      <div
        className={`transition-[background_0.15s,_box-shadow_0.15s] ${isDragOver ? 'bg-tone-fff7f8 ring-2 ring-inset ring-tone-b20f3a/30' : ''}`}
        onDragOver={(event) => {
          if (Array.from(event.dataTransfer.types).includes(ARTICLE_BLOCK_MIME)) {
            event.preventDefault()
            event.dataTransfer.dropEffect = 'copy'
            setIsDragOver(true)
          }
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={editor && editable ? handleBlockDrop : undefined}
        onClick={(event) => {
          if (editor && editable && event.target === event.currentTarget) {
            editor.chain().focus('end').run()
          }
        }}
      >
        <EditorContent editor={editor} className="editor-content-wrapper max-h-120 overflow-y-auto overscroll-contain max-768:min-h-64 max-768:p-3" />
      </div>
      <div className="editor-footer bg-tone-f9f8f5 border-t border-tone-e8e6e0 text-tone-7c8580 flex gap-2 min-h-scale-38px-0d8931 items-center px-3 text-xs">
        <span>{wordCount} {isArabic ? 'كلمة' : 'words'}</span>
      </div>
    </div>
  )
}
