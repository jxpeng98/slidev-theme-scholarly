import { definePreparserSetup } from '@slidev/types'
import { filterNotesAudience, stripNotes } from '../shared/notes.mjs'

import { findProjectNotesComponent } from '../shared/notes-alias.mjs'

// Slidev reloads setup files on every parse; keep the set across reloads.
const warned: Set<string> = (globalThis as any).__scholarlyNotesWarned ??= new Set<string>()
export default definePreparserSetup(({ mode, filepath }) => {
  const component = findProjectNotesComponent(filepath)
  if (component && !warned.has(component)) {
    console.warn(`[scholarly] Using the project's ${component}. Use <HandoutNotes> for lecture notes.`)
    warned.add(component)
  }
  const audience = process.env.SCHOLARLY_NOTES_EDITION
  const slidesOnly = process.env.SCHOLARLY_BUILD_TARGET === 'slides' || (!audience && (mode === 'build' || mode === 'export'))
  // Slidev's native editor writes parsed slides back to disk. Keep its authoring source intact.
  if (mode === 'dev' && process.env.SCHOLARLY_BUILD_TARGET === 'notes') return []
  if (!audience && !slidesOnly) return []
  return [{
    name: 'scholarly-notes-edition',
    transformRawLines(lines) {
      const source = lines.join('\n')
      const filtered = slidesOnly ? stripNotes(source, !component) : filterNotesAudience(source, audience, !component)
      lines.splice(0, lines.length, ...filtered.split('\n'))
    },
    async transformSlide(_content, frontmatter) {
      if (!audience) return
      // A reading export does not need Slidev's extra social-image screenshot server.
      frontmatter.seoMeta = { ...frontmatter.seoMeta, ogImage: '' }
      frontmatter.download = false
    },
    async transformNote(note) { return audience === 'student' ? '' : note },
  }]
})
