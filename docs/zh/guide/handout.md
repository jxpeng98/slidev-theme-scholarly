---
title: 幻灯片讲义
description: 从同一份 Markdown 导出学生版、讲师版和紧凑版幻灯片讲义。
---

# 幻灯片讲义 <Badge type="warning" text="实验性" />

::: warning 实验性功能
幻灯片讲义仍是实验性功能，不保证稳定。命令、选项和输出可能在任何次版本中调整，分发前请检查生成的文件。
:::

幻灯片讲义把每张幻灯片放大打印，并在下方排入你为它编写的讲解；也可以用紧凑布局在一张纸上打印多张幻灯片。它适合制作纸质材料：为学生配上阅读讲解和笔记空间，为讲师附上演讲者备注，或打印紧凑的缩略图。公开的讲解、推导和练习与幻灯片写在一起，私有的授课提示也保存在同一份 Markdown 中。命令在本地生成文字可选中的 PDF，不修改源文件。

如果想把同一份幻灯片和讲解排成连续阅读的文档，请使用[阅读讲义](./notes)。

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

学生版保存为 `slides-handout-student.pdf`。讲师版保存在 `private/`：普通讲师版为 `slides-handout-teacher.pdf`，含演讲者备注的为 `slides-handout-teacher-speaker-notes.pdf`。请勿把 `private/` 提交到 Git 或随网站部署；课程模板已将其忽略。

需要在演示项目中安装 `@slidev/cli` 和 `playwright-chromium`，并运行 `pnpm exec playwright install chromium`。导出讲义不需要 `@slidev/export`。

- **学生版**：每张幻灯片下方排入 `Notes` 中的公开正文，再留出三行笔记空间；不包含演讲者备注。
- **讲师版**：还包含讲师专用的阅读内容，每段都标有“讲师专用”。加上 `--speaker-notes` 才会附入 Slidev 页尾 HTML 注释中的演讲者备注，页眉随之显示“讲师版 · 含演讲者备注”。讲师版只支持 `notes` 布局。
- **紧凑布局**：只打印幻灯片，不包含任何讲解或备注。

在 `notes` 布局中，每张幻灯片开始一个新的阅读单元，较长的正文会自动续页。

演讲者备注写在幻灯片末尾的 HTML 注释中：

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

学生 PDF 不包含这些备注，但源 Markdown 和开发服务器仍包含全部作者内容。选择讲义版本不能代替对源文件和托管站点的访问控制。

## 编写与幻灯片配套的讲解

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

Slidev 会像编译幻灯片一样编译 `Notes` 中的内容，因此 Markdown、数学公式、图片、普通表格和 `ScholarlyRef` 交叉引用都可以使用。导出讲义时，这些内容排在对应幻灯片下方，不受幻灯片画布高度限制。普通演示、普通 PDF 和紧凑讲义都不显示这些内容。

`<HandoutNotes>` 与 `<Notes>` 是同一个组件。如果项目已有自己的 `components/Notes`，`<Notes>` 会渲染该组件，此时请用 `<HandoutNotes>` 编写讲解。两种名称都不替代 Slidev 页尾 HTML 注释形式的演讲者备注，也不影响 Slidev 原生的 `/notes` 页面。

自动编号的对象应写在幻灯片中，在讲解里用 `<ScholarlyRef target="..." />` 引用。讲解中的定理和公式组件不会自动编号，也不会注册新的引用目标，因此不会改变演示中的编号；需要标签时，可以手动设置 `number` 或 `reference`。`Notes` 不要嵌套。

每张幻灯片按最终动画步骤打印。需要为动画提供静态说明时，使用 `<RenderWhen context="print">`。

建议先写每页的一个核心论点，再补一至三段解释、必要的推导和一道练习，最后写讲师的时间分配、提问和答案。讲解正文需要你自己撰写，工具不会把要点自动扩写成讲解。

`examples/example-handout-notes.md` 是一份中文示例，包含讲解、公式引用、练习和只在讲师版显示的答案。讲解需与幻灯片写在同一文件中，不支持通过 ID 关联的独立 `notes.md` 文件。

## 排除页面与保留编号

```yaml
handout: false
```

该页仍保留在演示中，但讲义会跳过它。`--range` 使用排除之前的原始物理页码；如果没有剩余页面，命令会报错，且不写入 PDF。

讲义保留原始的正文和附录页码，以及学术对象的编号。每张幻灯片旁的编号就是它的物理页码。排除页面不会触发重新编号，因此讲义与演示的引用保持一致；指向被排除页面的链接在该 PDF 中无法跳转。

## 预览与打印

运行 `pnpm exec scholarly dev slides.md`，访问 `/handout?print=true`。可通过 URL 选择 `audience=teacher`、`layout=compact`、`perPage=6`、`paper=letter` 和 `range=1,3-5`，例如：

```text
http://localhost:3030/handout?print=true&audience=teacher&paper=a4
```

Hash 路由使用 `/?print=true&audience=teacher#handout`。预览包含演讲者备注的讲师版时，在打印地址中加入 `audience=teacher&speakerNotes=true`。

页面上的打印按钮会调用浏览器打印。请选择对应纸张和 100% 缩放，关闭浏览器页眉页脚，并启用背景图形。CLI 会自动设置这些输出参数。

讲义保留幻灯片配色和固定布局，纸张与讲解区域使用白底。内容溢出时会给出提示。图表或异步加载的内容需要更多时间时，可使用 `--wait 1000` 增加等待，或用 `--timeout 60000` 延长超时。视频和网页交互不会变成可操作的 PDF 内容。

讲义页面跟随 Slidev 的打印页面：只在打印功能可用时提供，并使用相同的密码保护。演示的静态构建不包含此页面。

完整示例见 `examples/example-handout.md`；运行 `pnpm exec scholarly handout --help` 可查看全部选项。
