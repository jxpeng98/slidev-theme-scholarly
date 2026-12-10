---
title: 编号与交叉引用
description: 为定理、公式、表格和图片编号，并在任意页面引用它们。
---

# 编号与交叉引用

定理、公式、表格和图片可以编号，并在任意页面引用。给对象设置唯一的静态 `id`，再用 `ScholarlyRef` 引用。引用可以放在目标之前；调整页面顺序后，引用文字会跟随目标的新编号更新。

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

未设置 `lang` 时，这些对象被引用为 `Theorem 1`、`Equation (1)` 和 `Table 1`；设置 `lang: zh` 或 `lang: zh-CN` 后显示为“定理 1”“公式 (1)”“表 1”。需要自定义链接文字时，写在可选插槽中：

```markdown
<ScholarlyRef target="thm:bound">平方非负的论证</ScholarlyRef>
```

点击引用会跳转到目标（包括其他页面上的目标），突出显示目标，并提供“返回来源”。链接支持键盘操作。普通视图与打印视图从同一份源文件得到编号。

## 图片布局

在图片页的 frontmatter 中设置目标 ID：

```yaml
layout: figure
id: fig:architecture
image: /architecture.svg
caption: 模型结构
```

使用 `<ScholarlyRef target="fig:architecture" />` 引用。图片说明开头会显示本地化的图片编号。自定义 `label` 会替换图片说明中的标签，但不影响引用中的编号；引用编号由 `number` 或自动编号决定。

## 编号范围

默认情况下，每类对象及每种定理类型分别计数，并在全文中连续编号。在**第一页**的 frontmatter 中设置以下配置，即可在每个语义章节（包括 `layout: section` 分隔页）重新计数：

```yaml
themeConfig:
  numbering: section
```

此时第一章使用 `1.1`、`1.2` 等编号，第二章从 `2.1` 开始。首个章节之前的对象使用 `0.1`。设置 `numbering: document` 恢复全文编号。没有 `id` 的定理同样会自动编号，并遵循该设置。

## 规则与限制

- 定理无论是否设置 `id` 都会自动编号；`proof` 和 `note` 默认不编号，但可以手动指定编号。
- 公式、表格和图片布局只有设置 `id` 后才会自动编号。组件可用 `:autoNumber="false"`，图片页可用 `autoNumber: false` 保留不编号的目标；此时引用只显示类型名称，也可以用插槽写清楚含义。
- `Theorem number`、`ResultTable number`、图片页 `number` 和 `EquationBlock reference` 的手动指定值优先，且不占用自动序号。`theoremNumberFormat` 同时应用于定理及其引用。`EquationBlock numbered` 只控制该公式块中的括号；交叉引用中的公式编号总是带括号。
- ID 必须唯一且不含空格。缺失或重复的目标显示为 `[target?]`，悬停可查看原因，避免跳到错误目标。普通 HTML 中的 ID 也需要保持唯一。
- 编号按静态 Markdown 源码顺序生成，包括隐藏的陈述，不依赖加载或逐步显示顺序。代码围栏、行内代码和注释不计数。动态 ID、绑定的定理类型、运行时编号表达式和 `v-for` 目标不属于自动交叉引用范围；动态生成的内容请改为静态目标，或使用手动编号和普通链接。
- 编号适用于 `Theorem`、`EquationBlock`、`ResultTable` 和 `figure` 布局。普通 Markdown 图片、表格和独立 KaTeX 公式不编号。文献引用使用独立的[引用流程](./cite)。

仓库中的 `examples/example-cross-references.md` 提供了完整示例。

[章节、附录与页码](../guide/document-structure)说明了语义边界、自动附录索引和只统计内容页的规则。
