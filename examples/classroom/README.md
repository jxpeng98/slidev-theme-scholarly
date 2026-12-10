# Single-window classroom demo

This three-slide deck demonstrates click steps, public Notes, private answers, and presenter comments in one source.

```sh
node cli/scholarly.mjs notes dev examples/classroom/slides.md
node cli/scholarly.mjs notes export examples/classroom/slides.md --output artifacts/classroom/notes-student.pdf
node cli/scholarly.mjs notes build examples/classroom/slides.md --output artifacts/classroom/site
node cli/scholarly.mjs export examples/classroom/slides.md --format html --output artifacts/classroom/slides.html
```

Open the preview to teach with one window. Use the bottom bar to advance, open the contents, read Notes, or enter fullscreen. More reveals Slidev's existing advanced tools. The Notes return link preserves the slide and click step; re-opening the same Notes anchor restores the reading position in that browser tab. Student mode is the default. Teacher Notes remain a separate private reading/export workflow.

Serve the `site` directory over HTTP; its entry opens `slides/`, with static Notes available through the bar. Test the standalone `slides.html` by double-clicking it with networking disabled. It contains final slide images and a text alternative, with navigation and fullscreen, but no Notes or presenter comments. Animations, clickable slide content, video and arbitrary Vue interactions are not preserved by this offline reader. Embedded media/forms need a static alternative; use the ordinary web build for live interaction.

Validation (after building both outputs):

```sh
node scripts/check-presentation.mjs
```
