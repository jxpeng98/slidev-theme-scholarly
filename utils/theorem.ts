import { buildNumberingRegistry, THEOREM_TYPES } from './numbering.ts'
import type { NumberingSlide, TheoremType } from './numbering.ts'

export { THEOREM_TYPES }
export type { TheoremType }
export type TheoremCounters = Record<TheoremType, number>
type SlideLike = NumberingSlide
const NO_NUMBER_TYPES = new Set<TheoremType>(['proof', 'note'])
const createEmptyCounters = (): TheoremCounters => Object.fromEntries(THEOREM_TYPES.map(type => [type, 0])) as TheoremCounters
const getWindowState = () => typeof window === 'undefined' ? null : window as Window & {
  __theoremOccurrenceTracker?: Map<string, number>
}
const resetTheoremState = (): void => { getWindowState()?.__theoremOccurrenceTracker?.clear() }

const getOccurrenceTracker = (): Map<string, number> => {
  const win = getWindowState()
  if (!win)
    return new Map()

  if (!win.__theoremOccurrenceTracker)
    win.__theoremOccurrenceTracker = new Map<string, number>()

  return win.__theoremOccurrenceTracker
}

export const getOccurrenceIndex = (slideNo: number, type: TheoremType): number => {
  const tracker = getOccurrenceTracker()
  const key = `${slideNo}-${type}`
  const index = tracker.get(key) ?? 0
  tracker.set(key, index + 1)
  return index
}

export const lookupTheoremNumber = (
  slides: SlideLike[], slideNo: number, type: TheoremType, occurrenceIndex: number,
): number => {
  if (NO_NUMBER_TYPES.has(type) || occurrenceIndex < 0) return 0
  // Preserve this legacy numeric API; components use the registry's formatted appendix numbers.
  const numbered = buildNumberingRegistry(slides).entries.filter(entry => entry.kind === type && entry.automatic)
  const entries = numbered.filter(entry => entry.slide === slideNo)
  const entry = entries[occurrenceIndex % entries.length]
  return entry ? numbered.indexOf(entry) + 1 : 0
}

export function getTheoremNumber(slides: SlideLike[], slideNo: number, type: TheoremType): number
export function getTheoremNumber(type: TheoremType): number
export function getTheoremNumber(slidesOrType: SlideLike[] | TheoremType, slideNo?: number, type?: TheoremType): number {
  if (Array.isArray(slidesOrType) && typeof slideNo === 'number' && type) {
    const occurrenceIndex = getOccurrenceIndex(slideNo, type)
    return lookupTheoremNumber(slidesOrType, slideNo, type, occurrenceIndex)
  }

  return 0
}

export const resetOccurrenceTracker = (slideNo?: number): void => {
  const tracker = getOccurrenceTracker()

  if (slideNo === undefined) {
    tracker.clear()
    return
  }

  for (const key of tracker.keys()) {
    if (key.startsWith(`${slideNo}-`))
      tracker.delete(key)
  }
}

export const invalidateTheoremNumberMap = (): void => {
  resetTheoremState()
}

// Legacy compatibility shims.
// The old global mutable counter model no longer exists; numbering now depends on
// slide order plus the per-slide occurrence claimed at render time. We keep these
// exports so external imports do not break, but route them to the new state model
// where that makes sense.
export const snapshotTheoremCounters = (): TheoremCounters => createEmptyCounters()
export const restoreTheoremCounters = (_snapshot?: Partial<TheoremCounters>): void => {}
export const prepareTheoremCountersForRoute = (_routePath?: string): void => {
  resetOccurrenceTracker()
}
export const invalidateTheoremCounterBases = (_keepPath?: string): void => {
  resetTheoremState()
}
export const resetTheoremCounters = (): void => {
  resetTheoremState()
}
export const resetTheoremCounter = (_type: TheoremType): void => {
  resetTheoremState()
}
export const getTheoremCounter = (_type: TheoremType): number => 0
export const ensureTheoremCounters = (): TheoremCounters => createEmptyCounters()
