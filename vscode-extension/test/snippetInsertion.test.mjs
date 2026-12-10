import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { parser } from '@slidev/cli';

const require = createRequire(import.meta.url);
const Module = require('node:module');
const originalLoad = Module._load;
const vscode = {
  EndOfLine: { CRLF: 2 },
  TreeItem: class {},
  EventEmitter: class { event() {} },
  SnippetString: class { constructor(value) { this.value = value; } },
  Range: class { constructor(start, end) { this.start = start; this.end = end; } },
  window: { showWarningMessage() {} },
  l10n: { t: value => value }
};
Module._load = function (request, parent, main) {
  return request === 'vscode' ? vscode : originalLoad.call(this, request, parent, main);
};
let insertSnippet;
try {
  ({ insertSnippet } = require('../out/commands.js'));
} finally {
  Module._load = originalLoad;
}

function editorFor(text, cursor = 0, eol = 1) {
  const editor = {
    document: { languageId: 'markdown', eol, getText: () => text, positionAt: offset => ({ offset }) },
    async insertSnippet(snippet, location, options) {
      const start = location?.start?.offset ?? location?.offset ?? cursor;
      const end = location?.end?.offset ?? start;
      // Resolve the simple placeholders used by the catalog; native host checks
      // verify VS Code's actual snippet expansion separately.
      const indent = options?.keepWhitespace ? '' : text.slice(0, start).split('\n').at(-1).match(/^[\t ]*/)[0];
      const body = snippet.value.replace(/\$\{\d+:([^}]+)\}/g, '$1').replace(/\$\d+/g, '')
        .replace(/\n/g, '\n' + indent);
      text = text.slice(0, start) + body + text.slice(end);
      return true;
    }
  };
  vscode.window.activeTextEditor = editor;
  return editor;
}

test('whole-slide insertion preserves the deck regardless of cursor or line endings', async () => {
  const catalog = JSON.parse(await readFile(new URL('../snippets/layouts.json', import.meta.url), 'utf8'));
  const snippet = catalog['Slidev Scholarly: Default Layout'].body.join('\n');
  for (const eol of ['\n', '\r\n']) {
    const original = ['---', 'theme: scholarly', 'title: Original', '---', '', '# First', '',
      '```yaml', '---', 'layout: code-example', '```', '', '  - Last indented item.'].join(eol);
    const before = await parser.parse(original);
    for (const cursor of [0, original.indexOf('title:'), original.indexOf('layout: code'), original.length - 4, original.length]) {
      const editor = editorFor(original, cursor, eol === '\r\n' ? 2 : 1);
      await insertSnippet(snippet, true);
      const output = editor.document.getText();
      assert.ok(output.startsWith(original + eol + eol), 'original content and headmatter stay intact');
      if (eol === '\r\n') assert.doesNotMatch(output, /(?<!\r)\n/);
      const after = await parser.parse(output);
      assert.equal(after.slides.length, before.slides.length + 1);
      assert.deepEqual(after.slides[0].frontmatter, before.slides[0].frontmatter);
      assert.equal(after.slides[0].content, before.slides[0].content);
      assert.equal(after.slides.at(-1).frontmatter.layout, 'default');
    }
  }
  for (const original of ['', ' \n \n']) {
    const editor = editorFor(original);
    await insertSnippet(snippet, true);
    const parsed = await parser.parse(editor.document.getText());
    assert.equal(parsed.slides.length, 1);
    assert.equal(parsed.slides[0].frontmatter.layout, 'default');
  }
});

test('inline content still inserts at the cursor and non-Markdown files stay untouched', async () => {
  const editor = editorFor('Before after', 7);
  await insertSnippet('@paper ');
  assert.equal(editor.document.getText(), 'Before @paper after');
  editor.document.languageId = 'plaintext';
  await insertSnippet('---\nlayout: default\n---', true);
  assert.equal(editor.document.getText(), 'Before @paper after');
});
