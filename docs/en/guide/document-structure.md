---
title: Sections, appendices, and page numbers
description: Give the outline, navigation, references, and footer a shared document structure.
---

# Sections, appendices, and page numbers

Scholarly reads a deck's sections, subsections and appendix from slide frontmatter. The outline, footer navigation, cross-reference numbers and page counts all follow this one structure. A `layout: section` slide starts a section, and you can also declare a section on a content slide, so a section does not require a separate divider.

[Lecture notes](./notes) inherit the same section, subsection and appendix structure, so you do not need to repeat it in `notes.section`; use that field only to regroup the reading content of an individual slide. A divider with `notes: false` is left out of the lecture notes but still sets the structure for the reading content after it. Links between slides and lecture notes use `notes.id` and source slide numbers.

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

- A `section: Name` declaration starts a section when the name changes, and subsequent slides inherit it. Repeating the same name on content slides does not restart the section.
- A `subsection: Name` declaration works the same way inside the current section. Starting a section clears its previous subsection.
- `layout: section` starts a new section even when its title repeats. When that slide declares `subsection`, it becomes a subsection divider instead. In both cases, `sectionMode` sets its appearance.
- A section takes its name from `section`, or else from the slide title. A subsection takes its name from `subsection`. Heading anchor suffixes such as `{#methods}` are omitted from these names.
- `hideInToc: true` hides that slide's entry but keeps its boundary and numbering. Child entries can remain visible.
- Ordinary Markdown headings do not create sections.

The footer outline groups slides by the same sections and displays subsection headings. Enable it with `themeConfig.outlineToc: true`.

## Automatic outline

```yaml
layout: toc
heading: Outline
depth: 2
includeAppendix: false
```

`depth: 2` is the default and includes subsections; use `1` for sections only. Appendix entries are excluded unless `includeAppendix: true`. The current section and subsection are highlighted. Links support keyboard navigation and Slidev's print links.

A manual list such as `sections: ['Introduction', 'Results']` replaces the automatic outline. Its entries are plain text without slide links, so use the automatic structure when entries should link to their slides.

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

`appendix: true` marks this slide and all following slides as appendix material, and clears the previous section and subsection. Like Beamer's appendix boundary, it is a one-way transition: a later `appendix: false` does not return to the main talk. Declaring an appendix does not create, move, or hide slides.

Without `items`, `appendix-index` lists the visible appendix sections; if there are none, it lists the titled appendix slides. The index leaves itself out and links to the actual slide numbers. Explicit `items` take precedence, and `items: []` produces an empty index. Page labels in manual items are displayed as written, but only valid slide numbers become links. An index without entries shows a short explanation.

## Page counts

With the default `themeConfig.pageNumbering: all`, the footer shows physical slide numbers as long as the deck has no appendix or excluded slides. To count content slides only, set this in the first slide:

```yaml
themeConfig:
  pageNumbering: content
```

In content mode, slides with the `cover`, `toc`, `section`, `appendix-index`, and `end` layouts are not counted. Content slides that declare `section` or `subsection` still count. In either mode, you can override the rule for a particular slide:

```yaml
countInPagination: false
```

Use `true` to count a divider that would otherwise be excluded. Excluded slides display no page fraction, but their navigation controls remain available. `hideInToc` alone does not exclude a slide from counting.

Once an appendix boundary exists, the main talk and the appendix have separate totals in either mode: for example, `3 / 12` in the talk and `A1 / A4` in the appendix. The footer shows each rendered slide's own number, including in print and preview views. These are display counters only: Slidev routes, outline jump targets, presenter controls, and CLI export ranges use physical slide numbers.

## Academic numbering

[Numbered references](../components/scholarly-ref) use the same section boundaries. `themeConfig.numbering: section` restarts the counters at each section, not at each subsection. Appendix sections are lettered `A`, `B`, …, `AA`, producing references such as `Theorem A.1`.

Objects before the first main section use `0.1`; those before the first appendix section use `A0.1`. To start appendix references at `A.1`, declare the first appendix section before its objects. With `numbering: document`, main counters run continuously and appendix counters restart as `A.1`, `A.2`, independently for each object type.

See `examples/example-document-structure.md` for a complete deck.
