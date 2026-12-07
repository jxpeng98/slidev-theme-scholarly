<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, onUnmounted, provide, ref, watch } from 'vue'
import { slides } from '#slidev/slides'
import { configs } from '@slidev/client'
import { getSlideTitle } from '../utils/documentStructure'
import { documentStructure } from '../utils/useDocumentStructure'
import { notesHref, notesOptions, notesSections } from '../shared/notes.mjs'
import ScholarlyNotesSlide from './ScholarlyNotesSlide.vue'
import '../styles/notes.css'
import { initNotesNavigation } from '../shared/presentation.mjs'

declare const __SCHOLARLY_NOTES_EDITION__: string
const query = new URLSearchParams(location.search)
const anchor = configs.routerMode === 'hash' ? location.hash.split('#').slice(2).join('#') : location.hash.slice(1)
const settings = (configs.themeConfig.notes || {}) as Record<string, any>
let optionError = ''
const ready = ref(false)
const outline = ref<HTMLDetailsElement>()
const root = ref<HTMLElement>()
const titles = ref<Record<number, string>>({})
let options = notesOptions()
try {
  options = notesOptions({ audience: __SCHOLARLY_NOTES_EDITION__ || query.get('audience') || 'student', paper: query.get('paper') || 'a4' })
} catch (cause) { optionError = (cause as Error).message }
const model = computed(() => {
  try {
    const sections = notesSections(slides.value, documentStructure.value)
    return { sections, error: sections.length ? '' : 'No Notes content. Remove notes: false from at least one slide.' }
  } catch (cause) { return { sections: [], error: (cause as Error).message } }
})
const error = computed(() => optionError || model.value.error)
const sections = computed(() => model.value.sections)
const pages = computed(() => sections.value.flatMap((section: any) => section.pages))
const chinese = String(configs.lang).startsWith('zh')
const labels = chinese
  ? { notes: '阅读讲义', student: '学生版', teacher: '讲师版', print: '打印 / 保存 PDF', toc: '目录', slide: '幻灯片', skip: '跳到正文', back: '返回幻灯片', loading: '正在排版…', top: '回到开头', fallback: '保留原始版式' }
  : { notes: 'Lecture notes', student: 'Student edition', teacher: 'Teacher edition', print: 'Print / Save PDF', toc: 'Contents', slide: 'Slide', skip: 'Skip to content', back: 'Back to slides', loading: 'Preparing document…', top: 'Back to top', fallback: 'Original slide layout' }
const speakerNotes = options.audience === 'teacher' && query.get('speakerNotes') === 'true'
const edition = speakerNotes
  ? (chinese ? '讲师版 · 含演讲者备注' : 'Teacher edition · With presenter notes')
  : options.audience === 'teacher' ? labels.teacher : labels.student
const slideCount = computed(() => chinese ? `共 ${pages.value.length} 张幻灯片` : `${pages.value.length} slide${pages.value.length === 1 ? '' : 's'}`)
provide('scholarly-notes-audience', options.audience)
const title = (page: any) => page.title || titles.value[page.no] || getSlideTitle(page.slide)
const sectionTitle = (section: any) => section.title || title(section.pages[0])
const slideHref = (no: number) => notesHref(import.meta.env.BASE_URL, configs.routerMode, String(no))
const anchorHref = (id: string) => `${location.pathname}${location.search}${configs.routerMode === 'hash' ? '#/lecture-notes' : ''}#${id}`
const print = () => window.print()
const author = computed(() => (configs as any).author || '')
let observer: MutationObserver
let timer: ReturnType<typeof setTimeout>
let disposed = false
let anchored = false
let cleanupNavigation: (() => void) | undefined
const printStyle = document.createElement('style')
printStyle.textContent = `@page { size: ${options.paper === 'letter' ? 'Letter' : 'A4'} portrait; margin: 18mm 20mm 20mm; @bottom-center { content: counter(page); font: 9pt serif; color: var(--notes-muted); } }`

// Markdown restarts footnote numbering for each slide and its presenter comment.
function scopeFootnotes(root: HTMLElement) {
  for (const source of root.querySelectorAll<HTMLElement>('.notes-source')) {
    const prefix = (el: Element) => `notes-${source.dataset.sourceSlide}-${el.closest('.notes-speaker') ? 'speaker-' : ''}`
    const targets = new Set<string>()
    for (const el of source.querySelectorAll('.footnote-item[id],.footnote-ref[id],.footnote-ref a[id]')) {
      if (!el.id.startsWith(prefix(el))) el.id = prefix(el) + el.id
      targets.add(el.id)
    }
    for (const link of source.querySelectorAll<HTMLAnchorElement>('a[href*="#"]')) {
      if (link.origin !== location.origin || link.pathname !== location.pathname) continue
      let id
      try { id = decodeURIComponent(link.hash.split('#').at(-1) || '') } catch { continue }
      const target = targets.has(id) ? id : prefix(link) + id
      if (targets.has(target)) link.setAttribute('href', anchorHref(encodeURIComponent(target)))
    }
  }
}

// In hash routing the browser sees the route and anchor as a single fragment.
function followHashAnchor(event: MouseEvent) {
  if (configs.routerMode !== 'hash' || event.defaultPrevented || event.button !== 0
    || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]')
  if (!link?.hash.startsWith('#/lecture-notes#')) return
  const target = document.getElementById(decodeURIComponent(link.hash.slice('#/lecture-notes#'.length)))
  target?.scrollIntoView()
  target?.focus({ preventScroll: true })
}

