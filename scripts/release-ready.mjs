import { spawnSync } from 'node:child_process'
import process from 'node:process'

const fullVisual = process.env.SCHOLARLY_FULL_VISUAL === '1' || process.argv.includes('--visual')

const standardSteps = [
  {
    name: 'Package export and CLI bin contract',
    command: ['node', 'scripts/check-package-contract.mjs'],
  },
  {
    name: 'Color mode and semantic token contract',
    command: ['node', 'scripts/check-color-mode-styles.mjs'],
  },
  {
    name: 'Academic layout pack contract',
    command: ['node', 'scripts/check-academic-layout-pack.mjs'],
  },
  {
    name: 'Academic component contract',
    command: ['node', 'scripts/check-academic-components.mjs'],
  },
  {
    name: 'Citation workflow contract',
    command: ['node', 'scripts/check-citation-workflow.mjs'],
  },
  {
    name: 'Paper metadata and BibTeX contract',
    command: ['node', 'scripts/check-paper-metadata.mjs'],
  },
  {
    name: 'VS Code citation diagnostics contract',
    command: ['node', 'scripts/check-vscode-citation-diagnostics.mjs'],
  },
  {
    name: 'VS Code metadata and preview sync contract',
    command: ['node', 'scripts/check-vscode-metadata-previews.mjs'],
  },
  {
    name: 'VS Code preview prompt contract',
    command: ['node', 'scripts/check-vscode-preview-prompts.mjs'],
  },
  {
    name: 'Curated template contract',
    command: ['node', 'scripts/check-curated-templates.mjs'],
  },
  {
    name: 'CLI doctor actionability contract',
    command: ['node', 'scripts/check-doctor-actionable.mjs'],
  },
  {
    name: 'Documentation workflow IA contract',
    command: ['node', 'scripts/check-docs-workflows.mjs'],
  },
  {
    name: 'Data-driven result contract',
    command: ['node', 'scripts/check-data-driven-results.mjs'],
  },
  {
    name: 'Root test suite',
    command: ['pnpm', 'run', 'test'],
  },
  {
    name: 'VS Code extension compile',
    command: ['pnpm', 'run', 'vscode:compile'],
  },
  {
    name: 'Builder Markdown page and metadata behavior',
    command: ['node', 'scripts/check-builder-output.mjs'],
  },
  {
    name: 'Documentation build',
    command: ['pnpm', 'run', 'docs:build'],
  },
  {
    name: 'Documentation links and anchors',
    command: ['node', 'scripts/check-docs-links.mjs'],
  },
  {
    name: 'CLI doctor',
    command: ['node', 'cli/scholarly.mjs', 'doctor'],
  },
  {
    name: 'VS Code extension test suite',
    command: ['pnpm', '--dir', 'vscode-extension', 'run', 'test'],
  },
]

const featureSteps = [
  { name: 'Slides companion Notes and audience isolation', command: ['node', 'scripts/check-notes-export.mjs'] },
  { name: 'Academic Notes PDF pagination', command: ['node', 'scripts/check-notes-pagination.mjs'] },
  { name: 'Build classroom fixture', command: ['node', 'cli/scholarly.mjs', 'notes', 'build', 'examples/classroom/slides.md', '--output', 'artifacts/classroom/site'] },
  { name: 'Export classroom offline fixture', command: ['node', 'cli/scholarly.mjs', 'export', 'examples/classroom/slides.md', '--format', 'html', '--output', 'artifacts/classroom/slides.html'] },
  { name: 'Single-window teaching and offline HTML', command: ['node', 'scripts/check-presentation.mjs'] },
  { name: 'Offline HTML export failure recovery', command: ['node', 'scripts/check-slides-html-failure.mjs'] },
  { name: 'Student and teacher handouts', command: ['node', 'scripts/check-handout.mjs'] },
  { name: 'Document structure and appendix pagination', command: ['node', 'scripts/check-document-structure.mjs'] },
  { name: 'Numbering and cross references', command: ['node', 'scripts/check-cross-references.mjs'] },
  { name: 'Content overflow diagnostics', command: ['node', 'scripts/check-overflow-diagnostics.mjs'] },
]

const featuresOnly = process.argv.includes('--features')
const steps = featuresOnly ? [...featureSteps] : [...standardSteps]
if (fullVisual && !featuresOnly) {
  steps.push(...featureSteps)
  steps.push({
    name: 'Heading configuration and mixed citation markers',
    command: ['node', 'scripts/check-theme-typography-citations.mjs'],
  })
  steps.push({
    name: 'Layout frontmatter and explicit grid columns',
    command: ['node', 'scripts/check-layout-context.mjs'],
  })
  steps.push({
    name: 'Documentation responsive layout',
    command: ['node', 'scripts/check-docs-layout.mjs'],
  })
  steps.push({
    name: 'Builder browser workflow behavior',
    command: ['node', 'scripts/check-ui-workflows.mjs'],
  })
  steps.push({
    name: 'TOC first-page title compatibility',
    command: ['node', 'scripts/check-toc-headings.mjs'],
  })
  steps.push({
    name: 'Research slide content visibility and export',
    command: ['node', 'scripts/check-slide-content.mjs'],
  })
  steps.push({
    name: 'Theme matrix visual export',
    command: ['node', 'scripts/check-theme-matrix.mjs'],
  })
} else if (!featuresOnly) {
  steps.push({
    name: 'Theme matrix dry run',
    command: ['node', 'scripts/check-theme-matrix.mjs', '--dry-run'],
  })
}

for (const step of steps) {
  const [cmd, ...args] = step.command
  console.log(`\n[release-ready] ${step.name}`)
  console.log(`[release-ready] $ ${step.command.join(' ')}`)

  const result = spawnSync(cmd, args, {
    cwd: process.cwd(),
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })

  if (result.status !== 0)
    process.exit(result.status ?? 1)

  if (result.error) {
    console.error(result.error.message)
    process.exit(1)
  }
}

console.log('\n[release-ready] All checks passed.')
