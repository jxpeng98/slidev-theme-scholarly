---
title: 快速开始
description: 创建 Scholarly 项目，编写幻灯片，再导出 PDF 或构建网站。
---

# 快速开始

本页从新建文件夹开始，带你完成一份可运行的演示。已有 Slidev 项目可以直接跳到[添加主题](#添加到已有-slidev-项目)。如果习惯在编辑器中操作，请参阅 [VS Code 插件](./vscode-extension)。

## 1. 准备环境

建议使用 **Node.js 24 LTS** 和 **pnpm 10**。模板使用的 Slidev 54 要求 Node.js 22.22.0 或更高版本。先检查版本：

```bash
node --version
pnpm --version
```

尚未安装 pnpm 时，运行：

```bash
npm install -g pnpm@10
```

## 2. 创建项目

先使用带参考文献文件的 `academic` 模板：

```bash
npx -y slidev-theme-scholarly init my-talk --template academic
cd my-talk
pnpm install
```

CLI 会创建 `slides.md`、`package.json` 和 README；含引用的模板还会附带 `references.bib`。目标文件夹非空时，命令会停止，不会覆盖已有内容。

想查看其他模板，可以运行 `npx -y slidev-theme-scholarly template list`。[学术工作流](./workflows/)说明了论文报告、答辩、综述、结果报告和课程讲授分别适合哪些模板。

## 3. 预览并编写

```bash
pnpm run dev
```

保持终端运行。浏览器会自动打开，之后每次保存 `slides.md`，预览都会更新。

文件开头的第一个 YAML 块设置整份演示，后续配置块设置单张幻灯片，`---` 用于分隔页面：

```markdown
---
theme: scholarly
lang: zh
---

# 演示标题

希望听众记住的内容

---
layout: section
---

# 研究方法
```

[布局](../layouts/)安排整张幻灯片，[组件](../components/)则在布局中加入定理、指标等内容。在 Vue 组件标签内编写 Markdown 时，请在正文前后保留空行。

## 4. 添加内容

先查看可用的布局、组件和片段：

```bash
pnpm exec sch layout list
pnpm exec sch component list
pnpm exec sch snippet list
```

在 `slides.md` 末尾追加一个定理片段：

```bash
pnpm exec sch snippet append theorem --file slides.md
```

`snippet append` 把片段追加到文件末尾，不会跟随编辑器光标，也不一定新建一页。`workflow apply` 会追加一整组片段；追加后先检查结果，再决定是否应用其他工作流：

```bash
pnpm exec sch workflow list
pnpm exec sch workflow apply paper --file slides.md
```

主题命令会更新文件开头的 YAML 配置：

```bash
pnpm exec sch theme preset apply oxford --file slides.md
```

## 5. 检查并导出 {#check-and-export}

运行项目检查，并按提示处理问题：

```bash
pnpm exec sch doctor
```

修复所有 `ERROR`，再检查与当前项目有关的 `WARN`。doctor 只检查环境和引用配置；内容是否溢出、图片是否缺失、文字是否易读，仍需查看实际幻灯片。

### 导出 PDF

CLI 导出需要 Playwright 和 Chromium。在演示项目中安装一次，再运行导出：

```bash
pnpm add -D playwright-chromium
pnpm exec playwright install chromium
pnpm run export
```

终端会显示 PDF 路径。Slidev 54 导出时还需要 `@slidev/export`，模板已包含。不方便安装浏览器时，也可以在基于 Chromium 的浏览器中使用 Slidev 的 **Export** 页面。PNG、PPTX、页码范围等导出选项见 [Slidev 导出文档](https://sli.dev/guide/exporting)。

### 检查内容溢出

新项目的 `pnpm run export` 调用 `sch export`，它会在导出前检查实际渲染的幻灯片是否溢出，并提示页码、内容、超出的像素和调整建议。其他项目可以直接运行检查或导出：

```bash
pnpm exec sch check-overflow slides.md
pnpm exec sch check-overflow slides.md --strict --json
pnpm exec sch export slides.md --format pdf
```

检查使用演示本身的宽高比（包括 4:3），可以发现过长的标题、公式、宽表格，以及被内容区域或页脚截断的内容。默认检查每页的最终点击状态；加上 `--with-clicks` 可检查中间状态，加上 `--range 1-3` 可只检查部分页面。单独检查时，`--strict` 模式发现溢出会返回退出码 1；导出则只给出提示，然后继续。加上 `--skip-overflow-check` 可跳过检查直接导出。

有意超出边界的装饰元素，可以在容器上添加 `data-scholarly-overflow-ignore`。这项检查只测量几何位置，不能保证视觉效果，仍需人工查看导出文件，尤其是自定义绘图和动态加载的内容。直接运行 `slidev export` 或使用浏览器 Export 页面时，不会执行这项检查。

### 构建网站

```bash
pnpm run build
```

命令会将静态网站写入 `dist/`。把该目录上传到静态托管服务即可发布。部署到子路径时，还需设置 Slidev 的 `--base` 选项，详见 [Slidev 托管文档](https://sli.dev/guide/hosting)。

### 幻灯片讲义与阅读讲义

上课并分发配套阅读材料时，使用[课程模板](./workflows/course-lecture)：编辑 `slides.md` 后，`pnpm run share` 会生成离线幻灯片和学生版阅读讲义 PDF。阅读讲义仍是实验性功能。

需要给学生留出笔记空间、附上演讲者备注或每页打印多张幻灯片时，使用实验性的[幻灯片讲义](./handout)：`pnpm exec scholarly handout slides.md`。

## 添加到已有 Slidev 项目

```bash
pnpm add -D slidev-theme-scholarly
```

在 `slides.md` 的第一个 YAML 块中设置 `theme: scholarly`，保留其他配置，并继续使用原项目的预览和构建命令。Scholarly 支持 Slidev 54 以及 53.2.1 及之后的 53.x；使用 Slidev 54 时，导出和公式需要[另外安装几个包](./upgrade#slidev-54)。

主题会自行加载引用支持，项目无需为此创建 `vite.config.ts`。添加 BibTeX 文件和参考文献页的步骤见[引用](../components/cite)。

## 可选的全局 CLI

项目内的 `pnpm exec sch` 使用该项目安装的主题版本。在项目外，可以使用前面的 `npx -y slidev-theme-scholarly` 写法，也可以全局安装：

```bash
npm i -g slidev-theme-scholarly
sch help
```
