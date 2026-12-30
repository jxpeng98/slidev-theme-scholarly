---
title: 阅读讲义
description: 在同一份 Markdown 中编写幻灯片和阅读讲解，再预览、构建和导出阅读讲义。
---

# 阅读讲义 <Badge type="warning" text="实验性" />

::: warning 实验性功能
阅读讲义仍是实验性功能，不保证稳定。命令、选项和输出可能在任何次版本中调整，分发前请检查生成的文件。
:::

阅读讲义是用演示所用的同一份 `slides.md` 生成的连续阅读文档。课堂内容照常写在幻灯片正文中，较长的解释、推导和练习写在 `<Notes>` 中；导出时，两部分会合并为一份文档。推导和答案需要自己撰写，工具负责整理与排版。

| 输出 | 读者看到的内容 |
| --- | --- |
| 幻灯片 | 可交互的演示网站，或由各页最终画面组成的离线 HTML |
| [幻灯片讲义](./handout) | 每张幻灯片配一段讲解，或每张纸打印多张缩略图 |
| 阅读讲义 | 按章节连续阅读的正文、脚注和独立页码，可导出网站或 PDF |

## 编写

阅读内容写在 `<Notes>` 中。`<HandoutNotes>` 是同一个组件，两种名称都可以使用。如果演示项目有自己的 `components/Notes` 组件，`<Notes>` 会渲染该组件，此时请用 `<HandoutNotes>` 编写阅读讲义。

阅读内容不会变成演讲者备注。Slidev 从每页末尾的 HTML 注释读取演讲者备注，原生 `/notes` 页面照常可用。在本地编写时，可以用 Slidev 原生的 `/notes-edit` 页面编辑演讲者备注。

```markdown
---
theme: scholarly
layout: default
title: 最小二乘法
lang: zh-CN
author: 课程作者
conference: 统计学习 · 第一讲
fonts:
  provider: none
themeConfig:
  colorTheme: oxford-burgundy
  notes:
    subtitle: 从误差到线性模型
    introduction: 本讲需要微积分与基础线性代数。
    conclusion: 请结合假设解释计算结果。
section: 平方损失与均值
subsection: 常数预测
notes:
  id: mean
---

# 为什么是平均值

使平方损失最小的常数是样本均值。

<Notes>

### 完整解释

这里写需要课后阅读的推导、例题和练习。

</Notes>

<Notes audience="teacher">

### 参考解答

这里写仅供讲师使用的答案。

</Notes>

<!-- 这里是 Slidev 演讲者备注。 -->
```

普通正文同时出现在幻灯片和讲义中，`Notes` 块在幻灯片上隐藏。讲义在编译前按版次筛选源文件，因此 `audience` 只能写字面量 `all`（默认）、`student` 或 `teacher`，不接受动态绑定。

| Frontmatter | 作用 |
| --- | --- |
| `section`、`subsection`、`layout: section` | 幻灯片与讲义共用的章节结构，后续页面自动继承，每个章节边界只需声明一次 |
| `notes.section` | 仅用于讲义的章节，覆盖该页的共用结构。需在该章节的每一页上重复声明，且这些页面必须连续；该页不显示继承的子章节 |
| `notes.id` | 稳定锚点；未设置时，有 `lessonId` 则采用 `lessonId`，否则采用 `slide-N` |
| `notes.title` | 覆盖阅读单元的标题 |
| `notes: false` | 只从讲义中排除该页，幻灯片仍然保留 |
| `notes.breakBefore: true` | 在该单元前换页；默认连续排版，不按幻灯片换页 |

ID 不能重复，须以字母开头，只能包含字母、数字、下划线、冒号或连字符；`notes-` 是保留前缀。

讲义的目录、标题和 PDF 目录沿用共用的章节／子章节编号，附录沿用 A、B 等编号。设置了 `notes: false` 的章节分隔页，仍会为后续页面建立章节或子章节。`hideInToc` 只控制幻灯片目录，不决定讲义收录哪些内容。未声明章节的课件按幻灯片逐页组织讲义。

