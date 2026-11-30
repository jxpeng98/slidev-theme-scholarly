<template>
  <footer class="fixed bottom-0 left-0 right-0 z-50">
    <div class="beamer-footer">
      <div class="beamer-footer-left">{{ leftContent }}</div>
      <div class="beamer-footer-center">{{ middleContent }}</div>
      <div class="beamer-footer-right">
        <div
          v-if="showInteractiveControls"
          class="beamer-footer-toolbar"
        >
          <BeamerNavControls />
          <FooterTocControl />
          <a v-if="notesLink" class="beamer-nav-button" :href="notesLink" :title="notesLabel" :aria-label="notesLabel">
            <svg class="beamer-nav-icon" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 2.5h7l3 3v8H3z M10 2.5v3h3 M5.5 8h5 M5.5 10.5h5" />
            </svg>
          </a>
          <button
            v-if="internalAnchorReturnAvailable"
            type="button"
            class="beamer-nav-button beamer-nav-button-return"
            :title="backToSourceLabel"
            :aria-label="backToSourceLabel"
            @click="void goBackToAnchorSource()"
          >
            <svg
              class="beamer-nav-icon beamer-nav-icon-return"
              viewBox="0 0 16 16"
              aria-hidden="true"
            >
              <path d="M6.25 5.25L3.5 8L6.25 10.75" />
              <path d="M4 8H9.25C11.32 8 13 9.68 13 11.75V12" />
            </svg>
            <span class="beamer-nav-button-label">{{ backToSourceLabel }}</span>
          </button>
          <span
            v-if="pageNumber.current"
            class="beamer-footer-page"
            :style="pageNumberStyle"
          >
            <span class="beamer-footer-page-slot beamer-footer-page-current">{{ pageNumber.current }}</span>
            <span class="beamer-footer-page-separator">/</span>
            <span class="beamer-footer-page-slot beamer-footer-page-total">{{ pageNumber.total }}</span>
          </span>
        </div>
        <span
          v-else-if="pageNumber.current"
          class="beamer-footer-page"
          :class="{ 'is-plain': showStaticPageNumber }"
          :style="pageNumberStyle"
        >
          <span class="beamer-footer-page-slot beamer-footer-page-current">{{ pageNumber.current }}</span>
          <span class="beamer-footer-page-separator">/</span>
          <span class="beamer-footer-page-slot beamer-footer-page-total">{{ pageNumber.total }}</span>
        </span>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { documentStructure } from '../utils/useDocumentStructure'
import { getPageNumber } from '../utils/documentStructure'
import { notesHref } from '../shared/notes.mjs'
import { useSlideContext } from '@slidev/client'
import BeamerNavControls from './BeamerNavControls.vue'
import FooterTocControl from './FooterTocControl.vue'
import { isInteractiveSlideRoute, isPrintExportRoute } from '../utils/presentationMode'
import { goBackToAnchorSource, internalAnchorReturnAvailable } from '../utils/internalAnchorNavigation'

interface Author {
  name?: string
  institution?: string
  email?: string
}

const props = defineProps<{
  authors?: Author[]
  footerLeft?: string
  footerMiddle?: string
}>()

// Get configs from useSlideContext
const { $slidev, $page, $frontmatter } = useSlideContext()
const pageNumber = computed(() => getPageNumber(documentStructure.value, Number($page.value)))
const slidevConfigs = computed(() => ($slidev.configs as any) || {})
const showInteractiveControls = computed(() => slidevConfigs.value.themeConfig?.presentationControls === false && isInteractiveSlideRoute())
const showStaticPageNumber = computed(() => isPrintExportRoute())
const isChinese = computed(() => `${slidevConfigs.value?.lang || ''}`.toLowerCase().startsWith('zh'))
const backToSourceLabel = computed(() => isChinese.value ? '返回来源' : 'Back to source')
const notesLabel = computed(() => isChinese.value ? '阅读本页讲义' : 'Read this slide in Notes')
declare const __SCHOLARLY_SLIDES_ONLY__: boolean
declare const __SCHOLARLY_NOTES_LINKS__: Record<string, string>
const notesLink = computed(() => {
  if ($frontmatter.notes === false) return ''
  const id = $frontmatter.notes?.id || $frontmatter.lessonId || `slide-${$page.value}`
  if (__SCHOLARLY_SLIDES_ONLY__) return __SCHOLARLY_NOTES_LINKS__[id] || ''
  if (!slidevConfigs.value.themeConfig?.notes) return ''
  return notesHref(import.meta.env.BASE_URL, slidevConfigs.value.routerMode, 'lecture-notes', { print: 'true' }, id)
})
const pageNumberStyle = computed(() => {
  const totalDigits = Math.max(pageNumber.value.total.length, 1)
  return {
    '--scholarly-page-slot-width': `${totalDigits}ch`,
  }
})

// Parse authors from authors array (frontmatter)
const parsedAuthors = computed(() => {
  // Only read from global frontmatter config (first page)
  const globalAuthors = slidevConfigs.value?.authors
  if (globalAuthors && Array.isArray(globalAuthors) && globalAuthors.length > 0) {
    return globalAuthors as Author[]
  }
  
  return []
})

// Left content: custom or author(s)
const leftContent = computed(() => {
  // Only read from global frontmatter config (first page)
  const footerLeft = slidevConfigs.value?.footerLeft
  if (footerLeft) {
    return footerLeft
  }
  
  if (parsedAuthors.value.length > 0) {
    if (parsedAuthors.value.length === 1) {
      return parsedAuthors.value[0].name
    } else if (parsedAuthors.value.length === 2) {
      return parsedAuthors.value.map(a => a.name).join(' & ')
    } else if (parsedAuthors.value.length === 3) {
      return parsedAuthors.value.map(a => a.name).join(', ')
    } else {
      // More than 3 authors: show "First Author et al."
      return `${parsedAuthors.value[0].name} et al.`
    }
  }
  // Fallback to simple author field
  return slidevConfigs.value?.author || ''
})

// Middle content: custom or conference
const middleContent = computed(() => {
  // Only read from global frontmatter config (first page)
  const footerMiddle = slidevConfigs.value?.footerMiddle
  if (footerMiddle) {
    return footerMiddle
  }
  // Fallback to conference field for backward compatibility
  return slidevConfigs.value?.conference || ''
})
</script>
