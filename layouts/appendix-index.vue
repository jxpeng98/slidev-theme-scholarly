<template>
  <div class="slidev-layout appendix-index h-full flex flex-col">
    <ScholarlyHeader
      v-if="hasHeader"
      class="flex-shrink-0"
      :title="headerTitle"
      :subtitle="headerSubtitle"
    />
    <main class="appendix-index-main" :class="{ 'has-header': hasHeader }" :style="computedStyles">
      <section class="appendix-index-heading">
        <p v-if="eyebrow" class="appendix-index-eyebrow">{{ eyebrow }}</p>
        <h1>{{ heading }}</h1>
        <p v-if="description" class="appendix-index-description">{{ description }}</p>
      </section>

      <section class="appendix-index-list">
        <article
          v-for="(item, index) in normalizedItems"
          :key="`${item.title}-${index}`"
          class="appendix-index-item"
        >
          <span class="appendix-index-code">{{ item.label || `A${index + 1}` }}</span>
          <div class="appendix-index-copy">
            <h2>{{ item.title }}</h2>
            <p v-if="item.description">{{ item.description }}</p>
          </div>
          <SlideLink v-if="targetPage(item.page)" :to="targetPage(item.page)!" class="appendix-index-page" :aria-label="`${item.title}, ${item.page}`">{{ item.page }}</SlideLink>
          <span v-else-if="item.page" class="appendix-index-page">{{ item.page }}</span>
        </article>
        <p v-if="!normalizedItems.length" class="appendix-index-empty">{{ isChinese ? '暂无附录条目。请在附录页设置标题，或手动配置 items。' : 'No appendix entries. Add titles to appendix slides or supply items.' }}</p>
      </section>

      <section v-if="$slots.default" class="appendix-index-body">
        <slot />
      </section>
    </main>
    <ScholarlyFooter class="flex-shrink-0" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import SlideLink from '@slidev/client/builtin/Link.vue'
import { documentStructure } from '../utils/useDocumentStructure'
import { useSlideContext } from '@slidev/client'
import ScholarlyHeader from '../components/ScholarlyHeader.vue'
import ScholarlyFooter from '../components/ScholarlyFooter.vue'
import { useFontSizeStyles } from '../utils/useFontSizeStyles'

interface AppendixItem {
  label?: string
  title: string
  description?: string
  page?: string | number
}

const props = withDefaults(defineProps<{
  title?: string
  subtitle?: string
  heading?: string
  description?: string
  eyebrow?: string
  items?: AppendixItem[]
}>(), {
  eyebrow: 'Appendix',
  items: undefined,
})

const { $slidev, $page } = useSlideContext()
const computedStyles = useFontSizeStyles()

const isChinese = computed(() => String(($slidev.configs as any)?.lang || '').startsWith('zh'))
const headerTitle = computed(() => props.title || '')
const headerSubtitle = computed(() => props.subtitle || '')
const hasHeader = computed(() => Boolean(headerTitle.value || headerSubtitle.value))
const heading = computed(() => props.heading || headerTitle.value || (isChinese.value ? '附录索引' : 'Appendix Index'))
const normalizedItems = computed<AppendixItem[]>(() => {
  if (props.items) return props.items
  const { outline, pages } = documentStructure.value
  const sections = outline.filter(node => node.appendix && node.level === 1 && !node.hidden && node.no !== Number($page.value))
  if (sections.length) return sections.map(node => ({ label: node.number, title: node.title, description: node.subtitle, page: node.no }))
  return pages.filter(page => page.appendix && !page.hidden && page.no !== Number($page.value) && page.layout !== 'appendix-index' && page.title)
    .map((page, index) => ({ label: `A${index + 1}`, title: page.title, page: page.no }))
})
const targetPage = (value: AppendixItem['page']): number | undefined => {
  const number = Number(value)
  return Number.isInteger(number) && documentStructure.value.pages.some(page => page.no === number) ? number : undefined
}
</script>

<style scoped>
.appendix-index-main {
  flex: 1;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 0.95rem;
  padding: 2rem 2.5rem calc(var(--scholarly-footer-height) + 1rem);
  overflow: auto;
}

.appendix-index-main.has-header {
  padding-top: calc(var(--scholarly-header-height) + 0.75rem);
}

.appendix-index-eyebrow {
  margin: 0 0 0.3rem;
  color: var(--scholarly-content-accent-fg, var(--slidev-theme-primary));
  font-family: var(--scholarly-font-sans);
  font-size: var(--scholarly-text-xs);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.appendix-index-heading h1 {
  margin: 0;
  color: var(--scholarly-content-fg, var(--scholarly-text-primary));
  font-family: var(--scholarly-font-sans);
  font-size: 1.55rem;
  line-height: 1.16;
}

.appendix-index-description {
  max-width: 58rem;
  margin: 0.35rem 0 0;
  color: var(--scholarly-content-fg-muted);
  font-size: var(--scholarly-text-sm);
  line-height: 1.45;
}

.appendix-index-list {
  display: grid;
  gap: 0.7rem;
  align-content: start;
  min-height: 0;
  overflow: auto;
}

.appendix-index-item,
.appendix-index-body {
  min-width: 0;
  border: 1px solid var(--scholarly-content-border);
  border-radius: 0.5rem;
  background: var(--scholarly-content-surface);
}

.appendix-index-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 0.8rem;
  align-items: center;
  padding: 0.75rem 0.9rem;
}

.appendix-index-code,
.appendix-index-page {
  display: inline-grid;
  place-items: center;
  border-radius: 0.35rem;
  font-family: var(--scholarly-font-sans);
  font-weight: 800;
}

.appendix-index-code {
  min-width: 2.4rem;
  height: 2.1rem;
  background: var(--slidev-theme-primary);
  color: var(--scholarly-content-on-primary);
  font-size: var(--scholarly-text-sm);
}

.appendix-index-page {
  min-width: 2.5rem;
  height: 1.8rem;
  border: 1px solid var(--scholarly-content-border);
  background: var(--scholarly-content-surface-muted);
  color: var(--scholarly-content-accent-fg, var(--slidev-theme-primary));
  font-size: var(--scholarly-text-xs);
}

.appendix-index-page:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}
.appendix-index-empty {
  color: var(--scholarly-content-fg-muted);
  font-size: var(--scholarly-text-sm);
}

.appendix-index-copy h2 {
  margin: 0;
  color: var(--scholarly-content-fg, var(--scholarly-text-primary));
  font-family: var(--scholarly-font-sans);
  font-size: 0.95rem;
  line-height: 1.2;
}

.appendix-index-copy p {
  margin: 0.22rem 0 0;
  color: var(--scholarly-content-fg-muted);
  font-size: var(--scholarly-text-xs);
  line-height: 1.45;
}

.appendix-index-body {
  padding: 0.75rem 0.9rem;
  background: var(--scholarly-content-surface-muted);
  color: var(--scholarly-content-fg-muted);
}

.appendix-index-body :deep(p) {
  margin: 0;
}
</style>
