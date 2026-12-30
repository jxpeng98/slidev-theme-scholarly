import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import project from '../shared/project.cjs'

const root = path.resolve(import.meta.dirname, '..')
const templates = JSON.parse(readFileSync(path.join(root, 'shared/templates.json'))).templates
const { createProject } = project

test('CLI scaffolder preserves Builder drafts, bibliography and existing files for every workflow', () => {
  const temp = mkdtempSync(path.join(tmpdir(), 'scholarly-project-'))
  try {
    for (const template of templates) {
      const markdown = '# My edited outline\n\nA literal $5 and `code`.\n'
      const targetDir = path.join(temp, 'My ' + template.id)
      createProject({ templateRoot: path.join(root, 'cli/templates'), targetDir, template: template.id, version: '1.5.0', markdown, bibFile: 'sources/refs.bib' })
      assert.equal(readFileSync(path.join(targetDir, 'slides.md'), 'utf8'), markdown)
      assert.ok(existsSync(path.join(targetDir, 'sources/refs.bib')))
      assert.ok(existsSync(path.join(targetDir, '.gitignore')))
      assert.match(readFileSync(path.join(targetDir, 'pnpm-workspace.yaml'), 'utf8'), /citation-js: true/)
      const manifest = JSON.parse(readFileSync(path.join(targetDir, 'package.json')))
      assert.equal(manifest.devDependencies['slidev-theme-scholarly'], '^1.5.0')
      for (const name of ['@slidev/addon-katex', '@slidev/export'])
        assert.equal(manifest.devDependencies[name], manifest.devDependencies['@slidev/cli'])
      if (template.id.startsWith('course-lecture')) {
        assert.ok(manifest.devDependencies.pagedjs)
        const source = readFileSync(path.join(root, 'cli/templates', template.id, 'slides.md'), 'utf8')
        assert.match(source, template.id.endsWith('-zh') ? /^lang: zh-CN$/m : /^lang: en$/m)
      }
      assert.equal(manifest.scripts.export, 'sch export slides.md')
      assert.equal(manifest.name, ('My ' + template.id).toLowerCase().replace(' ', '-'))
      assert.throws(() => createProject({ templateRoot: path.join(root, 'cli/templates'), targetDir, template: template.id, version: '1.5.0' }), /not empty/)
      assert.equal(readFileSync(path.join(targetDir, 'slides.md'), 'utf8'), markdown)
    }
    for (const bibFile of ['../outside.bib', '/tmp/outside.bib', 'C:\\outside.bib', '..\\outside.bib', 'package.json', 42]) {
      const targetDir = path.join(temp, 'invalid')
      assert.throws(() => createProject({ templateRoot: path.join(root, 'cli/templates'), targetDir, template: 'basic', version: '1.5.0', bibFile }), /relative .bib/)
      assert.equal(existsSync(targetDir), false, 'reject unsafe bibliography before writing')
    }
    assert.throws(() => createProject({ templateRoot: path.join(root, 'cli/templates'), targetDir: temp, template: '../basic', version: '1.5.0' }), /Invalid template/)
  } finally { rmSync(temp, { recursive: true, force: true }) }
})