`default` 和 `two-cols` 布局会重排为连续正文，双栏按先左后右的顺序阅读。其他布局保留完整幻灯片，后接补充讲解，以免遗漏由布局属性生成的内容。要让自定义布局重排，请让它注入 `scholarly-notes-reading`、在阅读模式下输出 `.notes-reading-body`，并设置 `notes.render: flow`。只添加这个设置不会转换布局。

完整示例见 `examples/unified-course/`：一门包含 18 张幻灯片、11 个阅读单元的课程，含章节、子章节和附录，其 README 提供学生版和讲师版的导出命令以及页码对照表。`examples/academic-notes/slides.md` 是一份 13 张幻灯片、7 个分区的中文讲义，适合检查双栏、公式、定理与跨页表格。

## 预览、构建和导出

只需分发 PDF 时，直接运行 `notes export`，不必先构建网站，也不用另建讲义项目。备课时用 `notes dev` 同时预览幻灯片和讲义；需要在线阅读版时再用 `notes build`。

项目需要安装 Slidev、本主题和 Playwright Chromium；导出 PDF 还需要 `pagedjs`；使用 Slidev 54 时，公式需要 `@slidev/addon-katex`。网站构建和 PDF 导出只在构建阶段使用 Chromium，读者无需安装：

```bash
pnpm add -D @slidev/cli @slidev/addon-katex slidev-theme-scholarly playwright-chromium pagedjs
pnpm exec playwright install chromium

pnpm exec scholarly notes dev slides.md
pnpm exec scholarly notes build slides.md
pnpm exec scholarly notes export slides.md
pnpm exec scholarly notes export slides.md --audience teacher --speaker-notes
```

| 命令 | 默认结果 |
| --- | --- |
| `dev` | 端口 3030；阅读页面为 `/lecture-notes?print=true`，Hash 路由下为 `/?print=true#/lecture-notes`。加 `--open` 可在浏览器中打开预览 |
| `build` | `dist/notes-site/`，包含独立的 `slides/` 和静态 `notes/` |
| `build --audience teacher` | `private/notes-site-teacher/` |
| `export` | `dist/notes-student.pdf` |
| `export --audience teacher` | `private/notes-teacher.pdf` |
| `export --audience teacher --speaker-notes` | `private/notes-teacher-speaker-notes.pdf` |

所有命令默认使用学生版。`--audience teacher` 选择讲师版，`--speaker-notes` 在讲师版网站或 PDF 中附入演讲者备注，默认名称随之以 `-speaker-notes` 结尾。讲师专用的 `Notes` 不需要这个参数，并标有“讲师专用”。讲师版默认写入 `private/`，请勿把该目录提交到 Git 或随网站部署；课程模板已将其忽略。

其他选项可以设置预览端口、基础路径、输出位置和纸张：

```bash
pnpm exec scholarly notes dev slides.md --port 3031
pnpm exec scholarly notes build slides.md --base /course/ --output dist/course-notes
pnpm exec scholarly notes export slides.md --paper letter --output teaching/notes.pdf
```

`build` 只替换同一版次的旧构建。如果输出目录中是另一版次的网站，或有并非由 `notes build` 生成的文件，命令会停止，请改用其他 `--output`。

在 VS Code 中，CLI 操作菜单（`Slidev Scholarly: 打开 CLI 操作`）提供**预览阅读讲义**、**构建阅读讲义网站**和**导出阅读讲义 PDF**。这些操作调用项目中已安装的 `scholarly`，不会另外下载其他版本。每项操作会先保存当前 Markdown，再询问幻灯片文件和版次；讲师版网站或 PDF 还会询问是否附入演讲者备注。构建和导出最后询问输出位置，建议的位置与命令行默认值相同。

## 发布网站

`notes build` 会把演示和阅读页面写入同一个目录：

```text
dist/notes-site/
  index.html                 → slides/
  slides/index.html          演示入口，地址为 slides/#/1
  notes/index.html           第一章
  notes/section-2.html       第二章，其余章节依次编号
  notes/print.html           完整讲义，用于打印全文
```

构建时，Slidev 先渲染讲义，再将结果保存为 HTML/CSS。读者每次只加载当前章节，不必加载 Vue、Slidev 或全部幻灯片。少量内联脚本负责打印和幻灯片缩放；禁用 JavaScript 后，普通正文和章节链接仍然可用。

