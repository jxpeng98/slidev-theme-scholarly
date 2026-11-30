---
theme: ..
title: Numbering and cross references
lang: en
aspectRatio: 16/9
fonts:
  sans: Arial
  serif: Arial
  mono: monospace
  provider: none
themeConfig:
  numbering: section
---
# A connected argument

The result follows from <ScholarlyRef target="thm:bound" /> and <ScholarlyRef target="eq:objective" />.

Compare <ScholarlyRef target="tab:results" /> with <ScholarlyRef target="fig:workflow" />.

---
layout: section
---
# Foundations

---
layout: default
---
# A useful bound

<Theorem id="thm:bound" title="Nonnegative square">

For every real $x$, we have $x^2 \geq 0$.

</Theorem>

<Theorem type="lemma" id="lem:equality" title="Equality case">

Equality holds exactly when $x=0$.

</Theorem>

---
layout: default
---
# Objective

<EquationBlock id="eq:objective" title="Squared error">

$$ L(\theta) = \sum_i (y_i - f_\theta(x_i))^2 $$

</EquationBlock>

By <ScholarlyRef target="thm:bound" />, this objective is nonnegative.

---
layout: section
---
# Evidence

---
layout: default
---
# Illustrative results

<ResultTable id="tab:results" caption="Example values, not experimental measurements" :rows="[{ Method: 'Baseline', Error: 0.4 }, { Method: 'Variant', Error: 0.3 }]" />

---
layout: figure
id: fig:workflow
title: Analysis workflow
caption: From observations to comparison
---

::figure::

<div style="display: flex; gap: 2rem; align-items: center; padding: 3rem">
<span>Observations</span><span aria-hidden="true">→</span><span>Model</span><span aria-hidden="true">→</span><span>Comparison</span>
</div>
