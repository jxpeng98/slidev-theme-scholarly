---
title: CaveatList
---

# CaveatList

`CaveatList` pairs research limitations with possible responses. Use it on result slides, defense slides and other slides that need to state where a claim stops holding.

![CaveatList example](/images/components/caveat-list.png)

## Basic usage

```markdown
<CaveatList title="Boundary Conditions" :items="[
  { title: 'Labeled tasks required', description: 'The method assumes labeled target examples are available.', mitigation: 'Report few-shot sensitivity separately.' },
  { title: 'Severe shift remains hard', description: 'Large distribution shift still needs calibration.', mitigation: 'Use shifted-domain evaluation as a separate claim.' }
]" />
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string` | - | Section title |
| `label` | `string` | `'Caveats'` | Small label above the title |
| `items` | `CaveatItem[]` | `[]` | Caveat items |
| `mitigationLabel` | `string` | `'Mitigation'` | Label before the mitigation text |
| `variant` | `string` | `'warning'` | `primary`, `success`, `warning`, `danger`, or `info` |
| `compact` | `boolean` | `false` | Reduces spacing |

Each `CaveatItem` accepts `title`, `description` and `mitigation`.
