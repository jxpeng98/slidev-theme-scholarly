<script setup lang="ts">
import { computed, inject, provide } from 'vue'
import { useSlideContext } from '@slidev/client'

const enabled = inject('scholarly-handout-notes', false)
const reading = inject('scholarly-notes-reading', false)
const edition = inject('scholarly-notes-audience', 'student')
const props = withDefaults(defineProps<{ audience?: 'all' | 'student' | 'teacher' }>(), { audience: 'all' })
const visible = computed(() => props.audience === 'all' || props.audience === edition)
const { $page } = useSlideContext()
provide('scholarly-handout-note', true)
</script>

<template>
  <div v-if="reading && visible" class="handout-public-notes" :data-notes-audience="audience"><slot /></div>
  <Teleport v-else-if="enabled && visible" defer :to="`#handout-notes-${$page}`">
    <div class="handout-public-notes"><slot /></div>
  </Teleport>
</template>
