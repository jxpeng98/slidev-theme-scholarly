import assert from 'node:assert/strict'
import test from 'node:test'
import { buildDocumentStructure, getPageNumber } from '../utils/documentStructure.ts'
import { buildNumberingRegistry } from '../utils/numbering.ts'

const slide = (frontmatter = {}, content = '') => ({ frontmatter, content })

test('shares chapter/subchapter boundaries, appendix status and source-order pagination', () => {
  const deck = [
    slide({ layout: 'cover', title: 'Talk' }),
    slide({ layout: 'toc' }),
    slide({ layout: 'section' }, '# Foundations {#foundations}'),
    slide({ subsection: 'Assumptions' }, '# Setup'),
    slide({ section: 'Foundations', subsection: 'Assumptions' }, '# Continued'),
    slide({ layout: 'section', subsection: 'Derivation' }, '# Derivation'),
    slide({ hideInToc: true, countInPagination: false }, '# Extra detail'),
    slide({ section: 'Results' }, '# Experiments'),
    slide({ layout: 'appendix-index', appendix: true }),
    slide({ layout: 'section' }, '# Extended proofs'),
    slide({}, '# First proof'),
    slide({ layout: 'section' }, '# Additional results'),
    slide({ subsection: 'Robustness' }, '# Stress test'),
  ]
  const structure = buildDocumentStructure(deck, 'content')
  assert.deepEqual(structure.outline.map(node => [node.title, node.number, node.level]), [
    ['Foundations', '1', 1], ['Assumptions', '1.1', 2], ['Derivation', '1.2', 2],
    ['Results', '2', 1], ['Extended proofs', 'A', 1], ['Additional results', 'B', 1], ['Robustness', 'B.1', 2],
  ])
  assert.equal(structure.mainTotal, 3)
  assert.equal(structure.appendixTotal, 2)
  assert.deepEqual(getPageNumber(structure, 1), { current: '', total: '' })
  assert.deepEqual(getPageNumber(structure, 5), { current: '2', total: '3' })
  assert.deepEqual(getPageNumber(structure, 13), { current: 'A2', total: 'A2' })
  assert.equal(structure.pages[6].subsection.title, 'Derivation')
  assert.equal(structure.pages[8].section, undefined, 'appendix must clear the previous chapter')
})

test('legacy defaults, explicit overrides, hidden headings and empty decks remain deterministic', () => {
  assert.deepEqual(getPageNumber(buildDocumentStructure([]), 1), { current: '', total: '' })
  const deck = [slide({ layout: 'cover' }), slide({ layout: 'toc' }), slide({}, '# Content')]
  assert.deepEqual(getPageNumber(buildDocumentStructure(deck), 2), { current: '2', total: '3' })
  deck[0].frontmatter.countInPagination = true
  deck[2].frontmatter.countInPagination = false
  assert.deepEqual(getPageNumber(buildDocumentStructure(deck, 'content'), 1), { current: '1', total: '1' })
  const hidden = buildDocumentStructure([
    slide({ layout: 'section', hideInToc: true }, '# Hidden section'),
    slide({ subsection: 'Visible child' }),
  ])
  assert.equal(hidden.outline[0].hidden, true)
  assert.equal(hidden.outline[1].parent, 1)
  assert.equal(hidden.pages[1].section.title, 'Hidden section')
})

test('academic numbering resets on semantic sections and uses distinct appendix prefixes', () => {
  const deck = [
    slide({ section: 'Method' }, '<Theorem id="one"/>'),
    slide({ subsection: 'Analysis' }, '<Theorem id="two"/>'),
    slide({ section: 'Results' }, '<Theorem id="three"/>'),
    slide({ appendix: true }, '<Theorem id="preface"/>'),
    slide({ section: 'Proofs' }, '<Theorem id="four"/>'),
    slide({ section: 'Tables' }, '<Theorem id="five"/>'),
  ]
  const numbers = scope => [...buildNumberingRegistry(deck, scope).byId.values()].map(entry => entry.number)
  assert.deepEqual(numbers('section'), ['1.1', '1.2', '2.1', 'A0.1', 'A.1', 'B.1'])
  assert.deepEqual(numbers('document'), ['1', '2', '3', 'A.1', 'A.2', 'A.3'])
  const many = buildDocumentStructure(Array.from({ length: 27 }, (_, index) => slide({ layout: 'section', appendix: index === 0 }, `# Part ${index}`)))
  assert.equal(many.outline[26].number, 'AA')
})
