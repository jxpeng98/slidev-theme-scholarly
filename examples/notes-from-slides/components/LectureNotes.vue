<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, provide, ref } from 'vue'
import { slides } from '#slidev/slides'
import { configs } from '@slidev/client'
import PrintSlide from '@slidev/client/internals/PrintSlide.vue'
import { getSlideTitle } from '../../../utils/documentStructure'

const comparison = ref(false)
const outline = ref<HTMLDetailsElement>()
const titles = ref<Record<number, string>>({})
const lecture = computed(() => configs.themeConfig.lecture as {
  subtitle: string; introduction: string; conclusion: string
})
const base = import.meta.env.BASE_URL
const pages = computed(() => slides.value.map(slide => ({
  slide,
  id: String(slide.meta.slide.frontmatter.lessonId),
  title: titles.value[slide.no] || getSlideTitle(slide),
})))
provide('demo-lecture-reading', true)
provide('scholarly-handout-notes', true)
let mountedSlides = 0
provide('demo-lecture-ready', async () => {
  if (++mountedSlides !== pages.value.length) return
  // Read the compiled headings only after every asynchronous slide has mounted.
  await nextTick()
  for (const page of pages.value) {
    const heading = document.querySelector(`#${page.id} .lesson-reading > h1`)
    if (heading?.textContent) titles.value[page.slide.no] = heading.textContent
  }
  await nextTick()
  await document.fonts.ready
  document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
})
const print = () => window.print()
function closeOutline() { if (matchMedia('(max-width:760px)').matches && outline.value) outline.value.open = false }
onMounted(() => {
  document.documentElement.classList.add('demo-lecture-mode')
  if (outline.value) outline.value.open = !matchMedia('(max-width:760px)').matches
})
onUnmounted(() => document.documentElement.classList.remove('demo-lecture-mode'))
</script>

<template>
  <div class="lecture-notes" :class="{ comparison }">
    <a class="lecture-skip" href="#lecture-main">跳到正文</a>
    <header class="lecture-topbar">
      <a :href="`${base}1`" class="lecture-brand">Scholarly <span>{{ configs.conference }}</span></a>
      <div class="lecture-actions">
        <div class="lecture-switch" role="group" aria-label="阅读方式">
          <button :aria-pressed="!comparison" @click="comparison = false">阅读讲义</button>
          <button :aria-pressed="comparison" @click="comparison = true">对照幻灯片</button>
        </div>
        <button class="lecture-print" @click="print">打印 / PDF</button>
      </div>
    </header>
    <div class="lecture-workspace">
      <aside class="lecture-outline" aria-label="讲义导航">
        <details ref="outline" open>
          <summary>本讲目录</summary>
          <nav><ol><li v-for="page in pages" :key="page.id">
            <a :href="`#${page.id}`" @click="closeOutline">{{ page.slide.no }}　{{ page.title }}</a>
          </li></ol></nav>
        </details>
        <p>三页课堂演示<br>三个对应章节</p>
        <a :href="`${base}1`">从第一页开始演示</a>
      </aside>
      <main id="lecture-main" tabindex="-1">
        <header class="lecture-heading">
          <h1>{{ configs.title }}</h1>
          <p>{{ lecture.subtitle }}</p>
          <span>课程讲义 · 三页同源示例</span>
        </header>
        <p class="lecture-intro">{{ lecture.introduction }}</p>
        <section v-for="page in pages" :id="page.id" :key="page.id" class="lecture-chapter" :aria-labelledby="`title-${page.id}`">
          <header class="lecture-chapter-heading">
            <h2 :id="`title-${page.id}`"><span>{{ page.slide.no }}</span>{{ page.title }}</h2>
            <a :href="`${base}${page.slide.no}`">打开幻灯片 {{ page.slide.no }}</a>
          </header>
          <div class="lecture-unit">
            <div class="lecture-body">
              <PrintSlide :route="page.slide" />
              <div :id="`handout-notes-${page.slide.no}`" class="lecture-details" />
            </div>
            <aside v-if="comparison" class="lecture-slide" :aria-label="`对应幻灯片 ${page.slide.no}`">
              <div class="lecture-slide-label">课堂演示 <a :href="`${base}${page.slide.no}`">打开第 {{ page.slide.no }} 页</a></div>
              <!-- ponytail: three live frames suit this demo; use native preview components before scaling to a full course. -->
              <iframe :src="`${base}${page.slide.no}?embedded=true`" :title="`幻灯片 ${page.slide.no}：${page.title}`" loading="lazy" />
              <p>同一页的核心内容，按演示比例呈现。</p>
            </aside>
          </div>
        </section>
        <footer class="lecture-end"><p>{{ lecture.conclusion }}</p><span>Scholarly · 同源演示示例</span><a href="#lecture-main">回到开头</a></footer>
      </main>
    </div>
  </div>
</template>

