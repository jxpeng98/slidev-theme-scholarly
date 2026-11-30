import { fileURLToPath } from 'node:url'
import { defineNotesConfig } from '../../../../notes/config.mjs'

export default defineNotesConfig({
  title: '最小二乘法：从误差到线性模型',
  description: '一份可以独立阅读的统计学习讲义。',
  lang: 'zh-CN',
  colorTheme: 'oxford-burgundy',
  bibFile: fileURLToPath(new URL('../../references.bib', import.meta.url)),
})
