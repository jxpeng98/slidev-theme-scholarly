import { existsSync, readFileSync } from 'node:fs'
import citationModule from '@jxpeng98/markdown-it-citation'

const themes = JSON.parse(readFileSync(new URL('../shared/themes.json', import.meta.url), 'utf8'))

/** A standalone reading document. No Slidev imports or slide context. */
export function defineNotesConfig({ bibFile, bibStyle = 'apa', colorTheme = 'classic-blue', ...config } = {}) {
  const palette = themes.colorThemes.find(theme => theme.id === colorTheme)?.palette
  if (!palette) throw new Error(`Unknown Notes color theme: ${colorTheme}`)
  if (bibFile && !existsSync(bibFile)) throw new Error(`Notes bibliography not found: ${bibFile}`)
  const configureMarkdown = config.markdown?.config
  return {
    ...config,
    appearance: false,
    // Chapters are included by index.md in author-defined order, not built twice.
    srcExclude: ['chapters/**', ...(config.srcExclude || [])],
    themeConfig: { ...config.themeConfig, palette },
    markdown: {
      ...config.markdown,
      math: true,
      headers: { level: [2, 3] },
      toc: { level: [2, 3] },
      async config(md) {
        if (bibFile) md.use(citationModule.default ?? citationModule, {
          bibFile, style: bibStyle, autoGenerate: false, bibTitle: '',
        })
        await configureMarkdown?.(md)
      },
    },
  }
}
