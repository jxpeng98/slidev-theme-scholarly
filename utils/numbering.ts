import { buildDocumentStructure, getSlideContent, getSlideFrontmatter } from './documentStructure.ts'
import type { DocumentSlide as NumberingSlide } from './documentStructure.ts'

export const THEOREM_TYPES = ['theorem', 'lemma', 'proposition', 'corollary', 'definition', 'example', 'remark', 'proof', 'note', 'claim'] as const
export type TheoremType = typeof THEOREM_TYPES[number]
export type NumberedKind = TheoremType | 'equation' | 'figure' | 'table'
export type NumberingScope = 'document' | 'section'

export type { DocumentSlide as NumberingSlide } from './documentStructure.ts'
export interface NumberedEntry {
  id?: string
  kind: NumberedKind
  slide: number
  number: string
  automatic: boolean
}

export const referenceLabels: Record<string, Record<NumberedKind, string>> = {
  en: {
    theorem: 'Theorem', lemma: 'Lemma', proposition: 'Proposition', corollary: 'Corollary',
    definition: 'Definition', example: 'Example', remark: 'Remark', proof: 'Proof', note: 'Note',
    claim: 'Claim', equation: 'Equation', figure: 'Figure', table: 'Table',
  },
  zh: {
    theorem: '定理', lemma: '引理', proposition: '命题', corollary: '推论', definition: '定义',
    example: '例', remark: '注', proof: '证明', note: '注意', claim: '断言',
    equation: '公式', figure: '图', table: '表',
  },
}

export const getReferenceLabel = (kind: NumberedKind, lang = 'en'): string =>
  (referenceLabels[lang.split('-')[0]] ?? referenceLabels.en)[kind]

export { getSlideContent as getNumberingContent, getSlideFrontmatter as getNumberingFrontmatter } from './documentStructure.ts'

// ponytail: scan literal source only; generated Vue targets need explicit numbers and links.
// Use the Vue template AST if expression-aware numbering becomes a requirement.
export function stripNumberingCode(source: string, notesAlias = true): string {
  let fence = ''
  return source.replace(/<!--[\s\S]*?(?:-->|$)/g, '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .split('\n').map((line) => {
      const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/)
      if (fence) {
        if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim())
          fence = ''
        return ''
      }
      if (marker) {
        fence = marker[1]
        return ''
      }
      return line
    }).join('\n').replace(/(`+)[\s\S]*?\1(?!`)/g, '')
    .replace(notesAlias
      ? /<(Handout-?Notes|Notes)(?=[\s/>])[^>]*(?<!\/)>[\s\S]*?<\/\1\s*>/gi
      : /<(Handout-?Notes)(?=[\s/>])[^>]*(?<!\/)>[\s\S]*?<\/\1\s*>/gi, '')
}

