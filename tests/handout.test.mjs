import assert from 'node:assert/strict'
import test from 'node:test'
import { handoutOptions, handoutRange, parseHandoutArgs } from '../shared/handout.mjs'
import { buildNumberingRegistry } from '../utils/numbering.ts'

test('handout defaults protect presenter notes and validate paper, layout and timing', () => {
  assert.deepEqual(handoutOptions(), { audience: 'student', layout: 'notes', paper: 'a4', perPage: 4, speakerNotes: false })
  assert.deepEqual(parseHandoutArgs(['talk.md', '--audience=teacher', '--paper', 'letter', '--wait', '0']), {
    entry: 'talk.md', audience: 'teacher', layout: 'notes', paper: 'letter', perPage: 4, speakerNotes: false, wait: 0,
  })
  assert.equal(parseHandoutArgs(['--layout', 'compact', '--per-page', '6']).perPage, 6)
  assert.equal(parseHandoutArgs(['--speaker-notes', '--audience=teacher']).speakerNotes, true)
  assert.throws(() => parseHandoutArgs(['--speaker-notes']), /requires --audience teacher/)
  for (const args of [
    ['--audience', 'unknown'], ['--paper', 'a3'], ['--layout', 'unknown'], ['--per-page', '0'],
    ['--audience', 'teacher', '--layout', 'compact'], ['--wait', '-1'], ['--timeout', '0'],
    ['--with-clicks'], ['--output'], ['a.md', 'b.md'], ['--wait', 'NaN'],
    ['--range', '0'], ['--range', '4-2'], ['--range', 'a'],
  ]) assert.throws(() => parseHandoutArgs(args), undefined, args.join(' '))
})

test('handout ranges preserve source order, deduplicate and handle empty results', () => {
  assert.deepEqual(handoutRange(5, '5, 2-3,2'), [2, 3, 5])
  assert.deepEqual(handoutRange(3, '2-9'), [2, 3])
  assert.deepEqual(handoutRange(3, '4-9'), [])
  assert.deepEqual(handoutRange(2), [1, 2])
})

test('public handout notes do not change presentation numbering', () => {
  const registry = buildNumberingRegistry([{ content: '<Theorem id="slide-one" />\n<HandoutNotes>\n<Theorem id="note-only" />\n</HandoutNotes>' },
    { content: '<Theorem id="slide-two" />\n<handout-notes><EquationBlock id="note-equation" /></handout-notes>' }])
  assert.deepEqual([...registry.byId].map(([id, entry]) => [id, entry.number]), [['slide-one', '1'], ['slide-two', '2']])
})

test('Notes alias excludes reading objects while preserving following slide objects and other components', () => {
  const registry = buildNumberingRegistry([
    { content: '<Notes><Theorem id="note-only" /></Notes>\n<Theorem id="slide-one" />\n<Notes />\n<Theorem id="slide-two" />\n<Notes><EquationBlock id="note-equation" /></Notes>' },
    { content: '<notes><Theorem id="lower-note" /></notes>\n<NotesPanel><Theorem id="slide-three" /></NotesPanel>\n<notes-panel><Theorem id="slide-four" /></notes-panel>' },
  ])
  assert.deepEqual([...registry.byId].map(([id, entry]) => [id, entry.number]),
    [['slide-one', '1'], ['slide-two', '2'], ['slide-three', '3'], ['slide-four', '4']])
})
