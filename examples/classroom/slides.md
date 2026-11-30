---
theme: ../..
layout: default
title: 单窗口授课示例
lang: zh-CN
aspectRatio: 16/9
colorSchema: light
fonts:
  provider: none
wakeLock: false
themeConfig:
  presentationControls: true
  colorTheme: oxford-burgundy
  fontTheme: classic
  notes:
    title: 平方损失与平均值
    subtitle: 与课堂幻灯片对应的阅读讲义
author: Scholarly 示例课程
conference: 统计学习 · 第一讲
notes:
  id: loss
  section: 平方损失
---

# 怎样衡量误差

对观测 $2,4,6$，用一个常数 $a$ 做预测。

$$
L(a) = \sum_{i=1}^{n}(y_i-a)^2
$$

<v-clicks>

- 残差相加会抵消正负误差。
- 平方使较大的误差受到更强惩罚。
- 点击「讲义」查看推导，返回后继续当前步骤。

</v-clicks>

<Notes>

### 从三个候选值开始

当 $a=2,4,6$ 时，平方损失分别是 $20,8,20$。平均值似乎最好，但还需要证明。

将残差由 2 改为 6，平方损失从 4 增加到 36。误差增加三倍，损失增加九倍。

### 思考题

如果用绝对值替代平方，最优预测还是平均值吗？回到幻灯片比较两种损失。

</Notes>

<Notes audience="teacher">

PRIVATE_ANSWER: 绝对损失由中位数最小化。这一答案不应进入学生 HTML。

</Notes>

<!-- PRIVATE_PRESENTER: 先让学生猜测，再展示下一页。 -->

---
layout: default
notes:
  id: mean
  section: 最优常数
---

# 为什么是平均值

对常数 $a$ 求导：

$$
L'(a)=2\sum_{i=1}^{n}(a-y_i)=0
\quad\Longrightarrow\quad a^*=\bar y.
$$

当 $n>0$ 时，$L''(a)=2n>0$，因此最优解唯一。

<Notes>

### 推导的每一步

展开求和得到 $na=\sum_i y_i$，两边除以样本量 $n$ 即得平均值。二阶导数始终为正，所以驻点是全局最小值。

这只证明了平方损失下的最优性。更换损失函数，会得到不同的最优预测。

</Notes>

---
layout: default
notes:
  id: recap
  section: 小结与练习
---

# 带走什么

1. 先明确损失函数，再讨论「最优」。
2. 平方损失对应平均值。
3. 将计算结论与统计假设分开。

<Notes>

### 课后练习

对 $1,2,9$ 分别计算平均值与中位数。比较这两个预测的平方损失和绝对损失，并解释极端观测如何影响它们。

</Notes>
