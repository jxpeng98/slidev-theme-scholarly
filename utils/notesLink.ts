import { configs } from '@slidev/client'
import { notesHref } from '../shared/notes.mjs'

declare const __SCHOLARLY_NOTES_EDITION__: string
declare const __SCHOLARLY_SLIDES_ONLY__: boolean
declare const __SCHOLARLY_NOTES_LINKS__: Record<string, string>

export function getNotesLink(front: { notes?: boolean | { id?: string }; lessonId?: string }, page: number): string {
  if (front.notes === false) return ''
  const id = (typeof front.notes === 'object' && front.notes?.id) || front.lessonId || `slide-${page}`
  if (__SCHOLARLY_SLIDES_ONLY__) return __SCHOLARLY_NOTES_LINKS__[id] || ''
  if (!configs.themeConfig.notes && !__SCHOLARLY_NOTES_EDITION__) return ''
  const audience = __SCHOLARLY_NOTES_EDITION__ || 'student'
  return notesHref(import.meta.env.BASE_URL, configs.routerMode, 'lecture-notes', { print: 'true', audience }, id)
}
