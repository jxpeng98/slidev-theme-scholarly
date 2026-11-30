<script setup lang="ts">
import { inject, onMounted } from 'vue'
import { useSlideContext } from '@slidev/client'
import DefaultLayout from '../../../layouts/default.vue'

const reading = inject('demo-lecture-reading', false)
const ready = inject<() => void>('demo-lecture-ready', () => {})
onMounted(() => { if (reading) ready() })
const { $frontmatter } = useSlideContext()
const base = import.meta.env.BASE_URL
</script>

<template>
  <div v-if="reading" class="lesson-reading"><slot /></div>
  <template v-else>
    <DefaultLayout><slot /></DefaultLayout>
    <a class="lesson-notes-link" :href="`${base}lecture-notes?print=true#${$frontmatter.lessonId}`" target="_top">
      阅读本页讲义
    </a>
  </template>
</template>

<style>
.lesson-notes-link {
  position: absolute;
  right: 32px;
  bottom: 48px;
  color: var(--slidev-theme-primary);
  font: 14px/1.6 var(--scholarly-font-sans);
  text-decoration: underline;
  text-underline-offset: 4px;
}
.lesson-notes-link:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
@media print {
  .lesson-notes-link { display: none; }
  #print-content > .print-slide-container:last-child { break-after: auto; }
}
</style>
