---
title: 课程讲授工作流
---

# 课程讲授工作流

::: warning 实验性功能
本工作流依赖阅读讲义和幻灯片讲义，二者仍是实验性功能，可能在任何次版本中调整。
:::

中文使用 `course-lecture-zh`，英文使用 `course-lecture`。以中文模板为例：三页中文演示用两个班的通过率解释加权平均。只需编辑 `slides.md`。课堂正文同时进入幻灯片和讲义；`<Notes>` 写课后讲解，`<Notes audience="teacher">` 写讲师答案。VS Code 的 Deck Builder 也提供「课堂演示与阅读讲义（中文）」模板。

顶层 `section`／`subsection` 同时组织 Slides 与讲义，后续页面自动继承，无需重复配置 `notes.section`。只分发学生材料时运行 `share` 即可，网站构建是可选步骤。

```bash
npx -y slidev-theme-scholarly init lecture --template course-lecture-zh
cd lecture
pnpm install
pnpm exec playwright install chromium
pnpm run dev
```

授课时从预览底部进入对应讲义，再返回原来的幻灯片。备课完成后，在课程项目中运行：

| 需要做什么 | 命令 | 结果 |
| --- | --- | --- |
| 发材料给学生 | `pnpm run share` | 成功后，将 `dist/student/slides.html` 和 `dist/student/notes.pdf` 发给学生 |
| 导出自己的讲课用稿 | `pnpm run notes:teacher` | `private/notes-teacher.pdf`，包含讲师答案和演讲者备注 |
| 发布课程网站（可选） | `pnpm run build` | 将 `dist/notes-site/` 部署到静态服务器 |

学生 HTML 展示每页的最终画面，可离线打开；PDF 按章节连续排版，保留来源幻灯片编号。只需打印幻灯片缩略图并留白做笔记时，使用 [Handout](../handout)。两种讲义的写法与导出细节见[配套阅读讲义](../notes)。

已有课件不用换模板：在当前页正文中输入 VS Code 片段 `ss-notes` 或 `ss-notes-teacher`，保存后运行 `pnpm exec sch notes export slides.md`，即可生成 `dist/notes-student.pdf`。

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
