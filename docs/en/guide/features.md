---
title: Key Features
---

# Key Features

Scholarly builds on Slidev with the pieces academic presentations usually need:
research layouts and components, BibTeX citations, theme presets, and editor tools.

## Academic deck structure

- 34 layouts for covers, sections, content slides, figures, comparisons,
  methods, results, timelines, appendices, defenses, and references.
- Headers and footers with author names, conference text, page numbers, and
  optional Beamer-style navigation.
- A footer outline for long decks, grouped by `layout: section`.

If you know what the next slide needs to say, start with [Layouts](../layouts/).

## Research components

Components keep recurring academic content consistent from slide to slide:

| Component area | Components |
| --- | --- |
| Statements | `Theorem`, `Block`, `Highlight`, `Keywords` |
| Structure | `Steps`, `Columns` |
| Evidence | `MetricCard`, `MetricGrid`, `EvidenceBlock`, `EquationBlock`, `ResultTable` |
| Paper context | `DatasetCard`, `PaperCard`, `ContributionList`, `CaveatList` |
| References | `Cite`, references layout, footnote previews |

Theorem-like statements support English and Chinese labels, automatic numbering,
manual numbers, and custom number formats. [Components](../components/) describes each one.

## Citations and footnotes

- Use `@citekey` for parenthetical citations.
- Use `!@citekey` for narrative citations.
- Use standard Markdown footnotes with Scholarly styling.
- On desktop, hover a footnote marker to preview the note, or click it to pin the preview.
- Generate references from BibTeX in APA, Harvard, Vancouver, IEEE, MLA, or
  Chicago style.

For most decks, `bibFile` and `bibStyle` are the only citation settings you need; see [Citations](../components/cite).

## Data-driven result slides

Import JSON or CSV into `ResultTable` and `MetricGrid`, using the theme's small data helpers where needed. There is no charting dependency. For a few values on one page, a Markdown table is usually simpler.

[Data-Driven Slides](./data-driven) shows complete examples, including where to place the data files and imports.

## Paper summaries from BibTeX

Generate a paper summary from a BibTeX key:

```bash
pnpm exec sch paper summary --bib references.bib --key sample2026
```

The command reads the title, authors, year, DOI, URL, and venue, then prints the
Markdown for a `paper-summary` slide. Add `--layout paper-card` to print a
`PaperCard` component instead, or `--json` for structured output. If fields are
missing, the command prints warnings (the `warnings` field in JSON output) and
still produces editable Markdown.

## Theme presets

Scholarly includes color and font presets for academic decks. The color themes
are classic blue, Oxford burgundy, Cambridge green, Yale blue, Princeton orange,
Nordic blue, warm sepia, monochrome, and high contrast.

Choose a palette in [Color & Typography Themes](./themes.md), then set its light
and dark modes and check readability in [Theme Mode and Contrast](./theme-mode-contrast.md).

## Authoring tools

- CLI templates create complete projects; workflows append a sequence of slide snippets.
- `pnpm exec sch doctor` reports setup problems and how to fix them.
- VS Code snippets insert layouts and components.
- VS Code previews show the same generated screenshots as the documentation.

See [VS Code Extension](./vscode-extension.md) for editor setup.

## Working offline

BibTeX citations, manual `Cite` notes, reference slides, and local data imports do not require a remote service. Before presenting offline, install the dependencies and download any fonts, images, or other remote assets. Then check the deck with the network disconnected.
