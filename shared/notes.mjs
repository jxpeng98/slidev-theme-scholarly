export function notesOptions(input = {}) {
  const audience = input.audience ?? 'student'
  const paper = input.paper ?? 'a4'
  if (!['student', 'teacher'].includes(audience)) throw new Error('audience must be student or teacher.')
  if (!['a4', 'letter'].includes(paper)) throw new Error('paper must be a4 or letter.')
  return { audience, paper }
}

/** Keep authored order; a section may span several adjacent slides and any number of PDF pages. */
export function notesSections(slides, structure) {
  const sections = [], ids = new Set(), completed = new Set()
  for (const [index, slide] of slides.entries()) {
    const fm = slide.meta?.slide?.frontmatter ?? slide.frontmatter ?? {}
    if (fm.notes === false) continue
    if (fm.notes != null && fm.notes !== true && (typeof fm.notes !== 'object' || Array.isArray(fm.notes)))
      throw new Error(`Slide ${index + 1}: notes must be false, true or a mapping.`)
    const settings = fm.notes || {}
    const no = slide.no ?? index + 1
    const id = settings.id ?? fm.lessonId ?? `slide-${no}`
    if (typeof id !== 'string' || !/^[a-zA-Z][\w:-]*$/.test(id) || ids.has(id) || id.startsWith('notes-'))
      throw new Error(`Slide ${no}: notes.id must be unique, start with a letter and not use the reserved notes- prefix.`)
    ids.add(id)
    const override = settings.section
    if (override !== undefined && (typeof override !== 'string' || !override.trim()))
      throw new Error(`Slide ${no}: notes.section must be a non-empty string.`)
    // Use the Slides model, including boundaries on pages excluded from Notes.
    const source = structure?.pages[index]
    const inherited = override === undefined ? source?.section || source?.subsection : undefined
    const section = override ?? inherited?.title
    const key = override !== undefined ? `override:${override}` : inherited ? `section:${inherited.no}` : `unit:${id}`
    let group = sections.at(-1)
    if (group?.key !== key) {
      if (override !== undefined && completed.has(override)) throw new Error(`Slide ${no}: section "${section}" must use consecutive slides.`)
      if (override !== undefined) completed.add(override)
      const number = inherited?.number ?? (override !== undefined || !structure?.outline.length ? String(sections.length + 1) : '')
      group = { key, title: section || '', number, id: `notes-section-${sections.length + 1}`, pages: [], subsections: [] }
      sections.push(group)
    }
    const child = override === undefined && source?.section ? source.subsection : undefined
    let subsection
    if (child) {
      subsection = group.subsections.at(-1)
      if (subsection?.no !== child.no) {
        subsection = { no: child.no, title: child.title, number: child.number, id: `notes-subsection-${id}` }
        group.subsections.push(subsection)
      }
    }
    group.pages.push({ slide, no, id, title: settings.title || '', breakBefore: settings.breakBefore === true, subsection })
  }
  return sections
}

/** Strip private blocks before Markdown compilation, including their source in built assets. */
export function filterNotesAudience(source, audience, notesAlias = true) {
  notesOptions({ audience })
  return transformNotes(source, audience, notesAlias)
}

/** Remove reading content before compiling a presentation-only production build. */
export function stripNotes(source, notesAlias = true) {
  return transformNotes(source, null, notesAlias)
}

function transformNotes(source, audience, notesAlias) {
  const tags = /<\/?(Notes|notes|HandoutNotes|handout-notes)(?=[\s/>])(?:"[^"]*"|'[^']*'|[^'">])*>/g
  // Keep literal examples intact, with offsets preserved for slicing the original source.
  const blank = text => text.replace(/[^\n]/g, ' ')
  let fence = ''
  const scan = source.split('\n').map(line => {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/)
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = ''
      return blank(line)
    }
    if (marker) { fence = marker[1]; return blank(line) }
    return line
  }).join('\n').replace(/<!--[\s\S]*?-->/g, blank).replace(/(`+)[^\n]*?\1(?!`)/g, blank)
  const stack = []
  let result = '', cursor = 0, excluded = false
  for (const match of scan.matchAll(tags)) {
    if (!notesAlias && match[1].toLowerCase() === 'notes') continue
    if (!excluded) result += source.slice(cursor, match.index)
    const tag = source.slice(match.index, match.index + match[0].length)
    if (tag.startsWith('</')) {
      if (!stack.length) throw new Error('Unmatched closing Notes/HandoutNotes tag.')
      const prior = stack.pop()
      if (prior.name !== match[1].toLowerCase()) throw new Error('Mismatched Notes/HandoutNotes closing tag.')
      if (!excluded) result += tag
      excluded = prior.excluded
    } else {
      if (/(?:\s:audience|\bv-bind(?::audience)?)\s*=/.test(tag))
        throw new Error('Notes/HandoutNotes export requires a literal audience: all, student or teacher.')
      const value = tag.match(/\baudience\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s/>]+))/)
      const target = value ? value[1] ?? value[2] ?? value[3] : 'all'
      if (!['all', 'student', 'teacher'].includes(target)) throw new Error(`Unknown Notes/HandoutNotes audience: ${target}`)
      const previous = excluded
      excluded ||= audience === null || (target !== 'all' && target !== audience)
      if (!excluded) result += tag
      if (/\/\s*>$/.test(tag)) excluded = previous
      else stack.push({ excluded: previous, name: match[1].toLowerCase() })
    }
    cursor = match.index + tag.length
  }
  if (stack.length) throw new Error('Unclosed Notes/HandoutNotes block.')
  return result + source.slice(cursor)
}

export function notesHref(base, routerMode, route, query = {}, anchor = '') {
  const search = new URLSearchParams(query).toString()
  const suffix = search ? `?${search}` : ''
  return routerMode === 'hash'
    ? `${base}${suffix}#/${route}${anchor ? `#${encodeURIComponent(anchor)}` : ''}`
    : `${base}${route}${suffix}${anchor ? `#${encodeURIComponent(anchor)}` : ''}`
}
