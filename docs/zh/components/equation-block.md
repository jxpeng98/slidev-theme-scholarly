---
title: EquationBlock
---

# EquationBlock

`EquationBlock` 为独立公式加上标题、标签、编号和说明，适合需要交代上下文的公式。

![EquationBlock 示例](/images/components/equation-block.png)

## 基本用法

```markdown
<EquationBlock title="训练目标" reference="1" caption="监督损失与路由损失的加权组合">

$$
\mathcal{L} = \mathcal{L}_{task} + \lambda \mathcal{L}_{routing}
$$

</EquationBlock>
```

## 属性

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `title` | `string` | - | 公式标题 |
| `label` | `string` | `'Equation'` | 标题前的小标签 |
| `caption` | `string` | - | 公式下方说明 |
| `reference` | `string \| number` | - | 公式编号或引用文字 |
| `numbered` | `boolean` | `true` | 是否给引用标记加括号 |
| `compact` | `boolean` | `false` | 使用更紧凑的间距 |

## 非编号引用

设置 `:numbered="false"` 后，引用文字按原样显示，不加括号：

```markdown
<EquationBlock label="更新" title="路由分数" reference="附录 A" :numbered="false">

$$
s_i = \operatorname{softmax}(W h_i)
$$

</EquationBlock>
```

## 交叉引用

添加唯一的 `id` 后，可以通过 [ScholarlyRef](./scholarly-ref) 引用这个公式。该页面说明了编号范围、手动编号和使用限制。
