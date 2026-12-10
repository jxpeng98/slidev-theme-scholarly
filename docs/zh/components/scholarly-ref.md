---
title: 编号与交叉引用
description: 引用带编号的定理、公式、表格和图片。
---

# 编号与交叉引用

给学术对象设置唯一的静态 `id`，再用 `ScholarlyRef` 引用。引用可以放在目标之前；调整页面顺序后，引用文字会跟随目标的新编号更新。

```markdown
参见 <ScholarlyRef target="thm:bound" /> 和 <ScholarlyRef target="eq:loss" />。

<Theorem id="thm:bound" title="平方非负">

对实数 $x$，有 $x^2 \geq 0$。

</Theorem>

<EquationBlock id="eq:loss" label="公式" title="平方误差">

$$ L = \sum_i (y_i - \hat y_i)^2 $$

</EquationBlock>

<ResultTable id="tab:results" caption="示意结果" :rows="[{ 模型: '基线', 误差: 0.4 }]" />
```

在 `lang: zh` 的演示文稿中，引用显示为“定理 1”“公式 (1)”“表 1”；未设置 `lang` 时默认使用英文。也可以自定义链接文字：

```markdown
<ScholarlyRef target="thm:bound">平方非负的论证</ScholarlyRef>
```

点击引用会复用已有跨页导航，突出显示目标，并提供“返回来源”。链接支持键盘操作。普通视图与打印视图使用同一套源文档编号。

## 图片布局

在图片页的 frontmatter 中设置目标 ID：

```yaml
layout: figure
id: fig:architecture
image: /architecture.svg
caption: 模型结构
```

使用 `<ScholarlyRef target="fig:architecture" />` 引用。图片说明会自动获得编号。已有的自定义 `label` 仍优先作为图片说明标签；引用中的编号由 `number` 或自动编号决定。

## 编号范围

默认按全文编号，每类对象及每种定理类型分别计数。在**第一页**的 frontmatter 中设置以下配置，即可在每个语义章节（包括 `layout: section` 分隔页）重新计数：

```yaml
themeConfig:
  numbering: section
```

第一章使用 `1.1`、`1.2`，第二章从 `2.1` 开始。首个章节页之前的对象使用 `0.1`。设置 `numbering: document` 恢复全文编号。该配置同样影响没有 ID 的既有自动编号定理。

## 兼容性与边界

- 既有定理继续自动编号；`proof` 和 `note` 默认不编号，但可以手写编号。
- 公式、表格和图片布局只有设置 `id` 后才启用自动编号。组件可用 `:autoNumber="false"`，图片页可用 `autoNumber: false` 保留不编号的目标；引用此时只显示类型名称，也可以用插槽写清楚含义。
- `Theorem number`、`ResultTable number`、图片页 `number` 和 `EquationBlock reference` 的手写值优先，且不占用自动序号。`theoremNumberFormat` 同时应用于定理及其引用。`EquationBlock numbered` 继续控制公式块中的括号，交叉引用仍采用公式括号形式。
- ID 必须唯一且不含空格。缺失或重复目标显示 `[target?]`，悬停说明原因，避免跳到错误目标。普通 HTML 中的 ID 也需要自行保持唯一。
- 编号按静态 Markdown 源码顺序生成，包括隐藏的陈述，不依赖加载或逐步显示顺序。代码围栏、行内代码和注释不计数。动态 ID、绑定的定理类型、运行时编号表达式和 `v-for` 目标不属于自动交叉引用范围；动态内容请使用手写编号及普通链接，或改为静态目标。
- 当前覆盖 `Theorem`、`EquationBlock`、`ResultTable` 和 `figure` 布局。普通 Markdown 图片、表格和独立 KaTeX 公式保持原样。文献仍使用独立的[引用流程](./cite)。

仓库中的 `examples/example-cross-references.md` 提供了完整示例。

[章节、附录与页码](../guide/document-structure)说明了语义边界、自动附录索引和只统计内容页的规则。
