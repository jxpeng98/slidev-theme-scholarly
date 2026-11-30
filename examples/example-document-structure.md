---
theme: ..
title: A structured research talk
lang: en
layout: cover
aspectRatio: 16/9
fonts:
  sans: Arial
  serif: Arial
  mono: monospace
  provider: none
themeConfig:
  pageNumbering: content
  numbering: section
  outlineToc: true
---
# A structured research talk

Sections, subsections, and backup slides

---
layout: toc
heading: Outline
---

---
layout: section
---
# Foundations

---
layout: default
subsection: Assumptions
---
# Setup

<Theorem id="thm:main" title="Nonnegative square">

For real $x$, $x^2 \geq 0$.

</Theorem>

See <ScholarlyRef target="thm:backup" /> for the equality case.

---
layout: section
subsection: Derivation
---
# Derivation

---
layout: default
---
# Working through the argument

The main result is <ScholarlyRef target="thm:main" />.

---
layout: default
section: Results
---
# Comparison

This content slide starts a new section without a separate divider.

---
layout: appendix-index
appendix: true
heading: Backup material
---

---
layout: section
---
# Extended proofs

---
layout: default
subsection: Equality case
---
# When is the bound tight?

<Theorem id="thm:backup" title="Equality case">

The equality $x^2 = 0$ holds exactly when $x=0$.

</Theorem>

Back to <ScholarlyRef target="thm:main" />.

---
layout: section
---
# Extra experiments

---
layout: default
---
# Sensitivity analysis

Supplementary material belongs to the appendix page total.
