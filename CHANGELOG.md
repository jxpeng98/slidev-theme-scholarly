# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.6.3] - 2026-12-30

- Support Slidev 54 alongside 53.2.1 and later 53.x releases. Slidev 54 no longer installs the exporter, KaTeX and Mermaid with its CLI, so decks that move to it must add the packages they use; the upgrade guide lists them.
- Create new projects with Slidev 54, including `@slidev/export` and `@slidev/addon-katex`.
- Make `sch doctor` report a missing `@slidev/export` or `@slidev/addon-katex` in Slidev 54 projects and print the install command.
- Use the Slidev client that comes with the project's CLI instead of installing `@slidev/client` with the theme.

## [1.6.2] - 2026-12-30

- Fix builds and the outline's slide previews with Slidev 53.5 and later, which removed an internal component the theme imported. With 1.6.1, every deck fails to build on those versions.
- Make the native toolbar opened with the teaching bar's **More** button clickable again with Slidev 53.3 and later.
- Stop the console error when opening `/handout` with Slidev 53.3 and later.
- Print the warning about a project-defined `Notes` component once instead of after every edit.

## [1.6.1] - 2026-12-10

- Default the `fact` and `focus` layouts to `color: primary`. Without a color, the `fact` number was transparent and `focus` had no accent.
- Keep the bottom footnotes in printed and exported slides when `footnoteDisplay` is `hover-only`.
- Remove the unused `footerRight` field from the frontmatter types; the footer's right side always shows the page number.
- Reorganize the documentation and READMEs for clearer reading order and wording, and correct statements that disagreed with the code.

## [1.6.0] - 2026-12-10

Handouts and lecture notes are experimental in this release. Their commands,
options and output may change in any minor release, and their stability is not
guaranteed.

- Upgrade Slidev and all starter templates to 53.2.1. Node.js 22.22.0 or newer is required.
- Generate handouts, lecture-notes websites and PDFs, and offline student slides from one deck. Both handouts and lecture notes include presenter comments only with `--audience teacher --speaker-notes`. Lecture-notes PDF export requires the optional `pagedjs` dependency.
- Write teacher handouts, lecture-notes PDFs and websites to `private/` by default, adding `-speaker-notes` to the name when they include presenter comments. `notes build` refuses to replace a website of another edition, and `notes dev --open` opens the preview in a browser.
- Number theorems, equations, tables and figures automatically and link to them with `<ScholarlyRef>`. `themeConfig.numbering: section` restarts the counters in each section.
- Declare `section`, `subsection` and `appendix: true` in slide frontmatter to share one structure across the outline, footer, references and lecture notes. The `toc` layout builds its outline from it, with `depth` and `includeAppendix`, and `appendix-index` lists appendix sections. `themeConfig.pageNumbering: content` leaves structural slides out of the page count.
- Keep the standard footer by default. Enable the teaching bar with `themeConfig.presentationControls: true`. Reference labels default to English when the deck omits `lang`.
- Preserve project-defined `Notes` components. Use `HandoutNotes` for reading material in those decks.
- Add `check-overflow` to find headings, formulas, tables and other content clipped by the slide or its footer. `export` runs it first and only warns, including when the check cannot run; use `check-overflow --strict` for a blocking check.
- Fix production navigation to numbered objects and appendix pagination.
- Add English and Chinese course starters, project-local teaching actions in VS Code, and automated browser checks for teaching outputs. VS Code now appends whole-slide layouts and paper summaries at the end of the file; components and citations still insert at the cursor.

## [1.5.0] - 2026-09-18

This stable release brings the reviewed 1.5.0 beta theme, CLI, documentation,
and bilingual VS Code extension together at version 1.5.0.

### Changed

- Updated Slidev to 52.19.1 across the theme and eight starter templates.
- Improved Deck Builder editing, keyboard navigation, bilingual guidance, and
  project creation; reorganized the README and documentation around common tasks.
- Improved layout headers, title handling, grid columns, research content exports,
  and responsive documentation. The catalog remains 34 layouts and 17 components.
- Extension packages are now built, checked, and published locally. GitHub Actions
  continues to validate the project and publish the npm theme.

### Fixed

