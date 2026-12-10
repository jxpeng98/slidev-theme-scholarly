const fs = require('node:fs')
const path = require('node:path')

const PNPM_WORKSPACE_CONFIG = `allowBuilds:
  citation-js: true
  core-js: false
  esbuild: true
  es5-ext: false
  playwright-chromium: true
`

function ensureTargetDirectory(targetPath, force) {
  if (!fs.existsSync(targetPath)) {
    fs.mkdirSync(targetPath, { recursive: true })
    return
  }

  const stats = fs.statSync(targetPath)
  if (!stats.isDirectory()) {
    throw new Error(`Target path is not a directory: ${targetPath}`)
  }

  const existingEntries = fs.readdirSync(targetPath)
  if (existingEntries.length > 0 && !force) {
    throw new Error(
      `Target directory is not empty: ${targetPath}\nUse --force if you want to continue.`,
    )
  }
}

function applyReplacements(content, replacements) {
  let next = content
  for (const [token, value] of Object.entries(replacements)) {
    next = next.split(token).join(value)
  }
  return next
}

function copyTemplate(sourceDir, targetDir, replacements, force, markdown) {
  const entries = fs.readdirSync(sourceDir, { withFileTypes: true })

  for (const entry of entries) {
    const sourcePath = path.join(sourceDir, entry.name)
    const targetName = entry.name === '_gitignore' ? '.gitignore' : entry.name
    const targetPath = path.join(targetDir, targetName)

    if (entry.isDirectory()) {
      fs.mkdirSync(targetPath, { recursive: true })
      copyTemplate(sourcePath, targetPath, replacements, force)
      continue
    }

    if (!entry.isFile()) {
      continue
    }

    const raw = fs.readFileSync(sourcePath, 'utf8')
    const rendered = entry.name === 'slides.md' && markdown !== undefined ? markdown : applyReplacements(raw, replacements)
    fs.writeFileSync(targetPath, rendered, { encoding: 'utf8', flag: force ? 'w' : 'wx' })
  }
}

function ensurePnpmWorkspaceConfig(targetDir) {
  const configPath = path.join(targetDir, 'pnpm-workspace.yaml')
  if (!fs.existsSync(configPath))
    fs.writeFileSync(configPath, PNPM_WORKSPACE_CONFIG, 'utf8')
}

function toPackageName(raw) {
  const normalized = raw
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '')

  return normalized || 'scholarly-presentation'
}

// Shared by the CLI and the packaged VS Code Builder; no workspace dependencies.
function createProject({ templateRoot, targetDir, template, version, force = false, markdown, bibFile }) {
  if (!/^[a-z0-9-]+$/.test(template)) throw new Error('Invalid template name.')
  const targetPath = path.resolve(targetDir)
  const templatePath = path.join(templateRoot, template)
  if (!fs.statSync(templatePath, { throwIfNoEntry: false })?.isDirectory())
    throw new Error(`Template folder not found: ${templatePath}`)
  if (bibFile !== undefined && (typeof bibFile !== 'string' || !bibFile.endsWith('.bib')
    || path.isAbsolute(bibFile) || /^[A-Za-z]:|^[/\\]/.test(bibFile) || bibFile.split(/[/\\]/).includes('..')))
    throw new Error('Choose a relative .bib file inside the project.')
  ensureTargetDirectory(targetPath, force)
  copyTemplate(templatePath, targetPath, {
    __PROJECT_NAME__: toPackageName(path.basename(targetPath)),
    __SCHOLARLY_VERSION__: `^${version}`,
  }, force, markdown)
  ensurePnpmWorkspaceConfig(targetPath)
  if (bibFile) {
    const destination = path.join(targetPath, bibFile)
    if (!fs.existsSync(destination)) {
      fs.mkdirSync(path.dirname(destination), { recursive: true })
      const bibliography = path.join(templatePath, 'references.bib')
      fs.writeFileSync(destination, fs.existsSync(bibliography)
        ? fs.readFileSync(bibliography) : '% Add your BibTeX entries here.\n', { flag: 'wx' })
    }
  }
  return targetPath
}

module.exports = { createProject }
