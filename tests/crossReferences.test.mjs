import assert from 'node:assert/strict'
import test from 'node:test'
import { buildNumberingRegistry, formatReferenceNumber, getReferenceLabel } from '../utils/numbering.ts'

const slide = (content, frontmatter = {}) => ({ content, frontmatter })

test('one source registry numbers objects by kind and section and survives reordering', () => {
  const slides = [
    slide('<Theorem id="intro"/>'),
    slide('', { layout: 'section' }),
    slide('<Theorem id="first"/><Theorem/><Theorem type="lemma" id="lemma"/>'),
    slide('<EquationBlock id="eq"/><ResultTable id="table"/>'),
    slide('', { layout: 'figure', id: 'fig' }),
    slide('', { layout: 'section' }),
    slide('<Theorem id="last"/><EquationBlock id="eq2"/>'),
  ]
  const numbers = (deck, scope) => Object.fromEntries([...buildNumberingRegistry(deck, scope).byId].map(([id, entry]) => [id, entry.number]))
  assert.deepEqual(numbers(slides, 'document'), { intro: '1', first: '2', lemma: '1', eq: '1', table: '1', fig: '1', last: '4', eq2: '2' })
  assert.deepEqual(numbers(slides, 'section'), { intro: '0.1', first: '1.1', lemma: '1.1', eq: '1.1', table: '1.1', fig: '1.1', last: '2.1', eq2: '2.1' })
  assert.equal(numbers([slides[6], ...slides.slice(0, 6)], 'document').last, '1')
  assert.equal(numbers(slides, 'document').last, '4')
})

test('manual values, disabled numbering and legacy unnumbered objects do not consume numbers', () => {
  const { byId, entries } = buildNumberingRegistry([slide(`
<Theorem id="manual" number="A.1"/><Theorem id="zero" :number="0"/>
<Theorem id="off" :auto-number="false"/><Theorem id="proof" type="proof"/>
<Theorem id="next"/><EquationBlock reference="9"/><EquationBlock/>
<EquationBlock id="eq"/><EquationBlock id="eq-off" :autoNumber="false"/>
<ResultTable/><ResultTable id="table"/><ResultTable id="custom" number="S.1"/>
`)])
  assert.deepEqual([...byId.values()].map(entry => entry.number), ['A.1', '0', '', '', '1', '1', '', '1', 'S.1'])
  assert.equal(entries.filter(entry => entry.automatic).length, 3)
  assert.equal(formatReferenceNumber('theorem', '2', '({number})'), '(2)')
  assert.equal(formatReferenceNumber('equation', '(3)'), '(3)')
  assert.equal(getReferenceLabel('theorem'), 'Theorem')
  assert.equal(getReferenceLabel('figure', 'zh-CN'), '图')
})

test('source scanner ignores code, comments, dynamic IDs and reads directives and quoted attributes', () => {
  const content = [
    '````md', '<Theorem id="fenced"/>', '```', '<Theorem/>', '````',
    '~~~vue', '<EquationBlock id="tilde"/>', '~~~',
    '`<Theorem id="inline"/>`', '<!-- <Theorem/> -->',
    '<script setup>const sample = "<Theorem/>"</script>',
    '<Theorem :id="computedId"/>', '<Theorem v-for="n in 3" :number="n"/>',
    '<Theorem title="a > b" id="real"/>', ':::theorem{type="lemma" id="sugar"}', 'Statement.', ':::',
  ].join('\n')
  const { byId } = buildNumberingRegistry([slide(content)])
  assert.deepEqual([...byId].map(([id, entry]) => [id, entry.number]), [['real', '1'], ['sugar', '1']])
})

test('duplicate IDs fail closed, and metadata changes update the source registry', () => {
  const deck = [slide('<Theorem id="same"/>'), slide('<ResultTable id="same"/>')]
  const registry = buildNumberingRegistry(deck)
  assert.equal(registry.byId.has('same'), false)
  assert.equal(registry.duplicates.has('same'), true)
  assert.equal(registry.byId.has('missing'), false)
  assert.equal(buildNumberingRegistry([{ no: 7, meta: { slide: { content: '<Theorem id="real"/>', frontmatter: { layout: 'section' } } } }], 'section').byId.get('real').number, '1.1')
  assert.equal(buildNumberingRegistry(deck.slice(0, 1)).byId.get('same').number, '1')
})

test('production metadata preserves reference numbers without publishing Markdown or Notes', () => {
  const slides = [
    slide('', { layout: 'section', section: 'Main' }),
    slide('<Theorem id="main"/><Notes audience="teacher"><Theorem id="private"/>SECRET</Notes>'),
    slide('', { appendix: true, layout: 'section', section: 'Proof' }),
    slide('<Theorem id="proof"/><EquationBlock id="eq"/>'),
  ]
  for (const scope of ['document', 'section']) {
    const original = buildNumberingRegistry(slides, scope)
    const built = slides.map((item, index) => ({ no: index + 1, meta: { slide: {
      content: '', frontmatter: { ...item.frontmatter, _scholarlyNumbering: original.entries.filter(entry => entry.slide === index + 1) },
    } } }))
    assert.deepEqual(buildNumberingRegistry(built, scope), original)
    assert.doesNotMatch(JSON.stringify(built), /SECRET|private|<Theorem/)
    const duplicate = structuredClone(built[1])
    duplicate.no = 5
    const registry = buildNumberingRegistry([...built, duplicate], scope)
    assert.equal(registry.duplicates.has('main'), true)
    assert.equal(registry.byId.has('main'), false)
  }
})
