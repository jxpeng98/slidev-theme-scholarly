---
title: 从 Slides 生成 Notes
description: 在 slides.md 中编写课堂内容与补充讲解，预览连续讲义并导出学术 PDF。
---

# 从 Slides 生成 Notes

备课时只需编辑 `slides.md`：普通正文用于课堂演示，`<Notes>` 中写课后需要阅读的解释、推导和练习。导出讲义时，两部分会合并为连续文档。推导和答案需要自己撰写，工具负责整理与排版。

[Handout](./handout) 保留幻灯片作为课堂打印材料；Notes 提供按章节阅读的正文和自然分页的 PDF。

`<Notes>` 与原来的 `<HandoutNotes>` 等价，两种写法都可以用。Slidev 的页尾注释 `<!-- 演讲者备注 -->` 仍用于演讲者备注，原生 `/notes` 页面也保留。备课预览中的讲义页面是 `/lecture-notes`；讲义内容不会写入演讲者备注。

使用本主题时，请不要再在项目的 `components/` 中定义同名 `Notes.vue`；若项目已有其他用途的同名组件，可以继续使用 `<HandoutNotes>`。

## 写作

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

项目需要安装 Slidev 和本主题；静态 Notes 构建与 PDF 导出都使用 Playwright Chromium 在构建阶段渲染内容：

```bash
pnpm add -D @slidev/cli slidev-theme-scholarly playwright-chromium
pnpm exec playwright install chromium

pnpm exec scholarly notes dev slides.md
pnpm exec scholarly notes build slides.md
pnpm exec scholarly notes export slides.md
pnpm exec scholarly notes export slides.md --audience teacher --speaker-notes
```

| 命令 | 默认结果 |
| --- | --- |
| `dev` | 本机端口 3030，打开 `/lecture-notes?print=true` |
| `build` | `dist/notes-site/`，包含独立的 `slides/` 和静态 `notes/` |
| `export` | `dist/notes-student.pdf` |
| `export --audience teacher` | `dist/notes-teacher.pdf` |

所有命令默认使用学生版。`--audience teacher` 选择讲师版，`--speaker-notes` 在讲师网站或 PDF 中附入演讲者备注。讲师专属 `Notes` 不需要这个附加参数。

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

网站的阅读地址由旧版 `/lecture-notes` 改为 `/notes/`；旧的已发布链接需要更新。开发预览继续使用 `/lecture-notes`。发布包中 Slidev 原生备注页位于 `/slides/#/notes`，与静态 `/notes/` 讲义目录各自独立。

网站可以在 Slides 和对应的 Notes 内容之间跳转。PDF 则用“幻灯片 N”标明来源，不保留临时服务器地址；文档内部链接和外部文献链接仍可使用。

核对两份 PDF 时，请区分三种页码：

| 页码 | 含义 |
| --- | --- |
| Notes 中的“幻灯片 N” | Slides PDF 的实际第 N 页，包含封面和章节分隔页 |
| Slides 页脚 | 主题的内容页计数；正文与附录可以分别编号 |
| Notes 目录及页脚 | 讲义排版后的实际页码；学生版与讲师版分别计算 |

增加讲解或答案后，讲义页码可能变化，但来源幻灯片编号和 `notes.id` 不随分页变化。

VS Code 的 **Scholarly CLI Actions** 菜单提供预览讲义、构建讲义网站和导出讲义 PDF。它调用项目中已安装的 `scholarly`，不会为此下载另一个版本。先保存 Markdown，再选择版本与输出文件。

## 学术排版与导出检查

默认导出 A4 竖版，也支持 Letter。两版正文均为 11 pt：学生版行高为 1.45，讲师版为 1.4，并略微收紧段落、公式和表格间距，为答案和讲授提示留出空间。页边距为左右 20 mm、上 18 mm、下 20 mm。

纸面保持白底，正文与脚注保持深色；标题、链接、高亮和分隔线采用 Slides 的主题强调色，字体沿用主题配置。导出的 PDF 包含带页码的目录、章节页眉、标注版本与页码的页脚、页底脚注和章节书签，文字可以选择，链接可以点击。

CLI 的 `notes export slides.md` 先用 Paged.js 分页，再由 Chromium 生成 PDF。分页程序仅在作者导出时加载，Slides 与静态 Notes 网站不包含它。标题、导言、紧凑目录和正文连续排版，不再为封面或目录强制另起一页。目录对应章节首次出现的实际 PDF 页码。章节页眉采用页面开头所在章节；长标题最多显示两行，完整标题保留在目录与正文。

短目录按章节分组排成双栏；较长目录自动回到可跨页的单栏。标题尽量与后文连排，公式、表格和定理前的引导段尽量与主体排在同一页，避免独留在页底；短表格和短定理保持完整，超过一页的内容仍可跨页，长表格续页重复表头。PDF 单独收紧段间、公式和表格的留白，不改 Slides 或网页阅读样式。通常无需手动插入分页；`notes.breakBefore: true` 仍可用于明确的教学分界。重排后 Notes 页码会变化，目录自动更新，来源幻灯片编号与单元锚点保持不变。

