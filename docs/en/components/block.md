---
title: Block
---

# Block

`Block` puts a note, finding, example or warning in a colored box with an optional title, so that these asides share a consistent visual hierarchy.

## Basic usage

```markdown
<Block type="info" title="Important Note">

Add the note here.

</Block>
```

The equivalent Markdown directive is:

```markdown
:::block{type="info" title="Important Note"}
Add the note here.
:::
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `string` | `'default'` | Color style; see the available types below |
| `title` | `string` | - | Optional title for the block |
| `compact` | `boolean` | `false` | Reduces the outer margin |

## Available types

| Type | Color | Use case |
|------|-------|----------|
| `default` | Theme primary | General information |
| `info` | Cyan | Informational content |
| `success` | Green | Positive results |
| `warning` | Amber | Cautions |
| `danger` | Red | Critical warnings |
| `example` | Purple | Examples |
| `alert` | Rose | Alerts |

## Examples

### Information block

```markdown
:::block{type="info" title="Research Finding"}
Our study shows a significant improvement in accuracy.
:::
```

### Warning block

```markdown
:::block{type="warning" title="Limitation"}
This method requires large amounts of training data.
:::
```

### Example block

```markdown
:::block{type="example" title="Case Study"}
Consider the function $f(x) = x^2$...
:::
```
