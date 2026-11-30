---
title: Numbering and cross references
description: Link to numbered theorems, equations, tables, and figures.
---

# Numbering and cross references

Give an academic object a unique, literal `id`, then reference it with `ScholarlyRef`. References can appear before their targets. Their text follows the target's number when you reorder slides.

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

The default labels are `Theorem 1`, `Equation (1)`, and `Table 1`. Omitting `lang` uses English. Set `lang: zh` or `lang: zh-CN` for Chinese labels. An optional slot supplies your own link text:

```markdown
<ScholarlyRef target="thm:bound">the nonnegativity argument</ScholarlyRef>
```

Clicking a reference uses Scholarly's existing cross-slide navigation, highlights the target, and offers **Back to source**. Links are keyboard accessible. Normal and print views use the same source registry.

## Figure layout

Put the target ID in the figure slide's frontmatter:

```yaml
layout: figure
id: fig:architecture
image: /architecture.svg
caption: Model architecture
```

Reference it with `<ScholarlyRef target="fig:architecture" />`. The caption gains a localized figure number. Existing custom `label` text still takes precedence over the generated caption label; `number` controls the value used by references.

## Numbering scope

The default is separate, document-wide counters for each kind, including each theorem type. To restart counters at each semantic section (including `layout: section` dividers), set this in the **first slide's** frontmatter:

```yaml
themeConfig:
  numbering: section
```

The first section produces `1.1`, `1.2`, etc.; the second starts at `2.1`. Objects before the first section use `0.1`. `numbering: document` restores document-wide counters. This setting also applies to existing automatically numbered theorems without IDs.

## Compatibility and limits

- Existing theorems retain automatic numbering. `proof` and `note` remain unnumbered unless you provide a manual number.
- Equations, tables, and figure layouts only gain automatic numbers when given an `id`. Use `:autoNumber="false"` on a component, or `autoNumber: false` in figure frontmatter, to keep a target unnumbered. References then show only its type label; use a slot for descriptive text.
- Manual `Theorem number`, `ResultTable number`, figure `number`, and `EquationBlock reference` values take precedence and do not consume an automatic number. `theoremNumberFormat` applies to theorem labels and references. `EquationBlock numbered` continues to control parentheses in that block only; references use equation-style parentheses.
- Use unique IDs without whitespace. Missing and duplicate targets render `[target?]` with an explanatory tooltip instead of a potentially incorrect link. IDs used elsewhere in ordinary HTML must also remain unique.
- Numbering follows literal Markdown source, including hidden statements, rather than mount or reveal order. Code fences, inline code, and comments do not count. Dynamic IDs, bound theorem types, runtime number expressions and `v-for` targets are outside automatic cross referencing; write literal targets or use explicit numbers and ordinary links for generated content.
- This covers `Theorem`, `EquationBlock`, `ResultTable`, and the `figure` layout. Raw Markdown images/tables and standalone KaTeX equations are unchanged. Bibliography citations continue to use the separate [citation workflow](./cite).

See `examples/example-cross-references.md` in the theme repository for a complete deck.

[Sections, appendices, and page numbers](../guide/document-structure) explains semantic boundaries, automatic appendix indexes, and content-only page counts.
