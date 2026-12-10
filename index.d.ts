export type ScholarlyMode = 'light' | 'dark'

export type ScholarlySurfaceMode = ScholarlyMode | 'match' | 'inverse'

export type ScholarlyColorMode = ScholarlyMode

export type ScholarlySectionMode = ScholarlySurfaceMode

export type ScholarlyFootnoteDisplay = 'both' | 'hover-only' | 'notes-only'

export interface ScholarlyAuthor {
  name: string
  institution?: string
  email?: string
}

export interface ScholarlyThemeColors {
  primary?: string
  primaryLight?: string
  accent?: string
  bgWarm?: string
  textPrimary?: string
  headerBg?: string
  footerLeftBg?: string
  footerCenterBg?: string
  footerRightBg?: string
}

export interface ScholarlyThemeConfig {
  /** Number academic objects across the document or reset at each section slide. */
  numbering?: 'document' | 'section'
  /** Metadata for the continuous reading document generated from slides.md. */
  notes?: { title?: string; subtitle?: string; introduction?: string; conclusion?: string }
  /** Exclude structural slides from displayed page counts. */
  pageNumbering?: 'all' | 'content'
  colorTheme?: string
  fontTheme?: string
  contentMode?: ScholarlyMode
  chromeMode?: ScholarlySurfaceMode
  /** @deprecated Use contentMode, and chromeMode when frame styling differs from content. */
  colorMode?: ScholarlyColorMode
  sectionMode?: ScholarlySectionMode
  /** Show the dedicated presentation control bar. Defaults to false. */
  presentationControls?: boolean
  beamerNav?: boolean
  outlineToc?: boolean
  outlineTocOpen?: boolean
  outlineSidebar?: boolean
  outlineSidebarOpen?: boolean
  footnoteDisplay?: ScholarlyFootnoteDisplay
}

export interface ScholarlySlideConfig {
  theme?: 'scholarly' | string
  lang?: 'en' | 'zh' | string
  theoremNumberFormat?: string
  section?: string
  subsection?: string
  appendix?: boolean
  countInPagination?: boolean
  /** Exclude this slide from handouts without changing the presentation or its numbering. */
  handout?: boolean
  /** Notes inherit the Slides structure; section overrides reading grouping per slide without changing IDs. */
  notes?: boolean | { id?: string; section?: string; title?: string; breakBefore?: boolean; render?: 'flow' }
  author?: string
  authors?: ScholarlyAuthor[]
  conference?: string
  footerLeft?: string
  footerMiddle?: string
  footerRight?: string
  themeConfig?: ScholarlyThemeConfig
  themeColors?: ScholarlyThemeColors
}
