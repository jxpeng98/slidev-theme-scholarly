import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { parseNotesArgs, runNotes } from '../cli/notes.mjs'

test('Notes commands validate mode-specific options before starting a build', () => {
  assert.deepEqual(parseNotesArgs(['build']), { command: 'build', root: 'slides.md' })
  assert.deepEqual(parseNotesArgs(['export', 'course notes', '--paper=letter', '--timeout', '1000', '--output', 'book.pdf']),
    { command: 'export', root: 'course notes', paper: 'letter', timeout: 1000, output: 'book.pdf' })
  for (const args of [[], ['serve'], ['dev', '--paper', 'a4'], ['build', '--paper', 'a4'],
    ['export', '--paper', 'a3'], ['export', '--timeout', '0'], ['export', '--timeout', 'NaN'],
    ['dev', '--port', '65536'], ['export', '--output'], ['build', 'a', 'b']])
    assert.throws(() => parseNotesArgs(args), undefined, args.join(' '))
})

test('Notes directs directory inputs to a Slidev Markdown entry', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'scholarly-notes-'))
  try { await assert.rejects(runNotes({ command: 'export', root: '.', cwd }), /directory:.*Specify slides\.md/) }
  finally { await rm(cwd, { recursive: true, force: true }) }
})
