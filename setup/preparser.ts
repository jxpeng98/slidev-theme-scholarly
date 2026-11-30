import { definePreparserSetup } from '@slidev/types'
import { filterNotesAudience, stripNotes } from '../shared/notes.mjs'

export default definePreparserSetup(({ mode }) => {
  const audience = process.env.SCHOLARLY_NOTES_EDITION
  const slidesOnly = process.env.SCHOLARLY_BUILD_TARGET === 'slides' || (!audience && (mode === 'build' || mode === 'export'))
  if (!audience && !slidesOnly) return []
  return [{
    name: 'scholarly-notes-edition',
    transformRawLines(lines) {
      const filtered = slidesOnly ? stripNotes(lines.join('\n')) : filterNotesAudience(lines.join('\n'), audience)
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
