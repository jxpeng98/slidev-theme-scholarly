---
title: MetricGrid
---

# MetricGrid

`MetricGrid` 将多个 `MetricCard` 按指定列数排成网格，适合汇总结果、消融实验和实验概览。

![MetricGrid 示例](/images/components/metric-grid.png)

## 基本用法

```markdown
<MetricGrid :columns="3" :metrics="[
  { label: '准确率', value: '94.7', unit: '%', delta: '+3.2', variant: 'success' },
  { label: '延迟', value: '18', unit: 'ms', delta: '-12%', variant: 'info' },
  { label: '能耗', value: '-28', unit: '%', delta: '每个样本', variant: 'primary' }
]" />
```

## 属性

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `metrics` | `MetricItem[]` | `[]` | 需要渲染为卡片的指标对象 |
| `columns` | `number \| string` | `3` | 列数，范围限制为 1 到 4 |
| `gap` | `string \| number` | `'0.75rem'` | 卡片间距 |
| `variant` | `string` | `'primary'` | 由 `metrics` 生成、且未单独设置样式的卡片所用样式 |
| `compact` | `boolean` | `false` | 让由 `metrics` 生成的卡片使用紧凑间距 |

`columns` 不会随浏览器宽度改变，因为 Slidev 会整体缩放画布。标签难以阅读时，请减少列数或把指标拆到多页。数字形式的 `gap` 以 `rem` 为单位。

## 混合自定义卡片

在网格中直接放入 `MetricCard` 组件，即可手动添加卡片。它们排在由 `metrics` 生成的卡片之后：

```markdown
<MetricGrid :columns="2">
  <MetricCard label="宏平均 F1" value="91.2" unit="%" delta="+1.4" variant="success" />
  <MetricCard label="校准误差" value="0.04" unit="ECE" caption="越低越好" />
</MetricGrid>
```
