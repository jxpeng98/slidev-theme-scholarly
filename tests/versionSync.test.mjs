import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import {
  resolveVscodeSync,
  validateThemeVersion,
  validateVscodeVersion,
} from '../scripts/version-utils.mjs'

test('stable theme versions sync directly to the VS Code extension', () => {
  assert.deepEqual(resolveVscodeSync({
    themeVersion: '1.4.0',
    currentVscodeVersion: '1.3.2',
  }), {
    action: 'sync',
    version: '1.4.0',
    reason: 'stable-theme-version',
  })
})

test('theme prereleases require an explicit VS Code prerelease mapping', () => {
  assert.deepEqual(resolveVscodeSync({
    themeVersion: '1.4.0-beta.1',
    currentVscodeVersion: '1.3.2',
  }), {
    action: 'skip',
    version: '1.3.2',
    reason: 'missing-vscode-prerelease-version',
  })
})

test('theme prereleases can map to an explicit Marketplace-compatible version', () => {
  assert.deepEqual(resolveVscodeSync({
    themeVersion: '1.4.0-beta.1',
    currentVscodeVersion: '1.3.2',
    explicitVscodePrereleaseVersion: '1.3.3',
  }), {
    action: 'sync',
    version: '1.3.3',
    reason: 'explicit-vscode-prerelease-version',
  })
})

test('theme prerelease mappings cannot reuse the eventual stable base version', () => {
  assert.throws(
    () => resolveVscodeSync({
      themeVersion: '1.4.0-beta.1',
      currentVscodeVersion: '1.3.2',
      explicitVscodePrereleaseVersion: '1.4.0',
    }),
    /would block the stable VS Code release/,
  )
})

test('theme versions must be semver with optional prerelease suffix', () => {
  assert.deepEqual(validateThemeVersion('1.4.0-beta.1'), {
    baseVersion: '1.4.0',
    isPrerelease: true,
  })

  assert.throws(() => validateThemeVersion('1.4'), /Invalid theme version/)
})

test('VS Code versions must be plain x.y.z', () => {
  assert.equal(validateVscodeVersion('1.3.3'), '1.3.3')
  assert.throws(() => validateVscodeVersion('1.4.0-beta.1'), /plain x.y.z/)
})

test('release syncs the template catalog and commits only release files', t => {
  const cwd = mkdtempSync(path.join(tmpdir(), 'scholarly-release-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const env = { ...process.env }
  for (const key of Object.keys(env)) if (key.startsWith('GIT_')) delete env[key]
  delete env.SCHOLARLY_VSCODE_PRERELEASE_VERSION
  env.GIT_CONFIG_GLOBAL = path.join(cwd, '.unused-gitconfig')
  env.GIT_CONFIG_NOSYSTEM = '1'
  const run = (cmd, ...args) => execFileSync(cmd, args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  const write = (name, text) => writeFileSync(path.join(cwd, name), text)
  const json = name => JSON.parse(readFileSync(path.join(cwd, name), 'utf8'))
  for (const dir of ['scripts', 'docs', 'vscode-extension/shared']) mkdirSync(path.join(cwd, dir), { recursive: true })
  for (const name of ['bump-version.sh', 'sync-version.mjs', 'version-utils.mjs'])
    cpSync(new URL(`../scripts/${name}`, import.meta.url), path.join(cwd, 'scripts', name))
  const { scripts } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  // Exercise the release entry point with tag and push replaced inside the disposable repo.
  write('package.json', JSON.stringify({ name: 'release-fixture', version: '1.6.0', scripts: {
    ...scripts, tag: 'node -v', 'tag:push': 'node -v',
  } }))
  const catalog = 'vscode-extension/shared/templates.json'
  for (const file of ['docs/package.json', 'vscode-extension/package.json']) write(file, '{"version":"1.6.0"}')
  write(catalog, '{"templates":[],"themeVersion":"1.6.0"}')
  write('CHANGELOG.md', 'Previous release\n')
  run('git', 'init', '--quiet')
  run('git', 'config', 'user.name', 'Test')
  run('git', 'config', 'user.email', 'test@example.invalid')
  run('git', 'add', '.')
  run('git', 'commit', '-qm', 'fixture')
  write('unrelated.txt', 'already staged\n')
  run('git', 'add', 'unrelated.txt')
  write('CHANGELOG.md', 'Next release\n')
  run('bash', 'scripts/bump-version.sh', '1.6.1-beta.1')
  assert.equal(json('vscode-extension/package.json').version, '1.6.0')
  assert.equal(json(catalog).themeVersion, '1.6.1-beta.1')
  run('bash', 'scripts/bump-version.sh', '1.6.1')
  run('pnpm', 'run', 'release')
  assert.deepEqual(json(catalog), { templates: [], themeVersion: '1.6.1' })
  assert.equal(json('vscode-extension/package.json').version, '1.6.1')
  assert.deepEqual(run('git', 'diff', '--name-only', 'HEAD^', 'HEAD').split('\n'),
    ['CHANGELOG.md', 'docs/package.json', 'package.json', 'vscode-extension/package.json', catalog])
  assert.equal(run('git', 'diff', '--cached', '--name-only'), 'unrelated.txt')
})