- Theme editing now preserves YAML comments and quoted values in the CLI and
  extension, including configs that reference shared defaults through an alias.
- Aligned the package engine requirement and CLI doctor with Vite:
  Node.js 20.19+ on the 20.x line, or 22.12+. Node.js 24 is recommended.
- Included both YAML runtimes and their licenses in the standalone VSIX.
- Retained the beta fixes for slide insertion, first-page generation, metadata,
  citation guidance, and exported content visibility.

### Upgrade Notes

- Install the stable theme with `pnpm add -D slidev-theme-scholarly@1.5.0`.
- Review existing decks after upgrading: automatic text sizing has a 16px lower
  bound, and portrait screens up to 640px use a scrolling presentation layout.
- Browser and keyboard checks do not establish native screen-reader coverage;
  a complete VoiceOver session remains unverified.

## [1.5.0-beta.1] - 2026-09-08

This test release brings the reviewed theme, CLI, documentation, and VS Code
extension changes together on `dev`. The matching extension test package is
`1.4.3`, distributed as a pre-release VSIX on GitHub.

### Added

- English and Simplified Chinese extension interfaces, with a revised Deck
  Builder, keyboard navigation, and clearer project and Markdown creation flows.
- Complete JSON and CSV authoring guides, plus checks for documentation examples,
  internal links, localized search, and responsive layouts.

### Changed

- Upgraded Slidev to `52.19.1` and updated all eight starter templates.
- Reorganized the bilingual README and documentation around setup, authoring
  tasks, and reference material; corrected installation and export instructions.
- Refreshed theme and extension previews to match the corrected layouts.

### Fixed

- Preserved YAML mappings, existing slide content, and insertion targets when
  editing themes or using the Deck Builder.
- Corrected first-slide generation, whitespace-only decks, title editing,
  required-field feedback, and citation project guidance.
- Restored layout headers, respected explicit grid columns and section modes,
  removed duplicate titles, and kept research evidence visible in exports.
- Included the YAML runtime in VSIX packages and made validation paths portable.
- Installed root dependencies in extension release validation so Builder tests
  can use the real Slidev parser in clean CI environments.

### Testing and Upgrade Notes

- Install the theme test version with
  `pnpm add slidev-theme-scholarly@1.5.0-beta.1`; the npm channel is `next`.
- Install `slidev-scholarly-snippets-1.4.3.vsix` through VS Code's **Install from
  VSIX** command. This release does not publish the extension to Marketplace.
- Use Node.js 24 LTS and pnpm 10 for the documented workflows. CLI PDF and image
  exports also require `playwright-chromium`.
- The npm `latest` channel remains on the stable `1.4.1` release. To return to it,
  run `pnpm add slidev-theme-scholarly@1.4.1`.

## [1.4.1] - 2026-07-29

### Changed

- **CLI invocation guidance**: Distinguished one-time `npx` usage, project-local
  `pnpm exec sch` usage, and optional global installation across the English and
  Chinese README and documentation.
- **npx installation expectations**: Documented that first-run package downloads
  are stored in the npm cache and that `-y` accepts the cache installation
  prompt without adding the package to the project or global packages.
- **CLI coverage**: Added project-local examples for paper summaries and
  structured doctor output while retaining the `sch`, `sts`, and `scholarly`
  aliases.

### Fixed

- **One-time CLI commands**: Replaced ambiguous `npx sch` and bare `sch`
  examples with commands that identify the `slidev-theme-scholarly` package or
  explicitly use the project-local binary.
- **Generated project installation**: Added the pnpm build-script permission
  required by `citation-js`, preventing current pnpm releases from completing a
  generated project's first install with an ignored-build error.
- **Package root entry**: Restored the declared `index.js` runtime entry and
  added a release check that verifies every exported module and CLI binary
  points to a file included in the npm package.

## [1.4.0] - 2026-07-29

This stable release rolls up the complete `1.4.0-beta` series for the theme,
documentation site, CLI, and VS Code extension.

### Added

- **Academic presentation system**: Expanded the theme to 34 layouts and 17
  canonical components, including paper summaries, related-work matrices,
  method pipelines, experiment grids, evidence blocks, metric cards, dataset
  cards, contribution lists, and defense-oriented slides.
