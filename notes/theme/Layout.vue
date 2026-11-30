<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useData } from 'vitepress'

const { site, page, frontmatter, theme } = useData()
const chinese = computed(() => site.value.lang.startsWith('zh'))
const labels = computed(() => chinese.value
  ? { contents: '本讲目录', print: '打印 / 保存 PDF', skip: '跳到正文', missing: '没有找到这一页', home: '返回讲义', end: '本讲结束' }
  : { contents: 'Contents', print: 'Print / Save PDF', skip: 'Skip to content', missing: 'Page not found', home: 'Back to notes', end: 'End of notes' })
const title = computed(() => frontmatter.value.title || site.value.title)
const headers = computed(() => page.value.headers || [])
const outlineOpen = ref(true)
let viewport: MediaQueryList | undefined
const syncOutline = () => { outlineOpen.value = viewport?.matches ?? true }
onMounted(() => {
  viewport = window.matchMedia('(min-width: 801px)')
  syncOutline()
  viewport.addEventListener('change', syncOutline)
})
onUnmounted(() => viewport?.removeEventListener('change', syncOutline))
const palette = computed(() => ({
  '--notes-accent': theme.value.palette.primary,
  '--notes-ground': theme.value.palette.background,
  '--notes-ink': theme.value.palette.foreground,
}))
const print = () => window.print()
</script>

<template>
  <div class="scholarly-notes" :style="palette">
    <a class="notes-skip" href="#notes-main">{{ labels.skip }}</a>
    <header class="notes-toolbar">
      <a :href="site.base" class="notes-course">{{ frontmatter.course || site.title }}</a>
      <button type="button" @click="print">{{ labels.print }}</button>
    </header>
    <div v-if="page.isNotFound" class="notes-not-found">
      <h1>{{ labels.missing }}</h1><a :href="site.base">{{ labels.home }}</a>
    </div>
    <div v-else class="notes-layout">
      <aside class="notes-sidebar">
        <details :open="outlineOpen">
          <summary>{{ labels.contents }}</summary>
          <nav :aria-label="labels.contents">
            <ul>
              <li v-for="heading in headers" :key="heading.link">
                <a :href="heading.link">{{ heading.title }}</a>
                <ul v-if="heading.children.length">
                  <li v-for="child in heading.children" :key="child.link"><a :href="child.link">{{ child.title }}</a></li>
                </ul>
              </li>
            </ul>
          </nav>
        </details>
      </aside>
      <main id="notes-main" tabindex="-1">
        <header class="notes-cover">
          <h1>{{ title }}</h1>
          <p v-if="frontmatter.description" class="notes-description">{{ frontmatter.description }}</p>
          <p v-if="frontmatter.author || frontmatter.date" class="notes-byline">
            <span v-if="frontmatter.author">{{ frontmatter.author }}</span>
            <span v-if="frontmatter.date">{{ frontmatter.date }}</span>
          </p>
        </header>
        <Content id="notes-content" class="notes-prose" />
        <footer class="notes-end">{{ labels.end }}<a href="#notes-main">{{ title }}</a></footer>
      </main>
    </div>
  </div>
</template>
