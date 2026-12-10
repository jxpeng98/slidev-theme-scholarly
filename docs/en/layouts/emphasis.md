---
title: Emphasis Layouts
---

# Emphasis Layouts

Emphasis layouts give a whole slide to one quote, number, statement, or question.

## quote - Quotations {#quote}

**Use for:** A quotation worth showing on its own

![Quote Layout Example](/images/layouts/quote.png)

```markdown
---
layout: quote
author: Research team
source: Illustrative research note
---

Report the conditions under which the result holds.
```

**What it shows:**

- A large quotation with decorative quotation marks
- The attribution below it

**Props:**

- `author`: Who the quote is attributed to
- `source`: Where the quote comes from, such as a book or speech

---

## fact - Single Statistic {#fact}

**Use for:** One important number or fact

![Fact Layout Example](/images/layouts/fact.png)

```markdown
---
layout: fact
color: green
---

# 94.7%

Accuracy on benchmark dataset
```

**What it shows:**

- A large number
- A smaller description below it
- Simple decorative elements

**Props:**

- `color`: `primary`, `blue`, `green`, `amber`, `red`, `purple` (default: `primary`)

---

## statement - Important Statement {#statement}

**Use for:** One sentence the audience should remember

![Statement Layout Example](/images/layouts/statement.png)

```markdown
---
layout: statement
---

# State the claim with its scope

Specify the setting in which your evidence supports the conclusion.
```

**What it shows:**

- Large, centered statement text
- Decorative quotation marks
- A medium line width for readability

**Props:**

- `author`: Optional attribution

---

## focus - Focused Statement {#focus}

**Use for:** One important statement or question

![Focus Layout Example](/images/layouts/focus.png)

```markdown
---
layout: focus
color: blue
icon: 🎯
---

# Research Question

How can we improve model accuracy while reducing computational cost?
```

**What it shows:**

- A large icon, if one is set
- The main message with a color accent
- Supporting text below it

**Props:**

- `color`: `primary`, `blue`, `green`, `amber`, `red`, `purple` (default: `primary`)
- `icon`: Any emoji or text (default: none)
