---
title: Configuration Guide
---

# Configuration Guide

Scholarly reads its settings from YAML frontmatter. The first YAML block of `slides.md`, the headmatter, configures the whole deck; each later block configures one slide. Put appearance and presentation options under `themeConfig`, and keep fields such as `authors`, `bibFile`, `fontsize`, and `themeColors` at the top level:

```yaml
---
theme: scholarly
lang: en
footerMiddle: Conference Name 2026
authors:
  - name: Jane Smith
    institution: MIT
    email: jane@mit.edu
  - name: John Doe
    institution: Stanford
    email: john@stanford.edu
themeConfig:
  colorTheme: classic-blue
  fontTheme: classic
  chromeMode: dark
  sectionMode: dark
---
```

## Essential Options

| Option | Purpose | Example |
| --- | --- | --- |
| `theme` | Enable the theme | `scholarly` |
| `lang` | Language of built-in labels, such as theorem and proof names | `en`, `zh` |
| `aspectRatio` | Slide dimensions | `16/9`, `4/3` (default: `4/3`) |
| `bibFile` | BibTeX source | `./references.bib` |
| `bibStyle` | Bibliography style | `apa`, `ieee`, `chicago-author-date` |

## Authors and Footer

Use `author` for a single name, or the structured `authors` array for several authors. The cover shows the names and affiliations from `authors`:

```yaml
authors:
  - name: Jane Smith
    institution: MIT
    email: jane@mit.edu
  - name: John Doe
    institution: Stanford
```

Footer defaults:

| Position | Default |
| --- | --- |
| Left | Author name(s) |
| Middle | Empty unless `footerMiddle` is set |
| Right | Page number |

To change the left or middle text, set `footerLeft` or `footerMiddle` in the headmatter. The right side shows the page number.

## Theme Config

`themeConfig` controls the deck's appearance and how it behaves during a presentation:

```yaml
themeConfig:
  colorTheme: oxford-burgundy
  fontTheme: traditional
  chromeMode: dark
  sectionMode: dark
  beamerNav: false
  outlineToc: true
  outlineTocOpen: false
```

| Option | Purpose | Default |
| --- | --- | --- |
| `fontTheme` | Font preset id | `classic` |
| `presentationControls` | Show the teaching bar with navigation, contents and lecture notes | `false` |
| `numbering` | Number academic objects across the document or restart in each section (`section`) | `document` |
| `pageNumbering` | Count all slides or omit structural slides from the displayed count (`content`) | `all` |
| `notes` | Optional lecture-notes metadata (experimental): `title`, `subtitle`, `introduction`, `conclusion`. See [per-slide settings](./notes). | Unset |
| `beamerNav` | Footer navigation buttons in play mode | `true` |
| `outlineToc` | Footer TOC button and outline panel | `false` |
| `outlineTocOpen` | Open the outline panel on load | `false` |
| `footnoteDisplay` | Legacy location; use the top-level field described in [Footnotes](#footnotes) | `both` |

The color options are described in [Color Surface Modes](#color-surface-modes).

**Navigation and outline:**

- Navigation buttons are hidden in overview, embedded, and print/export views.
- The footer TOC groups slides by `layout: section`.
- In long decks, the TOC switches to a compact view that lists sections first.
- Slides with `hideInToc: true` do not appear in the TOC.
- `outlineSidebar` and `outlineSidebarOpen` are legacy aliases for `outlineToc` and
  `outlineTocOpen`; use `outlineToc` and `outlineTocOpen` in new decks.

## Color Surface Modes

These `themeConfig` options choose the palette and decide which parts of the slide are light or dark:

| Option | Controls | Default |
| --- | --- | --- |
| `colorTheme` | Brand palette: primary, accent, paper tone, and base text color | `classic-blue` |
| `contentMode` | Slide background, text, code, tables, and content components | Follows `colorMode`, then Slidev's light/dark state |
| `chromeMode` | Header, footer, page numbers, navigation, outline, and toolbars | `dark` |
| `sectionMode` | Default appearance for `layout: section` slides | `dark` |
| `colorMode` | Legacy alias for `contentMode` | Deprecated |

For example, light content with a dark header, footer, and section dividers:

```yaml
colorSchema: both
themeConfig:
  colorTheme: high-contrast
  contentMode: light
  chromeMode: dark
  sectionMode: dark
```

See [Theme Mode and Contrast](./theme-mode-contrast) for supported values, precedence, and per-slide section overrides. For custom palette values, use top-level [`themeColors`](./themes#custom-colors).

## Theorem Numbering

`theoremNumberFormat` sets how automatic theorem numbers appear. `{number}` stands for the number:

```yaml
theoremNumberFormat: '({number})'
```

Common formats:

| Format | Output |
|---|---|
| `'{number}'` | 1, 2, 3 |
| `'({number})'` | (1), (2), (3) |
| `'[{number}]'` | [1], [2], [3] |
| `'{number}.'` | 1., 2., 3. |

To number one statement by hand, use its `number` prop; to leave it unnumbered, use
`:autoNumber="false"`.

## Font Sizes

Set global font sizes:

```yaml
fontsize:
  body: 18px
  h1: 48px
  h2: 36px
  h3: 28px
```

Override them on one slide:

```markdown
---
fontsize:
  body: 20px
  h1: 50px
---

# Custom Sized Slide
```

Values can use `px`, `rem`, or `em`; plain numbers are treated as pixels.
Per-slide settings take precedence over the global settings.

To change typography on the cover only, add scoped CSS to the cover slide:

```markdown
<style>
.slidev-layout.cover h1 {
  font-size: 64px;
}
</style>
```

## Footnotes

`footnoteDisplay` controls where footnotes appear:

| Mode | Behavior |
| --- | --- |
| `both` | Bottom notes plus inline hover/click preview |
| `hover-only` | Inline preview only |
| `notes-only` | Bottom notes only |

Set the mode for the whole deck in the headmatter:

```yaml
footnoteDisplay: hover-only
```

Override it on one slide:

```markdown
---
footnoteDisplay: notes-only
---
```

Priority order:

1. Per-slide `footnoteDisplay`
2. Global headmatter `footnoteDisplay`
3. Legacy `themeConfig.footnoteDisplay`
4. Default `both`

## Per-Slide Metadata

Set the title, subtitle, layout options, or local overrides in a slide's frontmatter:

```markdown
---
layout: figure
title: Model Overview
subtitle: Encoder and adapter path
hideInToc: true
---
```

See [Layouts](../layouts/) and [Components](../components/) for page-specific
props and examples.
