---
title: ThemePreview
---

# ThemePreview

`ThemePreview` 用指定的 Scholarly 配色渲染其中的内容。只有组件内部的内容会改变，整份演示仍使用全局主题。适合在幻灯片中对比不同配色。

![ThemePreview 示例](/images/components/theme-preview.png)

## 基本用法

```markdown
<ThemePreview colorTheme="classic-blue">

## 预览标题

这里的内容会使用所选主题的预览配色渲染。

</ThemePreview>
```

## 属性

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `colorTheme` | `string` | `'classic-blue'` | 配色主题 ID：`classic-blue`、`oxford-burgundy`、`cambridge-green`、`princeton-orange`、`yale-blue`、`nordic-blue`、`warm-sepia`、`monochrome`、`high-contrast` |
