---
title: 课程讲授工作流
---

# 课程讲授工作流

::: warning 实验性功能
本工作流依赖阅读讲义和幻灯片讲义，二者仍是实验性功能，可能在任何次版本中调整。
:::

需要用一份 `slides.md` 授课，并给学生分发离线幻灯片和阅读讲义 PDF 时，使用本工作流。中文使用 `course-lecture-zh`，英文使用 `course-lecture`。中文模板是一份三页演示，用两个班的通过率解释加权平均。VS Code 的 Deck Builder 也提供「课堂演示与阅读讲义（中文）」模板。

在 `slides.md` 中，课堂正文同时进入幻灯片和阅读讲义；`<Notes>` 写课后讲解，`<Notes audience="teacher">` 写讲师答案。顶层 `section`／`subsection` 同时组织两种输出，后续页面自动继承；只有讲义需要不同的章节时，才使用 `notes.section`。

```bash
npx -y slidev-theme-scholarly init lecture --template course-lecture-zh
cd lecture
pnpm install
pnpm exec playwright install chromium
pnpm run dev
```

授课时，用预览底部的控制栏打开当前幻灯片对应的讲义，再返回原来的幻灯片。备课完成后，在课程项目中运行：

| 需要做什么 | 命令 | 结果 |
| --- | --- | --- |
| 发材料给学生 | `pnpm run share` | 成功后，将 `dist/student/slides.html` 和 `dist/student/notes.pdf` 发给学生 |
| 导出自己的讲课用稿 | `pnpm run notes:teacher` | `private/notes-teacher.pdf`，包含讲师答案和演讲者备注 |
| 发布课程网站（可选） | `pnpm run build` | 将 `dist/notes-site/` 部署到静态服务器 |

只分发学生材料时不必构建网站。学生 HTML 展示每页的最终画面，可离线打开；PDF 按章节连续排版，并标明来源幻灯片。需要打印幻灯片并留出笔记空间时，使用[幻灯片讲义](../handout)。

已有课件不用换模板：在当前页正文中输入 VS Code 片段 `ss-notes` 或 `ss-notes-teacher`，保存后运行 `pnpm exec sch notes export slides.md`，即可生成 `dist/notes-student.pdf`。编写、依赖和导出的详细说明见[阅读讲义](../notes)。

## 推荐布局

- [toc](../../layouts/structure#toc)：课程大纲。
- [section](../../layouts/structure#section)：分隔课程模块。
- [two-cols](../../layouts/content#two-cols)：并排讲解概念和例子。
- [auto-size](../../layouts/structure#auto-size)：容纳文字较多的讲解页。
- [focus](../../layouts/emphasis#focus)：强调关键结论。

## 推荐组件

- [Theorem](../../components/theorem)：定义、引理和证明。
- [Block](../../components/block)：提示、警告和例子。
- [Steps](../../components/steps)：分步讲解流程。
- [Columns](../../components/columns)：并排展示例子和解释。
- [Highlight](../../components/highlight)：高亮短语，不建议用于整段文字。

## 常用片段

在新项目目录中按需运行，命令会向 `slides.md` 末尾追加内容；追加后请先检查结果。

```bash
pnpm exec sch snippet append theorem --file slides.md
pnpm exec sch snippet append block --file slides.md
pnpm exec sch snippet append section --file slides.md
```

尽早加入例子，把课后需要阅读的推导写在该页的 `<Notes>` 中。

## 主题模式与对比度

坐在教室后排也应该看得清幻灯片。讲解页建议使用 `contentMode: light` 和
`chromeMode: match`，章节页可以使用 `sectionMode: dark`。同时注意检查 quote 和
Highlight 的对比度。详见[主题模式与对比度](../theme-mode-contrast)。