- **Documented layout configuration**: Added use cases, configuration types,
  required values, defaults, options, features, and named slots for every
  layout and canonical component in the VS Code tree, preview, and GUI Builder.
- **VS Code GUI Builder**: Added layout-aware configuration and slot editors,
  typed serialization, required-field validation, slide reordering, theme
  controls, deck metadata synchronization, and generated previews.
- **Academic workflows**: Added curated paper-talk, seminar, thesis-defense,
  reading-group, and lightning-talk templates together with BibTeX citation,
  paper-summary, data-result, and doctor workflows.

### Changed

- **Independent display modes**: Added explicit `contentMode`, `chromeMode`, and
  `sectionMode` controls while retaining legacy `colorMode` compatibility.
- **Semantic theme colors**: Unified layouts, components, navigation, code
  surfaces, and the VS Code extension around semantic foreground, background,
  border, and focus tokens across light, dark, match, and inverse modes.
- **Presentation navigation**: Reworked the footer outline into a compact,
  section-grouped navigator with current-section jumps, previews, internal
  anchors, and improved long-deck performance.
- **Release quality gates**: Added metadata, citation, theme-token, layout,
  component, documentation, template, VS Code, CLI, and full visual-matrix
  checks for stable releases.

### Fixed

- **Theme contrast and focus**: Corrected unreadable foreground combinations,
  TOC badges, code tabs, theorem and block surfaces, Princeton Orange section
  slides, and focus restoration after closing the outline.
- **Builder output correctness**: Preserved string values and default slot
  content, validated structured JSON and required properties, and kept cover
  metadata synchronized with deck-level title and subtitle fields.
- **Runtime stability**: Reduced repeated internal-anchor work, lazy-loaded
  outline previews, stabilized repeated theorem numbering, and improved
  scrolling behavior for overflowing slide content.

### Upgrade Notes

- Stable theme and VS Code extension versions are now aligned at `1.4.0`.
- Node.js 20+ and Slidev v52+ are required.
- New projects should use `contentMode`, `chromeMode`, and `sectionMode`;
  existing `colorMode` configurations remain supported for compatibility.

## [1.4.0-beta.6] - 2026-07-14

### Added

- **VS Code layout catalog**: Documented all 34 layouts and 17 canonical components with use cases, configuration types, required values, defaults, options, features, and slots across the tree, preview, and GUI Builder.
- **GUI Builder configuration editing**: Added layout-aware configuration and named-slot editors with required-field validation, typed serialization, deck metadata synchronization, and ResultTable previews.

### Changed

- **Theme-aware extension UI**: Unified Extension webviews around VS Code semantic color tokens and expanded the responsive layout library, filtering, inspector, theme swatches, and slide reordering experience.
- **Display mode ownership**: Let slide content follow Slidev's resolved light/dark state while keeping content, chrome, and section surfaces independently configurable.

### Fixed

- **Theme contrast**: Routed layout and component colors through semantic foreground tokens, including accessible Block, Theorem, code-tab, TOC badge, Fact, and Princeton Orange combinations.
- **Builder output correctness**: Preserved string configuration values, validated structured JSON and required props, synchronized deck title/subtitle with the cover, and retained default slot content.

## [1.4.0-beta.5] - 2026-07-07

### Fixed

- **Footer outline**: Restored presentation focus when closing the outline preview so keyboard arrow navigation resumes immediately.

## [1.4.0-beta.3] - 2026-06-22

### Fixed

- **Long decks**: Reduced runtime work for large presentations by avoiding full internal-anchor registry rebuilds on every slide navigation and lazy-loading footer outline slide previews.
- **Color mode isolation**: Made explicit `themeConfig.colorMode` authoritative over Slidev/system dark mode by synchronizing `html.dark`, `data-color-mode`, and browser `color-scheme`.

## [1.4.0-beta.1] - 2026-06-19

### Added

