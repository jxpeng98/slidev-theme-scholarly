<script setup lang="ts">
import { computed, onMounted, onUnmounted, provide, ref } from 'vue'
import { configs, slideWidth, slideHeight } from '@slidev/client'
import PrintSlide from '@slidev/client/internals/PrintSlide.vue'
import NoteDisplay from '@slidev/client/internals/NoteDisplay.vue'

const props = defineProps<{ page: any; speakerNotes: boolean }>()
const frame = ref<HTMLElement>()
const scale = ref(0.65)
const layout = computed(() => props.page.slide.meta.slide.frontmatter.layout
  || (configs as any).defaults?.layout || (props.page.no === 1 ? 'cover' : 'default'))
const flow = computed(() => ['default', 'two-cols'].includes(layout.value)
  || props.page.slide.meta.slide.frontmatter.notes?.render === 'flow')
provide('scholarly-notes-reading', flow)
provide('scholarly-handout-notes', true)
let observer: ResizeObserver
onMounted(() => {
  observer = new ResizeObserver(() => { scale.value = (frame.value?.clientWidth || 640) / slideWidth.value })
  if (frame.value) observer.observe(frame.value)
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <div class="notes-source" :data-source-slide="page.no" :data-notes-render="flow ? 'flow' : 'slide'">
    <div ref="frame" :class="flow ? 'notes-flow' : 'notes-slide-frame'"
      :style="flow ? {} : { '--notes-slide-scale': scale, '--notes-slide-height': `${slideHeight * scale}px` }">
      <PrintSlide :route="page.slide" />
    </div>
    <div :id="`handout-notes-${page.no}`" class="notes-supplement" />
    <aside v-if="speakerNotes && page.slide.meta.slide.noteHTML" class="notes-speaker">
      <h4>{{ String(configs.lang).startsWith('zh') ? '演讲者备注' : 'Presenter notes' }}</h4>
      <NoteDisplay :note-html="page.slide.meta.slide.noteHTML" :highlight="false" />
    </aside>
  </div>
</template>
