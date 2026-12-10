---
title: VS Code 插件
---

# VS Code 插件

这款插件把 Scholarly 的模板、布局、组件、引用、主题设置和项目检查带进 VS Code。侧边栏按照创建、制作、定制和检查的顺序组织。

插件界面跟随 VS Code 的显示语言，提供英文和简体中文。本页使用中文命令名称，截图展示英文界面；在命令面板中搜索 `Slidev Scholarly` 即可找到各项命令。

## 安装

从 [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=jxpeng98.slidev-scholarly-snippets) 安装 **Slidev Scholarly**，需要 VS Code 1.106.0 或更新版本。预览和导出还需要在演示项目中安装 Slidev 和主题，详见[快速开始](./quick-start)。

## 打开插件

1. 打开一个 Markdown 文件。
2. 打开右侧的 Secondary Side Bar。
3. 选择 **Slidev Scholarly**。

侧边栏按任务排列：

| 阶段 | 视图 | 作用 |
|---|---|---|
| 开始 | **开始 · 模板** | 从模板创建演示 |
| 制作 | **制作 · 布局** | 插入整张幻灯片的结构 |
| 制作 | **制作 · 组件** | 插入定理、指标、证据等内容 |
| 制作 | **制作 · 引用与锚点** | 插入 BibTeX key、论文摘要和内部链接 |
| 定制 | **定制 · 主题** | 设置预设、颜色、字体和明暗模式 |
| 参考 | **参考 · CLI 操作** | 运行 CLI 任务、项目检查和帮助 |

<figure class="docs-screenshot docs-screenshot--narrow">
  <img src="/images/vscode/sidebar-overview.png" alt="VS Code 中的 Slidev Scholarly 侧边栏，包含模板、布局、组件、引用和主题设置" loading="lazy">
  <figcaption>将侧边栏放在 Markdown 编辑器旁，按顺序从上往下操作。</figcaption>
</figure>

## 1. 创建演示

在**开始 · 模板**中选择模板，插件会调用 CLI 创建完整项目。输入一个新文件夹或空文件夹的名称，然后打开该目录，安装依赖并启动预览：

```bash
pnpm install
pnpm run dev
```

如果只需要一个起步 Markdown 文件，请在命令面板中运行 `Slidev Scholarly: 新建演示`：有工作区时写入工作区，没有工作区时打开未命名文档。预览前需要将该文件放入 Slidev 项目。

### 用 Deck Builder 搭好大纲

运行 `Slidev Scholarly: 打开 Deck Builder`，然后：

1. 选择一种工作流，例如论文汇报或答辩。
2. 查看每张幻灯片的布局缩略图，再补充页面或调整顺序。
3. 选中幻灯片，填写这一页的内容。

点击**创建项目**，即可将编辑好的大纲保存为 `slides.md`，同时生成所选工作流的 `package.json`、参考文献、README 和 pnpm 配置。主题依赖使用插件模板目录中记录的版本，无需预先安装 CLI。请选择新建或空文件夹；插件不会覆盖已有文件。然后在新目录运行 `pnpm install` 和 `pnpm run dev`。

**生成 Markdown** 则只把大纲打开为未命名文档。如果大纲使用了参考文献，随后的通知还会提供**创建完整项目**，并自动包含当前大纲的修改。**追加当前页**会把选中的页面追加到活动 Markdown 文件末尾，保留文件原有的设置和页面。

为某一页切换布局时，各布局填写的草稿都会保留，但生成时只使用当前布局。编辑区较窄时，可按需展开工作流、布局库或大纲。可以用方向键选择工作流，再按 Tab 进入后续控件。

<figure class="docs-screenshot">
  <img src="/images/vscode/gui-builder.png" alt="Slidev Scholarly Deck Builder，依次显示工作流、幻灯片大纲和当前布局的内容输入区" loading="lazy">
  <figcaption>先选工作流并看懂布局，再填写初稿。</figcaption>
</figure>

## 2. 制作幻灯片

### 插入布局和组件

在侧边栏中选择布局或组件，点击眼睛图标可以先看预览。整页布局和论文概览会追加到文件末尾，不影响现有的演示设置和内容；组件、引用、锚点和 PaperCard 则插入到光标处。

各类内容的说明见：

- [布局](../layouts/)：安排整张幻灯片；
- [组件](../components/)：加入定理、指标、证据等内容；
- [引用](../components/cite)：管理 BibTeX 文献和注脚。

### 插入引用和锚点

**制作 · 引用与锚点** 会列出当前文档中的 BibTeX 条目和内部锚点。

常用命令：

- `Slidev Scholarly: 插入引用`
- `Slidev Scholarly: 插入内部锚点`
- `Slidev Scholarly: 插入内部锚点引用`
- `Slidev Scholarly: 插入论文概览`

### 输入时补全

