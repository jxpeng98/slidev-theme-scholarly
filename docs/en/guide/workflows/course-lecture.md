---
title: Course Lecture Workflow
---

# Course Lecture Workflow

::: warning Experimental
This workflow relies on lecture notes and handouts, which are experimental and may change in any minor release.
:::

Use this workflow to teach from one `slides.md` and give students offline slides and a lecture-notes PDF. The `course-lecture` template is a three-slide English lesson on combining pass rates; choose `course-lecture-zh` for the Chinese version. The same Course Lecture template is available in the VS Code Deck Builder.

In `slides.md`, ordinary prose appears in both the slides and the lecture notes, `<Notes>` holds the reading explanation, and `<Notes audience="teacher">` holds the answer. Top-level `section` and `subsection` metadata organize both outputs, and following slides inherit them. Use `notes.section` only when the notes need a different chapter.

```bash
npx -y slidev-theme-scholarly init lecture --template course-lecture
cd lecture
pnpm install
pnpm exec playwright install chromium
pnpm run dev
```

While teaching, use the bar at the bottom of the preview to open the reading section for the current slide and return to it. When the lesson is ready:

| Task | Command | Result |
| --- | --- | --- |
| Share with students | `pnpm run share` | After success, send `dist/student/slides.html` and `dist/student/notes.pdf` |
| Prepare a private teaching copy | `pnpm run notes:teacher` | `private/notes-teacher.pdf`, including answers and presenter notes |
| Publish a course website (optional) | `pnpm run build` | Deploy `dist/notes-site/` to a static host |

Sharing the student files does not require a website build. The offline HTML shows each slide's final state, and the lecture-notes PDF flows by section and identifies the source slides. For printed slides with writing space, use the [Handout](../handout).

For an existing deck, insert the VS Code snippet `ss-notes` or `ss-notes-teacher` in the slide body, save, and run `pnpm exec sch notes export slides.md` to generate `dist/notes-student.pdf`. [Lecture notes](../notes) covers authoring, dependencies and export in detail.

## Recommended layouts

- [toc](../../layouts/structure#toc) for a lesson outline.
- [section](../../layouts/structure#section) for module breaks.
- [two-cols](../../layouts/content#two-cols) for concept/example pairs.
- [auto-size](../../layouts/structure#auto-size) for text-heavy explanations.
- [focus](../../layouts/emphasis#focus) for key takeaways.

## Recommended components

- [Theorem](../../components/theorem) for definitions, lemmas, and proofs.
- [Block](../../components/block) for notes, warnings, and examples.
- [Steps](../../components/steps) for procedures.
- [Columns](../../components/columns) for examples beside explanations.
- [Highlight](../../components/highlight) for short terms, not long paragraphs.

## Useful snippets

Run these from the new project directory. They append to `slides.md`; review the added content before continuing.

```bash
pnpm exec sch snippet append theorem --file slides.md
pnpm exec sch snippet append block --file slides.md
pnpm exec sch snippet append section --file slides.md
```

Introduce an example early and put the longer derivation in that slide's `<Notes>` block.

## Theme mode and contrast

Lecture slides must stay readable from the back of the room. Keep explanatory
slides in `contentMode: light` with `chromeMode: match`, use `sectionMode: dark`
for section breaks, and avoid low-contrast quote or Highlight combinations. See
[theme mode and contrast](../theme-mode-contrast).
