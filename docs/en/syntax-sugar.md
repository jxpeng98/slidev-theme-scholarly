---
title: Syntax Sugar
---

# Syntax Sugar

Syntax sugar lets you write several common components as Markdown directives instead of full Vue tags, which keeps slide source short and readable.

## Overview

Using `Block` as an example, the full Vue syntax is:

```markdown
<Block type="info" title="Note">
Content here
</Block>
```

The equivalent Markdown directive is:

```markdown
:::block{type="info" title="Note"}
Content here
:::
```

Props go inside the braces. A directive that wraps content ends with `:::` on its own line. `steps` and `keywords` take no content, so their directives fit on one line.

## Available syntax

### Block

```markdown
:::block{type="info" title="Title"}
Your content here...
:::
```

**Types:** `default`, `info`, `success`, `warning`, `danger`, `example`, `alert`

### Theorem

```markdown
:::theorem{type="theorem" title="Theorem Name"}
Mathematical content here...
:::
```

**Types:** `theorem`, `lemma`, `proposition`, `corollary`, `definition`, `example`, `remark`, `proof`, `note`, `claim`

### Highlight

```markdown
:::highlight{type="warning"}
Text to highlight
:::
```

**Types:** `primary`, `success`, `warning`, `danger`, `info` (legacy alias: `color="yellow|green|blue|pink|purple"`)

### Cite

```markdown
:::cite{author="Smith et al." year="2024"}
Citation context
:::
```

### Steps

```markdown
:::steps{:steps='[{"title":"Step 1","description":"Description"}]' :activeStep="1"}:::
```

### Keywords

```markdown
:::keywords{:keywords='["Keyword 1", "Keyword 2"]' color="blue"}:::
```

### Columns

Use `+++` on its own line to separate columns:

```markdown
:::columns{columns="2" gap="2rem"}
Content for column 1
+++
Content for column 2
:::
```

## Complete example

```markdown
---
layout: default
title: Research Methods
---

## Our Approach

:::block{type="info" title="Key Innovation"}
We propose a novel method that combines...
:::

:::theorem{type="theorem" title="Convergence"}
For any $\epsilon > 0$, the algorithm converges in $O(1/\epsilon^2)$ steps.
:::

:::columns{columns="2"}
### Advantages
- Fast convergence
- Low memory usage
+++
### Applications
- Image classification
- Natural language processing
:::

:::keywords{:keywords='["Deep Learning", "Optimization", "Convergence"]' color="blue"}:::
```

## Notes

- The theme converts each directive into its component tag before Slidev renders the slide.
- Each directive accepts the same props as its component. Use Vue binding syntax such as `:prop` for arrays and objects.
- Saving `slides.md` refreshes directive content. If a change to theme dependencies or configuration is not picked up, restart Slidev.
