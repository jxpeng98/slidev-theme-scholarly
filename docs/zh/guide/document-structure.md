---
title: 章节、附录与页码
description: 让目录、导航、交叉引用和页脚共用文档结构。
---

# 章节、附录与页码

Scholarly 从页面 frontmatter 读取结构。既有 `layout: section` 仍表示章节，无需迁移；也可以在内容页声明章节，不必另加分隔页。

配套 [Notes](./notes) 默认使用同一份章节、子章节和附录结构。无需再重复填写 `notes.section`；该字段仅保留为讲义分组的逐页覆盖。即使章节页设置了 `notes: false`，后续讲义内容仍继承它的结构。页面对应关系继续由 `notes.id` 和来源幻灯片编号建立。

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

- `section: 名称` 在名称变化时开始新章节，后续页面继承。内容页重复相同名称不会重新编号。
- `subsection: 名称` 在当前章节内声明子章节。开始新章节时，上一子章节自动结束。
- `layout: section` 即使标题重复，也表示新章节；如果该页声明了 `subsection`，则作为子章节分隔页。仍可通过 `sectionMode` 设置外观。
- 章节名优先使用 `section`，否则使用页面标题；子章节名使用 `subsection`。目录文字会移除 `{#methods}` 等标题锚点后缀。
- `hideInToc: true` 隐藏该页的目录条目，但保留结构边界和编号，其下的子条目仍可显示。

页脚目录面板使用相同结构分组，并显示子章节标题。通过 `themeConfig.outlineToc: true` 启用。

## 自动目录

```yaml
layout: toc
heading: 目录
depth: 2
includeAppendix: false
```

默认 `depth: 2` 显示章节和子章节，设置为 `1` 只显示章节。默认不列出附录，设置 `includeAppendix: true` 可纳入附录。当前章节与子章节会突出显示，链接支持键盘操作和 Slidev 打印链接。

原有 `sections: ['引言', '结果']` 仍覆盖自动目录，并保持原来的映射：第一项跳到物理第 1 页，第二项跳到物理第 2 页。章节位于其他页面时，请使用自动结构。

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

`appendix: true` 将本页及后续页面标记为附录，并结束之前的章节、子章节。这与 Beamer 的附录边界一样，是单向切换；后续 `appendix: false` 不会切回正文。

省略 `items` 时，`appendix-index` 自动收集可见的附录章节；没有章节时，改为收集带标题的附录页面。索引不包含自身，链接使用实际页面位置。手动 `items` 仍然优先，`items: []` 保留空索引。原有手写页码标签继续显示，只有有效的物理页码会成为链接。没有条目时显示原因，不再生成虚构的示例条目。

## 页码统计

默认 `themeConfig.pageNumbering: all`，在没有附录或显式排除项时，保留原有物理页码。需要只计算内容页时，在第一页设置：

```yaml
themeConfig:
  pageNumbering: content
```

内容模式默认排除 `cover`、`toc`、`section`、`appendix-index` 和 `end` 布局。声明了 `section` 或 `subsection` 的普通内容页仍计数。也可以单独覆盖某页的规则：

```yaml
countInPagination: false
```

设为 `true` 可将原本排除的分隔页纳入统计。排除页不显示页码分数，导航按钮仍可用。仅设置 `hideInToc` 不会排除页码。

声明附录边界后，两种模式都会分别统计正文与附录：例如正文显示 `3 / 12`，附录显示 `A1 / A4`。打印或预览多个页面时，各页使用自己的页码。这些只是显示编号：Slidev 路由、目录跳转、演讲者控制和 CLI 导出范围仍使用物理页码。

## 学术对象编号

[交叉引用](../components/scholarly-ref)使用同一套章节边界。`themeConfig.numbering: section` 只在新章节重新计数，子章节不重置。附录章节依次为 `A`、`B`……`AA`，可生成“定理 A.1”等引用。

首个正文章节之前使用 `0.1`，首个附录章节之前使用 `A0.1`。若希望附录对象从 `A.1` 开始，请在对象前声明附录章节。`numbering: document` 下正文连续计数，附录则按对象类型分别从 `A.1`、`A.2` 开始。

完整示例见仓库 `examples/example-document-structure.md`。普通 Markdown 标题不会隐式创建章节；声明附录也不会创建、移动或隐藏页面。
