---
title: 章节、附录与页码
description: 让目录、导航、交叉引用和页脚共用文档结构。
---

# 章节、附录与页码

Scholarly 从页面 frontmatter 读取演示文稿的章节、子章节和附录。目录、页脚导航、交叉引用编号和页码统计都使用这同一份结构。`layout: section` 页面会开始新章节；也可以直接在内容页声明章节，不必另加分隔页。

[阅读讲义](./notes)沿用同一份章节、子章节和附录结构，因此无需在 `notes.section` 中重复填写；该字段只用于调整单页讲义内容的分组。设置了 `notes: false` 的分隔页不会出现在阅读讲义中，但后续讲义内容仍继承它的结构。幻灯片与阅读讲义之间的链接由 `notes.id` 和来源幻灯片编号建立。

## 章节与子章节

```markdown
---
layout: section
---
# 理论基础

---
layout: default
subsection: 基本假设
---
# 实验设置

本页属于“理论基础 → 基本假设”。

---
layout: section
subsection: 推导
---
# 推导

---
layout: default
section: 结果
---
# 主要发现
```

- `section: 名称` 在名称变化时开始新章节，后续页面继承该章节。内容页重复相同名称不会重新开始章节。
- `subsection: 名称` 以同样方式在当前章节内声明子章节。开始新章节时，上一子章节自动结束。
- `layout: section` 即使标题重复，也会开始新章节；如果该页声明了 `subsection`，则作为子章节分隔页。两种情况下，页面外观都由 `sectionMode` 设置。
- 章节名优先使用 `section`，否则使用页面标题；子章节名使用 `subsection`。名称会移除 `{#methods}` 等标题锚点后缀。
- `hideInToc: true` 隐藏该页的目录条目，但保留结构边界和编号，其下的子条目仍可显示。
- 普通 Markdown 标题不会创建章节。

页脚目录面板使用相同结构分组，并显示子章节标题。通过 `themeConfig.outlineToc: true` 启用。

## 自动目录

```yaml
layout: toc
heading: 目录
depth: 2
includeAppendix: false
```

默认 `depth: 2` 显示章节和子章节，设置为 `1` 只显示章节。默认不列出附录，设置 `includeAppendix: true` 可纳入附录。当前章节与子章节会突出显示，链接支持键盘操作和 Slidev 打印链接。

`sections: ['引言', '结果']` 这样的手动列表会取代自动目录。其中的条目是纯文本，不链接到任何页面；需要条目跳转到对应页面时，请使用自动结构。

## 附录边界与索引

```markdown
---
layout: appendix-index
appendix: true
heading: 备用材料
---

---
layout: section
---
# 扩展证明

---
layout: default
---
# 完整推导
```

`appendix: true` 将本页及后续页面标记为附录，并结束之前的章节、子章节。这与 Beamer 的附录边界一样，是单向切换；后续 `appendix: false` 不会切回正文。声明附录不会创建、移动或隐藏页面。

省略 `items` 时，`appendix-index` 自动列出可见的附录章节；没有附录章节时，改为列出带标题的附录页面。索引不包含自身，链接指向实际页面位置。手动 `items` 优先，`items: []` 生成空索引。手动条目中的页码标签按原样显示，但只有有效的页码才会成为链接。索引没有条目时会显示简短说明。

## 页码统计

默认 `themeConfig.pageNumbering: all` 时，只要演示文稿没有附录或排除的页面，页脚就显示物理页码。需要只统计内容页时，在第一页设置：

```yaml
themeConfig:
  pageNumbering: content
```

内容模式不统计使用 `cover`、`toc`、`section`、`appendix-index` 和 `end` 布局的页面；声明了 `section` 或 `subsection` 的普通内容页仍计数。两种模式下都可以单独覆盖某页的规则：

```yaml
countInPagination: false
```

设为 `true` 可将原本排除的分隔页纳入统计。排除的页面不显示页码分数，导航按钮仍可用。仅设置 `hideInToc` 不会把页面排除在统计之外。

声明附录边界后，两种模式都会分别统计正文与附录：例如正文显示 `3 / 12`，附录显示 `A1 / A4`。页脚显示每一页自己的页码，打印和预览视图也是如此。这些只是显示编号：Slidev 路由、目录跳转、演讲者控制和 CLI 导出范围都使用物理页码。

## 学术对象编号

[交叉引用](../components/scholarly-ref)使用同一套章节边界。`themeConfig.numbering: section` 只在新章节重新计数，子章节不重置。附录章节依次为 `A`、`B`……`AA`，可生成“定理 A.1”等引用。

首个正文章节之前的对象使用 `0.1`，首个附录章节之前的对象使用 `A0.1`。若希望附录对象从 `A.1` 开始，请在这些对象之前声明附录章节。`numbering: document` 下正文连续计数，附录则按对象类型分别重新计数，依次为 `A.1`、`A.2`……

完整示例见仓库 `examples/example-document-structure.md`。
