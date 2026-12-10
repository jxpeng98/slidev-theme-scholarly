---
title: VS Code Extension
---

# VS Code Extension

The extension brings Scholarly's templates, layouts, components, citations, theme controls, and project checks into VS Code. Its sidebar follows the usual workflow: start, build, customize, then check.

The interface follows the VS Code display language and is available in English and Simplified Chinese. To find a command, search for `Slidev Scholarly` in the Command Palette.

## Install

Install **Slidev Scholarly** from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=jxpeng98.slidev-scholarly-snippets). It requires VS Code 1.106.0 or newer. To preview and export, the presentation project also needs Slidev and the theme; see [Quick start](./quick-start).

## Open the extension

1. Open a Markdown file.
2. Open the Secondary Side Bar.
3. Select **Slidev Scholarly**.

The sidebar is ordered by task:

| Stage | View | Purpose |
|---|---|---|
| Start | **Start · Templates** | Create a deck from a template |
| Build | **Build · Layouts** | Insert a whole-slide structure |
| Build | **Build · Components** | Insert theorems, metrics, evidence, and other content |
| Build | **Build · Citations & Anchors** | Insert BibTeX keys, summaries, and internal links |
| Customize | **Customize · Themes** | Set presets, colors, fonts, and light or dark modes |
| Reference | **Reference · CLI Actions** | Run CLI tasks, the doctor, and help |

<figure class="docs-screenshot docs-screenshot--narrow">
  <img src="/images/vscode/sidebar-overview.png" alt="Slidev Scholarly sidebar in VS Code with templates, layouts, components, citations, and theme sections" loading="lazy">
  <figcaption>Keep the sidebar beside your Markdown and work through it from top to bottom.</figcaption>
</figure>

## 1. Start a deck

Choose a template in **Start · Templates** to create a complete project through the CLI. Enter the name of a new or empty folder, then open that folder, install dependencies, and start the preview:

```bash
pnpm install
pnpm run dev
```

To create only a starter Markdown file, run `Slidev Scholarly: Create Presentation` from the Command Palette. It writes the file to the workspace, or opens an untitled document when no workspace is open. Add the file to a Slidev project before previewing it.

### Build an outline with Deck Builder

Run `Slidev Scholarly: Open Deck Builder`, then:

1. Choose a workflow, such as a paper talk or thesis defense.
2. Check each layout thumbnail, then add or reorder slides.
3. Select a slide and write its content.

Choose **Create project** to save the edited outline as `slides.md`, together with the selected workflow’s `package.json`, bibliography, README, and pnpm configuration. The theme dependency uses the version recorded in the extension’s template catalog, and no CLI installation is needed. Choose a new or empty folder; the extension does not overwrite existing files. Then run `pnpm install` and `pnpm run dev` in the new folder.

**Create Markdown** opens the outline as an untitled document instead. If the outline uses a bibliography, the notification that follows also offers **Create complete project**, which includes your current edits. **Append selected slide** adds the selected slide to the end of the active Markdown file and keeps the file's existing settings and slides.

When you switch a slide's layout, the draft fields of each layout are kept, but only the active layout is generated. In a narrow editor, expand the workflow, layout, or outline controls as needed. Use the arrow keys to choose a workflow, then press Tab to move to the editor.

<figure class="docs-screenshot">
  <img src="/images/vscode/gui-builder.png" alt="Slidev Scholarly Deck Builder showing workflow choices, a slide outline, and the selected layout content fields" loading="lazy">
  <figcaption>Choose a workflow, understand the layouts, then write the first draft.</figcaption>
</figure>

## 2. Build the slides

### Insert layouts and components

Choose a layout or component in the sidebar; the eye icon opens a visual preview first. Whole-slide layouts and paper summaries are appended to the end of the file, so the existing deck settings and content stay intact. Components, citations, anchors, and PaperCard are inserted at the cursor.

Each kind of content has its own reference:

- [Layouts](../layouts/) for whole-slide structure;
- [Components](../components/) for theorems, metrics, evidence, and other content;
- [Citations](../components/cite) for BibTeX references and footnotes.

### Insert citations and anchors

**Build · Citations & Anchors** lists BibTeX entries and internal anchors from the active document.

Available commands include:

- `Slidev Scholarly: Insert Citation`
- `Slidev Scholarly: Insert Internal Anchor`
- `Slidev Scholarly: Insert Internal Anchor Reference`
- `Slidev Scholarly: Insert Paper Summary`