function attributes(source: string): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const match of source.matchAll(/(?:^|\s)([:@\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
    const key = match[1].replaceAll('-', '').toLowerCase()
    const value = match[2] ?? match[3] ?? match[4] ?? true
    if (key.startsWith(':') || key.startsWith('vbind:')) {
      const name = key.replace(/^(?:vbind:|:)/, '')
      // Vue literal booleans/numbers are safe to read without evaluating expressions.
      result[name] = value === 'false' ? false : value === 'true' ? true
        : typeof value === 'string' && /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : undefined
      result[`bound:${name}`] = true
    } else {
      result[key] = value
    }
  }
  return result
}

function isDisabled(value: unknown): boolean {
  return value === false || value === 'false' || value === 0 || value === '0'
}

export function buildNumberingRegistry(slides: NumberingSlide[], scope: NumberingScope = 'document', notesAlias = true) {
  const entries: NumberedEntry[] = []
  const byId = new Map<string, NumberedEntry>()
  const duplicates = new Set<string>()
  let counters = new Map<NumberedKind, number>()
  const structure = buildDocumentStructure(slides)
  let previousSection: number | undefined
  let wasAppendix = false

  for (const [index, slide] of slides.entries()) {
    const frontmatter = getSlideFrontmatter(slide)
    if (!getSlideContent(slide) && Array.isArray(frontmatter._scholarlyNumbering)) {
      entries.push(...frontmatter._scholarlyNumbering.map(entry => ({ ...entry, slide: slide.no ?? index + 1 })))
      continue
    }
    const page = structure.pages[index]
    if (page.appendix !== wasAppendix || (scope === 'section' && page.section?.no !== previousSection))
      counters = new Map()
    previousSection = page.section?.no
    wasAppendix = page.appendix
    const section = page.section?.number ?? (page.appendix ? 'A0' : '0')
    const candidates: Array<{ kind: NumberedKind; attrs: Record<string, unknown>; index: number }> = []
    if (frontmatter.layout === 'figure')
      candidates.push({ kind: 'figure', attrs: { ...frontmatter, autonumber: frontmatter.autoNumber }, index: -1 })

    const content = stripNumberingCode(getSlideContent(slide), notesAlias)
    for (const match of content.matchAll(/<(Theorem|EquationBlock|ResultTable)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)) {
      const attrs = attributes(match[2])
      const type = String(attrs.type ?? 'theorem').toLowerCase() as TheoremType
      const kind = match[1].toLowerCase() === 'theorem'
        ? THEOREM_TYPES.includes(type) ? type : 'theorem'
        : match[1].toLowerCase() === 'equationblock' ? 'equation' : 'table'
      candidates.push({ kind, attrs, index: match.index! })
    }
    for (const match of content.matchAll(/^[ \t]*:::theorem(?:\{([^\n]*)\})?[ \t]*$/gm)) {
      const attrs = attributes(match[1] ?? '')
      const type = String(attrs.type ?? 'theorem').toLowerCase() as TheoremType
      candidates.push({ kind: THEOREM_TYPES.includes(type) ? type : 'theorem', attrs, index: match.index! })
    }
    candidates.sort((a, b) => a.index - b.index)

    for (const { kind, attrs } of candidates) {
      const id = typeof attrs.id === 'string' && attrs.id.trim() && !/\s/.test(attrs.id) ? attrs.id : undefined
      const manualKey = kind === 'equation' ? 'reference' : 'number'
      const manual = attrs[manualKey]
      const hasManual = manual !== undefined && manual !== null
      if (attrs.vfor || attrs['bound:id'] || attrs['bound:type']
        || (attrs[`bound:${manualKey}`] && !hasManual)
        || (attrs['bound:autonumber'] && attrs.autonumber === undefined)) continue
      const isTheorem = THEOREM_TYPES.includes(kind as TheoremType)
      const automatic = !hasManual && !attrs[`bound:${manualKey}`] && !isDisabled(attrs.autonumber)
        && kind !== 'proof' && kind !== 'note' && (isTheorem || Boolean(id))
      let number = hasManual ? String(manual) : ''
      if (automatic) {
        const next = (counters.get(kind) ?? 0) + 1
        counters.set(kind, next)
        number = scope === 'section' ? `${section}.${next}` : `${page.appendix ? 'A.' : ''}${next}`
      }
      const entry: NumberedEntry = { id, kind, slide: slide.no ?? index + 1, number, automatic }
      entries.push(entry)
    }
  }
  for (const entry of entries) {
    const { id } = entry
    if (id) {
      if (byId.has(id) || duplicates.has(id)) {
        duplicates.add(id)
        byId.delete(id)
      } else {
        byId.set(id, entry)
      }
    }
  }
  return { entries, byId, duplicates }
}

export function formatReferenceNumber(kind: NumberedKind, number: string, theoremFormat = '{number}'): string {
  if (!number) return ''
  if (THEOREM_TYPES.includes(kind as TheoremType)) return theoremFormat.replace('{number}', number)
  if (kind === 'equation' && !number.startsWith('(') && !number.endsWith(')')) return `(${number})`
  return number
}
