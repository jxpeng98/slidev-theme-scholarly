---
title: 升级说明
description: 更新 Slidev 和 Scholarly，迁移旧配置，并检查已有演示。
---

# 升级说明

将已有演示升级到新版 Scholarly 或 Slidev 时，请参考本页。升级需要更新演示项目中的依赖，并检查渲染结果。只更新 VS Code 插件，不会同时更新项目里的主题和 Slidev。

## 升级前

将演示文件、`package.json` 和锁文件一起保存或提交，方便恢复到可用版本。先阅读所跨版本的[发布说明](https://github.com/jxpeng98/slidev-theme-scholarly/releases)和[更新日志](https://github.com/jxpeng98/slidev-theme-scholarly/blob/main/CHANGELOG.md)。

Scholarly 支持 Slidev **54** 以及 **53.2.1 及之后的 53.x**。本仓库和起步模板使用 Slidev 54。文档中的操作建议使用 Node.js 24 LTS 和 pnpm 10，详见[环境准备](./quick-start#_1-准备环境)。已有项目实际使用的版本，由安装的包和锁文件决定。

## 迁移到 Slidev 54 {#slidev-54}

`@slidev/cli` 54 不再附带导出器和部分渲染包，需要按演示用到的功能自行安装。缺少时，`build` 和 `export` 会停止，并提示要安装的包。

| 演示用到 | 安装 |
|---|---|
| 导出 PDF、PNG、PPTX 或 Markdown | `@slidev/export` |
| 公式（`$...$`） | `@slidev/addon-katex` |
| Mermaid 图表 | `@slidev/addon-mermaid` |

- 新建的 Scholarly 项目已包含 `@slidev/export` 和 `@slidev/addon-katex`。在其他项目中，需要这两个包却没有安装时，`pnpm exec sch doctor` 会提示。
- `sch handout`、`sch notes` 和 `sch export --format html` 不需要 `@slidev/export`。
- `pnpm exec slidev migrate --dry-run` 会列出演示还需要的其他包，例如 Monaco 或 Typst。它不识别 `package.json` 脚本中的 `sch export`，`@slidev/export` 需要自行确认。

其余变化见 [Slidev 54 迁移指南](https://sli.dev/guide/migration-v54)。如需留在 Slidev 53，将 `@slidev/cli` 保持在 `^53.2.1` 即可，不需要安装这些包。

## 升级到 1.6.0

- 安装 Slidev 53.2.1 前，请将 Node.js 升至 22.22.0 或更高版本。
- 未设置 `lang` 的演示，定理和交叉引用标签由中文改为英文。如需保留中文标签，请在文件开头的 YAML 配置中设置 `lang: zh` 或 `lang: zh-CN`。
- 默认显示页脚。要使用教学控制栏，请设置 `themeConfig.presentationControls: true`。
- 已有 `components/Notes` 的项目继续使用自己的组件，阅读讲义写进 `<HandoutNotes>`。Slidev 演讲者备注仍写在页末 HTML 注释中。
- 幻灯片讲义和阅读讲义仍是实验性功能，不保证稳定。命令、选项和输出可能在任何次版本中调整，分发前请检查生成的文件。
- 两种讲义都需显式传入 `--audience teacher --speaker-notes` 才包含演讲者备注。导出阅读讲义 PDF 还需在课件项目中安装 `pagedjs`。
- 幻灯片导出前会先检查溢出。检查无法运行时，导出会提示并继续；需要严格检查时，单独运行 `scholarly check-overflow slides.md --strict`。

## 更新项目

在演示项目目录中运行：

```bash
pnpm list @slidev/cli slidev-theme-scholarly
pnpm add -D @slidev/cli@54 @slidev/export@54 @slidev/addon-katex@54 slidev-theme-scholarly@latest
pnpm exec sch doctor
pnpm run dev
```

主题使用 Slidev CLI 自带的 client。如果项目还直接声明了 `@slidev/client` 或 `@slidev/types`，请将它们与 CLI 版本对齐。沿用项目原有的包管理器，并检查锁文件中的变化。

## 核对旧配置

| 旧配置 | 当前建议 |
|---|---|
| `themeConfig.colorMode` | 仍然兼容。新演示建议分别设置 `contentMode` 和 `chromeMode`，详见[模式迁移](./theme-mode-contrast#旧演示迁移与优先级)。 |
| `outlineSidebar`、`outlineSidebarOpen` | 在 `themeConfig` 中仍然兼容，建议改用 `outlineToc` 和 `outlineTocOpen`。 |
| `figure` 页的 `src` | 改用 `image`；Slidev 将 `src` 保留给外部幻灯片文件。 |
| 首页 `toc` 的 `title: false` | `title` 保留为演示名称，隐藏目录标题请用 `heading: false`，详见[目录布局](../layouts/structure#toc)。 |
| 项目级引用插件配置 | Scholarly 从主题加载引用支持。请移除重复注册的引用插件，保留其他 Vite 插件。 |

这些说明对应当前版本的兼容行为。安装其他版本时，还需查看相应发布说明中的迁移要求。

## 分享前验证

1. 打开演示，检查封面、章节页、内容较多的结果页和参考文献页。
2. 检查图片、公式、引用、注脚和内部链接。
3. 按[快速开始中的导出步骤](./quick-start#check-and-export)导出 PDF，并构建静态网站。
4. 与升级前的结果对照，尤其留意字体、画幅和明暗模式的变化。

如果升级导致演示不可用，先一起恢复保存的 `package.json` 和锁文件，重新安装依赖，回到可用版本后再排查问题。

## 试用预发布版本

先查看 npm 上实际存在的发布渠道：

```bash
pnpm view slidev-theme-scholarly dist-tags
```

如果列表中有 `next`，可以用 `pnpm add -D slidev-theme-scholarly@next` 安装。运行 `pnpm add -D slidev-theme-scholarly@latest` 可切回稳定渠道。建议在演示副本或独立分支中测试预发布版本。
