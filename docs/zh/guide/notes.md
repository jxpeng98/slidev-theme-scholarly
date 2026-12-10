---
title: 阅读讲义
description: 在 slides.md 中编写课堂内容与补充讲解，预览连续讲义并导出学术 PDF。
---

# 阅读讲义 <Badge type="warning" text="实验性" />

::: warning 实验性功能
阅读讲义仍是实验性功能，不保证稳定。命令、选项和输出可能在任何次版本中调整，分发前请检查生成的文件。
:::

备课时只需编辑 `slides.md`：普通正文用于课堂演示，`<Notes>` 中写课后需要阅读的解释、推导和练习。导出讲义时，两部分会合并为连续文档。推导和答案需要自己撰写，工具负责整理与排版。

| 输出 | 读者看到的内容 |
| --- | --- |
| 幻灯片 | 可交互的演示网站，或由各页最终画面组成的离线 HTML |
| [幻灯片讲义](./handout) | 每张幻灯片配一段讲解，或每张纸打印多张缩略图 |
| 阅读讲义 | 按章节连续阅读的正文、脚注和独立页码，可导出网站或 PDF |

## 写作

阅读内容可写在 `<Notes>` 或 `<HandoutNotes>` 中。已有 `components/Notes` 的项目保留自己的组件，阅读内容使用 `<HandoutNotes>`。Slidev 从每页末尾的 HTML 注释读取演讲者备注；原生备注页和编辑器均可用于备课。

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

- 共享正文同时出现在 Slides 和 Notes 中；`Notes` 在幻灯片中隐藏。
- `audience` 支持字面量 `all`（默认）、`student`、`teacher`。导出不接受动态绑定，避免版本筛选含糊。
- 顶层 `section`、`subsection` 和 `layout: section` 共用于 Slides 与 Notes，后续页面自动继承；章节只需声明一次。Notes 的目录、正文和 PDF 目录沿用章节／子章节编号，附录沿用 A、B 等编号。
- `notes.section` 保留为单页的讲义章节覆盖，优先于 Slides 结构；同名覆盖节必须连续，并在需要归入该节的每页上声明。已有配置无需迁移，覆盖页不再自动显示 Slides 的子章节。
- `notes.id` 是稳定锚点，仅使用以字母开头的字母、数字、下划线、冒号或连字符，并且不能重复或使用保留的 `notes-` 前缀。未指定时采用 `slide-N`；已有 `lessonId` 也兼容。
- `notes.title` 覆盖阅读视图的小节标题；`notes: false` 从 Notes 中排除该页，幻灯片仍然保留。
- `notes.breakBefore: true` 在该页对应的讲义内容前换页。默认连续排版，不按幻灯片强制换页。

章节页可以设置 `notes: false`：不打印这张分隔页，但后续内容仍继承它的章节或子章节。`hideInToc` 控制 Slides 目录，不负责从讲义中删除内容。未声明章节的课件仍按原来的逐页单元组织。

`notes.id` 和来源幻灯片编号保持独立于章节编号。改动章节后，网站构建会重新生成双向链接；讲义章节文件名按输出顺序编号，因此重新分组后应部署整个输出目录。已有显式 `notes.section` 分组的文件名和锚点规则保持不变。

`default` 和 `two-cols` 布局支持正文重排，双栏按左、右顺序阅读。其他布局保留完整幻灯片，再接补充讲解，避免遗漏布局属性产生的图表或文字。自定义布局可注入 `scholarly-notes-reading` 并在阅读模式下输出 `.notes-reading-body`，同时设置 `notes.render: flow`；单独添加这个设置不会自动转换布局。

## 预览、构建和导出

只需分发 PDF 时，直接运行 `notes export`，不必先构建网站，也不用另建讲义项目。备课时用 `notes dev` 同时查看 Slides 和 Notes；需要在线阅读时再用 `notes build`。

项目需要安装 Slidev 和本主题；静态 Notes 构建与 PDF 导出都使用 Playwright Chromium 在构建阶段渲染内容，读者无需安装：

```bash
pnpm add -D @slidev/cli slidev-theme-scholarly playwright-chromium pagedjs
pnpm exec playwright install chromium

pnpm exec scholarly notes dev slides.md
pnpm exec scholarly notes build slides.md
pnpm exec scholarly notes export slides.md
pnpm exec scholarly notes export slides.md --audience teacher --speaker-notes
```

| 命令 | 默认结果 |
| --- | --- |
| `dev` | 本机端口 3030，打开 `/lecture-notes?print=true`；加 `--open` 自动打开浏览器 |
| `build` | `dist/notes-site/`，包含独立的 `slides/` 和静态 `notes/` |
| `build --audience teacher` | `private/notes-site-teacher/` |
| `export` | `dist/notes-student.pdf` |
| `export --audience teacher` | `private/notes-teacher.pdf` |
| `export --audience teacher --speaker-notes` | `private/notes-teacher-speaker-notes.pdf` |

所有命令默认使用学生版。`--audience teacher` 选择讲师版，`--speaker-notes` 在讲师网站或 PDF 中附入演讲者备注，默认名称随之以 `-speaker-notes` 结尾。讲师专属 `Notes` 不需要这个附加参数，并标有“讲师专用”。讲师版默认写入 `private/`，请勿提交到 Git 或随网站部署；课程模板已将其忽略。

`build` 只替换同一版次的旧构建。输出目录中已有另一版次的网站时，命令会停止，请改用其他 `--output`。

```bash
pnpm exec scholarly notes dev slides.md --port 3031
pnpm exec scholarly notes build slides.md --base /course/ --output dist/course-notes
pnpm exec scholarly notes export slides.md --paper letter --output teaching/notes.pdf
```

