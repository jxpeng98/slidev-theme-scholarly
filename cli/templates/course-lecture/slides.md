---
theme: scholarly
title: How do we combine two pass rates?
lang: en
aspectRatio: 16/9
colorSchema: light
fonts:
  provider: none
themeConfig:
  presentationControls: true
  colorTheme: classic-blue
  fontTheme: classic
  notes:
    title: How do we combine two pass rates?
    subtitle: Introductory statistics · Proportions and denominators
author: Sample course
notes: false
---

# How do we combine two pass rates?

Introductory statistics · Proportions and denominators

---
layout: default
section: Denominators
notes:
  id: denominators
---

# How many students does each rate represent?

Suppose two classes take the same test.

| Class | Passed | Took the test | Pass rate |
| --- | ---: | ---: | ---: |
| A | 1 | 2 | 50% |
| B | 9 | 10 | 90% |

The average of the two percentages is 70%. What chance does a randomly chosen student have of passing?

<Notes>

If you choose a class at random and then choose a student from that class, each class gets half the weight. The probability of passing is 70%. If you choose directly from all 12 students, class A gets a weight of 2/12 and class B gets 10/12.

</Notes>

<!-- Ask students to describe how they chose the student before calculating the probability. -->

---
layout: default
section: Pooling counts and practice
notes:
  id: pooled-rate
---

# Pool the counts before dividing

Ten of the twelve students passed. The combined pass rate is

$$
\frac{1+9}{2+10}=\frac{5}{6}\approx 83.3\%.
$$

In class C, two of four students passed. How does adding this class change the combined rate?

<Notes>

Count passes and test takers across the same classes, then divide. You can also take a weighted average of the class rates, using each class’s share of all test takers as its weight.[^rounding]

[^rounding]: Pool the original counts and round the percentage at the end.

</Notes>

<Notes audience="teacher">

Adding class C gives 12 passes among 16 students. The rate falls to 75%. Ask students to predict the direction of the change before checking the numbers.

</Notes>
