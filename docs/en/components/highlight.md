---
title: Highlight
---

# Highlight

`Highlight` draws attention to a phrase or number inside a sentence. It is not meant for whole paragraphs.

## Basic usage

```markdown
This is <Highlight>important text</Highlight> in your slide.
```

The Markdown directive creates the same highlight on a line of its own:

```markdown
:::highlight{type="warning"}
Important text to highlight
:::
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `string` | `'primary'` | Highlight type: `primary`, `success`, `warning`, `danger`, `info` |
| `color` | `string` | - | Legacy alias of `type`: `yellow`, `green`, `blue`, `pink`, `purple` |

## Examples

### Different types

```markdown
<Highlight type="primary">Primary highlight</Highlight>

<Highlight type="success">Success highlight</Highlight>

<Highlight type="warning">Warning highlight</Highlight>

<Highlight type="danger">Danger highlight</Highlight>

<Highlight type="info">Info highlight</Highlight>
```

### In context

```markdown
Our method achieves <Highlight type="success">94.7% accuracy</Highlight>, 
which is <Highlight type="warning">significantly better</Highlight> than 
the baseline.
```

## Legacy `color` alias

Each `color` value maps to a type:

- `yellow` → `warning`
- `green` → `success`
- `blue` → `info`
- `pink` → `danger`
- `purple` → `primary`

```markdown
<Highlight color="yellow">Yellow highlight</Highlight>
```
