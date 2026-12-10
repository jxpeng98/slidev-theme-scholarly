---
title: Sections, appendices, and page numbers
description: Give the outline, navigation, references, and footer a shared document structure.
---

# Sections, appendices, and page numbers

Scholarly reads structure from slide frontmatter. Existing `layout: section` slides still start sections; no migration is required. The new declarations also work on content slides, so a section does not require a separate divider.

Companion [Notes](./notes) inherit this same chapter, subchapter and appendix structure. There is no need to repeat `notes.section`; it remains a per-slide reading override. A divider with `notes: false` still establishes the structure for later reading content. Unit links continue to use `notes.id` and source slide numbers.

## Sections and subsections

```markdown
---
layout: section
---
# Foundations

---
layout: default
subsection: Assumptions
---
# Experimental setup

Content belongs to Foundations → Assumptions.

---
layout: section
subsection: Derivation
---
# Derivation

---
layout: default
section: Results
---
# Main findings
```

- A `section: Name` declaration starts a section when the name changes. Subsequent slides inherit it. Repeating the same name on content slides does not restart the section.
- A `subsection: Name` declaration works the same way inside the current section. Starting a section clears its previous subsection.
- `layout: section` starts a new section even when its title repeats. When that page declares `subsection`, it becomes a subsection divider instead. Existing `sectionMode` styling still applies.
- The section name comes from `section`, then the slide title. A subsection's name comes from `subsection`. Heading anchor suffixes such as `{#methods}` are omitted from labels.
- `hideInToc: true` hides that page's entry, while preserving its boundary and numbering. Child entries can remain visible.

The footer outline groups slides by the same sections and displays subsection headings. It remains available through `themeConfig.outlineToc: true`.

## Automatic outline

```yaml
layout: toc
heading: Outline
depth: 2
includeAppendix: false
```

`depth: 2` is the default and includes subsections; use `1` for sections only. Appendix entries are excluded unless `includeAppendix: true`. The current section and subsection are highlighted. Links support keyboard navigation and Slidev's print links.

The existing `sections: ['Introduction', 'Results']` option still overrides automatic extraction and keeps its original page mapping: the first entry points to slide 1, the second to slide 2. Use automatic structure for sections that start elsewhere.

## Appendix boundary and index

```markdown
---
layout: appendix-index
appendix: true
heading: Backup material
---

---
layout: section
---
# Extended proofs

---
layout: default
---
# A longer derivation
```

`appendix: true` marks this page and all following pages as appendix material. It clears the previous section and subsection. Like Beamer's appendix boundary, it is a one-way transition; later `appendix: false` does not return to the main talk.

Without `items`, `appendix-index` lists visible appendix sections automatically. If there are no such sections, it lists titled appendix pages. The index omits itself and links to the actual slide numbers. Explicit `items` still take precedence; `items: []` produces an empty index. Existing manual page labels remain visible, but only valid slide numbers become links. An empty automatic index now shows an explanation instead of invented example entries.

## Page counts

The default `themeConfig.pageNumbering: all` retains existing physical page counts when there is no appendix or explicit exclusion. To count content slides, set this in the first slide:

```yaml
themeConfig:
  pageNumbering: content
```

In content mode, `cover`, `toc`, `section`, `appendix-index`, and `end` layouts are excluded. Content slides with a `section` or `subsection` declaration still count. Override either default on a particular slide:

```yaml
countInPagination: false
```

Use `true` to include an otherwise excluded divider. Excluded pages display no page fraction; their navigation controls remain available. `hideInToc` alone does not exclude a page from counting.

Once an appendix boundary exists, the main talk and appendix have separate totals in either mode: for example, `3 / 12` in the talk and `A1 / A4` in the appendix. The footer uses each rendered slide's own page, including print and preview views. These are display counters: Slidev routes, outline jump targets, presenter controls, and CLI export ranges keep their physical slide numbers.

## Academic numbering

[Numbered references](../components/scholarly-ref) use the same section boundaries. `themeConfig.numbering: section` restarts at a section, not at a subsection. Appendix sections are `A`, `B`, …, `AA`, producing references such as `Theorem A.1`.

Objects before the first main section use `0.1`; those before the first appendix section use `A0.1`. To start appendix references at `A.1`, declare the first appendix section before its objects. With `numbering: document`, main counters remain continuous and appendix counters restart as `A.1`, `A.2`, independently for each object type.

See `examples/example-document-structure.md` for a complete deck. Ordinary Markdown headings do not implicitly create sections, and declaring an appendix does not create, move, or hide slides.
