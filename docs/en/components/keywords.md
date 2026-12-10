---
title: Keywords
---

# Keywords

`Keywords` turns research topics or key concepts into a short set of tags.

## Basic usage

```markdown
<Keywords :keywords="['Machine Learning', 'Deep Learning', 'Neural Networks']" />
```

The equivalent Markdown directive fits on one line:

```markdown
:::keywords{:keywords='["Machine Learning", "Deep Learning"]' color="blue"}:::
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `keywords` | `string[]` | `[]` | Array of keyword strings (alias: `items`) |
| `color` | `string` | `'primary'` | Tag color: `primary`, `blue`, `green`, `purple`, `gray` |

## Examples

### Research keywords

```markdown
<Keywords 
  :keywords="['Computer Vision', 'Object Detection', 'CNN', 'Transfer Learning']" 
  color="blue" 
/>
```

### Topic tags

```markdown
<Keywords 
  :keywords="['Optimization', 'Convergence', 'Gradient Descent']" 
  color="green" 
/>
```
