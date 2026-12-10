---
title: EvidenceBlock
---

# EvidenceBlock

`EvidenceBlock` places a claim beside its evidence, source and confidence note. Use it when a slide needs to show what supports a result.

![EvidenceBlock example](/images/components/evidence-block.png)

## Basic usage

```markdown
<EvidenceBlock
  title="Ablation supports the routing module"
  label="Evidence"
  source="Table 3"
  confidence="5 seeds"
  variant="success"
>

- Removing routing reduces accuracy by 2.1 points.
- Throughput remains within the same deployment budget.

</EvidenceBlock>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `string` | `'Evidence'` | Small label above the title |
| `title` | `string` | - | Evidence title or claim |
| `source` | `string` | - | Table, figure, appendix, or dataset source |
| `confidence` | `string` | - | Seed count, interval, or scope note |
| `variant` | `string` | `'primary'` | `primary`, `success`, `warning`, `danger`, or `info` |
| `compact` | `boolean` | `false` | Reduces spacing for dense slides |

## Footer slot

Content in the `footer` slot appears below the evidence, for example to state the scope of a claim:

```markdown
<EvidenceBlock title="Robust under moderate shift" source="Appendix B">
Macro F1 remains above the baseline on all shifted domains.

<template #footer>
Scope: labeled adaptation tasks with the same preprocessing pipeline.
</template>
</EvidenceBlock>
```
