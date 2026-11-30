# 同一份 Slides，三页演示与连续讲义

这是用于评估实际效果的独立示例。所有课程内容都写在 `slides.md`；没有第二份 Notes Markdown，也没有修改主题的正式 Notes 引擎。

| 演示页 | 讲义锚点 | 共享内容 | 讲义补充 |
| --- | --- | --- | --- |
| 1 · 怎样衡量误差 | `#loss` | 观测、平方损失、核心要点 | 候选值比较表、解释、练习 1 |
| 2 · 为什么是平均值 | `#mean` | 一阶条件、均值、唯一性 | 逐步推导、具体数值、练习 2 |
| 3 · 从常数到直线 | `#line` | 线性模型、目标函数、适用条件 | 手算系数、残差表、练习 3 |

每页的普通 Markdown 是两种视图共用的核心内容。紧随其后的 `<HandoutNotes>` 是公开的详细讲解，只进入讲义。HTML 注释仍作为 Slidev 的讲师提示，不进入这个讲义页面或讲义 PDF；标准 Slidev 构建仍可包含讲师备注数据，本示例没有实现公开发布时的保密内容剔除。

讲义副标题、导语和结语也位于同一文件开头的 `themeConfig.lecture` 中；课程名沿用 `conference`。

`lessonId` 是对应关系的稳定锚点。幻灯片上的“阅读本页讲义”打开该节；讲义中的“打开幻灯片”返回对应页。页面编号取自 Slidev，无需再维护一个页码表。

## 构建与查看

在仓库根目录执行（使用项目支持的 Node 版本）：

```sh
pnpm build examples/notes-from-slides/slides.md --out ../../artifacts/notes-demo/site
pnpm exec vite preview --outDir artifacts/notes-demo/site --host 127.0.0.1 --port 3061 --strictPort
```

- 演示：`http://127.0.0.1:3061/1`、`/2`、`/3`。
- 连续讲义：`http://127.0.0.1:3061/lecture-notes?print=true`。
- 讲义页顶部可切换实际幻灯片对照，也可打印；手机端上下排列。
- `/notes` 保留给 Slidev 原有的演讲者备注页面，课程讲义使用 `/lecture-notes`。

## 检查与导出

静态预览运行后，执行：

```sh
node examples/notes-from-slides/check.mjs http://127.0.0.1:3061/
```

检查三页共享正文、双向跳转、公式渲染、讲师备注的视图隔离、溢出与桌面/手机布局；输出截图、`slides.pdf`、`lecture-notes.pdf` 和 `checks.txt` 到 `artifacts/notes-demo/`。测试会将演示 PDF 放入静态站点，以支持 Slidev 自带的 PDF 下载按钮。

## 这个示例验证的范围

三页使用示例专用的 `lesson` 布局。演示继承现有默认布局；讲义直接重排同一份已编译的 Slidev 内容，并复用现有 `HandoutNotes`。对照栏加载三张真实幻灯片，不是另写的仿制图片。

目前一页对应一节。任意复杂布局的自动重排、多页汇入一节、独立讲师版、完整课程性能，以及 CLI / VS Code 的正式入口，留待看过示例后决定。