强调色来自 `themeConfig.colorTheme` 或 `themeColors.primary`；字体来自 `themeConfig.fontTheme`。例如，在首页 frontmatter 中配置蓝色主题强调色：

```yaml
themeColors:
  primary: '#173e68'
themeConfig:
  fontTheme: classic
```

打印时，文档标题、章节标题、小节标题、正文各级标题和链接使用主题色；分隔线与文字标记使用较浅的同色系。正文、公式和脚注保持深色，纸张及页边区始终为白色。Slides 的背景色或深色模式不会铺满讲义纸面。保留原始幻灯片版式的区域仍显示该页自身样式。

在共享正文或 `<Notes>` 内使用 Markdown 脚注即可，无需新组件：

```markdown
<Notes>

这里给出完整解释。[^assumption]

[^assumption]: 这里补充定义、假设或文献说明。

</Notes>
```

重排正文、补充讲解及讲师备注中的脚注会移到引用页底，采用全文连续编号；同一张幻灯片中多次引用同一脚注时，只排一次定义，后续引用链接到该定义；不同幻灯片可以复用局部脚注名称。讲师专用块中的脚注只进入讲师版。保留原始幻灯片画面的布局，其画面内部脚注也保留原位；画面下方的补充讲解仍使用页底脚注。

长脚注可以续页；如果脚注超出可排区域或分页超时，导出报错并保留旧 PDF，请将长篇解释移到 Notes 正文。网页“打印全文”和开发预览的浏览器打印仍采用基础连续打印，不提供这套自动目录与页底脚注；正式学术 PDF 请使用 CLI 或 VS Code 的“导出讲义 PDF”。

长推导可以跨页，段落会尽量避免只留一行在页首或页尾。过宽的公式需要在源文件中用 `aligned` 等数学环境安排换行。

构建和导出使用同一个阅读组件，等待字体、图片和章节加载完成后，再检查内容是否超出打印宽度。资源缺失、页面报错或内容过宽时，操作会停止，并尽可能指出对应的幻灯片。只有成功生成后才会替换目标 PDF；失败时保留旧文件。网站构建也只会替换本工具标记过的输出目录。

网页中的“打印全文”打开完整的 `print.html`。需要带目录页码、页眉和脚注的分发文件时，请使用 CLI 导出。

### 分发前检查内容

学生版在编译前移除讲师专属 `<Notes>` 块，并排除演讲者备注。修改网址参数不能显示这些已被移除的内容。请把答案放在 `<Notes audience="teacher">` 中：写入普通正文、自定义组件或 `public/` 文件的内容不受这项筛选保护，仍可能发布。

普通 `slidev build` 只生成演示网站，并移除全部 Notes 块。它不生成讲义网站；是否发布原生演讲者备注，仍由 Slidev 的 `--without-notes` 选项决定。

不同机器的字体可能影响分页。需要一致的版式时，请随项目提供允许分发的字体，并确保导出时能访问外部字体和图片。

静态 Notes 保留文字、公式、图片、SVG 和可读取的 Canvas 快照，不运行 Vue 交互。iframe、音视频和表单控件需要替换为静态内容，否则构建会报错；点击后才出现的内容也应写成直接可读的讲解。自定义组件可能需要单独适配。

`examples/unified-course/` 提供完整课程示例：18 张 Slides、11 个讲义单元，包含章节、子章节、附录，以及学生版和讲师版的导出命令与页码核对表。`examples/academic-notes/slides.md` 另有 13 张幻灯片、7 个讲义分区，适合检查双栏、公式、定理与跨页表格。

## 旧版独立 Notes

显式传入一个包含 `index.md` 的目录时，命令保留原来的 VitePress 工作流，例如 `scholarly notes export examples/course/notes`。它仍使用 `defineNotesConfig` 和 `slidev-theme-scholarly/notes/theme`。新课程优先使用上面的 `slides.md` 同源流程；现有独立文档不会被自动迁移或改写。

## 单窗口授课与学生 HTML

默认在浏览器底部显示一条固定大小的控制栏：上一步、页码、下一步、目录、讲义、全屏和更多。翻页仍使用 Slidev 的原生点击步骤；“更多”展开原生工具栏，演讲者模式只是可选工具。`themeConfig.outlineToc: false` 隐藏目录；`themeConfig.presentationControls: false` 恢复旧页脚控制与原生工具栏。

从控制栏进入讲义后，“返回幻灯片”回到原来的页码和动画步骤。再次打开同一个讲义锚点，会恢复阅读位置。位置只保存在当前浏览器标签页的会话中；禁用存储时仍可使用普通页面链接。讲师版包含私密内容，授课控制栏不提供其讲义入口，请单独打开讲师阅读页面。学生构建仍在编译前移除教师答案与演讲者备注。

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

VS Code 的 Scholarly CLI 操作菜单新增“导出学生 HTML”。完整三页示例位于 `examples/classroom/slides.md`。这一流程不需要 VLE 上传功能；Notes PDF 和网站仍按原有命令独立生成。
