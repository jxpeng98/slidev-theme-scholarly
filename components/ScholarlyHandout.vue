<script setup lang="ts">
import { computed, onMounted, onUnmounted, provide, ref } from 'vue'
import { slides } from '#slidev/slides'
import { configs, slideWidth, slideHeight } from '@slidev/client'
import { injectionSlideScale } from '@slidev/client/constants.ts'
import PrintSlide from '@slidev/client/internals/PrintSlide.vue'
import NoteDisplay from '@slidev/client/internals/NoteDisplay.vue'
import { handoutOptions, handoutRange } from '../shared/handout.mjs'
import { getSlideTitle } from '../utils/documentStructure'

const query = new URLSearchParams(location.search)
const error = ref('')
let options = handoutOptions()
let range: number[] = []
try {
  options = handoutOptions(Object.fromEntries(query))
  range = handoutRange(slides.value.length, query.get('range'))
} catch (cause) {
  error.value = (cause as Error).message
}
const chinese = String(configs.lang).startsWith('zh')
const labels = chinese
  ? { handout: '幻灯片讲义', student: '学生版', teacher: '讲师版', print: '打印 / 保存 PDF', notes: '思考与笔记', speaker: '演讲者备注', empty: '此范围没有可用于讲义的页面。', slide: '幻灯片', noNotes: '本页没有演讲者备注。' }
  : { handout: 'Handout', student: 'Student edition', teacher: 'Teacher edition', print: 'Print / Save PDF', notes: 'Reflections & notes', speaker: 'Presenter notes', empty: 'No handout slides in this range.', slide: 'Slide', noNotes: 'No presenter notes for this slide.' }
const pages = computed(() => slides.value.filter(slide => range.includes(slide.no) && slide.meta.slide.frontmatter.handout !== false))
const compact = options.layout === 'compact'
const teacher = options.audience === 'teacher'
const edition = options.speakerNotes
  ? (chinese ? '讲师版 · 含演讲者备注' : 'Teacher edition · With presenter notes')
  : teacher ? labels.teacher : labels.student
provide('scholarly-handout-notes', !compact)
provide('scholarly-notes-audience', options.audience)
const paperWidth = options.paper === 'letter' ? 215.9 : 210
const paperHeight = options.paper === 'letter' ? 279.4 : 297
const columns = compact && options.perPage > 2 ? 2 : 1
const rows = options.perPage / columns
// Reserve paper space for the deck heading, captions and row gaps before scaling slides.
const maxSlideHeight = (paperHeight - 24 - 32 - (rows - 1) * 8) / rows - 16
const widthMm = compact
  ? Math.min((paperWidth - 24 - (columns - 1) * 8) / columns, maxSlideHeight * slideWidth.value / slideHeight.value)
  : paperWidth - 32
const scale = computed(() => widthMm * 96 / 25.4 / slideWidth.value)
provide(injectionSlideScale, scale)
const groups = computed(() => {
  const size = compact ? options.perPage : 1
  return Array.from({ length: Math.ceil(pages.value.length / size) }, (_, i) => pages.value.slice(i * size, (i + 1) * size))
})
const style = computed(() => ({
  '--handout-width': `${paperWidth}mm`,
  '--handout-height': `${paperHeight}mm`,
  '--handout-columns': columns,
  '--handout-slide-width': `${widthMm}mm`,
  '--handout-slide-height': `${slideHeight.value * scale.value}px`,
  '--handout-scale': scale.value,
}))
const printStyle = document.createElement('style')
printStyle.textContent = `@page { size: ${options.paper === 'letter' ? 'Letter' : 'A4'} portrait; margin: ${compact ? 12 : 16}mm; }`
onMounted(() => {
  document.head.append(printStyle)
  document.documentElement.classList.add('scholarly-handout-mode')
})
onUnmounted(() => {
  printStyle.remove()
  document.documentElement.classList.remove('scholarly-handout-mode')
})
const print = () => window.print()
</script>

