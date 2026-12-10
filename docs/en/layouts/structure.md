---
title: Structure Layouts
---

# Structure Layouts

Structure layouts open, divide, and close a deck. This group also contains the general-purpose layouts for ordinary slides: `default`, `center`, `auto-center`, and `auto-size`. For section boundaries, automatic appendix indexes, and content-only page counts, see [Sections, appendices, and page numbers](../guide/document-structure).

## cover - Title Slide {#cover}

**Use for:** The first slide of a deck

![Cover Layout Example](/images/layouts/cover.png)

```markdown
---
layout: cover
authors:
  - name: Your Name
    institution: Your University
    email: you@example.edu
footerMiddle: Conference Name 2025
---

# Your Presentation Title
Subtitle or description
```

**What it shows:**

- A large, centered title
- Authors with their institutions and email addresses
- A footer with the author, conference, page number, and presentation controls

**Props:**

- `authors`: Array of `{ name, institution?, email? }`; falls back to the global `authors`
- `footerLeft`, `footerMiddle`: Left and middle footer text. The footer reads them only from the headmatter, so set them on the first slide; they then apply to the whole deck.

---

## default - Standard Content {#default}

**Use for:** Most content slides; this is the default layout

![Default Layout Example](/images/layouts/default.png)

```markdown
---
title: My Slide Title
subtitle: Optional subtitle
---

# Main Content

- Bullet point 1
- Bullet point 2

Add text, images, code, or equations here.
```

**What it shows:**

- An optional header with a title and subtitle
- The slide content
- A footer with the page number and presentation controls

**Props:**

- `title`, `subtitle`: Optional header content
- `density`: `auto`, `compact`, `normal`, or `relaxed`

---

## intro - Section Introduction {#intro}

**Use for:** Introducing a new part of the talk

![Intro Layout Example](/images/layouts/intro.png)

```markdown
---
layout: intro
---

# Part 2: Methodology

Next, we explain the method
```

**What it shows:**

- Large text, left-aligned by default
- No header, which leaves more room for the title
- A footer at the bottom

**Props:**

- `align`: `left` or `center` (default: `left`)
- `density`: `auto`, `compact`, `normal`, or `relaxed`

---

## section - Chapter Divider {#section}

**Use for:** Separating the main sections of a deck

![Section Layout Example](/images/layouts/section.png)

```markdown
---
layout: section
sectionMode: dark  # dark, light, match, or inverse (optional, default: dark)
---

# Results
```

**What it shows:**

- A large, centered title
- No header
- A footer at the bottom
- A clear visual break between sections

**sectionMode options:**

| Value | Description |
|-------|-------------|
| `dark` | Dark background with light text (default) |
| `light` | Light background with dark text |
| `match` | Match the current global `contentMode` |
| `inverse` | Use the opposite of the current global `contentMode` |

**Global and per-slide settings:**

Set the default for all section slides in the headmatter:

```yaml
---
theme: scholarly
themeConfig:
  contentMode: light
  sectionMode: match  # All sections match the global content mode
---
```

Override it on a specific slide:

```yaml
---
layout: section
sectionMode: inverse  # Override global setting for this slide
---

# This Section Uses the Inverse Mode
```

---

## toc - Table of Contents {#toc}

**Use for:** An outline or agenda slide, generated from your `layout: section` slides

![TOC Layout Example](/images/layouts/toc.png)

```markdown
---
layout: toc
title: Outline        # set to false to hide
showNumbers: true     # optional, default: true
highlightCurrent: true # optional, default: true
---
```

**What it shows:**

- A title: `Outline` or `目录` by default, depending on `lang`
- The sections from your `layout: section` slides, each linked to its slide

**Props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string \| false` | `Outline` / `目录` | Title text; set to `false` to hide it |
| `heading` | `string \| false` | - | Overrides `title` for the visible outline heading |
| `showNumbers` | `boolean` | `true` | Show numbered badges |
| `highlightCurrent` | `boolean` | `true` | Highlight the current section |
| `sections` | `string[]` | - | Section titles to show instead of the automatic list |

When the outline is the first slide, its `title` also names the presentation. Keep `title` for that, and use `heading` for the outline: `heading: false` hides the outline heading, and `heading: Outline` gives it separate text. Deck Builder converts a hidden first-page title this way automatically. On other slides, `title: false` also hides the heading.

---

## center - Centered Content {#center}

**Use for:** Short messages or key points

![Center Layout Example](/images/layouts/center.png)

```markdown
---
layout: center
---

# Key Takeaway

This is the most important point
```

**What it shows:**

- All content centered horizontally and vertically
- A short message as the focus of the slide

---

## auto-center - Auto-Adjusting Content {#auto-center}

**Use for:** Centered content whose length varies, with automatic font sizing

![Auto-Center Layout Example](/images/layouts/auto-center.png)

```markdown
---
layout: auto-center
title: Title
subtitle: Subtitle
---

## Auto-Centered Content

This layout automatically adjusts font size to fit content.
```

**What it shows:**

- Font size adjusted to the length of the content
- Content centered vertically
- Text left-aligned within the centered block

**Props:**

- `title`, `subtitle`: Optional header content
- `minFontSize`, `maxFontSize`: Font-size limits in pixels

---

## auto-size - Fit-to-Page Default Layout {#auto-size}

**Use for:** Slides with variable amounts of content that should keep the default reading order

```markdown
---
layout: auto-size
title: Title
subtitle: Subtitle
autoSizeGrow: true
autoSizeAlign: top
autoSizePadding: normal
minFontSize: 14
maxFontSize: 30
---

## Auto-Sized Main Matter

This layout keeps the default reading flow while adjusting the body text to fit the page.
```

**What it shows:**

- The header and footer of the default layout
- Main matter sized to fit the available width and height
- Content aligned to the top by default rather than vertically centered

**Props:**

- `title`, `subtitle`: Optional header content
- `density`: `auto`, `compact`, `normal`, or `relaxed`
- `minFontSize`, `maxFontSize`: Font-size limits in pixels
- `autoSizeGrow`: Allow sparse slides to grow, or only shrink when needed
- `autoSizeAlign`: `top` or `center`
- `autoSizePadding`: `compact` or `normal`

---

## end - Thank You Slide {#end}

**Use for:** A closing slide with contact information

![End Layout Example](/images/layouts/end.png)

```markdown
---
layout: end
email: jane@stanford.edu
website: https://example.com/project
subtitle: Questions?
qrcode: https://example.com/qr.png
qrcodeLabel: Scan for paper
---

Thank you for your attention!
```

**Props:**

- `thankYou`: Closing message (default: "Thank You!", or "谢谢！" when `lang` is `zh`)
- `subtitle`: Subtitle text
- `email`: Contact email
- `website`: Project or personal website
- `qrcode`: QR code image URL
- `qrcodeLabel`: Label for the QR code
