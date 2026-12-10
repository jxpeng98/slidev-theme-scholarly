---
title: Components
description: Add structured research content inside a Scholarly slide.
---

# Components

Components add structured research content, such as formal statements, results and sources, inside a slide layout. Use them when plain Markdown cannot express the structure you need.

## Choose by content

| Content | Components |
|---|---|
| Claims and formal statements | [Theorem](./theorem), [Block](./block), [Highlight](./highlight) |
| Sources and papers | [Citations](./cite), [PaperCard](./paper-card) |
| Results and evidence | [MetricCard](./metric-card), [MetricGrid](./metric-grid), [EvidenceBlock](./evidence-block), [ResultTable](./result-table) |
| Methods and data | [EquationBlock](./equation-block), [DatasetCard](./dataset-card), [Steps](./steps) |
| Contributions and limits | [ContributionList](./contribution-list), [CaveatList](./caveat-list) |
| Page composition | [Columns](./columns), [Keywords](./keywords), [ThemePreview](./theme-preview) |
| Reading notes paired with slides (experimental) | [Notes](../guide/handout#writing-notes-to-accompany-slides) |

Theorems, equations, tables and figures can be numbered and referenced from other slides; see [Numbering and cross references](./scholarly-ref).

## Use a component

A component can wrap Markdown content. Leave a blank line after the opening tag and before the closing tag so that Slidev parses the Markdown inside:

```markdown
<Theorem type="theorem" title="Pythagorean theorem">

For a right triangle, $a^2 + b^2 = c^2$.

</Theorem>
```

It can also take its data through props:

```markdown
<MetricCard label="Accuracy" value="94.7" unit="%" />
```

Each component page lists its props and gives complete examples. Several components can also be written as shorter Markdown directives; see [syntax sugar](../syntax-sugar).

Default labels such as `Paper` and `Evidence` are in English. For another language, set the component's `label` or other text props. The research names and numbers in the examples are illustrative.
