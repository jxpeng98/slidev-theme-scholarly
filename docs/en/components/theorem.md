---
title: Theorem
---

# Theorem

`Theorem` presents theorems, lemmas, definitions, proofs and other formal statements with a consistent style and automatic numbering. Labels are in English by default; set `lang: zh` or `lang: zh-CN` in the headmatter for Chinese labels.

## Basic usage

```markdown
<Theorem type="theorem" title="Pythagorean Theorem">

For a right triangle with legs $a$ and $b$, and hypotenuse $c$:

$$a^2 + b^2 = c^2$$

</Theorem>
```

With English labels, the heading reads “Theorem 1 (Pythagorean Theorem)”.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `type` | `string` | `'theorem'` | Statement type, from the types below |
| `number` | `string \| number` | automatic | Explicit display number |
| `title` | `string` | - | Optional title after the type and number |
| `autoNumber` | `boolean` | `true` | Enables automatic numbering for supported types |
| `compact` | `boolean` | `false` | Reduces margins, padding, and heading size |
| `showHeader` | `boolean` | `true` | Hides the type, number, and title row when false |

## Available types

Each type has its own label and color:

| Type | English | Chinese | Color |
|------|---------|---------|-------|
| `theorem` | Theorem | 定理 | Blue |
| `lemma` | Lemma | 引理 | Purple |
| `proposition` | Proposition | 命题 | Cyan |
| `corollary` | Corollary | 推论 | Green |
| `definition` | Definition | 定义 | Amber |
| `example` | Example | 例 | Pink |
| `remark` | Remark | 注 | Gray |
| `proof` | Proof | 证明 | Slate |
| `note` | Note | 注意 | Sky |
| `claim` | Claim | 断言 | Orange |

Every type except `proof` and `note` is numbered automatically, with a separate counter for each type. `proof` and `note` show a number only when you set `number`.

## Examples

### Simple theorem

```markdown
<Theorem type="theorem">

Every bounded sequence of real numbers has a convergent subsequence.

</Theorem>
```

### Theorem with title

```markdown
<Theorem type="definition" title="Continuity">

A function $f$ is continuous at $x=a$ if $\lim_{x \to a} f(x) = f(a)$.

</Theorem>
```

### Manual numbering

```markdown
<Theorem type="lemma" number="3.2">

This lemma appears as "Lemma 3.2" instead of using an automatic number.

</Theorem>
```

### No numbering

```markdown
<Theorem type="remark" :autoNumber="false">

This remark has no number.

</Theorem>
```

### Content without the header

```markdown
<Theorem type="note" :showHeader="false">

The original cash payment was real, but the **expense for this year** is only the part that has been consumed.

</Theorem>
```

## Cross references

Add a unique `id` to reference this statement with [ScholarlyRef](./scholarly-ref). That page explains numbering scope, manual numbers and limits.
