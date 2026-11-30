---
title: 幻灯片讲义
description: 从同一份 Markdown 生成 slides、公开配套说明与讲师版幻灯片讲义。
---

# 幻灯片讲义

讲义将一张较大的幻灯片与下方的配套正文组成一个阅读单元。公开的讲解、推导和练习与 slides 放在同一份 Markdown 中，讲师提示另行保留。命令在本地生成可选择文字的 PDF，不修改源文件。

如果想把同一份幻灯片的正文与补充讲解排成连续的课程 PDF，使用[阅读讲义](./notes)。

## 学生版与讲师版

```bash
# 默认学生版：A4，大幻灯片、配套说明与三行笔记空间
pnpm exec scholarly handout slides.md

# 讲师版，并附入演讲者备注
pnpm exec scholarly handout slides.md --audience teacher --speaker-notes

# 紧凑打印：每页 2、4 或 6 张，默认 4 张
pnpm exec scholarly handout slides.md --layout compact --per-page 4

# Letter 纸张、指定物理页范围和输出文件
pnpm exec scholarly handout slides.md --paper letter --range 1,3-8 --output teaching/notes.pdf
```

默认文件名为 `slides-handout-student.pdf` 或 `slides-handout-teacher.pdf`。与普通导出相同，需要项目中安装 `@slidev/cli` 和 `playwright-chromium`，并运行 `pnpm exec playwright install chromium`。

学生版显示 `Notes` 中的公开正文，不渲染演讲者备注。讲师版还包含标记为讲师专用的正文。加上 `--speaker-notes` 才会附入 Slidev 页尾 HTML 注释中的演讲者备注。紧凑版省略所有 notes，讲师版只支持 `notes` 布局。每张幻灯片开始一个新的阅读单元，长正文会自然续页。

```markdown
---
layout: default
---
# 讨论问题

为什么这个假设是必要的？

<!--
先让学生独立思考两分钟，再讨论反例。

**讲师提示：** 从边界情况开始。
-->
```

学生 PDF 不包含这些备注；源 Markdown 和开发服务器仍然包含作者内容。讲义版本选择不替代源文件或托管站点的访问控制。

## 如何编写与 slides 配套的 notes

推荐按三层编写同一页：**演示要点 → 公开讲义正文 → 私有讲授提示**。

```markdown
---
layout: default
---
# 为什么使用平方误差？

- 正负误差不会抵消。
- 大误差受到更高惩罚。

<Notes>

## 配套说明

误差 $-2$ 与 $2$ 相加为零，但平方和为 $8$。
这解释了为什么不能只用误差之和评价预测。

### 思考题

误差加倍后，对平方误差的贡献变为多少倍？

</Notes>

<!--
讲师答案：四倍。让学生先独立计算，再讨论对异常值的敏感性。
-->
```

`Notes` 里的 Markdown、数学、图片、普通表格及 `ScholarlyRef` 交叉引用沿用 Slidev 的编译能力，导出时放到对应幻灯片下方，不受幻灯片画布高度限制。普通演示、普通 PDF 和紧凑讲义都不会显示此内容。

旧名称 `<HandoutNotes>` 保持兼容，行为相同。两种名称都不替代 Slidev 页尾 HTML 注释形式的演讲者备注，也不覆盖原生 `/notes` 页面。

自动编号对象继续写在 slides 中，在 notes 里用 `<ScholarlyRef target="..." />` 引用。notes 内的定理、公式组件不会自动编号或注册新引用目标，避免改变演示编号；需要独立标签时可手写 `number` 或 `reference`。`Notes` 不要嵌套。

建议先写每页的一个核心论点，再补一至三段解释、必要推导和一道练习，最后写讲师的时间分配、提问和答案。讲义正文是你编写的内容，工具不会自动把 bullet points 扩写成讲解。

可直接从 `examples/example-handout-notes.md` 开始，该示例包含中文讲解、公式引用、练习和只在讲师版显示的答案。当前提供同文件编写；独立 `notes.md` 的 ID 关联尚未实现。

## 逐步显示与补充内容

讲义使用 Slidev 原生的最终点击状态，每张幻灯片只出现一次。`v-click`、`v-clicks` 列表会展开；`v-click.hide`、替换型动画及依赖点击位置的自定义组件保留最终状态，不会把所有历史画面叠在一起。

需要解释动画过程时，可使用原生打印替代内容：

```vue
<RenderWhen context="print">

静态说明：第一步提出假设，第二步建立界，最后讨论等号条件。

<template #fallback>

<v-clicks>

- 提出假设
- 建立界
- 讨论等号条件

</v-clicks>

</template>
</RenderWhen>
```

这里的 `print` 也适用于普通 PDF 导出。较长的配套推导可直接写进 `Notes`，并随讲义正文续页。原有幻灯片仍保持固定画布，不会自动重排成长文。

## 排除页面与保留编号

```yaml
handout: false
```

该页仍保留在演示中，讲义会跳过它。`--range` 始终使用原始物理页码，再应用排除规则；如果结果为空，命令报错且不写入 PDF。

讲义保留原始正文／附录页码与学术对象编号；缩略图旁的“幻灯片 5”表示物理第 5 页。排除页面不会重新编号，避免讲义与演示的引用不一致。指向被排除页面的链接无法在该 PDF 中跳转。

## 预览与打印

运行 `pnpm exec scholarly dev slides.md`，访问 `/handout?print=true`。可通过 URL 选择 `audience=teacher`、`layout=compact`、`perPage=6`、`paper=letter` 和 `range=1,3-5`，例如：

```text
http://localhost:3030/handout?print=true&audience=teacher&paper=a4
```

Hash 路由使用 `/?print=true&audience=teacher#handout`。页面的打印按钮可调用浏览器打印；选择对应纸张、100% 缩放、关闭浏览器页眉页脚并启用背景图形。CLI 会自动设置这些输出参数。

讲义路由复用 Slidev 打印路由的可用性与密码保护。静态站点只有在 Slidev 启用打印功能时才提供此路由。

当前保留幻灯片配色和固定布局，纸张与备注使用白底。内容溢出会给出提示；图表或异步内容可使用 `--wait 1000` 增加等待，`--timeout 60000` 调整超时。视频、网页交互不会变为可操作的 PDF 内容。

完整示例：`examples/example-handout.md`。运行 `pnpm exec scholarly handout --help` 查看全部选项。
