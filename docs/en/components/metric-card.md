---
title: MetricCard
---

# MetricCard

`MetricCard` presents one key result with its unit, change and supporting note. To show several results side by side, use [MetricGrid](./metric-grid).

![MetricCard example](/images/components/metric-card.png)

## Basic usage

```markdown
<MetricCard
  label="Accuracy"
  value="94.7"
  unit="%"
  delta="+3.2"
  caption="Five-seed average against the supervised baseline"
  variant="success"
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `string` | - | Short metric label |
| `value` | `string \| number` | required | Main value |
| `unit` | `string` | - | Unit shown after the value |
| `delta` | `string` | - | Comparison or change note |
| `caption` | `string` | - | Supporting note below the value |
| `variant` | `string` | `'primary'` | `primary`, `success`, `warning`, `danger`, or `info` |
| `trend` | `string` | `'flat'` | Direction of the delta: `up`, `down`, or `flat` |
| `compact` | `boolean` | `false` | Reduces spacing for dense slides |

## With body content

Text between the tags takes the place of `caption`:

```markdown
<MetricCard label="Latency" value="18" unit="ms" delta="-12%" variant="info">
Measured on one A100 with batch size 32.
</MetricCard>
```
