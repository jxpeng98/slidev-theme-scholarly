import test from 'node:test'
import assert from 'node:assert/strict'
import { filterNotesAudience, stripNotes, notesSections, notesHref } from '../shared/notes.mjs'
import { parseNotesArgs } from '../cli/notes.mjs'
import { buildDocumentStructure } from '../utils/documentStructure.ts'

const slide = (frontmatter = {}, content = '') => ({ frontmatter, content })
const sharedSections = slides => notesSections(slides, buildDocumentStructure(slides))

test('Notes inherit Slides chapters, subchapters and appendix boundaries through omitted pages', () => {
  const deck = [
    slide({ layout: 'cover', notes: false }),
    slide({ layout: 'section', notes: false }, '# Foundations {#foundations}'),
    slide({ subsection: 'Assumptions', notes: { id: 'setup' } }, '# Setup'),
    slide({}, '# Continued'),
    slide({ layout: 'section', subsection: 'Derivation', notes: false }),
    slide({ notes: { id: 'proof', breakBefore: true } }, '# Proof'),
    slide({ layout: 'section', notes: false }, '# Foundations'),
    slide({}, '# A distinct chapter with the same title'),
    slide({ appendix: true, layout: 'appendix-index', notes: false }),
    slide({ layout: 'section', notes: false }, '# Extended proofs'),
    slide({ subsection: 'Details', notes: { id: 'appendix-proof' } }, '# Details'),
  ]
  const before = structuredClone(deck)
  const groups = sharedSections(deck)
  assert.deepEqual(groups.map(s => [s.title, s.number, s.pages.map(p => p.no)]), [
    ['Foundations', '1', [3, 4, 6]], ['Foundations', '2', [8]], ['Extended proofs', 'A', [11]],
  ])
  assert.deepEqual(groups.flatMap(s => s.subsections.map(n => [n.title, n.number])), [
    ['Assumptions', '1.1'], ['Derivation', '1.2'], ['Details', 'A.1'],
  ])
  assert.equal(groups[0].pages[0].subsection, groups[0].pages[1].subsection)
  assert.equal(groups[0].pages[2].breakBefore, true)
  assert.deepEqual(groups.flatMap(s => s.pages.map(p => p.id)), ['setup', 'slide-4', 'proof', 'slide-8', 'appendix-proof'])
  assert.deepEqual(deck, before, 'building a reading structure never mutates the source')
})

test('explicit Notes chapters preserve legacy grouping, anchors and titles even with Slides structure', () => {
  const deck = [
    slide({ section: 'Slides A', notes: { section: 'Reading', id: 'one', title: 'Reading title' } }),
    slide({ section: 'Slides B', subsection: 'Detail', notes: { section: 'Reading', id: 'two' } }),
    slide({ notes: false }),
    slide({ section: 'Slides C', notes: { section: 'Next', id: 'three' } }),
  ]
  assert.deepEqual(sharedSections(deck), notesSections(deck))
  assert.equal(sharedSections(deck)[0].pages[0].title, 'Reading title')
  assert.throws(() => sharedSections([...deck, slide({ notes: { section: 'Reading' } })]), /consecutive/)
  assert.deepEqual(sharedSections([slide({}, '# One'), slide({}, '# Two')]), notesSections([slide({}, '# One'), slide({}, '# Two')]))
})

test('per-slide overrides do not rename the shared chapter or merge unrelated boundaries', () => {
  const groups = sharedSections([
    slide({ section: 'Shared', notes: { id: 'one' } }),
    slide({ notes: { section: 'Shared', id: 'two' } }),
    slide({ notes: { id: 'three' } }),
    slide({ appendix: true, notes: false }),
    slide({ lessonId: 'legacy-link' }),
  ])
  assert.deepEqual(groups.map(s => s.pages.map(p => p.id)), [['one'], ['two'], ['three'], ['legacy-link']])
  assert.equal(groups[3].title, '', 'appendix transition does not inherit the previous main chapter')
  assert.throws(() => sharedSections([slide({ section: 'Valid', notes: { section: '' } })]), /non-empty/)
})

test('unsectioned prefaces do not duplicate chapter numbers and standalone subchapters remain grouped', () => {
  const groups = sharedSections([
    slide({}, '# Preface'),
    slide({ section: 'Main' }, '# Main content'),
    slide({ appendix: true }, '# Appendix preface'),
    slide({ subsection: 'Supplement' }, '# Detail'),
    slide({}, '# More detail'),
  ])
  assert.deepEqual(groups.map(s => [s.title, s.number, s.pages.map(p => p.no)]), [
    ['', '', [1]], ['Main', '1', [2]], ['', '', [3]], ['Supplement', 'A0.1', [4, 5]],
  ])
  assert.equal(groups[3].subsections.length, 0, 'an orphan subchapter is not printed twice')
})

test('Notes preserve source order, merge adjacent sections and reject ambiguous anchors', () => {
  const slide = (no, notes) => ({ no, meta: { slide: { frontmatter: { notes } } } })
  const sections = notesSections([slide(1, false), slide(2, { section: 'A', id: 'mean' }), slide(3, { section: 'A' }), slide(4, { section: 'B' })])
  assert.deepEqual(sections.map(s => s.pages.map(p => p.no)), [[2, 3], [4]])
  assert.equal(sections[0].pages[0].id, 'mean')
  // A preceding unit's anchor must not accidentally act as an authored section label.
  const collision = notesSections([slide(1, { id: 'introduction' }), slide(2, { section: 'introduction' }), slide(3, { section: 'introduction' })])
  assert.deepEqual(collision.map(s => s.pages.map(p => p.no)), [[1], [2, 3]])
  assert.equal(collision[1].title, 'introduction')
  for (const slides of [[slide(1, { id: 'same' }), slide(2, { id: 'same' })],
    [slide(1, { section: 'A' }), slide(2, { section: 'B' }), slide(3, { section: 'A' })],
    [slide(1, 'typo')], [slide(1, { id: 'bad id' })]]) assert.throws(() => notesSections(slides))
})

