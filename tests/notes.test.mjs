import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { parseNotesArgs, runNotes } from '../cli/notes.mjs'

test('Notes commands validate mode-specific options before starting a build', () => {
  assert.deepEqual(parseNotesArgs(['build']), { command: 'build', root: 'slides.md' })
  assert.deepEqual(parseNotesArgs(['export', 'course notes', '--paper=letter', '--timeout', '1000', '--output', 'book.pdf']),
    { command: 'export', root: 'course notes', paper: 'letter', timeout: 1000, output: 'book.pdf' })
  assert.deepEqual(parseNotesArgs(['dev', '--open', '--port', '3031']), { command: 'dev', root: 'slides.md', open: true, port: 3031 })
  for (const args of [[], ['serve'], ['dev', '--paper', 'a4'], ['build', '--paper', 'a4'],
    ['export', '--paper', 'a3'], ['export', '--timeout', '0'], ['export', '--timeout', 'NaN'],
    ['dev', '--port', '65536'], ['export', '--output'], ['build', 'a', 'b'], ['build', '--open'], ['dev', '--open=yes']])
    assert.throws(() => parseNotesArgs(args), undefined, args.join(' '))
})

test('Notes builds keep teacher sites private and never replace another edition', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'scholarly-notes-'))
  try {
    await writeFile(path.join(cwd, 'slides.md'), '# Deck\n')
    const site = path.join(cwd, 'private', 'notes-site-teacher')
    await mkdir(site, { recursive: true })
    await writeFile(path.join(site, '.scholarly-notes.json'), JSON.stringify({ audience: 'student', version: 2 }))
    await assert.rejects(runNotes({ command: 'build', audience: 'teacher', cwd }),
      /Refusing to replace the student edition in .*notes-site-teacher with the teacher edition/)
  } finally { await rm(cwd, { recursive: true, force: true }) }
})

test('Notes directs directory inputs to a Slidev Markdown entry', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'scholarly-notes-'))
  try { await assert.rejects(runNotes({ command: 'export', root: '.', cwd }), /directory:.*Specify slides\.md/) }
  finally { await rm(cwd, { recursive: true, force: true }) }
})
