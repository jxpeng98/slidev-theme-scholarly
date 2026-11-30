import { computed } from 'vue'
import { configs } from '@slidev/client'
import { slides } from '#slidev/slides'
import { buildDocumentStructure } from './documentStructure'

export const documentStructure = computed(() => buildDocumentStructure(
  slides.value,
  (configs as any).themeConfig?.pageNumbering === 'content' ? 'content' : 'all',
))
