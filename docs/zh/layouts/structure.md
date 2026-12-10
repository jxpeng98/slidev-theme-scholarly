---
title: 结构布局
---

# 结构布局

结构布局用于开场、分隔章节和收尾。本组还包含普通页面使用的通用布局：`default`、`center`、`auto-center` 和 `auto-size`。章节边界、自动附录索引和只统计内容页的页码规则，见[章节、附录与页码](../guide/document-structure)。

## cover - 标题页 {#cover}

**适合：** 演示的第一张幻灯片

![封面布局示例](/images/layouts/cover.png)

```markdown
---
layout: cover
authors:
  - name: 你的名字
    institution: 你的大学
    email: you@example.edu
footerMiddle: 2025 年会议名称
---

# 你的演示标题
副标题或描述
```

**显示内容：**

- 居中的大标题
- 作者及其单位和邮箱
- 由作者、会议、页码和放映导航组成的页脚

**属性：**

- `authors`：`{ name, institution?, email? }` 数组；未设置时使用全局 `authors`
- `footerLeft`、`footerMiddle`：页脚左侧和中间的文字。页脚只从 headmatter 读取这两个字段，因此需要写在第一张幻灯片中，设置后对整份演示生效。

---

## default - 标准内容 {#default}

**适合：** 大多数正文页面，也是默认布局

![默认布局示例](/images/layouts/default.png)

```markdown
---
title: 我的幻灯片标题
subtitle: 可选的副标题
---

# 主要内容

- 要点 1
- 要点 2

你可以添加文本、图片、代码、数学公式等。
```

**显示内容：**

- 可选的页眉，包含标题和副标题
- 页面正文
- 带页码和放映导航的页脚

**属性：**

- `title`、`subtitle`：可选页眉内容
- `density`：`auto`、`compact`、`normal` 或 `relaxed`

---

## intro - 章节介绍 {#intro}

**适合：** 引出报告的新部分

![章节介绍布局示例](/images/layouts/intro.png)

```markdown
---
layout: intro
---

# 第二部分：研究方法

下面介绍研究方法
```

**显示内容：**

- 大字号文本，默认左对齐
- 无页眉，为标题留出更多空间
- 底部的页脚

**属性：**

- `align`：`left` 或 `center`（默认：`left`）
- `density`：`auto`、`compact`、`normal` 或 `relaxed`

---

## section - 章节分隔符 {#section}

**适合：** 分隔演示中的主要章节

![章节布局示例](/images/layouts/section.png)

```markdown
---
layout: section
sectionMode: dark  # dark、light、match 或 inverse（可选，默认：dark）
---

# 研究结果
```

**显示内容：**

- 大字号居中标题
- 无页眉
- 底部的页脚
- 醒目的章节分隔

**sectionMode 选项：**

| 值 | 描述 |
|-------|-------------|
| `dark` | 深色背景配浅色文字（默认） |
| `light` | 浅色背景配深色文字 |
| `match` | 跟随全局 `contentMode` |
| `inverse` | 使用与全局 `contentMode` 相反的模式 |

**全局与单页设置：**

在 headmatter 中为所有章节页设置默认值：

```yaml
---
theme: scholarly
themeConfig:
  contentMode: light
  sectionMode: match  # 所有 section 默认跟随全局内容模式
---
```

在特定幻灯片上覆盖：

```yaml
---
layout: section
sectionMode: inverse  # 覆盖全局设置
---

# 本章节使用反向模式
```

---

## toc - 目录（Table of Contents） {#toc}

**适合：** 目录或议程页，内容根据 `layout: section` 幻灯片自动生成

![目录布局示例](/images/layouts/toc.png)

```markdown
---
layout: toc
title: 目录            # 设为 false 可隐藏
showNumbers: true      # 可选，默认：true
highlightCurrent: true # 可选，默认：true
---
```

**显示内容：**

- 标题：默认根据 `lang` 显示 `Outline` 或 `目录`
- 各 `layout: section` 幻灯片对应的章节，点击可跳转

**属性：**

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `title` | `string \| false` | `Outline` / `目录` | 标题文本，设为 `false` 可隐藏 |
| `heading` | `string \| false` | - | 优先于 `title`，单独设置可见的目录标题 |
| `showNumbers` | `boolean` | `true` | 是否显示序号圆点 |
| `highlightCurrent` | `boolean` | `true` | 是否高亮当前章节 |
| `sections` | `string[]` | - | 手动指定要显示的章节标题，代替自动提取的列表 |

目录作为第一页时，其 `title` 同时也是演示名称。此时保留 `title`，改用 `heading` 设置目录标题：`heading: false` 隐藏目录标题，`heading: 目录` 单独命名。Deck Builder 会自动这样转换首页的隐藏标题设置。在其他页面上，也可以用 `title: false` 隐藏标题。

---

## center - 居中内容 {#center}

**适合：** 简短信息或关键要点

![居中布局示例](/images/layouts/center.png)

```markdown
---
layout: center
---

# 核心结论

这是最重要的观点
```

**显示内容：**

- 所有内容水平和垂直居中
- 让简短内容成为视觉焦点

---

## auto-center - 自动调整内容 {#auto-center}

**适合：** 长度不固定、需要居中并自动调整字号的内容

![自动居中布局示例](/images/layouts/auto-center.png)

```markdown
---
layout: auto-center
title: 标题
subtitle: 副标题
---

## 自动居中内容

布局会根据内容量自动调整字号。
```

**显示内容：**

- 根据内容长度自动调整字号
- 内容垂直居中
- 在居中块内保持文本左对齐

**属性：**

- `title`、`subtitle`：可选页眉内容
- `minFontSize`、`maxFontSize`：字号上下限，单位为像素

---

## auto-size - 页面自适应的默认布局 {#auto-size}

**适合：** 内容多少不固定，但仍希望保持默认阅读顺序的页面

```markdown
---
layout: auto-size
title: 标题
subtitle: 副标题
autoSizeGrow: true
autoSizeAlign: top
autoSizePadding: normal
minFontSize: 14
maxFontSize: 30
---

## 自动适应页面的正文

这个布局会保留默认阅读顺序，
同时自动调整正文字号以适应页面。
```

**显示内容：**

- 默认布局的页眉和页脚
- 按可用宽度和高度自动调整正文
- 内容默认顶部对齐，不做垂直居中

**属性：**

- `title`、`subtitle`：可选页眉内容
- `density`：`auto`、`compact`、`normal` 或 `relaxed`
- `minFontSize`、`maxFontSize`：字号上下限，单位为像素
- `autoSizeGrow`：内容稀疏时是否允许放大；关闭后只在需要时缩小
- `autoSizeAlign`：`top` 或 `center`
- `autoSizePadding`：`compact` 或 `normal`

---

## end - 致谢页 {#end}

**适合：** 带联系信息的结束页

![致谢页布局示例](/images/layouts/end.png)

```markdown
---
layout: end
email: zhangsan@tsinghua.edu.cn
website: https://example.com/project
subtitle: 问题？
qrcode: https://example.com/qr.png
qrcodeLabel: 扫码获取论文
---

感谢聆听！
```

**属性：**

- `thankYou`：结束语（默认 "Thank You!"；`lang` 为 `zh` 时为 "谢谢！"）
- `subtitle`：副标题文本
- `email`：联系邮箱
- `website`：项目或个人网站
- `qrcode`：二维码图片 URL
- `qrcodeLabel`：二维码标签
