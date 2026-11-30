<script setup lang="ts">
// Short authoring alias; Slidev's presenter-notes page is a separate route component.
import HandoutNotes from './HandoutNotes.vue'

const props = defineProps<{ audience?: 'all' | 'student' | 'teacher' }>()
</script>

<template>
  <HandoutNotes v-bind="props"><slot /></HandoutNotes>
</template>
