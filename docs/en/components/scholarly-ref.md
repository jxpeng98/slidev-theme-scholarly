---
title: Numbering and cross references
description: Number theorems, equations, tables, and figures, and link to them from any slide.
---

# Numbering and cross references

Theorems, equations, tables and figures can be numbered and referenced from any slide. Give an object a unique, literal `id`, then reference it with `ScholarlyRef`. A reference can appear before its target, and its text follows the target's number when you reorder slides.

```markdown
See <ScholarlyRef target="thm:bound" /> and <ScholarlyRef target="eq:loss" />.

<Theorem id="thm:bound" title="Nonnegative square">

For real $x$, $x^2 \geq 0$.

</Theorem>

<EquationBlock id="eq:loss" title="Squared error">

$$ L = \sum_i (y_i - \hat y_i)^2 $$

</EquationBlock>

<ResultTable id="tab:results" caption="Illustrative results" :rows="[{ Model: 'Baseline', Error: 0.4 }]" />
```

These objects are referenced as `Theorem 1`, `Equation (1)`, and `Table 1`. Labels are in English when `lang` is not set; set `lang: zh` or `lang: zh-CN` for Chinese labels. To use your own link text, put it in the optional slot:

```markdown
<ScholarlyRef target="thm:bound">the nonnegativity argument</ScholarlyRef>
```

Clicking a reference jumps to the target, even on another slide, highlights it and offers **Back to source**. Links are keyboard accessible. Normal and print views take their numbers from the same source.

## Figure layout

Put the target ID in the figure slide's frontmatter:

```yaml
layout: figure
id: fig:architecture
image: /architecture.svg
caption: Model architecture
```

Reference it with `<ScholarlyRef target="fig:architecture" />`. The caption then starts with a localized figure number. A custom `label` replaces this caption label but not the number used by references, which comes from `number` or the automatic count.

## Numbering scope

By default, each kind of object, and each theorem type, has its own counter that runs through the whole document. To restart the counters at each semantic section (including `layout: section` dividers), set this in the **first slide's** frontmatter:

```yaml
themeConfig:
  numbering: section
```

The first section then produces `1.1`, `1.2`, and so on; the second starts at `2.1`. Objects before the first section use `0.1`. `numbering: document` restores document-wide counters. The setting also applies to theorems without an `id`, which are numbered automatically.

## Rules and limits

- Theorems are numbered automatically whether or not they have an `id`. `proof` and `note` stay unnumbered unless you provide a manual number.
- Equations, tables, and figure layouts are numbered automatically only when they have an `id`. Use `:autoNumber="false"` on a component, or `autoNumber: false` in figure frontmatter, to keep a target unnumbered. References then show only its type label; use a slot for descriptive text.
- Manual `Theorem number`, `ResultTable number`, figure `number`, and `EquationBlock reference` values take precedence and do not consume an automatic number. `theoremNumberFormat` applies to theorem labels and references. `EquationBlock numbered` controls parentheses only inside that block; references always put equation numbers in parentheses.
- Use unique IDs without whitespace. Missing and duplicate targets render `[target?]` with an explanatory tooltip instead of a potentially incorrect link. IDs used elsewhere in ordinary HTML must also be unique.
- Numbering follows the literal Markdown source, including hidden statements, rather than mount or reveal order. Code fences, inline code, and comments do not count. Dynamic IDs, bound theorem types, runtime number expressions and `v-for` targets are outside automatic cross referencing; for generated content, write literal targets or use explicit numbers and ordinary links.
- Numbering covers `Theorem`, `EquationBlock`, `ResultTable`, and the `figure` layout. Plain Markdown images and tables and standalone KaTeX equations are not numbered. Bibliography citations use the separate [citation workflow](./cite).

See `examples/example-cross-references.md` in the theme repository for a complete deck.

[Sections, appendices, and page numbers](../guide/document-structure) explains semantic boundaries, automatic appendix indexes, and content-only page counts.
