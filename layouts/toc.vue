<template>
  <div class="slidev-layout toc flex flex-col h-full">
    <div
      ref="contentWrapperRef"
      class="flex-grow toc-container"
    >
      <div
        ref="contentInnerRef"
        class="toc-content"
        :style="computedStyles"
        >
        <h1 v-if="tocTitle" class="toc-title">
          {{ tocTitle }}
        </h1>
        
        <!-- TOC Items as ordered list style -->
        <ol class="toc-list">
          <li 
            v-for="(section, idx) in tocSections" 
            :key="idx"
            class="toc-item"
            :class="{
              'toc-item--no-numbers': !showNumbers,
              'toc-item--subsection': section.level === 2,
              'is-active': highlightCurrent && section.isActive,
              'is-inactive': highlightCurrent && hasActiveSection && !section.isActive
            }"
          >
            <component :is="section.slideNo ? SlideLink : 'span'" :to="section.slideNo" class="toc-link" :aria-current="section.isActive ? 'location' : undefined">
            <!-- Section number -->
            <span v-if="showNumbers" class="toc-number">
              {{ section.number }}
            </span>
            
            <!-- Content -->
            <span class="toc-section-title">{{ section.title }}</span>
            <span v-if="section.subtitle" class="toc-section-subtitle">
              — {{ section.subtitle }}
            </span>
            </component>
          </li>
        </ol>
        
        <!-- Slot for additional content -->
        <div v-if="$slots.default" class="mt-4">
          <slot />
        </div>
      </div>
    </div>
    <ScholarlyFooter class="flex-shrink-0" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import SlideLink from '@slidev/client/builtin/Link.vue'
import { documentStructure } from '../utils/useDocumentStructure'
import { useSlideContext } from '@slidev/client'
import ScholarlyFooter from '../components/ScholarlyFooter.vue'
import { useAutoFontSize } from '../utils/useAutoFontSize'
import { useFontSizeStyles } from '../utils/useFontSizeStyles'
import { sanitizeMarkdownHeadingTitle } from '../utils/outlineTitle'

interface TocSection {
  number: string
  level: number
  title: string
  subtitle?: string
  slideNo?: number
  isActive: boolean
}

const props = withDefaults(defineProps<{
  /** Custom title for the TOC (default: 'Outline'), set to false to hide */
  title?: string | false
  /** Overrides title without changing the presentation title on page one. */
  heading?: string | false
  /** Show section numbers (default: true) */
  showNumbers?: boolean
  /** Highlight the current active section (default: true) */
  highlightCurrent?: boolean
  /** Include appendix sections in the main outline */
  includeAppendix?: boolean
  /** Visible heading depth */
  depth?: number
  /** Manually specify sections (overrides auto-extraction) */
  sections?: string[]
}>(), {
  includeAppendix: false,
  depth: 2,
  title: undefined,
  heading: undefined,
  showNumbers: true,
  highlightCurrent: true,
})

const { $slidev, $frontmatter, $page } = useSlideContext()

// TOC title - from frontmatter or default
const tocTitle = computed(() => {
  const title = props.heading ?? props.title ?? $frontmatter?.title
  if (title === false) return ''
  if (typeof title === 'string' && title.trim()) return title

  const slidevConfigs = $slidev?.configs as any
  const lang = String(slidevConfigs?.lang || slidevConfigs?.language || 'en')
  return lang.startsWith('zh') ? '目录' : 'Outline'
})

// Refs for auto-font-size
const contentWrapperRef = ref<HTMLElement>()
const contentInnerRef = ref<HTMLElement>()

// Auto-adjusting font size based on content
const { fontSize: contentFontSize } = useAutoFontSize(contentWrapperRef, contentInnerRef)
const computedStyles = useFontSizeStyles(contentFontSize)

