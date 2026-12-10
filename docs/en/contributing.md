---
title: Contributing
---

# Contributing

This page explains how to set up the repository, preview and check each kind of change, and update the theme previews.

## Set up the repository

Clone the repository and run the following from its root. Use Node.js 24 LTS and pnpm 10, matching the main CI quality gate:

```bash
git clone https://github.com/jxpeng98/slidev-theme-scholarly.git
cd slidev-theme-scholarly
pnpm install --frozen-lockfile
pnpm --dir vscode-extension install --frozen-lockfile
```

The theme and the extension install their dependencies separately. The repository check covers both.

## Work on the relevant surface

| Change | Preview | Verify |
|---|---|---|
| Theme layouts, components, or styles | `pnpm run dev` | Inspect an example deck, then run `pnpm run check` |
| Documentation | `pnpm run docs:dev` | `pnpm run check:docs-workflows` and `pnpm run docs:build` |
| VS Code extension | `pnpm run vscode:compile`, then launch the extension development host | `pnpm --dir vscode-extension run test` and `pnpm run check` |

Use the root `docs:*` commands to work on the documentation, as CI does. English pages live in `docs/en/` and Simplified Chinese pages in `docs/zh/`. Update both versions, preserve existing URLs and explicit anchors, and keep code examples runnable. Internal plans under `docs/superpowers/` are not published on the website.

Stop development servers before running browser checks. For changes that affect rendering, install Chromium and run the visual gate:

```bash
pnpm exec playwright install chromium
pnpm run check:visual
```

`check` runs package, catalog, CLI, example parsing, docs build, and unit checks. `check:visual` also checks browser workflows and exported slides.

## Theme and preview changes {#theme-and-preview-changes}

Themes are selected through data attributes:

- `[data-color-theme="..."]` and `[data-font-theme="..."]` select presets.
- `[data-content-mode="..."]`, `[data-chrome-mode="..."]`, and
  `[data-section-mode="..."]` select resolved surface modes.
- `data-color-mode` is kept only as a compatibility mirror of `data-content-mode`.

Use the existing chrome, content, accent, semantic, and interaction CSS tokens
instead of hard-coding component colors. Change a background token and its
foreground token together so the combination stays readable.

After changing a theme, regenerate the first four preview slides of every theme:

```bash
pnpm run export:theme-images
```

For layout, component, theme-matrix, and VS Code previews, the repository
[script guide](https://github.com/jxpeng98/slidev-theme-scholarly/blob/main/scripts/README.md)
explains how to regenerate only the previews your change affects.

## License

The project uses the MIT License. See [LICENSE](https://github.com/jxpeng98/slidev-theme-scholarly/blob/main/LICENSE).

## Support

- **Documentation:** [Slidev documentation](https://sli.dev)
- **Issues:** [GitHub Issues](https://github.com/jxpeng98/slidev-theme-scholarly/issues)
- **Discussions:** [Slidev discussions on GitHub](https://github.com/slidevjs/slidev/discussions)
