# 同源课程示例：从平均值到最小二乘

一节约 40 分钟的中文统计入门课，面向具备代数基础的本科生。全部数据为教学用假设数据，没有外部实证结论或虚构参考文献。

内容包括 3 个正文章节、6 个正文子章节，以及附录 A 的 2 个子章节。18 张幻灯片中，11 张内容页进入配套讲义；封面、目录、章节分隔页和附录索引仅用于演示。Notes 补充解释、计算步骤、脚注和课后练习。

## 生成与预览

以下命令从仓库根目录运行，使用当前工作区的主题实现：

```bash
node cli/scholarly.mjs notes dev examples/unified-course/slides.md

node scripts/slidev.mjs export examples/unified-course/slides.md --with-toc --output output/pdf/unified-course-slides.pdf
node cli/scholarly.mjs notes export examples/unified-course/slides.md --output output/pdf/unified-course-notes.pdf
node cli/scholarly.mjs notes export examples/unified-course/slides.md --audience teacher --speaker-notes --output output/pdf/unified-course-notes-teacher.pdf
```

开发预览同时提供 Slides 和 `/lecture-notes`。Slides 与各版 Notes PDF 均可分别阅读，无需先构建或部署网站。Slides PDF 使用原生页面书签，Notes PDF 使用带页码的章节／子章节目录、章节页眉和页底脚注。

Notes 分为学生版和讲师版。讲师版沿用同一份 Markdown，包含 `<Notes audience="teacher">` 中的练习答案；`--speaker-notes` 另外附入原生 `<!-- ... -->` 演讲者备注。本示例的答案和授课提示属于幻灯片 13，讲师 PDF 中位于第 4 页。提示采用与正文一致的打印字号、行距和栏宽。

可选的本地网站验证：

```bash
node cli/scholarly.mjs notes build examples/unified-course/slides.md --output artifacts/unified-course/site
node examples/unified-course/verify.mjs
```

验证脚本需要当前仓库的开发依赖、Chromium 和 `pdftotext`，运行结果保存到 `artifacts/unified-course/verification.json`。它检查 PDF 目录目标、印刷页码、Slides 书签、来源页标签、学生版过滤，以及 11 个讲义单元的双向页面链接。

讲师版生成后，再导出学生对照版并检查隔离：

```bash
node cli/scholarly.mjs notes export examples/unified-course/slides.md --output artifacts/unified-course/teacher-review/student-control.pdf
node examples/unified-course/verify.mjs --teacher
```

`--teacher` 同时检查两版的目录、来源页和页脚，确认答案及提示位于幻灯片 13 的内容范围内。新导出的学生 PDF 文本必须与现有学生 PDF 完全一致；学生网站的 HTML、JavaScript、JSON 和 source map 也会扫描讲师专属内容，防止只在界面上隐藏。运行前需按上面的命令生成讲师 PDF 和学生网站。

## 只维护一份章节结构

- `layout: section` 的标题开启章节；`subsection` 在内容页开启子章节。
- 后续页面自动继承，无需配置 `notes.section`。
- `notes: false` 省略演示分隔页的内容，但保留章节继承。
- `notes.id` 仅负责稳定的单元锚点；附录通过 `appendix: true` 开始。
- 示例不设置手动分页；PDF 自动处理标题连排、公式引导段、短表格及定理，较长解释可以自然跨页。
- 演示与讲义共用定理编号和交叉引用；讲师答案和原生演讲者备注不会进入这两份学生材料。

## 核对三种页码

Slides PDF 实际有 18 页。正文页脚只统计 9 张内容页，附录另计 2 张；Notes 中的“幻灯片 N”指 Slides PDF 的实际第 N 页，不是页脚的内容计数。

| 内容单元 | Slides PDF 实际页 | Slides 页脚 | 学生 Notes 起始页 | 讲师 Notes 起始页 |
| --- | ---: | --- | ---: | ---: |
| 残差与平方损失 | 4 | 1/9 | 1 | 1 |
| 三个候选常数 | 5 | 2/9 | 2 | 2 |
| 平均值的最优性 | 6 | 3/9 | 2 | 2 |
| 拟合直线 | 8 | 4/9 | 2 | 2 |
| 预测值与残差表 | 9 | 5/9 | 3 | 3 |
| 残差条件 | 10 | 6/9 | 3 | 3 |
| 预测的边界 | 12 | 7/9 | 4 | 3 |
| 课堂练习 | 13 | 8/9 | 4 | 4 |
| 复习检查 | 14 | 9/9 | 4 | 4 |
| 附录：平方和分解 | 17 | A1/A2 | 5 | 5 |
| 附录：加权平均 | 18 | A2/A2 | 5 | 5 |

讲义单元可以跨页，因此本表列的是起始页。编辑内容后以新导出的目录及验证报告为准。

学生 Notes 为 5 页 A4，上一版为 6 页。正文仍为 11 pt；双栏目录、较紧凑的段间距与表格留白减少了空白，没有删除课程内容。末节不再依赖手动换页，短表格、定理及公式引导段优先连排，长内容仍可跨页。分页回归检查可运行 `node scripts/check-notes-pagination.mjs`，覆盖 A4／Letter 边界、长目录、跨页表头、长定理和脚注。

讲师版也为 5 页，上一版为 6 页。保留 11 pt 正文，将讲师版行高收紧到 1.4，并减少段落、公式和表格间距后，复习检查回到第 4 页，附录及加权平均验算表完整排在第 5 页。学生版保持 1.45 行高，段落和表格间距不变。两版独立计算目录页码，Slides 的实际页号和单元锚点保持一致。

## 定理引用检查

网站构建后，定理编号与引用链接应继续可用。Slidev 会清理客户端元数据中的原始 Markdown，因此主题在构建时保存编号和跳转目标，供网站读取，无需为此发布原始 Markdown 或 Notes 正文。示例的定理 1.1、附录定理 A.1 及其双向引用用于验证此路径。

学生 PDF 内的来源页标签用于对照两份文件；浏览器中的 Slides／Notes 双向跳转在可选网站中验证，不将临时本地服务器地址写入 PDF。
