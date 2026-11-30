import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { parseNotesArgs, runNotes } from '../cli/notes.mjs'
import { defineNotesConfig } from '../notes/config.mjs'

test('Notes commands validate mode-specific options before starting a build', () => {
  assert.deepEqual(parseNotesArgs(['build']), { command: 'build', root: 'slides.md' })
  assert.deepEqual(parseNotesArgs(['export', 'course notes', '--paper=letter', '--timeout', '1000', '--output', 'book.pdf']),
    { command: 'export', root: 'course notes', paper: 'letter', timeout: 1000, output: 'book.pdf' })
  for (const args of [[], ['serve'], ['dev', '--paper', 'a4'], ['build', '--paper', 'a4'],
    ['export', '--paper', 'a3'], ['export', '--timeout', '0'], ['export', '--timeout', 'NaN'],
    ['dev', '--port', '65536'], ['export', '--output'], ['build', 'a', 'b']])
    assert.throws(() => parseNotesArgs(args), undefined, args.join(' '))
})

test('Notes reuse the shared palette and fail clearly on missing bibliography or source', async () => {
  assert.equal(defineNotesConfig({ colorTheme: 'oxford-burgundy' }).themeConfig.palette.primary, '#862633')
  assert.throws(() => defineNotesConfig({ colorTheme: 'unknown' }), /Unknown Notes color theme/)
  assert.throws(() => defineNotesConfig({ bibFile: '/nonexistent-notes.bib' }), /bibliography not found/)
  const cwd = await mkdtemp(path.join(tmpdir(), 'scholarly-notes-'))
  try { await assert.rejects(runNotes({ command: 'export', root: '.', cwd }), /Notes entry not found/) }
  finally { await rm(cwd, { recursive: true, force: true }) }
})
