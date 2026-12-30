---
title: Upgrade Notes
description: Update Slidev and Scholarly, migrate older settings, and verify an existing deck.
---

# Upgrade Notes

Use this page when you move an existing deck to a newer version of Scholarly or Slidev. Upgrade the presentation project's dependencies, then check its rendered output. Updating the VS Code extension alone does not update the theme or Slidev installed in the project.

## Before updating

Save or commit the deck, `package.json`, and lockfile together so you can restore a working version. Read the [theme releases](https://github.com/jxpeng98/slidev-theme-scholarly/releases) and [changelog](https://github.com/jxpeng98/slidev-theme-scholarly/blob/main/CHANGELOG.md) for the versions you are moving between.

Scholarly supports Slidev **54** and **53.2.1 or later 53.x** releases. This repository and its starter templates use Slidev 54. The documented workflow uses Node.js 24 LTS and pnpm 10; see [environment setup](./quick-start#_1-prepare-the-environment). In an existing project, the installed packages and the lockfile determine the versions.

## Moving to Slidev 54 {#slidev-54}

`@slidev/cli` 54 no longer installs the exporter and some rendering packages. Add the ones your deck uses; if one is missing, `build` and `export` stop and name the package to install.

| The deck uses | Install |
|---|---|
| PDF, PNG, PPTX or Markdown export | `@slidev/export` |
| Formulas (`$...$`) | `@slidev/addon-katex` |
| Mermaid diagrams | `@slidev/addon-mermaid` |

- New Scholarly projects already include `@slidev/export` and `@slidev/addon-katex`. In other projects, `pnpm exec sch doctor` tells you when one of these two is needed but not installed.
- `sch handout`, `sch notes` and `sch export --format html` do not need `@slidev/export`.
- `pnpm exec slidev migrate --dry-run` lists other packages the deck needs, such as Monaco or Typst. It does not recognize `sch export` in `package.json` scripts, so check for `@slidev/export` yourself.

The [Slidev 54 migration guide](https://sli.dev/guide/migration-v54) covers the remaining changes. To stay on Slidev 53, keep `@slidev/cli` at `^53.2.1`; you do not need these packages.

## Upgrading to 1.6.0

- Upgrade Node.js to 22.22.0 or later before installing Slidev 53.2.1.
- Decks that omit `lang` show theorem and cross-reference labels in English instead of Chinese. To keep Chinese labels, set `lang: zh` or `lang: zh-CN` in the deck frontmatter.
- The footer is shown by default. To use the teaching bar, set `themeConfig.presentationControls: true`.
- A deck with its own `components/Notes` keeps using that component; write reading material in `<HandoutNotes>`. Slidev presenter notes still use a trailing HTML comment.
- Handouts and lecture notes are experimental and their stability is not guaranteed. Their commands, options and output may change in any minor release; check generated files before you distribute them.
- Handouts and lecture notes include presenter notes only with `--audience teacher --speaker-notes`. Lecture-notes PDF export also needs `pagedjs` installed in the deck project.
- Slide export first checks for overflow. If that check cannot run, export warns and continues. To enforce the check, run `scholarly check-overflow slides.md --strict` separately.

## Update the project

From the presentation directory:

```bash
pnpm list @slidev/cli slidev-theme-scholarly
pnpm add -D @slidev/cli@54 @slidev/export@54 @slidev/addon-katex@54 slidev-theme-scholarly@latest
pnpm exec sch doctor
pnpm run dev
```

The theme uses the Slidev client that comes with your CLI. If your project also declares `@slidev/client` or `@slidev/types` directly, align them with the CLI version. Keep using your existing package manager and review the lockfile changes.

## Check older settings

| Older configuration | Current guidance |
|---|---|
| `themeConfig.colorMode` | Still supported. For new decks, set `contentMode` and `chromeMode` explicitly; see [mode migration](./theme-mode-contrast#legacy-decks-and-precedence). |
| `outlineSidebar`, `outlineSidebarOpen` | Still supported inside `themeConfig`. Prefer `outlineToc` and `outlineTocOpen`. |
| `src` on a `figure` slide | Use `image`; Slidev reserves `src` for importing slide files. |
| `title: false` on a first-page `toc` | Keep `title` as the presentation name and use `heading: false`; see [TOC](../layouts/structure#toc). |
| Project-level citation plugin setup | Scholarly loads citation support from the theme. Remove the duplicate citation registration, but keep unrelated Vite plugins. |

These notes describe the compatibility behavior of the current release. Check the release notes for any further migration that the version you install requires.

## Verify before sharing

1. Open the deck and inspect the cover, section, dense result, and reference slides.
2. Check images, equations, citations, footnotes, and internal links.
3. Export a PDF and build the static site using [the quick-start export steps](./quick-start#check-and-export).
4. Compare the output with the saved version, especially if fonts, aspect ratio, or light and dark modes changed.

If the upgrade breaks the deck, restore the saved `package.json` and lockfile together, reinstall the dependencies, and return to the working version while you investigate.

## Test a prerelease

Check which npm channels exist before selecting one:

```bash
pnpm view slidev-theme-scholarly dist-tags
```

If a `next` tag is listed, install it with `pnpm add -D slidev-theme-scholarly@next`. To return to the stable channel, run `pnpm add -D slidev-theme-scholarly@latest`. Test prereleases in a copy or branch of the deck.
