---
theme: ../
layout: cover
title: 最小二乘法 · 课堂讲义
lang: zh
aspectRatio: 16/9
fonts:
  provider: none
themeConfig:
  numbering: section
  colorTheme: oxford-burgundy
handout: false
---

# 最小二乘法

从直观理解到一阶条件

---
layout: default
section: 最小二乘法
---

# 从误差到目标函数

如何用一个数，描述一组预测的误差？

<EquationBlock id="eq:loss" title="平方误差">

$$
L(\theta)=\sum_{i=1}^{n}(y_i-\hat y_i(\theta))^2
$$

</EquationBlock>

- 平方使正负误差不会相互抵消。
- 较大的误差会受到更高的惩罚。
- 最小化目标函数，得到拟合参数。

<HandoutNotes>

## 为什么把误差平方？

直接把误差相加会丢失信息。例如，误差为 $-2$ 与 $2$ 时，两者相加为零，但模型的预测并不准确。平方误差将它们变成 $4$ 与 $4$，使偏离程度能够累积。

<ScholarlyRef target="eq:loss" /> 也表达了一项建模选择：大的偏差比小的偏差受到更重的惩罚。它使目标函数易于求导，但也意味着结果可能对异常值敏感。

### 读后思考

如果误差从 $2$ 变为 $4$，它对目标函数的贡献变为原来的多少倍？这与你对“误差加倍”的直觉有什么不同？

</HandoutNotes>

<!--
先让学生计算两组误差的和与平方和，再展示目标函数。预留一分钟讨论异常值；此处不引入稳健回归的推导。
-->

---
layout: default
---

# 从一阶条件理解平均值

先考虑最简单的模型：所有观测都用同一个常数 $c$ 预测。

$$
L(c)=\sum_{i=1}^{n}(y_i-c)^2,
\qquad
\frac{\mathrm dL}{\mathrm dc}=2\sum_{i=1}^{n}(c-y_i)
$$

令导数为零，得到 $c=\bar y$。

<HandoutNotes>

## 平均值是一种最优预测

当模型只能输出一个常数时，最小二乘准则选择样本平均值。这把熟悉的描述统计量与参数估计联系起来。

求导后令结果为零，可得 $nc=\sum_i y_i$。由于二阶导数为 $2n>0$，这个驻点是唯一的最小值（假设 $n>0$）。

### 小练习

对观测值 $1,2,6$，分别计算 $c=2$ 与 $c=3$ 时的平方误差和。再验证平均值为何得到更小的目标函数值。

</HandoutNotes>

<!--
讲师答案：平均值为 3；c=2 时平方误差和为 17，c=3 时为 14。请学生先完成计算，再解释二阶导数为何能够确认最小值。
-->
