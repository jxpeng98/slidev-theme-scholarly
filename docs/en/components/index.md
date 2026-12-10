---
title: Components
description: Add structured research content inside a Scholarly slide.
---

# Components

Components add structured content inside a layout. Use them when ordinary Markdown is not enough.

[Numbering and cross references](./scholarly-ref) connect theorems, equations, tables, and figures.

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

## Use a component

Components can wrap Markdown content:

```markdown
<Theorem type="theorem" title="Pythagorean theorem">

For a right triangle, $a^2 + b^2 = c^2$.

</Theorem>
```

Or accept data through props:

```markdown
<MetricCard label="Accuracy" value="94.7" unit="%" />
```

Open a component page for its props and complete examples. For shorter authoring syntax, see [syntax sugar](../syntax-sugar).

Blank lines around Markdown inside component tags allow Slidev to parse it correctly. Labels such as `Paper` and `Evidence` default to English; use each component's `label` or other text props when you need another language. The research names and numbers in examples are illustrative.
