# Slidev Theme Scholarly

[Slidev Theme Scholarly](https://scholarly-docs.jxpeng.dev/en/) is a Slidev theme for paper talks, thesis defenses, lectures, and research updates. Write slides in Markdown, use layouts and components for research content, and manage citations with BibTeX. The included CLI and optional VS Code extension help you create and edit decks.

[![npm](https://img.shields.io/npm/v/slidev-theme-scholarly?label=npm&color=1F4E79)](https://www.npmjs.com/package/slidev-theme-scholarly)
[![VS Code](https://img.shields.io/visual-studio-marketplace/v/jxpeng98.slidev-scholarly-snippets?label=VS%20Code&color=2E5A88)](https://marketplace.visualstudio.com/items?itemName=jxpeng98.slidev-scholarly-snippets)
[![license](https://img.shields.io/github/license/jxpeng98/slidev-theme-scholarly?color=4B5563)](./LICENSE)

[Documentation](https://scholarly-docs.jxpeng.dev/en/) | [Live demo](https://scholarly.jxpeng.dev/) | [中文](./README-zh.md)

![A research presentation using Slidev Theme Scholarly](https://scholarly-docs.jxpeng.dev/images/themes/classic-blue/1.png)

## Included

- Templates and layouts for paper talks, defenses, lectures, and research updates
- Components for theorems, metrics, evidence, figures, and paper summaries
- BibTeX citations and reference slides
- Color, typography, and light or dark theme controls
- CLI and VS Code tools for creating, editing, checking, and exporting decks

> Upgrading an existing deck? Read the [upgrade notes](https://scholarly-docs.jxpeng.dev/en/guide/upgrade) first.

## Quick start

### 1. Create the project

Use Node.js 24 LTS and pnpm 10 (`npm install -g pnpm@10` if needed), then run:

```bash
npx -y slidev-theme-scholarly init my-talk --template academic
cd my-talk
pnpm install
```

The `academic` template is a good default. To compare the other options, run:

```bash
npx -y slidev-theme-scholarly template list
```

### 2. Preview and write

```bash
pnpm run dev
```

The browser opens automatically and refreshes whenever you save `slides.md`.

Separate slides with `---`:

```markdown
---
theme: scholarly
authors:
  - name: Your Name
    institution: Your University
---

# Presentation title

The main idea

---
layout: section
---

# Methods
```

### 3. Add structure and content

To see which layouts, components, and snippets are available, run:

```bash
pnpm exec sch layout list
pnpm exec sch component list
pnpm exec sch snippet list
```

For example, append a theorem block to the end of the file:

```bash
pnpm exec sch snippet append theorem --file slides.md
```

See the [layout guide](https://scholarly-docs.jxpeng.dev/en/layouts/) and [component guide](https://scholarly-docs.jxpeng.dev/en/components/) for examples.

### 4. Check and export

```bash
pnpm exec sch doctor
pnpm add -D playwright-chromium
pnpm exec playwright install chromium
pnpm run export
```

The Playwright setup is needed only once for CLI export. When the export finishes, the terminal prints the PDF path. To publish the slides as a website, run `pnpm run build` and deploy the generated `dist/` directory to your web host. See [export and deployment](https://scholarly-docs.jxpeng.dev/en/guide/quick-start#check-and-export) for details.

Handouts and lecture notes are experimental; their commands, options and output may change in any minor release. For teaching, start with the [course lecture workflow](https://scholarly-docs.jxpeng.dev/en/guide/workflows/course-lecture): choose `course-lecture` for English or `course-lecture-zh` for Chinese. With either template, `pnpm run share` turns one `slides.md` into offline slides and a lecture-notes PDF.

To export a lecture-notes PDF from an existing deck, write explanations in `<Notes>` alongside the slide body, install the PDF typesetting dependency once with `pnpm add -D pagedjs`, then run `pnpm exec sch notes export slides.md`. Put private answers in `<Notes audience="teacher">`: `--audience teacher` exports a teacher edition to `private/`, and `--speaker-notes` also includes presenter notes. The [Lecture notes guide](https://scholarly-docs.jxpeng.dev/en/guide/notes) explains chapter structure and page correspondence.

To print each slide with its explanation instead, run `pnpm exec sch handout slides.md`. The [Handout guide](https://scholarly-docs.jxpeng.dev/en/guide/handout) covers compact sheets with several slides per page and the other handout options.

## Add Scholarly to an existing Slidev project

```bash
pnpm add -D slidev-theme-scholarly
```

Set `theme: scholarly` in the first YAML block of `slides.md`. Keep your existing preview and build commands. Citations need a BibTeX file; Scholarly loads citation support itself, so you do not need a project-level `vite.config.ts`. See the [citation setup](https://scholarly-docs.jxpeng.dev/en/components/cite) for the steps.

Scholarly supports Slidev 54 and 53.2.1 or later 53.x releases. Slidev 54 needs [extra packages](https://scholarly-docs.jxpeng.dev/en/guide/upgrade#slidev-54) for export and formulas.

## Work in VS Code

Install [Slidev Scholarly for VS Code](https://marketplace.visualstudio.com/items?itemName=jxpeng98.slidev-scholarly-snippets), open a Markdown file, then open the Secondary Side Bar and select **Slidev Scholarly**.

Choose a sidebar template to create a complete project, or draft an outline in Deck Builder and generate Markdown. To extend an existing file, append a slide from Deck Builder or insert layouts and components from the sidebar. Common Command Palette actions include:

- `Slidev Scholarly: Create Presentation`
- `Slidev Scholarly: Open Deck Builder`
- `Slidev Scholarly: Insert Citation`

The [VS Code extension guide](https://scholarly-docs.jxpeng.dev/en/guide/vscode-extension) covers the rest.

## Continue with the documentation

| Goal | Read |
|---|---|
| Prepare a paper talk, defense, review, results talk, or lecture | [Academic workflows](https://scholarly-docs.jxpeng.dev/en/guide/workflows/) |
| Choose a slide structure | [Layouts](https://scholarly-docs.jxpeng.dev/en/layouts/) |
| Add theorems, metrics, or evidence | [Components](https://scholarly-docs.jxpeng.dev/en/components/) |
| Add BibTeX references | [Citations](https://scholarly-docs.jxpeng.dev/en/components/cite) |
| Change colors, typography, or light and dark modes | [Configuration](https://scholarly-docs.jxpeng.dev/en/guide/configurations) |
| Copy a complete deck | [Examples](https://scholarly-docs.jxpeng.dev/en/examples) |
| Inspect the source | [Model research talk](./examples/example-academic.md) and [layout gallery](./examples/example-academic-gallery.md) |

Run `pnpm exec sch help` to list every CLI command. Install the CLI globally only if you need `sch` outside a project: `npm i -g slidev-theme-scholarly`.

## Contributing

```bash
pnpm install --frozen-lockfile
pnpm --dir vscode-extension install --frozen-lockfile
pnpm run dev
# Stop the preview before running the checks.
pnpm run check
```

See the [contributing guide](https://scholarly-docs.jxpeng.dev/en/contributing). Licensed under [MIT](./LICENSE).
