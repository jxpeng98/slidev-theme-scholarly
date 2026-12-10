---
title: Columns
---

# Columns

`Columns` splits slide content into two, three or four columns. Use it to compare items side by side or to group related content.

## Basic usage

```markdown
<Columns :columns="2">
  
Content for column 1

<template #col2>

Content for column 2

</template>

</Columns>
```

The equivalent Markdown directive separates columns with `+++`:

```markdown
:::columns{columns="2" gap="2rem"}
First column content
+++
Second column content
:::
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `columns` | `2 \| 3 \| 4` | `2` | Number of columns (alias: `cols`) |
| `gap` | `string \| number` | `'1.5rem'` | Gap between columns; a plain number is read as `rem` |
| `ratio` | `string` | - | Column width ratio, such as `'1:2'` or `'1:1:2'`; ignored unless it has one value per column |
| `balanced` | `boolean` | `false` | Stretches the columns to the same height |

## Examples

### Two columns

```markdown
:::columns{columns="2"}
## Method A
- Advantage 1
- Advantage 2
+++
## Method B
- Advantage 1
- Advantage 2
:::
```

### Three columns

```markdown
:::columns{columns="3" gap="1rem"}
### Step 1
Introduction
+++
### Step 2
Methods
+++
### Step 3
Results
:::
```

### Custom ratios

```markdown
<Columns :columns="2" ratio="1:2">
  
Narrow sidebar content

<template #col2>

Wide main content area

</template>

</Columns>
```

## Notes

- The first column uses the default slot; the others use the named slots `col2`, `col3` and `col4`.
- When the Markdown directive omits `columns`, the number of `+++` sections sets it, up to 4.
