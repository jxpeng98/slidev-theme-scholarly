---
theme: ../..
title: 最小二乘法
info: 与独立 Notes 配套的课堂演示示例
lang: zh-CN
aspectRatio: 16/9
colorTheme: oxford-burgundy
fontTheme: traditional
bibFile: examples/course/references.bib
themeConfig:
  author: Scholarly 示例课程
  conference: 统计学习 · 第一讲
---

# 最小二乘法

从误差到线性模型

---
layout: default
---

# 怎样定义“最好”？

观测：$2,4,6$。我们只能用一个常数 $a$ 预测。

$$
L(a)=\sum_{i=1}^{n}(y_i-a)^2
$$

- 平方使正负误差不会抵消。
- 误差加倍，损失贡献变为四倍。
- 想一想：最佳的常数预测是什么？

<!-- 让学生比较 a=2、4、6。完整推导见独立 Notes 第 1 节。 -->

---
layout: default
---

# 平均值是一种最优预测

$$
\sum_i(y_i-a)^2=\sum_i(y_i-\bar y)^2+n(a-\bar y)^2
$$

第一项固定，第二项在 $a=\bar y$ 时为零。

> “最佳”取决于我们如何衡量误差。

---
layout: default
---

# 从常数到直线

$$
\hat y_i=\beta_0+\beta_1x_i
$$

$$
\hat\beta_1=\frac{\sum_i(x_i-\bar x)(y_i-\bar y)}{\sum_i(x_i-\bar x)^2}
$$

- 包含截距时，残差之和为零。
- $x_i$ 不能全部相同。
- 手算例子与练习见独立 Notes 第 2 节。

---
layout: default
---

# 求出系数之后，还要问什么？

- **优化：** 是否找到最小值？
- **预测：** 对新的观测是否有效？
- **推断：** 系数估计有多不确定？
- **因果：** 改变 $x$ 是否真的改变 $y$？

这四个问题需要不同的证据。

---
layout: references
---

# 延伸阅读

线性回归背景：@hastie2009，第 3 章。

[[bibliography]]