const tocSections = computed<TocSection[]>(() => {
  if (props.sections?.length) {
    return props.sections.map((title, index) => ({
      title: sanitizeMarkdownHeadingTitle(title) || title.trim() || `Section ${index + 1}`,
      number: String(index + 1), level: 1, isActive: false,
    }))
  }
  const structure = documentStructure.value
  const current = structure.pages.find(page => page.no === Number($page.value))
  return structure.outline.filter(node => !node.hidden && node.level <= props.depth && (props.includeAppendix || !node.appendix))
    .map(node => ({
      ...node, slideNo: node.no,
      isActive: node.level === 1 ? current?.section === node : current?.subsection === node,
    }))
})
const hasActiveSection = computed(() => tocSections.value.some(section => section.isActive))

const showNumbers = computed(() => props.showNumbers !== false)
const highlightCurrent = computed(() => props.highlightCurrent !== false)
</script>

<style scoped>
/* Container - matching bullets layout pattern */
.toc-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2rem 3rem calc(var(--scholarly-footer-height) + 0.5rem);
}

.toc-container.has-header {
  padding-top: 60px;
}

.toc-content {
  max-width: 90%;
}

/* Title - matching bullets h1/h2 style */
.toc-title {
  margin-bottom: 1.5rem;
  color: var(--scholarly-content-accent-fg, var(--slidev-theme-primary, #1e3a5f));
  font-family: var(--scholarly-font-sans, sans-serif);
  font-size: 2rem;
  font-weight: 700;
}

/* TOC List - matching bullets ol style */
.toc-list {
  list-style: none;
  padding: 0;
  margin: 0;
  counter-reset: item;
}

/* TOC Item - matching bullets ol > li style */
	.toc-item {
	  position: relative;
	  padding-left: 2.5rem;
	  margin-bottom: 1rem;
  font-size: 1.25rem;
  line-height: 1.6;
  cursor: pointer;
	  transition: opacity 0.15s ease;
	}

	.toc-item.toc-item--no-numbers {
	  padding-left: 0;
	}

	.toc-item:hover {
	  opacity: 0.8;
	}

.toc-item.is-active {
  font-weight: 600;
}

.toc-item.is-inactive {
  opacity: 0.6;
}

.toc-item.is-inactive:hover {
  opacity: 0.85;
}

.toc-link {
  display: block;
  border: 0;
  color: inherit;
  text-decoration: none;
}
.toc-link:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 4px;
}
.toc-item--subsection {
  margin-left: 1.25rem;
  margin-bottom: 0.55rem;
  font-size: 1.05rem;
}
.toc-item--subsection .toc-number {
  width: auto;
  height: auto;
  background: none;
  color: var(--scholarly-content-fg-muted);
  box-shadow: none;
}

/* Section number */
.toc-number {
  position: absolute;
  left: 0;
  top: 0.1em;
  width: 1.75rem;
  height: 1.75rem;
  background: var(--slidev-theme-primary, #1e3a5f);
  color: var(--scholarly-content-on-primary, white);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  font-weight: 600;
  font-family: var(--scholarly-font-sans, sans-serif);
}

.toc-item.is-active .toc-number {
  box-shadow: 0 2px 4px rgba(30, 58, 95, 0.3);
}

/* Section title */
.toc-section-title {
  color: var(--scholarly-content-fg, #1f2937) !important;
  font-family: var(--scholarly-font-serif, serif);
}

.toc-item.is-active .toc-section-title {
  color: var(--scholarly-content-accent-fg, var(--slidev-theme-primary, #1e3a5f)) !important;
}

/* Section subtitle */
.toc-section-subtitle {
  color: var(--scholarly-content-fg-muted, #6b7280) !important;
  font-size: 0.85em;
  font-style: italic;
  margin-left: 0.25em;
}

/* Strong text emphasis - matching bullets */
.toc-content :deep(strong) {
  color: var(--scholarly-content-accent-fg, var(--slidev-theme-primary, #1e3a5f));
}
</style>
