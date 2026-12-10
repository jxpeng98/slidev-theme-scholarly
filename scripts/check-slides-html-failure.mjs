import assert from 'node:assert/strict'
import path from 'node:path'
import { appendFile, mkdir, mkdtemp, writeFile, readFile, rm } from 'node:fs/promises'
import { exportSlidesHtml } from '../cli/slides-html.mjs'
await mkdir('artifacts', { recursive: true })
const directory = await mkdtemp(path.resolve('artifacts/.html-failure-'))
const entry = path.join(directory, 'slides.md'), output = path.join(directory, 'slides.html')
try {
  await writeFile(entry, '---\ntheme: ../..\nfonts:\n  provider: none\n---\n# Missing image\n\n![Missing](/scholarly-missing-image.png)\n')
  await writeFile(output, 'previous successful export')
  await assert.rejects(exportSlidesHtml(entry, { output, timeout: 10000 }), /source image cannot be decoded|HTML export failed|EncodingError/)
  assert.equal(await readFile(output, 'utf8'), 'previous successful export')
  await writeFile(entry, '---\ntheme: ../..\nlayout: default\nfonts:\n  provider: none\n---\n# Shared\n\nShared claim.[^slide]\n\n[^slide]: SLIDE_FOOTNOTE\n\n<Notes>\n\nExplanation.[^extra]\n\n[^extra]: READING_FOOTNOTE\n\n</Notes>\n\n<Notes audience="teacher">\n\nAnswer.[^key]\n\n[^key]: PRIVATE_FOOTNOTE\n\n</Notes>\n')
  await appendFile(entry, '\n---\n\nFirst untitled slide.\n\n---\n\nSecond untitled slide.\n')
  const timeout = 60000
  const start = Date.now()
  await exportSlidesHtml(entry, { output, timeout })
  assert.ok(Date.now() - start < timeout * 2, 'two titleless slides must not each wait out the browser timeout')
  const html = await readFile(output, 'utf8')
  assert.match(html, /alt="Slide 2"/)
  assert.match(html, /alt="Slide 3"/)
  assert.match(html, /SLIDE_FOOTNOTE/)
  assert.doesNotMatch(html, /READING_FOOTNOTE|PRIVATE_FOOTNOTE/)
  console.log('HTML preserves previous output on failure and exports only slide footnotes.')
} finally { await rm(directory, { recursive: true, force: true }) }