`slides/` 中的演示在编译前移除全部 Notes 块，也不包含阅读页面。它采用 Slidev 自带的 Hash 路由，普通静态服务器无需为子目录配置额外的路由规则；源文件中的路由设置保持不变。`--base` 同时作用于两个目录。请通过 HTTP 访问构建目录，演示不能直接用 `file://` 运行。Slidev 的演讲者视图（`/presenter/1`）和演讲者备注页（`/notes`）属于演示部分。

网站可以在每张幻灯片和对应的阅读单元之间来回跳转。章节文件按输出顺序编号，因此重新分组章节后，应重新部署整个目录。阅读单元 ID 和来源幻灯片编号与章节编号无关，每次构建都会重新生成幻灯片与讲义之间的链接。

## 打印

`notes export` 默认使用 A4，传入 `--paper letter` 可改用 Letter。PDF 包含标有印刷页码的目录、随章节变化的页眉，以及排在页底的 Markdown 脚注。每个阅读单元用“幻灯片 N”标明来源，不保留临时服务器地址；文档内部链接和外部文献链接仍可使用。

核对讲义 PDF 与幻灯片 PDF 时，请区分三种页码：

| 页码 | 含义 |
| --- | --- |
| 讲义中的“幻灯片 N” | 幻灯片 PDF 的实际第 N 页，包含封面和章节分隔页 |
| 幻灯片页脚 | 主题的内容页计数；正文与附录可以分别编号 |
| 讲义目录及页脚 | 讲义排版后的实际页码；学生版与讲师版分别计算 |

增加讲解或答案后，部分内容可能移到讲义的其他页，但来源幻灯片编号和 `notes.id` 不变。

字体会影响分页。需要在不同机器上得到一致的版式时，请随项目提供允许分发的字体，并确保导出时能访问外部字体和图片。

## 分发前检查内容

学生版在编译前移除讲师专用的 `<Notes>` 块，并排除演讲者备注，因此修改网址参数也无法显示这些内容。请把答案放在 `<Notes audience="teacher">` 中：写入普通正文、自定义组件或 `public/` 文件的内容不受这项筛选保护，仍可能被发布。

普通 `slidev build` 只生成演示网站，并移除全部 Notes 块。是否发布 Slidev 原生的演讲者备注，由 Slidev 的 `--without-notes` 选项决定。

阅读讲义保留文字、公式、图片、SVG 和可读取的 Canvas 快照，但不运行 Vue 交互。构建或导出前，请把 iframe、音视频和表单控件替换为静态内容，否则命令会报错。点击后才出现的内容，应改写成可直接阅读的讲解。自定义组件可能需要单独适配。

## 单窗口授课与学生 HTML

有可用的阅读讲义时，默认页脚会链接到当前幻灯片对应的阅读单元。设置 `themeConfig.presentationControls: true` 可改用教学控制栏。学生版和讲师版分别链接到各自的讲义。从教学控制栏打开讲义后，“返回幻灯片”会在同一标签页回到原来的页码和动画步骤。

```sh
# 授课：同一份 slides.md，默认学生讲义
scholarly notes dev slides.md
# 网站：入口打开 Slides，按需切换到静态 Notes
scholarly notes build slides.md
# 分发给学生：一个 HTML 文件，双击即可离线打开
scholarly export slides.md --format html --output slides.html
```

单文件 HTML 是离线阅读版：每页以最终画面的高清图片保存，附可展开的文本版本，支持翻页、目录、全屏和打印。它不包含 Notes、讲师答案或演讲者备注，也不依赖外部字体和图片。图片中的文字不能直接选中，读者可以使用“文本版本”；其中公式的纯文本不能提供完整的数学无障碍阅读支持。文件体积随页数与图像复杂度增长。

离线版不会运行动画、Vue 交互或幻灯片图片中的链接；视频、音频、iframe 和表单控件需要静态替代，否则导出会报错。需要这些交互时，用 `scholarly build` 发布普通网站。作者导出需要在项目中安装 `@slidev/cli`、`playwright-chromium` 和 Chromium，学生只需浏览器。

在 VS Code 中，CLI 操作菜单也提供“导出学生 HTML”。完整三页示例位于 `examples/classroom/slides.md`。
