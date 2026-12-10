<template>
  <a v-if="entry" :href="`#${encodeURIComponent(target)}`" class="scholarly-ref"><slot>{{ text }}</slot></a>
  <span v-else class="scholarly-ref-unresolved" :title="problem" role="status">[{{ target }}?]</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatReferenceNumber, getReferenceLabel } from '../utils/numbering'
import { numberingLanguage, numberingRegistry, theoremNumberFormat } from '../utils/useNumberedReference'

const props = defineProps<{ target: string }>()
const entry = computed(() => numberingRegistry.value.byId.get(props.target))
const text = computed(() => {
  if (!entry.value) return ''
  const { kind, number } = entry.value
  return [getReferenceLabel(kind, numberingLanguage.value), formatReferenceNumber(kind, number, theoremNumberFormat.value)].filter(Boolean).join(' ')
})
const problem = computed(() => numberingRegistry.value.duplicates.has(props.target)
  ? `Duplicate reference ID: ${props.target}` : `Unknown reference ID: ${props.target}`)
</script>

<style scoped>
.scholarly-ref:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
.scholarly-ref-unresolved {
  text-decoration: underline wavy;
}
</style>
