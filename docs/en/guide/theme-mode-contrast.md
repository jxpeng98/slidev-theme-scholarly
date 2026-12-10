---
title: Theme Mode and Contrast
---

# Theme Mode and Contrast

`colorTheme` selects the palette, and three mode options decide which parts of a
slide are light or dark: `contentMode` for content slides, `chromeMode` for
headers, footers, navigation, and toolbars, and `sectionMode` for section
dividers.

| Setting | Values |
|---|---|
| `contentMode` | `light`, `dark` |
| `chromeMode` | `light`, `dark`, `match`, `inverse` |
| `sectionMode` | `light`, `dark`, `match`, `inverse` |

`match` follows `contentMode`; `inverse` uses its opposite.

## Recommended defaults

The starter templates leave `contentMode` unset, so the deck follows Slidev's current light or dark state. If you cannot predict the display conditions, set the modes explicitly:

```yaml
themeConfig:
  colorTheme: classic-blue
  fontTheme: classic
  contentMode: light
  chromeMode: dark
  sectionMode: dark
```

- Use `contentMode: light` for citation-heavy, text-heavy, or figure-heavy slides.
- Use `chromeMode: dark` for clearer navigation and footers.
- Use `sectionMode: dark` for section dividers dominated by large text.
- Use `sectionMode: match` for all-light or all-dark decks, and `sectionMode: inverse` to set section dividers apart from the content.
- Use `high-contrast` when the deck will be projected in a bright room or the projection quality is uncertain.
- Use `monochrome` when the slides mainly show screenshots, charts, or code.

## Legacy decks and precedence

`colorMode` is a deprecated alias for `contentMode`. To migrate, set the content
and chrome modes explicitly:

```yaml
# Before
themeConfig:
  colorMode: dark
```

```yaml
# After
themeConfig:
  contentMode: dark
  chromeMode: match
```

Modes are resolved in this order:

```text
contentMode > legacy colorMode > Slidev light/dark state
chromeMode > legacy colorMode when contentMode is absent > dark
per-slide sectionMode > global sectionMode > dark
```

To override one section slide, set `sectionMode` in its frontmatter:

```yaml
---
layout: section
sectionMode: inverse
---
```

## Avoid low contrast

Contrast is most often lost when dark body text sits on a dark quote,
Highlight, or content-block background. The theme handles the common
combinations, but long dark highlights can still be hard to read on light
slides.

Prefer:

- Short inline [Highlight](../components/highlight) spans over full paragraph highlights.
- [Block](../components/block) or [EvidenceBlock](../components/evidence-block) when the content needs a title and body.
- `type="warning"` only for actual warnings; use `type="info"` for a neutral Block, or `type="primary"` for a neutral Highlight.
- `high-contrast` for a final readability check before export.

## Quick check

Run these commands from your presentation project after [setting up PDF export](./quick-start#check-and-export):

```bash
pnpm exec sch doctor
pnpm run export
```

Inspect the exported slides at presentation size. Check quote slides, inline Highlight text, figures, tables, and footnotes in the mode you will use. A high-contrast preset cannot compensate for text that is too small or a chart whose series are hard to tell apart.

Maintainers can check all theme combinations with the repository's `theme:matrix` script; see [Contributing](../contributing#theme-and-preview-changes).
