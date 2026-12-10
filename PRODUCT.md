# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Researchers, students, and instructors who prepare academic presentations in Markdown with Slidev. They use the project while outlining a talk, writing slides, checking references, and presenting or exporting the finished deck.

## Product Purpose

Slidev Theme Scholarly provides academic layouts, components, citations, themes, templates, documentation, CLI tools, and a VS Code extension. Its GUI flow should help users produce a useful first draft quickly, then hand the generated Markdown to the editor and Slidev for detailed writing and live preview.

## Positioning

The project combines workflow-based academic templates with a shared catalog of research-oriented layouts and components. The GUI is a guided Markdown generator, not a replacement for Slidev or a general-purpose visual editor.

## Operating Context

Users work with Slidev Markdown files, the Scholarly CLI, the VS Code extension, and Slidev's own preview. Curated CLI templates cover common starting points such as paper talks, seminars, thesis defenses, reading groups, and conference lightning talks.

## Capabilities and Constraints

- Generated Markdown remains the source of truth.
- For teaching, one `slides.md` supplies the presentation and its companion handout. Standalone textbook authoring is outside the current theme workflow.
- The GUI should support choosing a workflow, reviewing and rearranging its slide outline, understanding each layout, entering essential content, and creating a Markdown document.
- Layout metadata, previews, themes, and CLI templates are existing sources of truth and should be reused rather than copied into a separate catalog.
- The GUI does not need an embedded Slidev renderer, full WYSIWYG editing, or round-trip editing of an existing deck.
- The VS Code extension uses a native TypeScript Webview and follows the active VS Code theme.

## Brand Commitments

The product name is Slidev Theme Scholarly. Documentation and interface copy should be concise, natural, and easy to follow in both English and Chinese. Academic presentation structure should remain clear without requiring users to understand every frontmatter option first.

## Evidence on Hand

- Curated deck templates: `cli/templates/`
- Shared layout and component catalog: `shared/layouts.json`
- Shared theme catalog: `shared/themes.json`
- English and Chinese documentation: `docs/en/` and `docs/zh/`
- No user benchmarks or usage studies are currently recorded in the repository.

## Product Principles

- Start from the user's academic task, not from an empty layout catalog.
- Show enough of each layout for users to choose confidently.
- Ask only for information needed to create a useful first draft.
- Hand off to Markdown and Slidev as soon as the structure is ready.
- Keep one source of truth for templates, metadata, previews, and generated output.

## Accessibility & Inclusion

The VS Code interface must remain keyboard accessible, inherit VS Code themes including high-contrast modes, and avoid relying on color alone for state or meaning.