- **Academic layout pack**: Added research-focused layouts for paper summaries, related work matrices, method pipelines, highlighted results, experiment grids, limitations, defense questions, and appendix indexes.
- **Academic evidence components**: Added MetricCard, MetricGrid, EvidenceBlock, EquationBlock, DatasetCard, PaperCard, ContributionList, and CaveatList for result-heavy academic decks.
- **Curated starter templates**: Added paper talk, seminar, thesis defense, reading group, and conference lightning templates with BibTeX examples.
- **CLI workflows**: Added paper summary scaffolding from BibTeX, data-driven result helpers, actionable doctor diagnostics, and release readiness checks.
- **VS Code support**: Added citation diagnostics, the GUI Builder, and synchronized metadata, snippets, and preview assets for the expanded layout/component set.

### Changed

- **Documentation**: Expanded English and Chinese docs for academic workflows, configuration, layouts, components, and theme contrast guidance.
- **Footer outline**: Reworked the footer TOC into a compact section-grouped panel with current/last-section jumps and long-deck navigation support.
- **Preview assets**: Regenerated layout and component screenshots for docs and the VS Code extension.
- **Release process**: Aligned stable theme and VS Code versions while keeping VS Code pre-releases on explicit Marketplace-compatible version mappings.

### Fixed

- **Heading anchors**: Hide trailing Markdown heading IDs such as `{#sec-foundations}` from rendered TOC and footer outline labels.
- **Color modes**: Improved light/dark semantic token coverage and footer contrast.
- **Scrollable content**: Avoid showing vertical scrollbars on non-overflowing slide content while preserving scrolling when content exceeds its container.

## [1.3.2] - 2026-04-20

### Fixed

- **TOC layout**: Resolved an issue where the `toc` layout could fail to render if the presentation had no section titles, by adding a fallback mechanism that generates section entries based on slide frontmatter or content structure

## [1.3.1] - 2026-03-17

This stable release rolls up all changes shipped after `v1.0.3`, including the `v1.1.x`, `v1.2.x`, and `v1.3.0-beta.1` prerelease series.

### Upgrade Notes

- **Runtime requirements**: Scholarly now targets **Node.js 20+** and **Slidev v52+**
- **Citations**: Scholarly citations and bibliography generation are now handled directly by the theme; a project-level citation Vite bridge is no longer required for normal usage
- **Figure layout**: Use `image:` instead of `src:` in `layout: figure` frontmatter, because `src:` is reserved by Slidev and can break build/export

### Added

- **Scholarly CLI**: Added `scholarly`, `sch`, and `sts` commands with starter templates (`academic`, `basic`, `zh`), theme/layout/component listing, snippet appenders, workflow helpers, and doctor commands
- **Expanded layout library**: Grew the theme to **26 layouts**, including `toc`, `auto-size`, `agenda`, `methodology`, `results`, `timeline`, `acknowledgments`, and `references`
- **Interactive presentation navigation**: Added Beamer-style footer navigation controls, outline/TOC drawer, section grouping, and hover previews in play mode
- **Academic footnotes**: Added Markdown footnote popovers with `both`, `hover-only`, and `notes-only` display modes, plus global and per-slide configuration
- **Internal anchor navigation**: Added slide-aware jumps for bibliography entries and generic `href="#..."` links, with a `Back to source` return action
- **VS Code extension upgrades**: Added preview panels, synced layout/theme/component data, richer snippets, BibTeX completion and hover, internal anchor completion, references insertion commands, CLI actions, and dev-mode diagnostics
- **Preview asset pipeline**: Added generated screenshots for layouts, themes, and components, and synced these assets into the documentation site and VS Code extension

### Changed

- **Citation pipeline**: Moved bibliography handling into the theme package and markdown transformers, simplifying normal project setup
- **Shared metadata**: Centralized layouts and themes into shared JSON sources and reused them across docs, CLI, screenshots, and the VS Code extension
- **Documentation**: Reworked English and Chinese docs, examples, screenshots, and quick-start guides to match the current feature set
- **Release tooling**: Added dedicated version bump/sync scripts and separated the release/versioning flow for the npm theme and VS Code extension
- **Component coverage**: Expanded and refined Theorem, Highlight, Columns, Keywords, Steps, Cite, and ThemePreview behavior and documentation

### Removed

- **Standalone citation bridge workflow**: Removed the old `setup vite` / citation helper flow and related preparser-based setup that is no longer needed in standard Scholarly projects