开发预览的 Hash 路由使用 `/?print=true#/lecture-notes`。发布目录结构如下：

```text
dist/notes-site/
  index.html                 → slides/
  slides/index.html          演示入口，地址为 slides/#/1
  notes/index.html           第一章
  notes/section-2.html       第二章，其余章节依次编号
  notes/print.html           完整讲义，用于打印全文
```

构建时，Slidev 先渲染讲义，再将结果保存为 HTML/CSS。读者每次只加载当前章节，不必加载 Vue、Slidev 或全部幻灯片。少量内联脚本负责打印和幻灯片缩放；禁用 JavaScript 后，普通正文和章节链接仍然可用。

Slides 在编译前移除全部 `<Notes>` 内容，并排除讲义阅读页面。联合发布时采用 Slidev 自带的 Hash 路由，避免静态服务器对子目录路由的额外配置；不改写源文件的路由设置。子路径部署保留 `--base` 前缀。通过 HTTP 访问构建目录，不能直接用 `file://` 运行 Slides。

开发预览的阅读讲义位于 `/lecture-notes`。发布后阅读讲义位于 `notes/`，演示网站位于同级的 `slides/`。在演示网站内，Slidev 原生演讲者视图使用 `/presenter/1`，演讲者备注使用 `/notes`。

网站可以在 Slides 和对应的 Notes 内容之间跳转。PDF 则用“幻灯片 N”标明来源，不保留临时服务器地址；文档内部链接和外部文献链接仍可使用。

核对两份 PDF 时，请区分三种页码：

| 页码 | 含义 |
| --- | --- |
| Notes 中的“幻灯片 N” | Slides PDF 的实际第 N 页，包含封面和章节分隔页 |
| Slides 页脚 | 主题的内容页计数；正文与附录可以分别编号 |
| Notes 目录及页脚 | 讲义排版后的实际页码；学生版与讲师版分别计算 |

增加讲解或答案后，讲义页码可能变化，但来源幻灯片编号和 `notes.id` 不随分页变化。

VS Code 的 **Scholarly CLI Actions** 菜单提供预览讲义、构建讲义网站和导出讲义 PDF。它调用项目中已安装的 `scholarly`，不会为此下载另一个版本。它先保存 Markdown，再依次询问版次、是否附入演讲者备注和输出位置；建议的位置与命令行默认值相同。

## 打印

`notes export` 默认使用 A4，传入 `--paper letter` 可改用 Letter。导出阅读讲义 PDF 需要安装可选依赖 `pagedjs`。目录指向实际印刷页，页眉随章节变化，Markdown 脚注排在页底。“幻灯片 N”指原始幻灯片的物理页码。增删讲解或讲师答案可能改变讲义分页，来源页码保持稳定。

### 分发前检查内容

学生版在编译前移除讲师专属 `<Notes>` 块，并排除演讲者备注。修改网址参数不能显示这些已被移除的内容。请把答案放在 `<Notes audience="teacher">` 中：写入普通正文、自定义组件或 `public/` 文件的内容不受这项筛选保护，仍可能发布。

普通 `slidev build` 只生成演示网站，并移除全部 Notes 块。它不生成讲义网站；是否发布原生演讲者备注，仍由 Slidev 的 `--without-notes` 选项决定。

不同机器的字体可能影响分页。需要一致的版式时，请随项目提供允许分发的字体，并确保导出时能访问外部字体和图片。

静态 Notes 保留文字、公式、图片、SVG 和可读取的 Canvas 快照，不运行 Vue 交互。iframe、音视频和表单控件需要替换为静态内容，否则构建会报错；点击后才出现的内容也应写成直接可读的讲解。自定义组件可能需要单独适配。

`examples/unified-course/` 提供完整课程示例：18 张 Slides、11 个讲义单元，包含章节、子章节、附录，以及学生版和讲师版的导出命令与页码核对表。`examples/academic-notes/slides.md` 另有 13 张幻灯片、7 个讲义分区，适合检查双栏、公式、定理与跨页表格。

## 单窗口授课与学生 HTML

有配套讲义时，默认页脚提供当前阅读单元的链接。设置 `themeConfig.presentationControls: true` 可启用教学控制栏。学生版和讲师版分别链接到对应讲义，“返回幻灯片”会在同一标签页恢复页码和动画步骤。

```sh
# 授课：同一份 slides.md，默认学生讲义
scholarly notes dev slides.md
# 网站：入口打开 Slides，按需切换到静态 Notes
scholarly notes build slides.md
# 分发给学生：一个 HTML 文件，双击即可离线打开
scholarly export slides.md --format html --output slides.html
```

**单文件 HTML 是离线阅读版**：每页以最终画面的高清图片保存，附可展开的文本版本，支持翻页、目录、全屏和打印。不包含 Notes、教师答案或原生演讲者备注，也不依赖外部字体和图片。截图文字不能直接选中，需使用“文本版本”；公式的纯文本不能提供完整的数学无障碍阅读支持。文件体积随页数与图像复杂度增长。

离线版不会运行动画、Vue 交互或幻灯片中的链接；视频、音频、iframe 和表单控件需要静态替代，否则导出报错。需要这些交互时用 `scholarly build` 发布普通网站。作者导出需要项目安装 `@slidev/cli`、`playwright-chromium` 和 Chromium，学生打开 HTML 不需要安装工具。

VS Code 的 Scholarly CLI 操作菜单新增“导出学生 HTML”。完整三页示例位于 `examples/classroom/slides.md`。