### Use completions as you type

| Trigger | Suggestions |
|---|---|
| `layout:` | Layout names |
| `colorTheme:`, `fontTheme:` | Theme values |
| `contentMode:`, `chromeMode:`, `sectionMode:` | Light and dark modes |
| `<` | Scholarly components |
| `:::` | Markdown directives |
| `](#`, `href="#`, `to="#` | Internal anchors |
| `ss-`, `scholarly-` | Built-in snippets |

Press `Ctrl+Space` if suggestions do not open automatically.

### Use snippets

Type a prefix and press `Tab`:

| Prefix | Inserts |
|---|---|
| `ss-cover` | Cover slide |
| `ss-section` | Section divider |
| `ss-figure` | Figure with caption |
| `ss-theorem` | Theorem component |
| `ss-results` | Results layout |
| `ss-cite` | BibTeX citation |
| `ss-anchor` | Internal anchor |
| `ss-frontmatter` | Scholarly frontmatter |

The completion list and the sidebar show the full catalog. The legacy `scholarly-*` prefixes also work. Typed snippets expand at the cursor, unlike layouts inserted from the sidebar, so type whole-slide snippets at a slide boundary.

## 3. Customize the deck

**Customize · Themes** contains four groups:

- **Presets**
- **Color Themes**
- **Font Themes**
- **Light and Dark Modes**

Theme actions update the frontmatter of the active Markdown file. They do not rewrite slide content.

<figure class="docs-screenshot">
  <img src="/images/vscode/theme-controls.png" alt="Slidev Scholarly color theme picker open in VS Code" loading="lazy">
  <figcaption>Choose a theme in the sidebar or Command Palette. The extension writes the change to frontmatter.</figcaption>
</figure>

## 4. Check and get help

**Reference · CLI Actions** groups commands by task:

| Group | Actions |
|---|---|
| Start | Create a presentation or list templates |
| Build | List layouts and components, add snippets, or apply workflows |
| Customize | Set a theme or list presets |
| Check & Help | Run `doctor` or show CLI help |

### Citation diagnostics

When a deck contains `@citekey` or `!@citekey`, the extension checks for:

- missing `bibFile` configuration;
- missing `.bib` files;
- duplicate or unresolved keys;
- a missing `layout: references` slide.

Quick Fix can repair the common cases.

## 5. Export teaching outputs

The teaching outputs are in the CLI Actions menu. Open it with `Slidev Scholarly: Open CLI Actions`, or with the terminal icon in the title bar of **Reference · CLI Actions**. These actions and the menu's overflow check run the CLI installed in the deck project.

### Lecture notes and handouts

Choose to preview lecture notes, build the lecture-notes website, export the lecture-notes PDF, or export a handout PDF. Both outputs are experimental. Each action asks for the slide file and then the edition. For the teacher edition, every action except the preview asks whether to include presenter notes; a handout also asks for the paper size. Finally, enter a folder for the website or choose a file for the PDF. The suggested location matches the command-line default and puts teacher copies in `private/`.

### Export Student HTML

Choose **Export Student HTML**, then select the slide file and the output file. The result is an offline reader with the final slide images and text alternatives, without lecture notes or animations. See [Single-window teaching and student HTML](./notes#single-window-teaching-and-student-html).

## Troubleshooting

### Suggestions or snippets do not appear

1. Confirm that the extension is installed and enabled.
2. Open a `.md` file.
3. Press `Ctrl+Space`.

### The sidebar is missing

1. Run `View: Toggle Secondary Side Bar`.
2. Run `View: Reset View Locations` if the view is still missing.

## Extension development

<details>
<summary>Install a local VSIX</summary>

1. Download or build the `.vsix` file.
2. Open the Command Palette with `Cmd+Shift+P` or `Ctrl+Shift+P`.
3. Run `Extensions: Install from VSIX...`.
4. Select the file and reload VS Code.

</details>

<details>
<summary>Turn on developer diagnostics</summary>

Run `Slidev Scholarly: Toggle Dev Mode`. The status bar shows `Scholarly Dev`, and the **Slidev Scholarly** output channel records timing logs.

Settings:

- `slidevScholarly.devMode.enabled`
- `slidevScholarly.devMode.slowThresholdMs` (default: `25`)

</details>

Report bugs and feature requests on [GitHub](https://github.com/jxpeng98/slidev-theme-scholarly/issues).
