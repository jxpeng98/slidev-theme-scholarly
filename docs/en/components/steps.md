---
title: Steps
---

# Steps

`Steps` shows a process as a numbered sequence and can highlight the current step.

## Basic usage

```markdown
<Steps :steps="[
  { title: 'Step 1', description: 'First step description' },
  { title: 'Step 2', description: 'Second step description' },
  { title: 'Step 3', description: 'Third step description' }
]" />
```

The Markdown directive takes the same props on one line:

```markdown
:::steps{:steps='[{"title":"Step 1","description":"Description"}]' :activeStep="1"}:::
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `steps` | `Array<{title: string, description?: string}>` | `[]` | Array of step objects |
| `activeStep` | `number` | - | Step to highlight, counted from 1; omit to highlight none |

## Examples

### Research workflow

```markdown
<Steps :steps="[
  { title: 'Data Collection', description: 'Gather and preprocess datasets' },
  { title: 'Model Design', description: 'Design efficient architecture' },
  { title: 'Training', description: 'Train with optimized procedure' },
  { title: 'Evaluation', description: 'Benchmark against baselines' }
]" :activeStep="2" />
```

### Simple steps

```markdown
<Steps :steps="[
  { title: 'Introduction' },
  { title: 'Methods' },
  { title: 'Results' },
  { title: 'Conclusion' }
]" />
```
