# __PROJECT_NAME__

在 `slides.md` 中备课。普通正文用于课堂演示，`<Notes>` 写供课后阅读的解释；`<Notes audience="teacher">` 写讲师答案。

阅读讲义和幻灯片讲义仍是实验性功能，命令、选项和输出可能在 `slidev-theme-scholarly` 的任何次版本中调整。

用顶层 `section`／`subsection` 声明章节，后续页面自动继承，Slides 与讲义共用这一结构。`notes.id` 保持页面对应关系；只有讲义需要不同分组时才使用 `notes.section`。

```bash
pnpm install
pnpm exec playwright install chromium
pnpm run dev
```

打开本地预览地址，在演示底部点击「阅读讲义」切换阅读。保存 Markdown 后预览会更新。

| 用途 | 命令 | 结果 |
| --- | --- | --- |
| 发给学生 | `pnpm run share` | 成功后发 `dist/student/slides.html` 和 `dist/student/notes.pdf` |
| 自己备课 | `pnpm run notes:teacher` | `private/notes-teacher.pdf`，含讲师答案及演讲者备注 |
| 发布交互演示及配套阅读页 | `pnpm run build` | 将 `dist/notes-site/` 部署到静态服务器 |

学生 HTML 可离线打开，显示每页的最终画面；授课时需要点击动画，请用本地预览或构建的网站。讲义 PDF 会标出对应的幻灯片页码。分发前打开两个学生文件核对，只发学生文件，不发源文件或讲师版。

只分发学生 HTML 和 PDF 时，运行 `share` 即可；无需先运行 `build` 或部署讲义网站。
