---
title: Data-Driven Slides
---

# Data-Driven Slides

Import results from JSON or CSV when the same data appears in several places or a script updates it. For a few values on one slide, a Markdown table is usually simpler. The theme renders tables and metric cards; it does not calculate statistics or draw charts.

## Render JSON as a table

Save this sample as `results.json` beside `slides.md`:

```json
[
  { "model": "Baseline", "accuracy": 91.5, "latency": 24 },
  { "model": "Ours", "accuracy": 94.7, "latency": 18 }
]
```

Then add this slide to `slides.md`. Keep the import and the component on the same slide:

```markdown
---
layout: default
title: Benchmark results
---

<script setup>
import rows from './results.json'
</script>

<ResultTable
  :rows="rows"
  :columns="[
    { key: 'model', label: 'Model' },
    { key: 'accuracy', label: 'Accuracy (%)', align: 'right' },
    { key: 'latency', label: 'Latency (ms)', align: 'right' }
  ]"
  highlightColumn="accuracy"
/>
```

## Render CSV as metric cards

Save this sample as `metrics.csv` beside `slides.md`:

```csv
label,value,unit,delta
Accuracy,94.7,%,+3.2 points
Latency,18,ms,-12%
```

Import the raw CSV and convert each record to a metric item:

```markdown
---
layout: default
title: Result summary
---

<script setup>
import csv from './metrics.csv?raw'
import { parseCsvTable, toMetricItems } from 'slidev-theme-scholarly/utils/data'

const metrics = toMetricItems(parseCsvTable(csv))
</script>

<MetricGrid :metrics="metrics" :columns="2" compact />
```

`parseCsvTable` uses the first row as headers and returns every value as a string, so convert values to numbers yourself before calculating with them. `toMetricItems` recognizes common field names such as `label`, `value`, `unit`, and `delta`, and omits rows without a usable value. If your columns have other names, pass a mapping such as `toMetricItems(rows, { labelKey: 'measure', valueKey: 'score' })`.

## Keep results readable

Use a [ResultTable](../components/result-table) for exact comparisons and a [MetricGrid](../components/metric-grid) for a small set of headline numbers. Keep units and evaluation conditions visible. When the data is empty, these components show a warning; a missing file makes the import fail, and the path must be corrected.

Imported files go through Slidev and Vite's normal build process. Nothing polls the files or fetches remote data while you present. The [academic example](https://github.com/jxpeng98/slidev-theme-scholarly/blob/main/examples/example-academic.md) includes a working data-driven slide.