<template>
  <main id="scholarly-handout" :class="{ 'is-compact': compact, 'is-teacher': teacher }" :style="style" :data-audience="options.audience">
    <nav class="handout-toolbar" :aria-label="labels.handout">
      <span>{{ labels.handout }} · {{ edition }}</span>
      <button type="button" :disabled="!!error || !pages.length" @click="print">{{ labels.print }}</button>
    </nav>
    <p v-if="error" class="handout-error" role="alert">{{ error }}</p>
    <p v-else-if="!pages.length" class="handout-empty">{{ labels.empty }}</p>
    <template v-else>
      <section v-for="(group, index) in groups" :key="index" class="handout-sheet">
        <header class="handout-heading">
          <span class="handout-document-title">{{ configs.title }}</span>
          <span>{{ edition }}<template v-if="compact"> · {{ index + 1 }} / {{ groups.length }}</template></span>
        </header>
        <div class="handout-rows">
          <article v-for="slide in group" :key="slide.no" :data-handout-slide="slide.no" class="handout-row">
            <figure class="handout-figure">
              <figcaption><span :aria-label="`${labels.slide} ${slide.no}`">{{ String(slide.no).padStart(2, '0') }}</span><h1>{{ getSlideTitle(slide) }}</h1></figcaption>
              <div :id="String(slide.no)" class="handout-slide-frame">
                <PrintSlide :route="slide" />
              </div>
            </figure>
            <div v-if="!compact" class="handout-reading">
              <div :id="`handout-notes-${slide.no}`" class="handout-notes-target" />
              <aside v-if="options.speakerNotes && slide.meta.slide.noteHTML" class="handout-notes handout-teaching" :aria-label="labels.speaker">
                <h2>{{ labels.speaker }}</h2>
                <NoteDisplay :note-html="slide.meta.slide.noteHTML" :note="slide.meta.slide.note" :highlight="false" />
              </aside>
              <aside v-else-if="!teacher" class="handout-notes handout-writing" :aria-label="labels.notes">
                <h2>{{ labels.notes }}</h2>
                <div class="handout-writing-lines" aria-hidden="true"><div v-for="line in 3" :key="line" /></div>
              </aside>
            </div>
          </article>
        </div>
      </section>
    </template>
  </main>
</template>