<style>
html.demo-lecture-mode, html.demo-lecture-mode body, html.demo-lecture-mode #app { height:auto; overflow:auto; background:#faf8f5; }
.lecture-notes { --lecture-ink:#302528; --lecture-muted:#706368; --lecture-rule:#ddd5cf; --lecture-accent:var(--slidev-theme-primary); color:var(--lecture-ink); background:#faf8f5; font:18px/1.9 "Charter","Iowan Old Style","Songti SC",serif; }
.lecture-notes * { box-sizing:border-box; }
.lecture-notes ::selection { background:#e9d4d5; color:#302528; }
.lecture-notes a { color:inherit; text-underline-offset:4px; }
.lecture-notes a:hover { color:var(--lecture-accent); text-decoration:underline; }
.lecture-notes :focus-visible { outline:2px solid var(--lecture-accent); outline-offset:4px; }
.lecture-skip { position:fixed; left:20px; top:-80px; z-index:20; background:white; padding:12px; }
.lecture-skip:focus { top:12px; }
.lecture-topbar { display:flex; justify-content:space-between; align-items:center; gap:24px; padding:16px 4vw; border-bottom:1px solid var(--lecture-rule); }
.lecture-brand { color:var(--lecture-accent)!important; font-size:23px; font-weight:600; text-decoration:none; }
.lecture-brand span { font:13px var(--scholarly-font-sans); color:var(--lecture-ink); padding-left:24px; }
.lecture-actions { display:flex; align-items:center; gap:22px; font:13px var(--scholarly-font-sans); }
.lecture-actions button { cursor:pointer; min-height:40px; padding:8px 13px; border:0; background:transparent; font:inherit; color:var(--lecture-muted); }
.lecture-switch { display:flex; border:1px solid var(--lecture-rule); border-radius:4px; padding:3px; }
.lecture-switch button[aria-pressed="true"] { background:white; color:var(--lecture-accent); }
.lecture-actions button:hover { color:var(--lecture-accent); }
.lecture-workspace { max-width:1220px; margin:auto; display:grid; grid-template-columns:190px minmax(0,740px); gap:65px; padding:56px 30px 80px; }
.lecture-outline { font:13px/1.8 var(--scholarly-font-sans); align-self:start; position:sticky; top:28px; }
.lecture-outline summary { cursor:pointer; font-weight:600; margin-bottom:18px; }
.lecture-outline ol { list-style:none; padding:0; margin:0 0 32px; }
.lecture-outline li { margin:12px 0; }
.lecture-outline a { text-decoration:none; }
.lecture-outline p { color:var(--lecture-muted); border-top:1px solid var(--lecture-rule); padding-top:18px; margin:0 0 16px; }
.lecture-notes main { min-width:0; }
.lecture-heading { border-bottom:1px solid var(--lecture-rule); padding-bottom:28px; }
.lecture-heading h1 { margin:0 0 14px; font-size:58px; line-height:1.2; font-weight:600; color:var(--lecture-accent); }
.lecture-heading p { font-size:22px; margin:0 0 18px; }
.lecture-heading > span { font:13px var(--scholarly-font-sans); color:var(--lecture-muted); }
.lecture-intro { margin:32px 0 44px; }
.lecture-chapter { scroll-margin-top:24px; margin-bottom:46px; }
.lecture-chapter + .lecture-chapter { border-top:1px solid var(--lecture-rule); padding-top:30px; }
.lecture-chapter-heading { margin-bottom:24px; }
.lecture-chapter-heading h2 { font-size:30px; line-height:1.4; font-weight:600; color:var(--lecture-accent); margin:0 0 8px; }
.lecture-chapter-heading h2 > span { font-size:21px; margin-right:18px; font-variant-numeric:tabular-nums; }
.lecture-chapter-heading > a { font:12px var(--scholarly-font-sans); color:var(--lecture-muted); text-decoration:underline; }
.lecture-unit { display:grid; grid-template-columns:minmax(0,1fr); align-items:start; gap:32px; }
.lecture-body { min-width:0; }
.lecture-body .print-slide-container { width:auto!important; height:auto!important; overflow:visible; background:transparent; break-after:auto; transform:none; }
.lecture-body .slidev-page { position:static; width:auto; height:auto; scale:none; user-select:text!important; }
.lecture-body .lesson-reading > h1 { display:none; }
.lecture-body p { margin:0 0 18px; }
.lecture-body :is(ul,ol) { padding-left:1.4em; margin:16px 0 24px; }
.lecture-body ul { list-style:disc; }
.lecture-body ol { list-style:decimal; }
.lecture-body li { margin:7px 0; }
.lecture-body h3 { font-size:22px; font-weight:600; line-height:1.5; margin:30px 0 14px; break-after:avoid; }
.lecture-body .handout-public-notes { font:inherit; }
.lecture-body .handout-public-notes :is(h1,h2,h3,h4) { color:inherit; }
.lecture-body .handout-public-notes { margin:0; }
.lecture-body .katex-display { overflow-x:auto; overflow-y:hidden; padding:12px 0; margin:18px 0; }
.lecture-body .katex { font-size:1.08em; }
.lecture-body table { width:100%; border-collapse:collapse; font-size:16px; font-variant-numeric:tabular-nums; margin:22px 0; }
.lecture-body :is(th,td) { border-bottom:1px solid var(--lecture-rule); padding:10px 12px; text-align:left; }
.lecture-body th { font:13px/1.7 var(--scholarly-font-sans); color:var(--lecture-muted); }
.lecture-body :is(th,td):first-child { padding-left:0; }
.lecture-details { border-top:1px solid var(--lecture-rule); margin-top:24px; padding-top:4px; }
.lecture-slide { min-width:0; position:sticky; top:28px; font:12px/1.8 var(--scholarly-font-sans); color:var(--lecture-muted); }
.lecture-slide-label { display:flex; justify-content:space-between; gap:12px; margin-bottom:10px; }
.lecture-slide iframe { display:block; width:100%; aspect-ratio:16/9; border:1px solid var(--lecture-rule); background:#faf8f5; }
.lecture-slide p { margin-top:12px; }
.comparison .lecture-workspace { max-width:1480px; grid-template-columns:165px minmax(0,1fr); gap:45px; }
.comparison .lecture-unit { grid-template-columns:minmax(0,1fr) 360px; gap:36px; }
.comparison .lecture-heading,.comparison .lecture-intro { max-width:740px; }
.lecture-end { border-top:1px solid var(--lecture-rule); padding-top:26px; }
.lecture-end p { margin:0 0 26px; }
.lecture-end > :is(span,a) { font:12px var(--scholarly-font-sans); color:var(--lecture-muted); }
.lecture-end > a { float:right; }
@media(max-width:1150px) { .lecture-workspace { gap:34px; grid-template-columns:160px minmax(0,1fr); } .comparison .lecture-unit { grid-template-columns:minmax(0,1fr); } .lecture-slide { position:static; max-width:480px; } }
@media(max-width:760px) {
  .lecture-topbar { display:block; padding:16px 20px; }
  .lecture-brand span { padding-left:14px; font-size:12px; }
  .lecture-actions { justify-content:space-between; gap:8px; margin-top:16px; }
  .lecture-workspace,.comparison .lecture-workspace { display:block; padding:22px 22px 44px; }
  .lecture-outline { position:static; border-bottom:1px solid var(--lecture-rule); margin-bottom:30px; padding-bottom:8px; }
  .lecture-outline > :is(p,a) { display:none; }
  .lecture-heading h1 { font-size:42px; }
  .lecture-heading p { font-size:20px; }
  .lecture-notes { font-size:17px; }
  .lecture-chapter-heading h2 { font-size:26px; }
  .lecture-body h3 { font-size:21px; }
  .lecture-body table { font-size:14px; }
  .lecture-body :is(th,td) { padding:9px 5px; }
}
@page { size:A4; margin:18mm 20mm; }
@media print {
  html.demo-lecture-mode,html.demo-lecture-mode body,html.demo-lecture-mode #app,.lecture-notes { background:white; }
  .lecture-topbar,.lecture-outline,.lecture-slide,.lecture-skip,.lecture-chapter-heading > a,.lecture-end > a { display:none!important; }
  .lecture-workspace,.comparison .lecture-workspace { display:block; padding:0; max-width:none; }
  .lecture-unit,.comparison .lecture-unit { display:block; }
  .lecture-heading h1 { font-size:30pt; }
  .lecture-heading p { font-size:13pt; }
  .lecture-notes { font-size:11pt; line-height:1.75; }
  .lecture-intro { margin:6mm 0; }
  .lecture-heading { padding-bottom:16px; }
  .lecture-chapter { margin-bottom:6mm; }
  .lecture-chapter + .lecture-chapter { break-before:page; border:0; padding-top:0; }
  .lecture-chapter-heading h2 { font-size:20pt; }
  .lecture-body h3 { font-size:13pt; margin:16px 0 8px; }
  .lecture-body p { margin:0 0 9px; }
  .lecture-body :is(ul,ol) { margin:8px 0 12px; }
  .lecture-body li { margin:4px 0; }
  .lecture-body .katex-display { margin:10px 0; padding:4px 0; }
  .lecture-body table { font-size:10pt; margin:12px 0; }
  .lecture-body :is(th,td) { padding:6px 10px; }
  .lecture-details { margin-top:14px; }
  .lecture-end { padding-top:14px; }
  .lecture-end p { margin-bottom:12px; }
  .lecture-body :is(p,li) { orphans:3; widows:3; }
  .lecture-body .katex-display,.lecture-body tr { break-inside:avoid; }
  .lecture-chapter-heading { break-after:avoid; }
}
</style>
