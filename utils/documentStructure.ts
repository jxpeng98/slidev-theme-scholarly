import { sanitizeMarkdownHeadingTitle } from './outlineTitle.ts'

export type DocumentSlide = {
  no?: number
  title?: string
  content?: string
  frontmatter?: Record<string, unknown>
  source?: { content?: string; contentRaw?: string }
  meta?: { slide?: { title?: string; content?: string; frontmatter?: Record<string, unknown> } }
}

export const getSlideContent = (slide: DocumentSlide): string =>
  slide.meta?.slide?.content ?? slide.source?.contentRaw ?? slide.source?.content ?? slide.content ?? ''
export const getSlideFrontmatter = (slide: DocumentSlide): Record<string, unknown> =>
  slide.meta?.slide?.frontmatter ?? slide.frontmatter ?? {}

const cleanTitle = (value: unknown): string => typeof value === 'string' ? sanitizeMarkdownHeadingTitle(value) : ''
export const getSlideTitle = (slide: DocumentSlide): string => cleanTitle(
  getSlideFrontmatter(slide).title || slide.meta?.slide?.title || slide.title
  || getSlideContent(slide).match(/^#\s+(.+)$/m)?.[1],
)

export interface StructureNode {
  no: number
  title: string
  subtitle: string
  number: string
  level: 1 | 2
  parent?: number
  appendix: boolean
  hidden: boolean
}

export interface StructurePage {
  no: number
  title: string
  layout: string
  appendix: boolean
  hidden: boolean
  section?: StructureNode
  subsection?: StructureNode
  page: number | null
}

function appendixLetter(number: number): string {
  let result = ''
  for (let value = number; value > 0; value = Math.floor((value - 1) / 26))
    result = String.fromCharCode(65 + (value - 1) % 26) + result
  return result
}

export function buildDocumentStructure(slides: DocumentSlide[], pageNumbering: 'all' | 'content' = 'all') {
  const pages: StructurePage[] = []
  const outline: StructureNode[] = []
  let appendix = false
  let section: StructureNode | undefined
  let subsection: StructureNode | undefined
  let sectionCount = 0
  let subsectionCount = 0
  let mainTotal = 0
  let appendixTotal = 0

  for (const [index, slide] of slides.entries()) {
    const fm = getSlideFrontmatter(slide)
    const no = slide.no ?? index + 1
    const layout = String(fm.layout || (index === 0 ? 'cover' : 'default'))
    const title = getSlideTitle(slide)
    if (fm.appendix === true && !appendix) {
      appendix = true
      section = subsection = undefined
      sectionCount = subsectionCount = 0
    }
    const sectionTitle = cleanTitle(fm.section)
    const subsectionTitle = cleanTitle(fm.subsection)
    if ((layout === 'section' && !subsectionTitle) || (sectionTitle && sectionTitle !== section?.title)) {
      sectionCount++
      subsectionCount = 0
      subsection = undefined
      const rawSubtitle = fm.subtitle ?? (layout === 'section' ? getSlideContent(slide).match(/^#\s+.+\n+(?:##\s+)?(.+)$/m)?.[1] : '')
      section = {
        no, title: sectionTitle || title || `Section ${sectionCount}`, subtitle: cleanTitle(rawSubtitle),
        number: appendix ? appendixLetter(sectionCount) : String(sectionCount),
        level: 1, appendix, hidden: fm.hideInToc === true,
      }
      outline.push(section)
    }
    if (subsectionTitle && subsectionTitle !== subsection?.title) {
      subsectionCount++
      subsection = {
        no, title: subsectionTitle, subtitle: '', level: 2, parent: section?.no,
        number: `${section?.number ?? (appendix ? 'A0' : '0')}.${subsectionCount}`,
        appendix, hidden: fm.hideInToc === true,
      }
      outline.push(subsection)
    }
    const structural = ['cover', 'toc', 'section', 'appendix-index', 'end'].includes(layout)
    const counted = typeof fm.countInPagination === 'boolean'
      ? fm.countInPagination : pageNumbering !== 'content' || !structural
    const page = counted ? appendix ? ++appendixTotal : ++mainTotal : null
    pages.push({ no, title, layout, appendix, hidden: fm.hideInToc === true, section, subsection, page })
  }
  return { pages, outline, mainTotal, appendixTotal }
}

export function getPageNumber(structure: ReturnType<typeof buildDocumentStructure>, no: number) {
  const page = structure.pages.find(page => page.no === no)
  if (!page || page.page === null) return { current: '', total: '' }
  const prefix = page.appendix ? 'A' : ''
  return { current: `${prefix}${page.page}`, total: `${prefix}${page.appendix ? structure.appendixTotal : structure.mainTotal}` }
}