test('Audience filtering removes nested private content before compilation and fails closed on malformed input', () => {
  const content = `Shared\n<HandoutNotes>Public</HandoutNotes>\n<HandoutNotes audience="teacher">PRIVATE<HandoutNotes>nested private</HandoutNotes></HandoutNotes>\n<HandoutNotes audience='student'>STUDENT</HandoutNotes>`
  const student = filterNotesAudience(content, 'student')
  assert.match(student, /Public/)
  assert.match(student, /STUDENT/)
  assert.doesNotMatch(student, /PRIVATE|nested private/)
  const literal = '```html\n<HandoutNotes audience="teacher">example</HandoutNotes>\n```';
  assert.equal(filterNotesAudience(literal, 'student'), literal)
  const teacher = filterNotesAudience(content, 'teacher')
  assert.match(teacher, /PRIVATE/)
  assert.doesNotMatch(teacher, /STUDENT/)
  for (const invalid of ['<HandoutNotes audience="teacher">SECRET', '</HandoutNotes>', '<HandoutNotes :audience="role">X</HandoutNotes>', '<HandoutNotes audience="typo">X</HandoutNotes>'])
    assert.throws(() => filterNotesAudience(invalid, 'student'))
})

test('a project Notes component retains its slot while HandoutNotes still filters by edition', () => {
  const source = '<Notes :audience="role">slot</Notes><HandoutNotes audience="teacher">answer</HandoutNotes>'
  assert.equal(stripNotes(source, false), '<Notes :audience="role">slot</Notes>')
  assert.equal(filterNotesAudience(source, 'student', false), '<Notes :audience="role">slot</Notes>')
  assert.equal(filterNotesAudience(source, 'teacher', false), source)
})

test('CLI enforces edition, paths and browser limits; links retain base and hash routing', () => {
  assert.equal(parseNotesArgs(['export']).root, 'slides.md')
  assert.deepEqual(parseNotesArgs(['export', 'lecture.md', '--audience', 'teacher', '--speaker-notes', '--paper', 'letter']),
    { command: 'export', root: 'lecture.md', audience: 'teacher', speakerNotes: true, paper: 'letter' })
  for (const args of [['export', '--speaker-notes'], ['build', '--audience', 'typo'], ['export', '--timeout', '0'], ['build', '--base', '../unsafe']])
    assert.throws(() => parseNotesArgs(args))
  assert.equal(notesHref('/course/', 'hash', 'lecture-notes', { print: 'true' }, 'mean'), '/course/?print=true#/lecture-notes#mean')
  assert.equal(notesHref('/course/', 'history', 'lecture-notes', { print: 'true' }, 'mean'), '/course/lecture-notes?print=true#mean')
})

test('Notes alias shares edition filtering without consuming native comments or similarly named components', () => {
  for (const name of ['Notes', 'notes', 'HandoutNotes', 'handout-notes']) {
    const publicBlock = `<${name}>PUBLIC</${name}>`
    const teacherBlock = `<${name} audience="teacher">PRIVATE<HandoutNotes>nested private</HandoutNotes></${name}>`
    const studentBlock = `<${name} audience="student">STUDENT</${name}>`
    const source = `${publicBlock}\n${teacherBlock}\n${studentBlock}`
    assert.equal(filterNotesAudience(source, 'student'), `${publicBlock}\n\n${studentBlock}`)
    assert.equal(filterNotesAudience(source, 'teacher'), `${publicBlock}\n${teacherBlock}\n`)
    assert.equal(filterNotesAudience(`<${name} audience="teacher" />Body`, 'student'), 'Body')
    for (const invalid of [`<${name}>Unclosed`, `<${name} :audience="role">X</${name}>`, `<${name} audience="typo">X</${name}>`])
      assert.throws(() => filterNotesAudience(invalid, 'student'))
  }
  for (const source of [
    '<!-- Native presenter note mentions <Notes audience="teacher"> literally. -->',
    '`<Notes audience="teacher">`',
    '```html\n<Notes audience="teacher">Example</Notes>\n```',
    '<NotesPanel audience="teacher">Another component</NotesPanel>',
    '<notes-panel audience="teacher">Another component</notes-panel>',
  ]) assert.equal(filterNotesAudience(source, 'student'), source)
  assert.throws(() => filterNotesAudience('<Notes audience="teacher">PRIVATE</HandoutNotes>', 'student'), /Mismatched/)
})

test('Presentation builds remove all reading editions before compilation and retain native comments and literal examples', () => {
  const source = '# Slide\n<Notes>PUBLIC<HandoutNotes audience="teacher">ANSWER</HandoutNotes></Notes>\n<notes audience="student">EXERCISE</notes>\n<!-- Presenter notes -->\n`<Notes>example</Notes>`\n<NotesPanel>Other component</NotesPanel>'
  assert.equal(stripNotes(source), '# Slide\n\n\n<!-- Presenter notes -->\n`<Notes>example</Notes>`\n<NotesPanel>Other component</NotesPanel>')
  assert.throws(() => stripNotes('<Notes>Unclosed'), /Unclosed/)
})
