---
title: 主题模式与对比度
---

# 主题模式与对比度

`colorTheme` 决定整体配色，另外三个选项决定各区域使用浅色还是深色：
`contentMode` 控制正文页面，`chromeMode` 控制页眉、页脚、导航和工具栏，
`sectionMode` 控制章节页。

| 设置 | 可选值 |
|---|---|
| `contentMode` | `light`、`dark` |
| `chromeMode` | `light`、`dark`、`match`、`inverse` |
| `sectionMode` | `light`、`dark`、`match`、`inverse` |

`match` 跟随 `contentMode`，`inverse` 则使用相反的模式。

## 推荐默认值

起步模板默认不设置 `contentMode`，演示会跟随 Slidev 当前的明暗状态。如果无法提前确定现场显示条件，请明确指定各区域的模式：

```yaml
themeConfig:
  colorTheme: classic-blue
  fontTheme: classic
  contentMode: light
  chromeMode: dark
  sectionMode: dark
```

- 引用、正文或图表较多时，使用 `contentMode: light`。
- 需要更清楚的导航和页脚时，使用 `chromeMode: dark`。
- 以大字号标题为主的章节页，可以使用 `sectionMode: dark`。
- 全浅色或全深色演示可使用 `sectionMode: match`；需要让章节页与正文形成对比时，使用 `sectionMode: inverse`。
- 在明亮的会场投影，或投影效果难以预料时，使用 `high-contrast`。
- 页面主要展示截图、图表或代码时，可以使用 `monochrome`。

## 旧演示迁移与优先级

`colorMode` 是已经弃用的 `contentMode` 别名。迁移时请分别设置正文和界面区域的模式：

```yaml
# 迁移前
themeConfig:
  colorMode: dark
```

```yaml
# 迁移后
themeConfig:
  contentMode: dark
  chromeMode: match
```

模式按下面的顺序解析：

```text
contentMode > 旧配置 colorMode > Slidev 当前明暗状态
chromeMode > 未设置 contentMode 时的旧配置 colorMode > dark
单页 sectionMode > 全局 sectionMode > dark
```

要单独调整某个章节页，请在该页的 frontmatter 中设置 `sectionMode`：

```yaml
---
layout: section
sectionMode: inverse
---
```

## 避免低对比度

最容易看不清的情况，是深色正文落在同样偏深的 quote、Highlight 或内容块背景上。
主题会自动处理常见组合，但在浅色页面中，大段深色高亮仍可能难以阅读。

推荐做法：

- [Highlight](../components/highlight) 只用于短语，不用于整段。
- 需要标题和正文时用 [Block](../components/block) 或 [EvidenceBlock](../components/evidence-block)。
- `type="warning"` 只用于真正的警告；普通提示块用 `type="info"`，普通行内高亮用 `type="primary"`。
- 导出前用 `high-contrast` 做最后一次可读性检查。

## 快速检查

先按[导出步骤](./quick-start#check-and-export)安装所需工具，再在演示项目中运行：

```bash
pnpm exec sch doctor
pnpm run export
```

按实际演示尺寸查看导出结果，并在将要使用的模式下检查 quote 页面、行内 Highlight、图片、表格和注脚。即使使用高对比度预设，文字过小或图表序列难以区分时，仍需调整内容。

维护者可在主题仓库中用 `theme:matrix` 脚本检查全部配色组合，详见[贡献指南](../contributing#theme-and-preview-changes)。
