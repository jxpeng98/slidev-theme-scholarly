---
title: Handout
description: Export student, teacher and compact handouts from one Markdown source.
---

# Handout <Badge type="warning" text="Experimental" />

::: warning Experimental
Handouts are experimental and their stability is not guaranteed. Commands, options and output may change in any minor release. Check generated files before you distribute them.
:::

For a continuous reading PDF made from the same slides and their explanations, use [Lecture notes](./notes).

Reading handouts pair one large slide with explanatory prose below it. Keep public explanations, derivations and exercises alongside the slides, with private teaching notes stored separately in the same Markdown. The local command produces selectable PDF text without changing the source.

## Student and teacher editions

```bash
# Student edition: A4, one large slide, reading notes and three writing lines
pnpm exec scholarly handout slides.md

# Teacher edition with presenter notes
pnpm exec scholarly handout slides.md --audience teacher --speaker-notes

# Compact printing: 2, 4 or 6 slides per sheet; default 4
pnpm exec scholarly handout slides.md --layout compact --per-page 4

# Letter paper, physical slide range and output path
pnpm exec scholarly handout slides.md --paper letter --range 1,3-8 --output teaching/notes.pdf
```

The student edition is saved as `slides-handout-student.pdf`. Teacher copies go to `private/`: `slides-handout-teacher.pdf`, or `slides-handout-teacher-speaker-notes.pdf` with presenter notes. Keep `private/` out of Git and out of anything you deploy; the course starters already ignore it. As with standard export, install `@slidev/cli` and `playwright-chromium` in the presentation project, then run `pnpm exec playwright install chromium`.

Students receive the public prose in `Notes`, with no presenter notes. The teacher edition also includes teacher-only reading blocks, each labelled **Teacher only**. Add `--speaker-notes` to include Slidev’s trailing HTML comments; the header then reads “Teacher edition · With presenter notes”. Compact output omits all notes. Teacher handouts require the `notes` layout. Each slide starts a new reading unit; long prose continues across paper pages.

```markdown
---
layout: default
---
# Discussion

Why is this assumption necessary?

<!--
Give students two minutes before discussing counterexamples.

**Teaching prompt:** Start with the boundary case.
-->
```

The student PDF excludes these notes. Source Markdown and the development server still contain author content; selecting an edition does not replace source or hosting access controls.

## Writing notes to accompany slides

Keep three layers together: **presentation points → public reading notes → private teaching prompts**.

```markdown
---
layout: default
---
# Why square the errors?

- Positive and negative errors cannot cancel.
- Larger errors receive a greater penalty.

<Notes>

## Explanation

Errors of $-2$ and $2$ sum to zero, but their squared sum is $8$.
This shows why the sum of errors is insufficient to evaluate predictions.

### Reflection

What happens to the squared error when the error doubles?

</Notes>

<!--
Teaching answer: it quadruples. Ask students to calculate first,
then discuss sensitivity to outliers.
-->
```

`Notes` reuses Slidev compilation for Markdown, math, images, ordinary tables and `ScholarlyRef` links. Its content appears below the corresponding slide, outside the fixed slide canvas. It does not appear in the presentation, standard PDF or compact handouts.

The original `<HandoutNotes>` name remains supported with identical behavior. Neither spelling replaces Slidev's trailing HTML presenter-note comments or its native `/notes` page.

Keep automatically numbered objects on slides and use `<ScholarlyRef target="..." />` in the notes. Theorem and equation components inside notes do not allocate automatic numbers or new reference targets, preserving presentation numbering. Explicit `number` or `reference` labels remain available. Do not nest `Notes`.

Start with one central claim per slide, then add one to three explanatory paragraphs, any required derivation and an exercise. Finish with private timing, questions and answers. The prose is authored by you; the tool does not automatically expand bullet points into explanations.

See `examples/example-handout-notes.md` for a Chinese example with explanations, equation references, exercises and teacher-only answers. Separate `notes.md` files linked by ID are not implemented yet.

Slides print at their final click step. Use `<RenderWhen context="print">` for a static explanation of an animation. If the project supplies its own `components/Notes`, write handout prose in `<HandoutNotes>`. Preview a teacher handout with native comments by adding `audience=teacher&speakerNotes=true` to the print URL.

## Exclusions and numbering

```yaml
handout: false
```

The slide remains in the presentation but is omitted from handouts. `--range` uses original physical slide numbers before exclusions. An empty result reports an error without writing a PDF.

Original main/appendix page numbers and academic object numbers are retained. “Slide 5” beside a thumbnail means physical slide 5. Excluding slides does not renumber references; links to excluded pages cannot resolve within that PDF.

## Preview and printing

Run `pnpm exec scholarly dev slides.md` and open `/handout?print=true`. URL parameters include `audience=teacher`, `layout=compact`, `perPage=6`, `paper=letter` and `range=1,3-5`:

```text
http://localhost:3030/handout?print=true&audience=teacher&paper=a4
```

With hash routing, use `/?print=true&audience=teacher#handout`. The print button opens browser printing. Choose the corresponding paper size, 100% scale, no browser headers or footers, and background graphics. The CLI sets PDF output options automatically.

The route inherits Slidev print availability and its password guard. Static sites expose it only when Slidev enables printing.

Slide colors and fixed layouts are preserved, while paper and notes use white backgrounds. Content overflow produces warnings. Use `--wait 1000` for extra rendering time or `--timeout 60000` for a longer timeout. Videos and interactive websites do not become interactive PDF content.

See `examples/example-handout.md` for a complete example, or `pnpm exec scholarly handout --help` for all options.
