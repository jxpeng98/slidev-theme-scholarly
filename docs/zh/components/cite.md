---
title: 引用
---

# 引用

Scholarly 会读取本地 BibTeX 文件，收集幻灯片中引用的 key，并自动生成参考文献列表。先准备文献文件，再在正文中引用，最后添加参考文献页。Markdown 注脚、跨页链接和手动 `<Cite>` 组件在本页后半部分介绍。

## BibTeX 文件

在 `slides.md` 旁创建 `references.bib`。本页示例引用的 key 都来自下面两个条目：

```bibtex
@article{lecun2015deep,
  title={Deep learning},
  author={LeCun, Yann and Bengio, Yoshua and Hinton, Geoffrey},
  journal={Nature},
  volume={521},
  pages={436--444},
  year={2015}
}

@inproceedings{vaswani2017attention,
  title={Attention is all you need},
  author={Vaswani, Ashish and others},
  booktitle={NeurIPS},
  year={2017}
}
```

## 配置

引用设置写在 headmatter 中。每项都有默认值，只需写出需要修改的设置：

```yaml
---
theme: scholarly
bibFile: references.bib  # BibTeX 文件路径（默认：references.bib）
bibStyle: apa            # 引用样式
bibShowNum: false        # 参考文献是否显示数字标记（如 [1]）
---
```

**支持的样式：**

- `apa`（默认）
- `harvard1`
- `vancouver`
- `ieee`
- `mla`
- `chicago-author-date`

## 基本用法

### 括号引用

括号引用使用 `@citekey`：

```markdown
深度学习综述介绍了这些方法 @lecun2015deep。
```

使用 APA 样式时，引用显示为 `(LeCun et al., 2015)`。引用格式由 `bibStyle` 决定，不会随正文语言自动翻译。

### 叙述性引用

需要把作者写进句子时，使用 `!@citekey`：

```markdown
!@vaswani2017attention 提出了 Transformer 架构。
```

引用显示为 `Vaswani et al. (2017)`。

### 多个引用

一句话涉及多篇文献时，可以连续写多个 key。每个 key 都必须在参考文献文件中存在：

```markdown
这些论文讨论了神经网络架构 @lecun2015deep @vaswani2017attention。
```

## 参考文献

添加一个参考文献页：

```markdown
---
layout: references
---
```

主题会根据幻灯片中实际使用的引用生成参考文献。如果页面正文为空，或只包含标题和注释，参考文献会自动插入。需要自行指定位置时，在相应位置写入 `[[bibliography]]`。

项目无需为引用功能额外配置 `vite.config.ts`；所需的处理逻辑已经包含在主题包中。

## 分页

参考文献较长时，每一页都需要单独添加一张参考文献幻灯片。`perPage` 限制每页的条目数，`page` 指定当前页显示列表的哪一部分；两者都不会自动创建其他页面：

```markdown
---
layout: references
perPage: 5
page: 1
---

---
layout: references
perPage: 5
page: 2
title: "参考文献（续）"
---
```

## 运行诊断

引用没有按预期显示时，运行诊断：

```bash
pnpm exec sch doctor
```

诊断包括四项引用检查：

- `Citation setup`：是否存在 `bibFile` 或默认 `references.bib`
- `Citation bibliography`：`.bib` 文件是否存在，是否包含重复 key
- `Citation keys`：幻灯片中无法解析的 `@citekey`
- `References slide`：是否存在 `layout: references` 页面

常见警告：

```text
- Citation setup: [WARN] citations found but no bibFile or references.bib
- Citation bibliography: [WARN] missing .bib file: ./references.bib
- Citation keys: [WARN] unresolved citation keys: missing2026
- References slide: [WARN] missing; add layout: references
```

## Markdown 注脚

标准 Markdown 注脚可以直接使用，不需要额外的主题语法：

```markdown
我们的紧凑模型在五个随机种子下依然稳定[^1]。

[^1]: 验证集准确率波动小于 0.3 个百分点。
```

在 Slidev 的交互视图中，主题会为注脚应用学术排版样式，并提供预览：

- 桌面端悬停注脚标记即可预览内容
- 点击标记可固定浮窗
- 按 `Esc` 或点击外部即可关闭

`footnoteDisplay` 决定显示底部注脚、预览浮窗，还是两者都显示：

- `footnoteDisplay: both` 同时保留底部注脚和行内悬停、点击预览
- `footnoteDisplay: hover-only` 隐藏底部注脚，只保留行内预览
- `footnoteDisplay: notes-only` 保留底部注脚，同时关闭悬停和点击浮窗

在文件开头的 headmatter 中设置整份演示的默认值：

```yaml
---
footnoteDisplay: hover-only
---
```

在单页 frontmatter 中覆盖该页的设置：

```markdown
---
footnoteDisplay: notes-only
---
```

同时存在多个设置时，按以下顺序取第一个：

- 单页 `footnoteDisplay`
- 文件 headmatter 中的 `footnoteDisplay`
- 兼容旧配置 `themeConfig.footnoteDisplay`
- 默认值 `both`

打印或导出时，注脚会显示为幻灯片底部的普通列表。

## 内部锚点跳转

在 Slidev 的交互视图中，Scholarly 会将内部 `href="#..."` 链接转换为可以跨页的跳转：

- 正文中的 BibTeX 引用可以直接跳到对应条目，即使参考文献在另一页
- 普通内部链接如 `[跳转](#appendix-proof)` 也可以跨页工作，只要目标位置使用了 `## 标题 {#appendix-proof}`、`::anchor{#appendix-proof}`，或者显式声明了 `id="appendix-proof"`
- 跳转后会出现浮动的 `Back to source` 按钮（演示文稿的 `lang` 为中文时显示“返回来源”），点击即可回到原来的引用或链接位置

跨页跳转用于现场演示和本地浏览器查看；打印和导出仍使用静态内容。

## Cite 组件（手动）

轻量的 `<Cite>` 组件用于添加手动引用标记，以及不属于 BibTeX 文献库的注记。正式引用请优先使用 `@citekey` 或 `!@citekey`。

### 作者—年份标记（旧写法）

```markdown
<Cite author="张三等" year="2024" />
```

渲染为 `(张三等, 2024)`。

标签之间的文字显示在标记之后：

```markdown
<Cite author="张三等" year="2024">
引用上下文
</Cite>
```

### 数字标记

不设置 `author` 或 `year` 时，`<Cite>` 显示自动分配的数字标记：

```markdown
<Cite :inline="true">
引用上下文
</Cite>
```

作者—年份引用和显式指定 `id` 的引用不会占用自动序号。需要固定标记时，设置 `id`：

```markdown
<Cite :inline="false" :id="1">
参考条目
</Cite>
```

### 属性

| 属性 | 类型 | 默认值 | 描述 |
|---|---|---|---|
| `id` | `string \| number` | 自动生成 | 固定的数字标记或键 |
| `inline` | `boolean` | `true` | 使用行内样式，而不是块级样式 |
| `author` | `string` | - | 手动作者—年份标记中的作者文字 |
| `year` | `string \| number` | - | 手动作者—年份标记中的年份 |
