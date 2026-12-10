---
title: Columns
---

# Columns

`Columns` 将页面内容分成两至四列，适合并列比较，或把相关内容分组排列。

## 基本用法

```markdown
<Columns :columns="2">
  
第一列内容

<template #col2>

第二列内容

</template>

</Columns>
```

等价的 Markdown 指令写法用 `+++` 分隔各列：

```markdown
:::columns{columns="2" gap="2rem"}
第一列内容
+++
第二列内容
:::
```

## 属性

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `columns` | `2 \| 3 \| 4` | `2` | 列数（别名：`cols`） |
| `gap` | `string \| number` | `'1.5rem'` | 列间距；只写数字时以 `rem` 为单位 |
| `ratio` | `string` | - | 列宽比例，如 `'1:2'`、`'1:1:2'`；比例项数与列数一致时才生效 |
| `balanced` | `boolean` | `false` | 将各列拉伸到相同高度 |

## 示例

### 两列

```markdown
:::columns{columns="2"}
## 方法 A
- 优势 1
- 优势 2
+++
## 方法 B
- 优势 1
- 优势 2
:::
```

### 三列

```markdown
:::columns{columns="3" gap="1rem"}
### 步骤 1
引言
+++
### 步骤 2
方法
+++
### 步骤 3
结果
:::
```

### 自定义比例

```markdown
<Columns :columns="2" ratio="1:2">
  
窄侧边栏内容

<template #col2>

宽主内容区域

</template>

</Columns>
```

## 说明

- 第一列使用默认插槽，其余各列使用命名插槽 `col2`、`col3` 和 `col4`。
- Markdown 指令省略 `columns` 时，会按 `+++` 分隔出的段数确定列数，最多 4 列。
