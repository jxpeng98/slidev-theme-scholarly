---
title: 强调布局
---

# 强调布局

强调布局让一句引用、一个数字、一句陈述或一个问题独占整张幻灯片。

## quote - 引用 {#quote}

**适合：** 值得单独展示的一段引用

![引用布局示例](/images/layouts/quote.png)

```markdown
---
layout: quote
author: 研究团队
source: 示例研究笔记
---

报告结果时，也要说明它成立的条件。
```

**显示内容：**

- 带装饰性引号的大字号引用
- 下方的署名

**属性：**

- `author`：引用的作者
- `source`：引用来源，如书籍或演讲

---

## fact - 单个统计数据 {#fact}

**适合：** 一个重要的数字或事实

![单个统计数据布局示例](/images/layouts/fact.png)

```markdown
---
layout: fact
color: green
---

# 94.7%

基准数据集上的准确率
```

**显示内容：**

- 大字号数字
- 下方较小的描述
- 简洁的装饰元素

**属性：**

- `color`：`primary`、`blue`、`green`、`amber`、`red`、`purple`（默认：`primary`）

---

## statement - 重要陈述 {#statement}

**适合：** 需要听众记住的一句话

![重要陈述布局示例](/images/layouts/statement.png)

```markdown
---
layout: statement
---

# 说明结论，也说明适用范围

交代证据在什么条件下支持这一结论。
```

**显示内容：**

- 居中的大字号陈述文本
- 装饰性引号
- 适中的行宽，便于阅读

**属性：**

- `author`：可选的署名

---

## focus - 聚焦陈述 {#focus}

**适合：** 一个重要的陈述或问题

![聚焦陈述布局示例](/images/layouts/focus.png)

```markdown
---
layout: focus
color: blue
icon: 🎯
---

# 研究问题

如何在降低计算成本的同时提高模型准确率？
```

**显示内容：**

- 大图标（设置了 `icon` 时）
- 带颜色强调的主要信息
- 下方的补充文字

**属性：**

- `color`：`primary`、`blue`、`green`、`amber`、`red`、`purple`（默认：`primary`）
- `icon`：任意表情符号或文本（默认：无）
