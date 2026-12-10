---
title: Citations
---

# Citations

Scholarly reads a local BibTeX file, collects the keys cited in your slides and builds the reference list for you. Create the bibliography file, cite its keys in your slides, then add a references slide. Markdown footnotes, cross-slide links and the manual `<Cite>` component are covered later on this page.

## BibTeX file

Create `references.bib` beside `slides.md`. The examples on this page cite the keys in this sample:

```bibtex
@article{lecun2015deep,
  title={Deep learning},
  author={LeCun, Yann and Bengio, Yoshua and Hinton, Geoffrey},
  journal={Nature},
  volume={521},
  pages={436--444},
  year={2015}
}

@inproceedings{vaswani2017attention,
  title={Attention is all you need},
  author={Vaswani, Ashish and others},
  booktitle={NeurIPS},
  year={2017}
}
```

## Configuration

Citation settings go in the headmatter. Each one has a default, so add only the settings you want to change:

```yaml
---
theme: scholarly
bibFile: references.bib  # Path to BibTeX file (default: references.bib)
bibStyle: apa            # Citation style
bibShowNum: false        # Show numbered markers in bibliography (e.g. [1])
---
```

**Supported styles:**

- `apa` (default)
- `harvard1`
- `vancouver`
- `ieee`
- `mla`
- `chicago-author-date`

## Basic usage

### Parenthetical citations

Use `@citekey` for a parenthetical citation:

```markdown
A review of deep learning describes these methods @lecun2015deep.
```

With the APA style, the citation appears as `(LeCun et al., 2015)`. `bibStyle` sets the citation format; citations are not translated into the language of your slides.

### Narrative citations

Use `!@citekey` when the authors are part of the sentence:

```markdown
!@vaswani2017attention introduced the Transformer architecture.
```

The citation appears as `Vaswani et al. (2017)`.

### Multiple citations

When a sentence refers to more than one paper, write several keys. Every key must exist in the bibliography:

```markdown
These papers discuss neural network architectures @lecun2015deep @vaswani2017attention.
```

## Bibliography

Add a references slide:

```markdown
---
layout: references
---
```

The theme builds the bibliography from the citations used in your slides. If the slide body is empty or contains only headings and comments, the list is inserted automatically. To place it yourself, write `[[bibliography]]` where the list should appear.

You do not need a project-level `vite.config.ts`; the citation processing is included in the theme package.

## Pagination

A long reference list needs one references slide for each page. `perPage` limits the entries on a slide and `page` selects which part of the list it shows; neither creates additional slides:

```markdown
---
layout: references
perPage: 5
page: 1
---

---
layout: references
perPage: 5
page: 2
title: "References (continued)"
---
```

## Doctor diagnostics

When citations do not render as expected, run the doctor:

```bash
pnpm exec sch doctor
```

It reports four citation checks:

- `Citation setup`: whether citations have a `bibFile` or default `references.bib`
- `Citation bibliography`: whether the `.bib` file exists and has duplicate keys
- `Citation keys`: unresolved `@citekey` values used in slides
- `References slide`: whether a `layout: references` slide exists

Common warnings:

```text
- Citation setup: [WARN] citations found but no bibFile or references.bib
- Citation bibliography: [WARN] missing .bib file: ./references.bib
- Citation keys: [WARN] unresolved citation keys: missing2026
- References slide: [WARN] missing; add layout: references
```

## Markdown footnotes

Standard Markdown footnotes need no theme-specific syntax:

```markdown
Our compact model stays stable across five seeds[^1].

[^1]: Validation accuracy varied by less than 0.3 percentage points.
```

In Slidev's interactive view, the theme styles footnotes for academic slides and adds a preview:

- Hover a footnote marker on desktop to preview the note
- Click the marker to pin the popover
- Press `Esc` or click outside to close it

`footnoteDisplay` chooses between the bottom footnote block and this preview:

- `footnoteDisplay: both` keeps the bottom footnotes and the inline hover/click preview
- `footnoteDisplay: hover-only` hides the bottom footnote block and keeps only the inline preview
- `footnoteDisplay: notes-only` keeps the bottom footnotes and disables the hover/click popover

Set the default for the whole deck in the headmatter:

```yaml
---
footnoteDisplay: hover-only
---
```

Override it on an individual slide with frontmatter:

```markdown
---
footnoteDisplay: notes-only
---
```

When more than one setting is present, the first one in this list applies:

- Per-slide `footnoteDisplay`
- Global headmatter `footnoteDisplay`
- Legacy `themeConfig.footnoteDisplay`
- Default `both`

When you print or export slides, footnotes fall back to the normal footnote block at the bottom of the slide.

## Cross-slide anchor jumps

In Slidev's interactive view, Scholarly turns internal `href="#..."` links into jumps that work across slides:

- In-text BibTeX citations jump to the matching bibliography entry, even when the references list is on another slide
- Generic internal links such as `[Jump](#appendix-proof)` work across slides when the target is declared with `## Appendix {#appendix-proof}`, `::anchor{#appendix-proof}`, or an explicit `id="appendix-proof"`
- After a jump, a floating `Back to source` button (“返回来源” when the deck's `lang` is Chinese) returns you to the citation or link you came from

These jumps are meant for live presentations and local browser viewing. Printed and exported output keeps the normal static content.

## Cite component (manual)

The lightweight `<Cite>` component adds manual citation markers and notes that do not belong in BibTeX. For formal citations, prefer `@citekey` or `!@citekey`.

### Author-year marker (legacy)

```markdown
<Cite author="Smith et al." year="2024" />
```

This renders as `(Smith et al., 2024)`.

Text between the tags appears after the marker:

```markdown
<Cite author="Smith et al." year="2024">
Citation text here.
</Cite>
```

### Numeric marker

Without `author` or `year`, `<Cite>` shows a numeric marker that is assigned automatically:

```markdown
<Cite :inline="true">
Citation text here.
</Cite>
```

Author-year citations and citations with an explicit `id` do not consume automatic numbers. To fix the marker, set `id`:

```markdown
<Cite :inline="false" :id="1">
Reference item here.
</Cite>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` | `string \| number` | automatic | Fixed numeric marker or key |
| `inline` | `boolean` | `true` | Uses inline rather than block presentation |
| `author` | `string` | - | Author text for a manual author-year marker |
| `year` | `string \| number` | - | Year for a manual author-year marker |
