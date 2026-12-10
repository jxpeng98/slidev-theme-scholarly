---
title: 组件
description: 在 Scholarly 幻灯片中加入结构化研究内容。
---

# 组件

组件用于在幻灯片布局中加入结构化的研究内容，例如正式陈述、实验结果和文献来源。普通 Markdown 无法表达所需结构时，再使用组件。

## 按内容选择

| 内容 | 组件 |
|---|---|
| 论点和正式陈述 | [Theorem](./theorem)、[Block](./block)、[Highlight](./highlight) |
| 来源和论文 | [引用](./cite)、[PaperCard](./paper-card) |
| 结果和证据 | [MetricCard](./metric-card)、[MetricGrid](./metric-grid)、[EvidenceBlock](./evidence-block)、[ResultTable](./result-table) |
| 方法和数据 | [EquationBlock](./equation-block)、[DatasetCard](./dataset-card)、[Steps](./steps) |
| 贡献和局限 | [ContributionList](./contribution-list)、[CaveatList](./caveat-list) |
| 页面组织 | [Columns](./columns)、[Keywords](./keywords)、[ThemePreview](./theme-preview) |
| 与幻灯片配套的讲义正文（实验性） | [Notes](../guide/handout#编写与幻灯片配套的讲解) |

定理、公式、表格和图片可以编号，并在其他页面中引用，详见[编号与交叉引用](./scholarly-ref)。

## 使用组件

组件可以包裹 Markdown 内容。开始标签之后、结束标签之前各留一个空行，Slidev 才能正确解析其中的 Markdown：

```markdown
<Theorem type="theorem" title="勾股定理">

对于直角三角形，$a^2 + b^2 = c^2$。

</Theorem>
```

也可以通过属性接收数据：

```markdown
<MetricCard label="准确率" value="94.7" unit="%" />
```

每个组件页面都列出了属性，并提供完整示例。部分组件也可以写成更简短的 Markdown 指令，见[语法糖](../syntax-sugar)。

`Paper`、`Evidence` 等默认标签为英文。需要其他语言时，请设置组件的 `label` 或其他文本属性。示例中的研究名称和数值仅作演示。
