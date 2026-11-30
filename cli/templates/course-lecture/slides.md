---
theme: scholarly
title: 怎样合并两个班的通过率？
lang: zh-CN
aspectRatio: 16/9
colorSchema: light
fonts:
  provider: none
themeConfig:
  presentationControls: true
  colorTheme: classic-blue
  fontTheme: classic
  notes:
    title: 怎样合并两个班的通过率？
    subtitle: 统计入门 · 比例与分母
author: 示例课程
notes: false
---

# 怎样合并两个班的通过率？

统计入门 · 比例与分母

---
layout: default
section: 比例的分母
notes:
  id: denominators
---

# 先看每个比例代表多少人

设两个班参加同一次测验。下表是教学用的假设数据。

| 班级 | 通过人数 | 参加人数 | 通过率 |
| --- | ---: | ---: | ---: |
| A 班 | 1 | 2 | 50% |
| B 班 | 9 | 10 | 90% |

两个百分比的平均值是 70%。它能代表全体学生吗？

<Notes>

如果先选一个班，再从该班随机选一人，每个班的权重都是二分之一，得到的通过概率是 70%。如果直接从全体学生中随机选一人，两个班的权重分别是 2/12 和 10/12。这是两个不同的问题。

</Notes>

<!-- 课堂提问：请同学先说明自己抽取的是一个班，还是一个人。 -->

---
layout: default
section: 合并计算与练习
notes:
  id: pooled-rate
---

# 合并人数，再计算比例

全体共有 10 人通过、12 人参加，整体通过率为

$$
\frac{1+9}{2+10}=\frac{5}{6}\approx 83.3\%.
$$

练习：再加入 C 班，4 人中有 2 人通过。整体通过率会怎样变化？

<Notes>

分子和分母必须描述同一批人。先分别合计通过人数和参加人数，再把两者相除。也可以用各班人数占总人数的比例，对各班通过率做加权平均。[^rounding]

[^rounding]: 先用原始人数合并，最后才对百分比取近似值。

</Notes>

<Notes audience="teacher">

练习参考答案：加入 C 班后，共有 12 人通过、16 人参加，整体通过率降至 75%。让学生先解释下降的方向，再核对计算。

</Notes>
