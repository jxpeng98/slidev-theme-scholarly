# __PROJECT_NAME__

Prepare your lesson in `slides.md`. Write the classroom material in the slide body, longer explanations in `<Notes>`, and private solutions in `<Notes audience="teacher">`.

Lecture notes and handouts are experimental. Their commands, options and output may change in any minor release of `slidev-theme-scholarly`.

Use `section` and `subsection` for the structure shared by slides and lecture notes. Following slides inherit these headings. Set `notes.id` for a stable link, or `notes.section` to give a reading unit a different heading.

```bash
pnpm install
pnpm exec playwright install chromium
pnpm run dev
```

Select **Lecture notes** in the presentation bar to open the reading unit for the current slide.

| Task | Command | Output |
| --- | --- | --- |
| Share student files | `pnpm run share` | `dist/student/slides.html` and `dist/student/notes.pdf` |
| Prepare a private copy | `pnpm run notes:teacher` | `private/notes-teacher.pdf` with solutions and presenter notes |
| Publish the course website | `pnpm run build` | Deploy `dist/notes-site/` to a static host |

The offline HTML shows the final state of each slide. Use the local preview or course website for click animations. The PDF identifies each unit’s source slide. Open both student files before sharing them.
