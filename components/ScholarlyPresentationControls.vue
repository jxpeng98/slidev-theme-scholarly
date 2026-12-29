<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { configs, useNav } from '@slidev/client'
import FooterTocControl from './FooterTocControl.vue'
import { getPageNumber } from '../utils/documentStructure'
import { documentStructure } from '../utils/useDocumentStructure'
import { getNotesLink } from '../utils/notesLink'
import { rememberSlide } from '../shared/presentation.mjs'
import { isInteractiveSlideRoute } from '../utils/presentationMode'
import { goBackToAnchorSource, internalAnchorReturnAvailable } from '../utils/internalAnchorNavigation'

const nav = useNav()
const pageNumber = computed(() => getPageNumber(documentStructure.value, nav.currentSlideNo.value))
const enabled = computed(() => configs.themeConfig.presentationControls === true && nav.isPlaying.value
  && isInteractiveSlideRoute(nav.currentRoute.value.fullPath) && !nav.isPrintMode.value && !nav.isEmbedded.value)
const zh = String(configs.lang).startsWith('zh')
const labels = zh
  ? { nav: '授课控制', prev: '上一步', next: '下一步', notes: '阅读讲义', full: '全屏', exit: '退出全屏', more: '更多', back: '返回来源', denied: '浏览器未能进入全屏，请使用浏览器的全屏命令。' }
  : { nav: 'Presentation controls', prev: 'Previous step', next: 'Next step', notes: 'Lecture notes', full: 'Fullscreen', exit: 'Exit fullscreen', more: 'More', back: 'Back to source', denied: 'Fullscreen is unavailable. Use your browser’s fullscreen command.' }
const advanced = ref(false)
const full = ref(false)
const error = ref('')
const moreButton = ref<HTMLButtonElement>()
const notesLink = computed(() => getNotesLink(nav.currentFrontmatter.value, nav.currentSlideNo.value))
// Slidev ignores its shortcuts while a button has focus. The contents panel manages its own focus.
function releasePointerFocus(event: MouseEvent) {
  if (event.detail && !(event.target as HTMLElement).closest('.footer-toc-control')) (document.activeElement as HTMLElement)?.blur()
}
function openNotes() { rememberSlide(notesLink.value, location.href, nav.currentSlideNo.value) }
function syncFullscreen() { full.value = !!document.fullscreenElement }
async function fullscreen() {
  error.value = ''
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch { error.value = labels.denied }
}
let advancedFromKeyboard = false
async function toggleAdvanced(event: MouseEvent) {
  advanced.value = !advanced.value
  advancedFromKeyboard = !event.detail
  if (advanced.value && advancedFromKeyboard) {
    await nextTick()
    document.querySelector<HTMLButtonElement>('#slide-container > div > nav button')?.focus()
  }
}
function escape(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !advanced.value) return
  advanced.value = false
  if (advancedFromKeyboard) moreButton.value?.focus()
  else (document.activeElement as HTMLElement)?.blur()
}
watch(() => nav.currentRoute.value.path, () => { advanced.value = false; error.value = '' })
onMounted(() => { syncFullscreen(); document.addEventListener('fullscreenchange', syncFullscreen); document.addEventListener('keydown', escape) })
onUnmounted(() => {
  document.removeEventListener('fullscreenchange', syncFullscreen)
  document.removeEventListener('keydown', escape)
})
</script>

