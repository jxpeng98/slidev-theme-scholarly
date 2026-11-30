import test from 'node:test'
import assert from 'node:assert/strict'
import { isInteractiveSlideRoute, isPrintExportRoute } from '../utils/presentationMode.ts'
import { rememberSlide } from '../shared/presentation.mjs'
import { parseSlidesHtmlArgs, slidesHtml } from '../cli/slides-html.mjs'

test('presentation controls exclude reader, presenter, print, and embedded routes', () => {
  for (const route of ['/1', '/course/slides/2?clicks=1']) assert.ok(isInteractiveSlideRoute(route))
  for (const route of ['/presenter/2', '/notes/2', '/lecture-notes', '/handout', '/overview', '/2?embedded', '/2?print=true', '/export', '/print']) assert.equal(isInteractiveSlideRoute(route), false, route)
  assert.ok(isPrintExportRoute('/print?range=1'))
  globalThis.window = { location: { pathname: '/slides/', hash: '#/presenter/2', search: '' } }
  assert.equal(isInteractiveSlideRoute(), false)
  window.location.hash = '#/2?print=true'
  assert.ok(isPrintExportRoute())
  delete globalThis.window
})

test('HTML export validates options and escapes authored text without executing it', () => {
  assert.deepEqual(parseSlidesHtmlArgs(['deck.md', '--format=html', '--output', 'student.html', '--wait', '0']).output, 'student.html')
  assert.throws(() => parseSlidesHtmlArgs(['--format', 'html', '--with-clicks']), /Unknown/)
  assert.throws(() => parseSlidesHtmlArgs(['--format', 'html', '--timeout', 'NaN']), /number|positive/)
  assert.throws(() => parseSlidesHtmlArgs(['--format', 'html', '--output']), /Missing/)
  const html = slidesHtml([{ no: 1, title: '</script><script>alert(1)</script>', text: '<img onerror="alert(1)">', png: 'YWJj', width: 980, height: 550 }], '<title>', 'zh-CN')
  assert.match(html, /&lt;title&gt;/)
  assert.doesNotMatch(html, /<script>alert/)
  assert.match(html, /data:image\/png;base64,YWJj/)
  assert.match(html, /aria-live="polite"/)
  assert.throws(() => slidesHtml([], 'Empty'), /No slides/)
})


test('remembering an aliased slide keeps click steps and a canonical return address', () => {
  const values = new Map()
  globalThis.sessionStorage = { setItem: (key, value) => values.set(key, value) }
  rememberSlide('/course/notes/section-2.html#mean', 'https://example.test/course/slides/#/mean?clicks=2', 2)
  assert.equal(values.get('scholarly:present:https://example.test/course/notes/'), 'https://example.test/course/slides/#/2?clicks=2')
  rememberSlide('/course/lecture-notes#mean', 'https://example.test/course/mean?clicks=2', 2)
  assert.equal(values.get('scholarly:present:https://example.test/course/'), 'https://example.test/course/2?clicks=2')
  globalThis.sessionStorage = { setItem: () => { throw new Error('denied') } }
  assert.doesNotThrow(() => rememberSlide('/notes/#x', 'https://example.test/1', 1))
  delete globalThis.sessionStorage
})
