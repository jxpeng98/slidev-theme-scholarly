---
title: MetricGrid
---

# MetricGrid

`MetricGrid` arranges several `MetricCard` items in a grid with a set number of columns. Use it for result summaries, ablations and experiment overviews.

![MetricGrid example](/images/components/metric-grid.png)

## Basic usage

```markdown
<MetricGrid :columns="3" :metrics="[
  { label: 'Accuracy', value: '94.7', unit: '%', delta: '+3.2', variant: 'success' },
  { label: 'Latency', value: '18', unit: 'ms', delta: '-12%', variant: 'info' },
  { label: 'Energy', value: '-28', unit: '%', delta: 'per sample', variant: 'primary' }
]" />
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `metrics` | `MetricItem[]` | `[]` | Metric objects rendered as cards |
| `columns` | `number \| string` | `3` | Number of columns, clamped from 1 to 4 |
| `gap` | `string \| number` | `'0.75rem'` | Space between cards |
| `variant` | `string` | `'primary'` | Variant for cards from `metrics` that do not set their own |
| `compact` | `boolean` | `false` | Compact spacing for cards from `metrics` |

The `columns` value does not change with the browser width, because Slidev scales the whole canvas. If labels become hard to read, use fewer columns or split the metrics across slides. A numeric `gap` is read as `rem`.

## Mixed with custom cards

Place `MetricCard` components inside the grid to write cards by hand. They appear after any cards generated from `metrics`:

```markdown
<MetricGrid :columns="2">
  <MetricCard label="Macro F1" value="91.2" unit="%" delta="+1.4" variant="success" />
  <MetricCard label="Calibration" value="0.04" unit="ECE" caption="Lower is better" />
</MetricGrid>
```
