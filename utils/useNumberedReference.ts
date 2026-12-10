import { computed, inject } from 'vue'
import { configs, useSlideContext } from '@slidev/client'
import { slides } from '#slidev/slides'
import { buildNumberingRegistry, getReferenceLabel, THEOREM_TYPES } from './numbering'
import type { NumberedKind, TheoremType } from './numbering'
import { getOccurrenceIndex } from './theorem'

declare const __SCHOLARLY_NOTES_ALIAS__: boolean

export const numberingRegistry = computed(() => buildNumberingRegistry(
  slides.value,
  (configs as any).themeConfig?.numbering === 'section' ? 'section' : 'document',
  __SCHOLARLY_NOTES_ALIAS__,
))
export const numberingLanguage = computed(() => (configs as any).lang || (configs as any).language || 'en')
export const theoremNumberFormat = computed(() => (configs as any).theoremNumberFormat || '{number}')

export function useNumberedReference(kind: NumberedKind, props: { id?: string; autoNumber?: boolean; number?: string | number }) {
  const { $page } = useSlideContext()
  const handoutNote = inject('scholarly-handout-note', false)
  const isTheorem = THEOREM_TYPES.includes(kind as TheoremType)
  const occurrence = !handoutNote && isTheorem && props.number == null && props.autoNumber !== false && !['proof', 'note'].includes(kind)
    ? getOccurrenceIndex(Number($page.value), kind as TheoremType) : -1
  const number = computed(() => {
    if (props.number != null) return String(props.number)
    if (handoutNote) return ''
    if (props.autoNumber === false) return ''
    const entries = numberingRegistry.value.entries.filter(entry => entry.slide === Number($page.value) && entry.kind === kind)
    if (props.id) return entries.find(entry => entry.id === props.id)?.number ?? ''
    const automatic = entries.filter(entry => entry.automatic)
    return occurrence >= 0 ? automatic[occurrence % automatic.length]?.number ?? '' : ''
  })
  const label = computed(() => getReferenceLabel(kind, numberingLanguage.value))
  return { number, label }
}