| 触发内容 | 补全结果 |
|---|---|
| `layout:` | 布局名称 |
| `colorTheme:`、`fontTheme:` | 主题值 |
| `contentMode:`、`chromeMode:`、`sectionMode:` | 浅色和深色模式 |
| `<` | Scholarly 组件 |
| `:::` | Markdown 指令 |
| `](#`、`href="#`、`to="#` | 内部锚点 |
| `ss-`、`scholarly-` | 内置代码片段 |

如果补全没有自动出现，按 `Ctrl+Space`。

### 使用代码片段

输入前缀后按 `Tab`：

| 前缀 | 插入内容 |
|---|---|
| `ss-cover` | 封面 |
| `ss-section` | 章节页 |
| `ss-figure` | 带说明的图片 |
| `ss-theorem` | 定理组件 |
| `ss-results` | 结果布局 |
| `ss-cite` | BibTeX 引用 |
| `ss-anchor` | 内部锚点 |
| `ss-frontmatter` | Scholarly 文件头配置 |

完整列表在补全菜单和侧边栏中都能找到。旧的 `scholarly-*` 前缀同样可用。与从侧边栏插入布局不同，输入前缀展开的片段会插入在光标处，因此整页片段请在页面边界处输入。

## 3. 定制演示

**定制 · 主题** 包含四组设置：

- **预设**
- **配色主题**
- **字体主题**
- **明暗模式**

主题操作只会更新当前 Markdown 文件的 frontmatter，不会改写幻灯片内容。

<figure class="docs-screenshot">
  <img src="/images/vscode/theme-controls.png" alt="VS Code 中打开的 Slidev Scholarly 颜色主题选择器" loading="lazy">
  <figcaption>在侧边栏或命令面板里选好主题，插件会把设置写入 frontmatter。</figcaption>
</figure>

## 4. 检查并获取帮助

**参考 · CLI 操作** 按任务整理命令：

| 分组 | 操作 |
|---|---|
| 开始 | 创建演示或查看模板 |
| 制作 | 查看布局和组件、添加片段或应用工作流 |
| 定制 | 设置主题或查看预设 |
| 检查与帮助 | 运行 `doctor` 或查看 CLI 帮助 |

### 引用诊断

文档中出现 `@citekey` 或 `!@citekey` 时，插件会检查：

- 是否缺少 `bibFile` 配置；
- `.bib` 文件是否存在；
- key 是否重复或无法解析；
- 是否缺少 `layout: references` 参考文献页。

常见问题可以通过 Quick Fix 自动修复。

## 5. 导出教学材料

教学相关的操作位于 CLI 操作菜单中。运行 `Slidev Scholarly: 打开 CLI 操作`，或点击**参考 · CLI 操作**标题栏中的终端图标即可打开。这些操作以及菜单中的溢出检查，都会调用课件项目中已安装的 CLI。

### 阅读讲义与幻灯片讲义

可以预览阅读讲义、构建阅读讲义网站、导出阅读讲义 PDF，或导出幻灯片讲义 PDF。两种讲义均为实验性功能。每项操作先选择幻灯片文件，再选择版次。选择讲师版时，除预览外的每项操作都会询问是否附入演讲者备注；幻灯片讲义还要选择纸张。最后为网站输入文件夹，或为 PDF 选择文件。建议位置与命令行默认值相同，讲师版位于 `private/`。

### 导出学生 HTML

选择“导出学生 HTML”，再选择幻灯片文件与输出文件。导出结果是离线阅读版，包含最终幻灯片画面和文本版本，不含阅读讲义或动画；学生双击即可离线打开。详见[单窗口授课与学生 HTML](./notes#单窗口授课与学生-html)。

## 故障排除

### 补全或代码片段没有出现

1. 确认插件已安装并启用。
2. 打开一个 `.md` 文件。
3. 按 `Ctrl+Space`。

### 侧边栏没有显示

1. 运行 `View: Toggle Secondary Side Bar`。
2. 如果仍未出现，运行 `View: Reset View Locations`。

## 插件开发

<details>
<summary>安装本地 VSIX</summary>

1. 下载或构建 `.vsix` 文件。
2. 按 `Cmd+Shift+P` 或 `Ctrl+Shift+P` 打开命令面板。
3. 运行 `Extensions: Install from VSIX...`。
4. 选择文件并重新加载 VS Code。

</details>

<details>
<summary>打开开发诊断</summary>

运行 `Slidev Scholarly: 切换开发模式`。开启后，状态栏会显示 `Scholarly Dev`，**Slidev Scholarly** 输出通道会记录操作耗时。

设置项：

- `slidevScholarly.devMode.enabled`
- `slidevScholarly.devMode.slowThresholdMs`（默认 `25`）

</details>

发现问题或希望增加功能，请在 [GitHub](https://github.com/jxpeng98/slidev-theme-scholarly/issues) 提交 issue。
