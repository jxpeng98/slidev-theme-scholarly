---
title: Layouts
description: Choose a page structure for each part of an academic presentation.
---

# Layouts

A layout sets the structure of an entire slide. Scholarly includes 34 layouts in four groups, each suited to one kind of task. Choose the layout that matches the slide's main job, then add components only for content the layout does not already provide.

## Choose by task

| I need to... | Start with... | Reference |
|---|---|---|
| Open, divide, or close a talk | `cover`, `section`, `toc`, `end` | [Structure](./structure) |
| Arrange text, figures, or columns | `default`, `two-cols`, `figure`, `image-right` | [Default slide](./structure#default), [content layouts](./content) |
| Make one idea stand out | `focus`, `fact`, `quote`, `statement` | [Emphasis](./emphasis) |
| Present methods, evidence, or findings | `method-pipeline`, `experiment-grid`, `results`, `references` | [Academic](./academic) |

## Use a layout

Set `layout` in the slide's frontmatter, and put the layout's options in the same block:

```markdown
---
layout: figure
image: /results.png
caption: Validation accuracy across three datasets
---

# Main result
```

Each group page lists the options of its layouts and shows how they render.
