---
title: EquationBlock
---

# EquationBlock

`EquationBlock` frames a display equation with a title, label, reference number and caption. Use it when an equation needs more context than the formula alone.

![EquationBlock example](/images/components/equation-block.png)

## Basic usage

```markdown
<EquationBlock title="Training Objective" reference="1" caption="Weighted supervised and routing losses">

$$
\mathcal{L} = \mathcal{L}_{task} + \lambda \mathcal{L}_{routing}
$$

</EquationBlock>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string` | - | Equation title |
| `label` | `string` | `'Equation'` | Small label before the title |
| `caption` | `string` | - | Caption below the equation |
| `reference` | `string \| number` | - | Equation number or reference text |
| `numbered` | `boolean` | `true` | Wraps the reference in parentheses |
| `compact` | `boolean` | `false` | Reduces spacing for dense slides |

## Unnumbered reference

With `:numbered="false"`, the reference text appears as written, without parentheses:

```markdown
<EquationBlock label="Update" title="Routing score" reference="Appendix A" :numbered="false">

$$
s_i = \operatorname{softmax}(W h_i)
$$

</EquationBlock>
```

## Cross references

Add a unique `id` to reference this equation with [ScholarlyRef](./scholarly-ref). That page explains numbering scope, manual numbers and limits.
