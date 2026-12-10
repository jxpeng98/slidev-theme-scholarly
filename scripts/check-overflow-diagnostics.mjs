import assert from 'node:assert/strict'
import { writeFile, readFile, rm, mkdir } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { checkOverflow } from '../cli/overflow.mjs'

const root = path.resolve(import.meta.dirname, '..')
const output = process.env.SCHOLARLY_OVERFLOW_CHECK_OUT || path.join(tmpdir(), 'scholarly-overflow-check')
await mkdir(output, { recursive: true })
const entry = path.join(root, 'examples', `.overflow-check-${randomUUID()}.md`)
try {
  for (const ratio of ['4/3', '16/9']) {
    await writeFile(entry, `---
theme: ..
aspectRatio: ${ratio}
fonts:
  sans: Arial
  serif: Arial
  mono: monospace
  provider: none
---
# A readable heading

A short paragraph.

| Model | Score |
| --- | --- |
| A | 0.8 |

$$
a + b = c
$$

---
layout: default
---
# ${'UnbrokenHeading'.repeat(30)}

---
layout: default
---
# Wide formula

$$
${Array.from({ length: 50 }, (_, i) => `x_{${i}}`).join(' + ')} = 1
$$

---
layout: default
---
# Wide table

| ${Array.from({ length: 18 }, (_, i) => 'Column' + i).join(' | ')} |
| ${Array(18).fill('---').join(' | ')} |
| ${Array(18).fill('Measurement').join(' | ')} |

---
layout: default
---
# Too much content

${Array(80).fill('A long line of content.').join('\n\n')}

---
layout: default
---
# Intentional decorative overflow

<p v-click>A short reveal.</p>

<div data-scholarly-overflow-ignore style="position:absolute;left:-1500px"><p>Decoration</p></div>
<div style="display:none"><p style="width:2000px">Hidden content</p></div>
`)
    const result = await checkOverflow(entry, { cwd: root })
    await writeFile(path.join(output, ratio.replace('/', '-') + '.json'), JSON.stringify(result, null, 2))
    assert.equal(result.slidesChecked, 6)
    assert.ok(!result.findings.some(f => f.slide === 1 || f.slide === 6), 'normal content, hidden elements and explicit exclusions must stay clean')
    for (const [slide, kind] of [[2, 'heading'], [3, 'formula'], [4, 'table'], [5, 'p']])
      assert.ok(result.findings.some(f => f.slide === slide && f.element === kind), `${ratio}: detect ${kind} on slide ${slide}`)
    const range = await checkOverflow(entry, { cwd: root, range: '1,6', dark: true, withClicks: true })
    assert.equal(range.slidesChecked, 2)
    assert.ok(range.statesChecked > range.slidesChecked, 'check intermediate click states when requested')
    assert.deepEqual(range.findings, [])
    console.log(`${ratio}: long heading, formula, table and vertical content detected; clean slides, range and exclusions passed.`)
  }
  const run = promisify(execFile)
  const cli = path.join(root, 'cli/scholarly.mjs')
  const env = { ...process.env, PATH: path.join(root, 'node_modules/.bin') + path.delimiter + process.env.PATH }
  const command = args => run(process.execPath, [cli, ...args], { cwd: root, env, timeout: 120000, maxBuffer: 4 * 1024 * 1024 })
  await assert.rejects(command(['check-overflow', entry, '--range', '2-4', '--strict', '--json']), error => {
    assert.equal(error.code, 1)
    const report = JSON.parse(error.stdout)
    assert.equal(report.slidesChecked, 3)
    assert.deepEqual(new Set(report.findings.map(f => f.element)), new Set(['heading', 'formula', 'table']))
    return true
  })
  const clean = await command(['check-overflow', entry, '--range', '1', '--strict', '--json'])
  assert.deepEqual(JSON.parse(clean.stdout).findings, [])
  const pdf = path.resolve(output, 'checked-export.pdf')
  const exported = await command(['export', entry, '--range', '2', '--output', pdf])
  assert.match(exported.stderr, /Slide 2: heading overflows/)
  assert.equal((await readFile(pdf)).subarray(0, 5).toString(), '%PDF-')
  await writeFile(path.join(output, 'export.log'), exported.stdout + exported.stderr)
  // A separate working directory lacks the project's preflight dependencies.
  for (const script of [cli, path.join(root, 'scripts/slidev.mjs')]) {
    const destination = path.join(output, `skipped-${path.basename(script)}.pdf`)
    const result = await run(process.execPath, [script, 'export', entry, '--range', '1', '--output', destination],
      { cwd: output, env, timeout: 120000 })
    assert.match(result.stderr, /\[overflow\] check skipped:/)
    assert.equal((await readFile(destination)).subarray(0, 5).toString(), '%PDF-')
  }
  const png = await command(['export', entry, '--range', '1', '--format', 'png', '--output', path.resolve(output, 'png'), '--skip-overflow-check'])
  assert.doesNotMatch(png.stdout + png.stderr, /\[overflow\]/)
  console.log('CLI strict/JSON status, page ranges, warning-before-PDF and PNG bypass passed.')
} finally { await rm(entry, { force: true }) }
