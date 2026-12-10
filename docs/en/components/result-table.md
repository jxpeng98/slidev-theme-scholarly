---
title: ResultTable
---

# ResultTable

`ResultTable` renders benchmark or ablation results from row data. Use it for small tables where exact values matter more than a chart.

![ResultTable component example](/images/components/result-table.png)

## Basic usage

```markdown
<ResultTable
  caption="Five-seed benchmark results"
  :columns="[
    { key: 'model', label: 'Model' },
    { key: 'accuracy', label: 'Accuracy (%)', align: 'right' },
    { key: 'latency', label: 'Latency (ms)', align: 'right' }
  ]"
  :rows="[
    { model: 'Baseline', accuracy: 91.5, latency: 24 },
    { model: 'Ours', accuracy: 94.7, latency: 18 }
  ]"
  highlightColumn="accuracy"
/>
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `rows` | `Array<object \| array>` | `[]` | Object rows or positional array rows |
| `columns` | `Array<string \| object>` | inferred | Column order and configuration |
| `caption` | `string` | - | Short caption above the table |
| `compact` | `boolean` | `false` | Reduces margins, text size, and cell padding |
| `highlightColumn` | `string \| number` | - | Column key or zero-based index to emphasize |

A column object accepts `key`, an optional `label`, `align` (`left`, `center`, or `right`) and an optional `format(value, row)` function.

If `columns` is omitted, the keys of the first object row or the positions of array rows determine the columns. Array rows then get generic labels, so provide `columns` when you need meaningful ones. When there are no rows, the table shows a data-source notice instead of an unlabelled blank area.

## Cross references

Add a unique `id` to reference this table with [ScholarlyRef](./scholarly-ref). That page explains numbering scope, manual numbers and limits.
