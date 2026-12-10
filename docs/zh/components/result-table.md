---
title: ResultTable
---

# ResultTable

`ResultTable` 根据行数据生成基准测试或消融实验结果表，适合精确数值比图表更重要的小型表格。

![ResultTable 组件示例](/images/components/result-table.png)

## 基本用法

```markdown
<ResultTable
  caption="五个随机种子的基准结果"
  :columns="[
    { key: 'model', label: '模型' },
    { key: 'accuracy', label: '准确率（%）', align: 'right' },
    { key: 'latency', label: '延迟（ms）', align: 'right' }
  ]"
  :rows="[
    { model: '基线', accuracy: 91.5, latency: 24 },
    { model: '本文方法', accuracy: 94.7, latency: 18 }
  ]"
  highlightColumn="accuracy"
/>
```

## 属性

| 属性 | 类型 | 默认值 | 描述 |
|---|---|---|---|
| `rows` | `Array<object \| array>` | `[]` | 对象行或按位置排列的数组行 |
| `columns` | `Array<string \| object>` | 自动推断 | 列顺序和列配置 |
| `caption` | `string` | - | 表格上方的简短说明 |
| `compact` | `boolean` | `false` | 减小外边距、字号和单元格内边距 |
| `highlightColumn` | `string \| number` | - | 需要强调的列键或从 0 开始的列序号 |

列对象支持 `key`、可选的 `label`、`align`（`left`、`center` 或 `right`），以及可选的 `format(value, row)` 函数。

省略 `columns` 时，组件根据第一条对象行的键或数组行的位置生成列。此时数组行只有通用列名，需要可读列名时请显式提供 `columns`。没有数据行时，组件会显示数据源提示，不会留下无说明的空白。

## 交叉引用

添加唯一的 `id` 后，可以通过 [ScholarlyRef](./scholarly-ref) 引用这张表格。该页面说明了编号范围、手动编号和使用限制。
