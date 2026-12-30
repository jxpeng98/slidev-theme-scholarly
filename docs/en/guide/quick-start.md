---
title: Quick Start
description: Create a Scholarly project, write your first slides, and export or build the deck.
---

# Quick Start

This guide takes you from a new folder to a working presentation. If you already have a Slidev project, skip to [adding the theme](#add-scholarly-to-an-existing-slidev-project). For an editor-based workflow, see the [VS Code extension](./vscode-extension).

## 1. Prepare the environment

Use **Node.js 24 LTS** and **pnpm 10**. Slidev 54, which the templates use, requires Node.js 22.22.0 or newer. Check your versions:

```bash
node --version
pnpm --version
```

Install pnpm if needed:

```bash
npm install -g pnpm@10
```

## 2. Create the project

Start with the `academic` template, which includes a bibliography:

```bash
npx -y slidev-theme-scholarly init my-talk --template academic
cd my-talk
pnpm install
```

The CLI creates `slides.md`, `package.json`, a README and, for templates with citations, `references.bib`. If the target folder is not empty, the command stops instead of overwriting it.

To see the other templates, run `npx -y slidev-theme-scholarly template list`. [Academic Workflows](./workflows/) explains which templates suit paper talks, defenses, reviews, results talks and lectures.

## 3. Preview and write

```bash
pnpm run dev
```

Keep this terminal running. The browser opens automatically and updates each time you save `slides.md`.

The first YAML block holds the settings for the whole deck. Later blocks set options for single slides, and `---` separates the slides:

```markdown
---
theme: scholarly
lang: en
---

# Presentation title

The main idea

---
layout: section
---

# Methods
```

A [layout](../layouts/) arranges a whole slide. A [component](../components/) adds content such as a theorem or a metric inside that layout. Inside Vue component tags, leave a blank line before and after Markdown content.

## 4. Add content

List the layouts, components and snippets you can use:

```bash
pnpm exec sch layout list
pnpm exec sch component list
pnpm exec sch snippet list
```

Append a theorem snippet to the end of `slides.md`:

```bash
pnpm exec sch snippet append theorem --file slides.md
```

`snippet append` adds the snippet at the end of the file, not at the editor cursor, and does not necessarily start a new slide. `workflow apply` appends a whole sequence of snippets; check the result before you apply another workflow:

```bash
pnpm exec sch workflow list
pnpm exec sch workflow apply paper --file slides.md
```

Theme commands update the first YAML block:

```bash
pnpm exec sch theme preset apply oxford --file slides.md
```

## 5. Check and export {#check-and-export}

Run the project check and review its suggested fixes:

```bash
pnpm exec sch doctor
```

Fix every `ERROR` item and review the `WARN` items that apply to your project. The doctor checks only the setup and citation metadata; look at the rendered slides yourself for overflow, missing images and hard-to-read text.

### Export a PDF

CLI export needs Playwright and Chromium. Install them once in the presentation project, then export:

```bash
pnpm add -D playwright-chromium
pnpm exec playwright install chromium
pnpm run export
```

The terminal prints the PDF path. Slidev 54 also needs `@slidev/export` for this; the templates include it. If installing a browser is inconvenient, use Slidev's **Export** page in a Chromium-based browser instead. See [Slidev exporting](https://sli.dev/guide/exporting) for PNG, PPTX, page ranges and other export options.

### Check content overflow

In new projects, `pnpm run export` runs `sch export`, which checks the rendered slides for overflow before exporting. Each warning names the slide and the content, gives the overflow in pixels and suggests a change. In other projects, run the check or the export directly:

```bash
pnpm exec sch check-overflow slides.md
pnpm exec sch check-overflow slides.md --strict --json
pnpm exec sch export slides.md --format pdf
```

The check uses the deck’s aspect ratio, including 4:3, and finds long headings, formulas, wide tables and content clipped by slide containers or the footer. By default it checks each slide's final click state; add `--with-clicks` to check the intermediate states, or `--range 1-3` to check only some slides. A standalone check with `--strict` exits with code 1 when it finds overflow, while export prints the warnings and continues. To export without the check, add `--skip-overflow-check`.

To exclude intentional decorative overflow, add `data-scholarly-overflow-ignore` to its container. The check measures geometry and does not guarantee visual quality, so review the exported file, especially custom drawings and dynamically loaded content. Running `slidev export` directly or using the browser Export page skips this check.

### Build a website

```bash
pnpm run build
```

This writes a static site to `dist/`. To publish it, upload that directory to a static host. When the site is hosted under a subpath, set Slidev's `--base` option as described in [Slidev hosting](https://sli.dev/guide/hosting).

### Handouts and lecture notes

To teach from the deck and hand out matching reading material, use the [course template](./workflows/course-lecture). After you edit `slides.md`, `pnpm run share` generates offline slides and the student lecture-notes PDF. Lecture notes are experimental.

For student writing space, presenter notes or several slides per printed page, export an experimental [Handout](./handout): `pnpm exec scholarly handout slides.md`.

## Add Scholarly to an existing Slidev project

```bash
pnpm add -D slidev-theme-scholarly
```

Set `theme: scholarly` in the first YAML block of `slides.md` and keep its other settings. Continue to use your project's preview and build commands. Scholarly supports Slidev 54 and 53.2.1 or later 53.x releases; Slidev 54 needs [extra packages](./upgrade#slidev-54) for export and formulas.

The theme loads citation support itself, so the project needs no `vite.config.ts` for citations. To add a BibTeX file and a reference slide, follow [Citations](../components/cite).

## Optional global CLI

Inside a project, `pnpm exec sch` runs the theme version installed in that project. Outside a project, use the `npx -y slidev-theme-scholarly` form shown above, or install the CLI globally:

```bash
npm i -g slidev-theme-scholarly
sch help
```
