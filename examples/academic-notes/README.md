# Same-source academic Notes

`slides.md` contains 13 teaching slides, 7 reading sections, expanded derivations, exercises and teacher-only solutions. This is an illustrative least-squares course; the small data sets are synthetic.

Expanded content uses `<Notes>` (`<HandoutNotes>` remains an equivalent spelling). Slidev's trailing HTML comments remain separate presenter notes; its `/notes` page is unchanged.

CLI PDFs include compact in-flow contents with actual PDF page numbers, running chapter headers and page-bottom Markdown footnotes. The example includes two public footnotes and a teacher-only footnote. The title, contents and body share pages where space permits. The 11pt body uses 1.5 leading; paper and margins stay white, body text stays dark, and heading/link accents and fonts follow the Slides theme. Paged.js runs only while exporting; browser printing and the static website retain the continuous reading layout. Run `node scripts/check-notes-pagination.mjs` for A4/Letter pagination checks (requires Chromium and `pdftotext`).

From the repository root:

```bash
node cli/scholarly.mjs notes dev examples/academic-notes/slides.md
node cli/scholarly.mjs notes build examples/academic-notes/slides.md --output artifacts/notes-split/site
node cli/scholarly.mjs notes export examples/academic-notes/slides.md --output artifacts/notes-split/notes-student.pdf
node cli/scholarly.mjs notes export examples/academic-notes/slides.md --audience teacher --speaker-notes --output artifacts/notes-split/notes-teacher.pdf
```

During development open `/lecture-notes?print=true`. The built website uses `/notes/` for static chapter reading and `/slides/#/1` for presentation; `/notes/print.html` contains the complete document. Serve `artifacts/notes-split/site` over HTTP. The two outputs link to each other and require no SPA rewrites. Source remains unchanged. Default and two-cols content reflows; notes are not forced onto one page per slide. The teacher edition adds authored solutions; `--speaker-notes` also includes presenter comments.

Run `node scripts/check-notes-export.mjs` for browser checks covering edition filtering, reciprocal links, and static reading pages.

Presentation production builds strip all `<Notes>` blocks before compiling. The static reader preserves the rendered reading content; interactive widgets need a static alternative. Authoring continues to use the combined live preview.
