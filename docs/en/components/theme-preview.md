---
title: ThemePreview
---

# ThemePreview

`ThemePreview` renders its content in a Scholarly color theme of your choice. Only the content inside the component changes; the deck keeps its global theme. Use it to compare palettes on a slide.

![ThemePreview example](/images/components/theme-preview.png)

## Basic usage

```markdown
<ThemePreview colorTheme="classic-blue">

## Preview Title

This content is rendered using the preview palette.

</ThemePreview>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `colorTheme` | `string` | `'classic-blue'` | Color theme id: `classic-blue`, `oxford-burgundy`, `cambridge-green`, `princeton-orange`, `yale-blue`, `nordic-blue`, `warm-sepia`, `monochrome`, `high-contrast` |
