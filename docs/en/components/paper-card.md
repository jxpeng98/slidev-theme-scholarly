---
title: PaperCard
---

# PaperCard

`PaperCard` keeps a paper's title, authors, venue, status and main contribution in one card. Use it for related work, paper summaries and reading groups.

![PaperCard example](/images/components/paper-card.png)

## Basic usage

```markdown
<PaperCard
  title="Efficient Adaptation for Scientific Models"
  :authors="['A. Smith', 'B. Lee']"
  venue="ICML"
  year="2026"
  status="Accepted"
  contribution="Introduces lightweight routing before task-specific fine-tuning."
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string` | required | Paper title |
| `label` | `string` | `'Paper'` | Small label above the title |
| `authors` | `string[] \| string` | - | Author list, or an already formatted string |
| `venue` | `string` | - | Venue or journal |
| `year` | `string \| number` | - | Publication year |
| `status` | `string` | - | Review or publication status |
| `doi` | `string` | - | DOI without URL prefix |
| `url` | `string` | - | Paper URL |
| `urlLabel` | `string` | `'Open paper'` | Link text |
| `contribution` | `string` | - | One-sentence takeaway |
| `variant` | `string` | `'primary'` | `primary`, `success`, `warning`, `danger`, or `info` |
| `compact` | `boolean` | `false` | Reduces spacing |

## With link

Set `url` to add a link at the bottom of the card, labeled with `urlLabel`. A `doi` appears as plain text after the venue and year:

```markdown
<PaperCard
  title="Cost-Aware Fine-Tuning"
  authors="Chen et al."
  venue="NeurIPS"
  year="2025"
  doi="10.0000/example"
  url="https://example.org/paper"
/>
```
