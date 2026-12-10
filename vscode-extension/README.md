# Slidev Scholarly

Create and edit academic Slidev decks in VS Code with templates, layout previews, components, citations, and theme controls. The extension follows VS Code's display language and is available in English and Simplified Chinese.

[User guide](https://scholarly-docs.jxpeng.dev/en/guide/vscode-extension) · [中文指南](https://scholarly-docs.jxpeng.dev/zh/guide/vscode-extension) · [Theme documentation](https://scholarly-docs.jxpeng.dev/en/)

## Install and open

Install **Slidev Scholarly** from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=jxpeng98.slidev-scholarly-snippets). It requires VS Code 1.106.0 or newer.

Open a Markdown file and run `Slidev Scholarly: Open Sidebar`; the views appear in the Secondary Side Bar. The extension provides the editing tools. To preview, build, and export, the presentation project also needs Slidev and `slidev-theme-scholarly`.

## Choose how to start

| Action | Result |
|---|---|
| Choose a template in **Start · Templates** | Creates a complete project through the Scholarly CLI. Choose a new or empty folder, install dependencies, then run `pnpm run dev`. |
| Run **Slidev Scholarly: Open Deck Builder** | Drafts an outline, then creates a complete project or an untitled Markdown document, or appends the selected slide to the end of the active Markdown file. |
| Run **Slidev Scholarly: Create Presentation** from the Command Palette | Creates a starter Markdown file in the workspace, or an untitled document when no workspace is open. |

In Deck Builder, **Create project** saves the edited outline as `slides.md` with the selected workflow’s `package.json`, bibliography, README, and pnpm configuration. Choose a new or empty folder; existing files are never overwritten. No CLI installation is needed to create the files. Run `pnpm install` and `pnpm run dev` in the new project to preview it. Use **Create Markdown** when you only need the outline.

## Build and customize

- **Build · Layouts** appends a whole-slide layout to the end of the file. Use the eye icon to preview it first.
- **Build · Components** inserts theorems, metrics, evidence, and other content within a slide.
- **Build · Citations & Anchors** lists BibTeX entries and internal destinations.
- **Customize · Themes** updates the active document's frontmatter with a preset, font, palette, or surface mode.
- **Reference · CLI Actions** runs project setup, snippet, workflow, theme, and diagnostic commands.

Because layouts and paper summaries are appended, the existing deck settings and content stay intact even when the cursor is inside YAML or a code block. Components, citations, anchors, and PaperCard are inserted at the cursor. Typed snippet completions also expand at the cursor, so type whole-slide snippets at a slide boundary.

### Completions and snippets

| Trigger | Suggestions |
|---|---|
| `layout:` | Layout names |
| `colorTheme:`, `fontTheme:` | Palettes and fonts |
| `contentMode:`, `chromeMode:`, `sectionMode:` | Surface modes |
| `<` or `:::` | Components or Markdown directives |
| `](#`, `href="#`, `to="#` | Internal anchors |
| `ss-` or `scholarly-` | Snippets such as `ss-cover`, `ss-theorem`, and `ss-cite` |

Press `Ctrl+Space` for suggestions. Check the rendered deck in Slidev's browser preview.

## Check citations

Citation diagnostics report a missing bibliography setting or file, duplicate keys, unresolved citations, and a missing references slide. Quick Fix actions handle the common repairs. To pick a BibTeX entry, run `Slidev Scholarly: Insert Citation`.

For troubleshooting, Deck Builder details, theme settings, and teaching outputs, see the [user guide](https://scholarly-docs.jxpeng.dev/en/guide/vscode-extension).

## Develop the extension

From the repository root:

```bash
pnpm install --frozen-lockfile
pnpm --dir vscode-extension install --frozen-lockfile
pnpm --dir vscode-extension run compile
pnpm --dir vscode-extension run test
pnpm --dir vscode-extension run package
```

Install the generated `.vsix` with `Extensions: Install from VSIX...`.

`Slidev Scholarly: Toggle Dev Mode` enables timing logs in the **Slidev Scholarly** output channel. Settings are `slidevScholarly.devMode.enabled` and `slidevScholarly.devMode.slowThresholdMs` (default: `25`). See [Contributing](https://scholarly-docs.jxpeng.dev/en/contributing) for the repository workflow.

## Publish to the Marketplace

Marketplace publishing is manual. Build and check each VSIX locally, then
publish that exact file from an authenticated `vsce` session:

```bash
cd vscode-extension
pnpm exec vsce package --out /tmp/scholarly-stable.vsix
node scripts/check-vsix.mjs /tmp/scholarly-stable.vsix
pnpm exec vsce publish --packagePath /tmp/scholarly-stable.vsix
```

For a Beta package, add `--pre-release` to both the package and publish
commands, and keep channel-specific file names. GitHub Releases can distribute
stable and Beta VSIX files with the same manifest version, but the Marketplace
rejects a second upload of the same extension version and target platform,
even on a different channel. A Marketplace Beta release therefore needs its own
version number.

## License

MIT