<style>
html.scholarly-handout-mode, html.scholarly-handout-mode body, html.scholarly-handout-mode #app {
  height: auto;
  overflow: auto;
  background: #e8e7e3;
}
#scholarly-handout {
  --handout-ink: #292923;
  --handout-muted: #626259;
  --handout-rule: #d8d8d0;
  color: var(--handout-ink);
  font-family: var(--scholarly-font-body);
  font-size: 11pt;
  line-height: 1.55;
  color-scheme: light;
}
#scholarly-handout ::selection { color: #182d43; background: #dce7ee; }
.handout-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  max-width: var(--handout-width);
  margin: 1rem auto;
  padding: 0 1rem;
  font-family: var(--scholarly-font-sans);
  font-size: 13px;
}
.handout-toolbar button {
  border: 1px solid var(--handout-rule);
  border-radius: 4px;
  min-height: 40px;
  padding: .5rem 1rem;
  color: var(--handout-ink);
  background: #fff;
  cursor: pointer;
}
.handout-toolbar button:hover { background: #f6f6f2; border-color: var(--handout-muted); }
.handout-toolbar button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
.handout-toolbar button:disabled { opacity: .5; cursor: not-allowed; }
.handout-error, .handout-empty { margin: 2rem; }
.handout-sheet {
  box-sizing: border-box;
  width: var(--handout-width);
  min-height: var(--handout-height);
  padding: 12mm 16mm 16mm;
  margin: 0 auto 8mm;
  background: #fff;
  break-after: page;
}
.handout-sheet:last-child { break-after: auto; }
.handout-heading {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 6mm;
  border-bottom: 1px solid var(--handout-rule);
  padding-bottom: 3mm;
  margin-bottom: 7mm;
  font-family: var(--scholarly-font-sans);
  font-size: 8pt;
  color: var(--handout-muted);
}
.handout-document-title { overflow-wrap: anywhere; }
.handout-heading > span:last-child { flex-shrink: 0; font-variant-numeric: tabular-nums; }
.handout-figure { margin: 0; min-width: 0; break-inside: avoid; }
.handout-figure figcaption { display: flex; gap: 4mm; align-items: baseline; margin-bottom: 5mm; }
.handout-figure figcaption > span { font-size: 11pt; color: var(--handout-muted); font-variant-numeric: tabular-nums; }
.handout-figure h1 { font-family: var(--scholarly-font-serif); font-size: 22pt; font-weight: 600; line-height: 1.2; margin: 0; overflow-wrap: anywhere; }
.handout-slide-frame { width: var(--handout-slide-width); height: var(--handout-slide-height); outline: 1px solid var(--handout-rule); }
.handout-slide-frame > .print-slide-container {
  zoom: var(--handout-scale);
  transform: none;
  break-after: auto !important;
  --slidev-slide-container-scale: var(--handout-scale);
}
.handout-reading { margin-top: 7mm; }
.handout-public-notes { margin-bottom: 6mm; }
.handout-public-notes + .handout-public-notes { margin-top: 6mm; }
.handout-public-notes :is(h1, h2, h3, h4) { font-family: var(--scholarly-font-serif); color: inherit; font-weight: 600; line-height: 1.3; margin: 6mm 0 2mm; break-after: avoid; }
.handout-public-notes :is(h1, h2) { font-size: 15pt; }
.handout-public-notes :is(h3, h4) { font-size: 12pt; }
.handout-public-notes > :first-child { margin-top: 0; }
.handout-public-notes[data-notes-label] { border-left: 1.5pt solid var(--handout-rule); padding-left: 4mm; }
.handout-public-notes[data-notes-label]::before { content: attr(data-notes-label); display: block; margin-bottom: 1.5mm; font: 600 8.5pt/1.4 var(--scholarly-font-sans, sans-serif); color: var(--handout-muted); }
.handout-public-notes :is(p, ul, ol, blockquote, pre, table) { margin: 0 0 3mm; }
.handout-public-notes :is(ul, ol) { padding-left: 1.3em; }
.handout-public-notes ul { list-style: disc; }
.handout-public-notes ol { list-style: decimal; }
.handout-public-notes li { margin: 1mm 0; }
.handout-public-notes :is(p, li) { orphans: 3; widows: 3; }
.handout-public-notes { overflow-wrap: anywhere; }
.handout-public-notes img { max-width: 100%; }
.handout-public-notes table { width: 100%; border-collapse: collapse; font-size: 10pt; }
.handout-public-notes :is(th, td) { text-align: left; padding: 2mm; border-bottom: 1px solid var(--handout-rule); }
.handout-public-notes pre { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 9pt; padding: 3mm; }
.handout-public-notes a, .handout-notes .slidev-note a { color: #244e6d; text-decoration: underline; text-underline-offset: .15em; }
.handout-notes { min-width: 0; }
.handout-notes h2 { font-family: var(--scholarly-font-sans); font-size: 9pt; font-weight: 600; margin: 0 0 3mm; color: var(--handout-muted); break-after: avoid; }
.handout-teaching { padding-top: 4mm; margin-top: 6mm; border-top: 1px solid var(--handout-rule); }
.handout-notes .slidev-note { color: var(--handout-ink); font-size: 11pt; line-height: 1.55; overflow: visible; max-width: none; }
.handout-notes .slidev-note :is(p, li, strong, em, h1, h2, h3, code) { color: inherit; }
.handout-notes .slidev-note pre { white-space: pre-wrap; overflow-wrap: anywhere; }
.handout-notes .slidev-note img { max-width: 100%; }
.handout-notes .slidev-note .slidev-note-click-mark { display: none; }
.handout-writing { margin-top: 7mm; break-inside: avoid; }
.handout-writing-lines > div { height: 8mm; border-bottom: 1px solid var(--handout-rule); }
.is-compact .handout-sheet { padding: 12mm; }
.is-compact .handout-rows { display: grid; grid-template-columns: repeat(var(--handout-columns), 1fr); gap: 8mm; }
.is-compact .handout-figure { width: var(--handout-slide-width); margin: 0 auto; }
.is-compact .handout-figure figcaption { gap: 2mm; margin-bottom: 3mm; }
.is-compact .handout-figure :is(h1, figcaption > span) { font-size: 9pt; line-height: 1.4; }
@media print {
  html.scholarly-handout-mode, html.scholarly-handout-mode body, html.scholarly-handout-mode #app { background: white; }
  #scholarly-handout { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .handout-toolbar { display: none; }
  #scholarly-handout .handout-sheet { width: auto; min-height: 0; padding: 0; margin: 0; }
}
</style>