async function settle() {
  if (!root.value || disposed || error.value) return
  const rendered = pages.value.every((page: any) => root.value!.querySelector(`[data-source-slide="${page.no}"] :is(.notes-reading-body,.slidev-layout)`))
  if (!rendered || root.value.querySelector('.slidev-slide-loading')) return
  for (const page of pages.value) {
    const heading = root.value.querySelector(`[data-source-slide="${page.no}"] :is(.notes-reading-body,.slidev-layout) h1`)
    const value = heading?.textContent?.trim()
    if (value && titles.value[page.no] !== value) titles.value[page.no] = value
  }
  await nextTick()
  await document.fonts.ready
  if (disposed) return
  scopeFootnotes(root.value!)
  ready.value = true
  if (!anchored) {
    anchored = true
    if (anchor) document.getElementById(decodeURIComponent(anchor))?.scrollIntoView({ behavior: 'instant' })
    cleanupNavigation = initNotesNavigation()
  }
}
watch(() => slides.value.map(slide => slide.meta.slide.revision).join('|'), async () => {
  ready.value = false
  await nextTick()
  void settle()
})
onMounted(() => {
  document.documentElement.classList.add('scholarly-notes-mode')
  document.head.append(printStyle)
  if (outline.value) outline.value.open = !matchMedia('(max-width:760px)').matches
  observer = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(settle, 50) })
  if (root.value) observer.observe(root.value, { childList: true, subtree: true })
  void settle()
})
onBeforeUnmount(() => cleanupNavigation?.())
onUnmounted(() => {
  disposed = true
  observer?.disconnect()
  clearTimeout(timer)
  printStyle.remove()
  document.documentElement.classList.remove('scholarly-notes-mode')
})
function closeOutline() { if (outline.value && matchMedia('(max-width:760px)').matches) outline.value.open = false }
</script>

<template>
  <div ref="root" class="scholarly-notes" :lang="configs.lang || 'en'" @click="followHashAnchor" :data-notes-ready="ready" :data-audience="options.audience">
    <a class="notes-skip" :href="anchorHref('notes-content')">{{ labels.skip }}</a>
    <header class="notes-toolbar">
      <a :href="slideHref(1)">← {{ labels.back }}</a>
      <button type="button" :disabled="!ready || !!error" @click="print">{{ ready ? labels.print : labels.loading }}</button>
    </header>
    <p v-if="error" class="notes-error" role="alert">{{ error }}</p>
    <div v-else class="notes-workspace">
      <aside class="notes-outline" :aria-label="labels.toc">
        <details ref="outline" open>
          <summary>{{ labels.toc }}</summary>
          <ol><li v-for="section in sections" :key="section.id">
            <a :href="anchorHref(section.id)" @click="closeOutline"><span v-if="section.number">{{ section.number }}</span>{{ sectionTitle(section) }}</a>
            <ol v-if="section.subsections.length"><li v-for="subsection in section.subsections" :key="subsection.id">
              <a :href="anchorHref(subsection.id)" @click="closeOutline"><span>{{ subsection.number }}</span>{{ subsection.title }}</a>
            </li></ol>
          </li></ol>
        </details>
        <p>{{ edition }}<br>{{ slideCount }}</p>
      </aside>
      <main id="notes-content" tabindex="-1">
        <header class="notes-cover">
          <h1>{{ settings.title || configs.title }}</h1>
          <p v-if="settings.subtitle" class="notes-subtitle">{{ settings.subtitle }}</p>
          <p class="notes-byline"><span v-if="author">{{ author }}</span><span v-if="configs.conference">{{ configs.conference }}</span></p>
          <p class="notes-edition">{{ labels.notes }} · {{ edition }}</p>
        </header>
        <p v-if="settings.introduction" class="notes-introduction">{{ settings.introduction }}</p>
        <section v-for="section in sections" :id="section.id" :key="section.id" class="notes-section">
          <h2><span v-if="section.number" class="notes-section-number">{{ section.number }}</span>{{ sectionTitle(section) }}</h2>
          <article v-for="(page, index) in section.pages" :id="page.id" :key="page.id" class="notes-unit" :class="{ 'notes-break-before': page.breakBefore }">
            <h3 v-if="page.subsection && page.subsection !== section.pages[index - 1]?.subsection" :id="page.subsection.id" class="notes-subsection-heading">
              <span class="notes-section-number">{{ page.subsection.number }}</span>{{ page.subsection.title }}
            </h3>
            <header class="notes-unit-heading">
              <component :is="page.subsection ? 'h4' : 'h3'" v-if="section.title || page.subsection">{{ title(page) }}</component>
              <a :href="slideHref(page.no)">{{ labels.slide }} {{ page.no }}</a>
            </header>
            <ScholarlyNotesSlide :page="page" :speaker-notes="speakerNotes" />
          </article>
        </section>
        <footer class="notes-end">
          <p v-if="settings.conclusion">{{ settings.conclusion }}</p>
          <a :href="anchorHref('notes-content')">{{ labels.top }}</a>
        </footer>
      </main>
    </div>
  </div>
</template>