### Fixed

- **Theorem and slide state**: Improved theorem numbering stability, cached lookup logic, fixed-click handling, and slide frontmatter synchronization
- **Footnote and typography behavior**: Fixed footnote positioning, short-slide layout behavior, dense-slide font sizing, and `auto-size` rendering consistency
- **Navigation and anchors**: Fixed cross-slide citation jumps, internal anchor lookup, return-button placement, and generic internal link handling
- **Preview correctness**: Fixed layout/component screenshot mismatches, stale export artifacts, preview image paths, and VS Code preview consistency
- **Figure export reliability**: Resolved the `figure` frontmatter `src` conflict that caused missing slides and shifted screenshot mappings during build/export

## [1.0.0-beta.1] - 2026-01-07

### ⚠️ Breaking Changes

This is a major upgrade with breaking changes. Please read the [Upgrade Notes](https://github.com/jxpeng98/slidev-theme-scholarly/blob/main/docs/en/guide/upgrade.md) before updating.

### Changed

- **Node.js**: Now requires Node.js 20+
- **Slidev**: Updated to Slidev v52+
- **Release workflow**: Added prerelease support (`@next` dist-tag for beta versions)

### Added

- **Documentation**: Added upgrade notes for major version migration
- **CI/CD**: Prerelease workflow for `vX.Y.Z-*` tags (published to `@next`)

---

## [0.1.2] - 2025-12-18

### Added

- **Quote Layout**: New `author` and `source` props for better attribution display
- **Bullets Layout**: New `icon` prop for customizable bullet characters (default: ▸)
- **Fact Layout**: Added `purple` color variant for consistency with Focus layout
- **CSS Variables**: Added semantic tokens (`--scholarly-header-height`, `--scholarly-footer-height`, `--scholarly-accent-color`, `--scholarly-border-radius`)
- **Booktabs Table**: Academic three-line table styling (三线表) - removes vertical lines, keeps horizontal rules
- **Code Block Styling**: Improved with light gray background and monospace fonts
- **Citation/Footnote Styling**: Visual hierarchy with smaller font size and gray color

### Fixed

- **VSCode Extension**: Corrected color options in snippets
  - `fact`: Added `primary` as default color option
  - `focus`: Added `primary` and `purple` color options
  - `compare`: Fixed `amber` to `gray` to match actual layout implementation
- **VSCode Extension**: Updated snippets with new layout props (quote, bullets, fact)
- **VSCode Extension**: BibTeX Integration (v0.3.6)
  - New **References** panel showing all citations from `.bib` file
  - Auto-complete for `@citekey` from BibTeX file
  - Hover preview showing citation details (author, title, year)
  - Refresh button to reload references

---

## [0.1.1] - 2025-10-30

### Fixed

- Update `.npmrc` configuration for pnpm package manager
- Remove Slidev configuration settings from VSCode settings
- Update language to English and translate example content

## [0.1.0] - 2025-10-29

### Added

- Initial release of slidev-theme-scholarly
- LaTeX Beamer-style footer with gradient backgrounds
- Multi-author support with intelligent display
- Global footer configuration system
- 11 layout variants: cover, default, intro, center, fact, statement, section, quote, two-cols, image-left, image-right
- Scholarly header system with title/subtitle
- Theorem component with auto-numbering
- Multi-language support (zh/en) for theorem components
- Customizable theorem numbering format
- Optimized layout system using CenteredLayout component

### Features

- **Cover Layout**: Title slide with multi-author support and Beamer-style footer
- **Default Layout**: Standard content layout with header and footer
- **Intro Layout**: Introduction layout with left-aligned content
- **Center Layout**: Centered content with full width
- **Fact/Statement Layouts**: Centered content with constrained width
- **Section Layout**: Chapter divider without header
- **Quote Layout**: Special styling for quotations
- **Two-Cols Layout**: Two-column grid layout
- **Image-Left/Right Layouts**: Full-height image with text side-by-side
- **Theorem Component**: Auto-numbered theorems, lemmas, propositions, etc.

### Configuration

- Global frontmatter configuration for footer
- Per-page title and subtitle
- Customizable author information
- Language selection (zh/en)
- Custom theorem numbering format
