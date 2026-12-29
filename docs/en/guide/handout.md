---
title: Handout
description: Export student, teacher and compact handouts from one Markdown source.
---

# Handout <Badge type="warning" text="Experimental" />

::: warning Experimental
Handouts are experimental and their stability is not guaranteed. Commands, options and output may change in any minor release. Check generated files before you distribute them.
:::

A handout prints each slide at a large size with the explanation you wrote for it underneath, or several slides per sheet in a compact layout. Use it for printed copies of a deck: with reading notes and writing space for students, with presenter notes for teachers, or as compact sheets. Keep the public explanations, derivations and exercises next to the slides, and the private teaching notes in the same Markdown file. The command renders a PDF with selectable text locally and does not change the source.

For a continuous reading document made from the same slides and explanations, use [Lecture notes](./notes).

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

The student edition is saved as `slides-handout-student.pdf`. Teacher editions go to `private/`: `slides-handout-teacher.pdf`, or `slides-handout-teacher-speaker-notes.pdf` with presenter notes. Keep `private/` out of Git and out of anything you deploy; the course starters already ignore it.

Install `@slidev/cli` and `playwright-chromium` in the presentation project, then run `pnpm exec playwright install chromium`. Handouts do not need `@slidev/export`.

- **Student edition:** the public prose from `Notes` below each slide, followed by three writing lines. It never includes presenter notes.
- **Teacher edition:** also includes the teacher-only reading blocks, each labelled **Teacher only**. Add `--speaker-notes` to include Slidev presenter notes, the trailing HTML comments; the header then reads “Teacher edition · With presenter notes”. The teacher edition requires the `notes` layout.
- **Compact layout:** slides only, without any notes.

In the `notes` layout, each slide starts a new reading unit, and long prose continues onto the next page.

Presenter notes are the HTML comment at the end of a slide:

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

The student PDF leaves these notes out, but the source Markdown and the development server still contain all author content. Choosing an edition does not replace access control for the source or the hosted site.

## Writing notes to accompany slides

Write each slide in three layers: **presentation points → public reading notes → private teaching prompts**.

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

Slidev compiles `Notes` content like slide content, so Markdown, math, images, ordinary tables and `ScholarlyRef` links work. In a handout, it appears below the corresponding slide, outside the fixed slide canvas. It does not appear in the presentation, the standard PDF or compact handouts.

`<HandoutNotes>` is the same component as `<Notes>`. If the project supplies its own `components/Notes`, `<Notes>` renders that component, so write handout prose in `<HandoutNotes>`. Neither name replaces Slidev's presenter notes in trailing HTML comments or its native `/notes` page.

Keep automatically numbered objects on the slides and refer to them from the notes with `<ScholarlyRef target="..." />`. Theorem and equation components inside notes get no automatic number and register no new reference target, so the presentation's numbering does not change. To label one, set `number` or `reference` explicitly. Do not nest `Notes`.

Slides print at their final click step. To explain an animation in print, add a static version with `<RenderWhen context="print">`.

Start each slide with one central claim, then add one to three explanatory paragraphs, any derivation it needs and an exercise. Finish with private timing, questions and answers. You write this prose yourself; the tool does not expand bullet points into explanations.

`examples/example-handout-notes.md` is a Chinese example with explanations, equation references, exercises and teacher-only answers. Write the notes in the same file as the slides; separate `notes.md` files linked by ID are not supported.

## Exclusions and numbering

```yaml
handout: false
```

This slide stays in the presentation but is omitted from handouts. `--range` selects original physical slide numbers before exclusions apply. If no slides remain, the command reports an error and writes no PDF.

Handouts keep the original main and appendix page numbers and the numbers of academic objects. The number beside each slide is its physical slide number. Excluding slides does not renumber anything, so references match the presentation; links to excluded slides do not work within that PDF.

## Preview and printing

Run `pnpm exec scholarly dev slides.md` and open `/handout?print=true`. URL parameters include `audience=teacher`, `layout=compact`, `perPage=6`, `paper=letter` and `range=1,3-5`:

```text
http://localhost:3030/handout?print=true&audience=teacher&paper=a4
```

With hash routing, use `/?print=true&audience=teacher#handout`. To preview a teacher handout with presenter notes, add `audience=teacher&speakerNotes=true` to the print URL.

The print button opens the browser's print dialog. Choose the matching paper size and 100% scale, turn off browser headers and footers, and turn on background graphics. The CLI sets these PDF options automatically.

Slide colors and fixed layouts are kept, while the paper and notes use white backgrounds. Content overflow produces warnings. If charts or other asynchronously loaded content need more time, use `--wait 1000` for extra rendering time or `--timeout 60000` for a longer timeout. Videos and interactive websites do not become interactive PDF content.

The handout page follows Slidev's print page: it is available only when printing is, and it uses the same password protection. Static builds of the presentation do not include it.

See `examples/example-handout.md` for a complete example, or run `pnpm exec scholarly handout --help` for all options.
