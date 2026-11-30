---
theme: ../
title: From a research talk to a handout
lang: en
aspectRatio: 16/9
fonts:
  provider: none
themeConfig:
  numbering: section
  pageNumbering: content
---

# From a research talk to a handout

One source for presentation, student notes and teacher preparation.

<!--
Ask the group which assumptions the argument needs.
-->

---
layout: default
section: Foundations
---

# Build the argument

<v-clicks>

- State the assumptions.
- Establish the bound.
- Discuss equality.

</v-clicks>

<Theorem id="bound" title="An illustrative bound">

For a real number $x$, $x^2 \geq 0$.

</Theorem>

<HandoutNotes>

## Why the bound holds

The statement in <ScholarlyRef target="bound" /> follows from the sign of a product: two real numbers with the same sign have a non-negative product.

The equality case deserves separate attention: $x^2 = 0$ holds exactly when $x = 0$.

</HandoutNotes>

<!--
Pause before discussing equality.

The result holds because the product of two real numbers with the same sign is non-negative.

[click] Ask for the equality case: $x = 0$.
-->

---
layout: default
---

# Apply the result

Use <ScholarlyRef target="bound" /> to explain why the minimum occurs at zero.

1. Write an example.
2. Identify the equality condition.
3. Explain the result to a partner.

<HandoutNotes>

## Work through an example

Compare $x=-2$, $x=0$ and $x=2$. The corresponding squares are $4$, $0$ and $4$.
Explain why the sign of $x$ changes the interpretation of the input but not the lower bound on $x^2$.

</HandoutNotes>

<!--
Give learners two minutes for the partner exercise.
-->

---
layout: default
handout: false
---

# Live discussion

This slide stays in the presentation and is omitted from handouts.

---
layout: default
appendix: true
section: Further practice
---

# Further practice

The handout retains the presentation's appendix numbering and physical slide positions.

<Theorem id="practice" title="Equality case">

Equality holds if and only if $x = 0$.

</Theorem>