<template>
  <Teleport to="body">
    <nav v-if="enabled" class="scholarly-presentation-bar" :class="{ 'is-advanced': advanced }" :aria-label="labels.nav" @click="releasePointerFocus">
      <div class="scholarly-presentation-steps">
        <button type="button" :disabled="!nav.hasPrev.value" :aria-label="labels.prev" :title="labels.prev" @click="nav.prev()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg></button>
        <output v-if="pageNumber.current" aria-live="polite">{{ pageNumber.current }} <span>/ {{ pageNumber.total }}</span></output>
        <button type="button" :disabled="!nav.hasNext.value" :aria-label="labels.next" :title="labels.next" @click="nav.next()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg></button>
      </div>
      <FooterTocControl always-available />
      <a v-if="notesLink" :href="notesLink" @click="openNotes">{{ labels.notes }}</a>
      <button v-if="internalAnchorReturnAvailable" type="button" @click="goBackToAnchorSource()">{{ labels.back }}</button>
      <span class="scholarly-presentation-spacer" />
      <button type="button" :aria-pressed="full" :aria-label="full ? labels.exit : labels.full" :title="full ? labels.exit : labels.full" @click="fullscreen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5" /></svg><span class="scholarly-fullscreen-label">{{ full ? labels.exit : labels.full }}</span></button>
      <button ref="moreButton" type="button" :aria-expanded="advanced" @click="toggleAdvanced">{{ labels.more }}</button>
      <p v-if="error" role="alert" class="scholarly-presentation-error">{{ error }}</p>
    </nav>
  </Teleport>
</template>

<style>
/* Keep controls outside the scaled slide canvas, including on small screens. */
html:has(.scholarly-presentation-bar) #page-root { padding-bottom: calc(61px + env(safe-area-inset-bottom)); }
html:has(.scholarly-presentation-bar) #slide-container { height: 100% !important; min-height: 0; }
/* The bar shows the page number while it is on screen; print and export keep the footer's. */
html:has(.scholarly-presentation-bar) .beamer-footer-page { visibility: hidden; }
/* Slidev's public global layer supplies our bar; its native bar remains available under More. */
html:has(.scholarly-presentation-bar:not(.is-advanced)) #slide-container > div:has(> nav) { display: none; }
html:has(.scholarly-presentation-bar.is-advanced) #slide-container > div:has(> nav) { opacity: 1 !important; pointer-events: auto; z-index: 60; }
.scholarly-presentation-bar {
  position: fixed; inset: auto 0 0; z-index: 70;
  display: flex; align-items: center; gap: 4px; padding: 8px 20px calc(8px + env(safe-area-inset-bottom));
  background: var(--scholarly-content-surface, #faf8f5); color: var(--scholarly-content-fg, #2e2527);
  border-top: 1px solid var(--scholarly-content-border, #d6d0d0);
  font: 14px/1.4 var(--scholarly-font-sans, sans-serif);
}
.scholarly-presentation-bar button, .scholarly-presentation-bar > a {
  min-width: 44px; min-height: 44px; padding: 10px 12px; border-radius: 4px; border: 0;
  display: inline-flex; align-items: center; justify-content: center; background: transparent; color: inherit;
  font: inherit; text-decoration: none; cursor: pointer; opacity: 1;
}
.scholarly-presentation-bar button:hover:enabled, .scholarly-presentation-bar > a:hover,
.scholarly-presentation-bar button[aria-expanded="true"] { background: color-mix(in srgb, currentColor 9%, transparent); }
.scholarly-presentation-bar :is(button, a):focus-visible { outline: 2px solid var(--slidev-theme-primary); outline-offset: -3px; box-shadow: none; }
.scholarly-presentation-bar button:disabled { opacity: .35; cursor: default; }
.scholarly-presentation-bar svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.scholarly-presentation-steps { display: flex; align-items: center; }
.scholarly-presentation-steps output { min-width: 66px; text-align: center; font-variant-numeric: tabular-nums; }
.scholarly-presentation-steps output span { opacity: .7; }
.scholarly-fullscreen-label { margin-left: 6px; }
.scholarly-presentation-spacer { flex: 1; }
.scholarly-presentation-bar .footer-toc-control::after { display: none; }
.scholarly-presentation-error { position: absolute; bottom: 100%; right: 16px; max-width: 360px; padding: 16px; background: inherit; color: inherit; border: 1px solid currentColor; }
@media (max-width: 600px) {
  .scholarly-presentation-bar { padding-inline: 8px; gap: 0; font-size: 13px; }
  .scholarly-presentation-bar button, .scholarly-presentation-bar > a { padding-inline: 8px; }
  .scholarly-presentation-steps output { min-width: 40px; }
  .scholarly-fullscreen-label { display: none; }
}
@media print { .scholarly-presentation-bar { display: none !important; } }
</style>
