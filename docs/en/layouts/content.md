---
title: Content Layouts
---

# Content Layouts

Content layouts arrange columns, images, and lists on a slide. Put local images in the `public/` directory of your presentation project and reference them as `/image.png`. Each example below is one slide.

## two-cols - Two Columns {#two-cols}

**Use for:** Comparing two groups or showing related material side by side

![Two Columns Layout Example](/images/layouts/two-cols.png)

```markdown
---
layout: two-cols
ratio: "2:3"
title: Two Columns Layout
---

## Left Column (2fr)

The left column takes two fifths of the available width.

- Point 1
- Point 2

::right::

## Right Column (3fr)

The right column takes three fifths of the available width.
```

**What it shows:**

- Left column content (before `::right::`)
- Right column content (after `::right::`)
- A configurable width ratio

**Props:**

- `ratio`: Column width ratio, such as "1:1" or "2:3" (default: "1:1")
- `gap`: CSS gap between the two columns (default: `1rem`)
- `title`, `subtitle`: Optional header content

---

## image-left - Image on Left {#image-left}

**Use for:** A visual explained by text beside it

![Image Left Layout Example](/images/layouts/image-left.png)

```markdown
---
layout: image-left
image: /image.png
ratio: "1:2"
title: Image Left Layout
---

## Content on Right (2fr)

- Equipment A
- Equipment B
- Equipment C

Add a short description of the setup.
```

**What it shows:**

- A full-height image on the left
- Your content on the right

**Props:**

- `image`: Image URL or path
- `ratio`: Image:content ratio (default: "1:1")
- `fit`: `cover`, `contain`, or `fill` (default: `cover`)
- `position`: CSS image position (default: `center`)
- `title`, `subtitle`: Optional header content

---

## image-right - Image on Right {#image-right}

**Use for:** Text supported by a visual beside it

![Image Right Layout Example](/images/layouts/image-right.png)

```markdown
---
layout: image-right
image: /image.png
ratio: "3:2"
fit: contain
title: Image Right Layout
---

## Content on Left (3fr)

Summarize the main finding here.

- Finding 1
- Finding 2
```

**What it shows:**

- Your content on the left
- A full-height image on the right

**Props:**

- `image`: Image URL or path
- `ratio`: Content:image ratio (default: "1:1")
- `fit`: `cover`, `contain`, or `fill` (default: `cover`)
- `position`: CSS image position (default: `center`)
- `title`, `subtitle`: Optional header content

---

## bullets - Enhanced List {#bullets}

**Use for:** A clear list of key points with custom markers

![Bullets Layout Example](/images/layouts/bullets.png)

```markdown
---
layout: bullets
title: Key Points
subtitle: Summary
icon: "→"
---

## Main Findings

- **Point 1:** Description
- **Point 2:** Description
- **Point 3:** Description
```

**What it shows:**

- Custom bullet markers
- Numbered lists with circular badges
- Nested lists

**Props:**

- `title`: Slide title
- `subtitle`: Optional subtitle
- `icon`: Custom bullet character (default: `▸`)

---

## figure - Academic Figure {#figure}

**Use for:** A figure with a number and caption

![Figure Layout Example](/images/layouts/figure.png)

```markdown
---
layout: figure
image: /architecture.png
caption: Overview of our proposed system architecture.
label: "Figure 1:"
title: System Architecture
height: 60%
---

Additional description below the figure.
```

Set the picture with `image`, not `src`. Slidev reserves `src` in frontmatter for importing slides from another file, so a figure slide that uses `src` can disappear from builds and exports.

**Props:**

- `image`: Image URL or path
- `caption`: Figure caption
- `label`: Label prefix, such as "Figure 1:"
- `title`: Slide title
- `subtitle`: Optional subtitle
- `height`: Maximum image height (default: `55vh`)
- `fit`: `contain` or `cover` (default: `contain`)

---

## split-image - Image Comparison {#split-image}

**Use for:** Comparing several captioned images side by side

![Split Image Layout Example](/images/layouts/split-image.png)

```markdown
---
layout: split-image
images:
  - /before.png
  - /after.png
captions:
  - Before optimization
  - After optimization
title: Visual Comparison
---
```

**Props:**

- `images`: Array of image URLs
- `captions`: Array of captions, in the same order as `images`
- `title`, `subtitle`: Optional header content
