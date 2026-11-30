import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { parser } = await import('@slidev/cli');

test('Builder retains the explicit insertion target across Webview focus', async () => {
  let receive, disposePanel, changeEditor, closeDocument;
  let disposed = 0;
  let editSucceeds = true;
  const warnings = [], errors = [], insertions = [], shown = [], notices = [], commands = [];
  let chooseProject = false;
  let projectDestination;
  const original = '---\ntheme: scholarly\ntitle: Original\nbibFile: ./refs.bib\n---\n\n# First\n\nKeep all content.\n\n---\nlayout: default\n---\n\n# Second\n';
  const editor = (languageId = 'markdown', content = original) => ({
    document: { languageId, isClosed: false, getText: () => content, offsetAt: () => 0, positionAt: offset => ({ offset }) },
    selection: { active: { line: 0, character: 10 } }, viewColumn: 1,
    edit: async callback => {
      if (!editSucceeds) return false;
      callback({
        insert: (position, content) => insertions.push({ position, content }),
        replace: (range, content) => insertions.push({ position: range.start, end: range.end, content })
      });
      return true;
    }
  });
  const first = editor();
  const panel = {
    reveal() {},
    onDidDispose(callback) { disposePanel = callback; },
    webview: {
      cspSource: 'self', asWebviewUri: uri => uri,
      onDidReceiveMessage(callback) { receive = callback; },
      postMessage() {}
    }
  };
  const vscode = {
    ViewColumn: { One: 1 }, Uri: { joinPath: (base, ...parts) => base.fsPath ? { scheme: 'file', fsPath: path.join(base.fsPath, ...parts) } : [base, ...parts].join('/') },
    Range: class { constructor(start, end) { this.start = start; this.end = end; } },
    env: { language: 'en' }, l10n: { t: (message, ...args) => message.replace('{0}', args[0]) },
    window: {
      activeTextEditor: first,
      createWebviewPanel() { this.activeTextEditor = undefined; return panel; },
      onDidChangeActiveTextEditor(callback) {
        changeEditor = callback; return { dispose() { disposed++; } };
      },
      async showTextDocument(document, options) {
        shown.push({ document, options });
        const visible = { ...first, document, selection: options?.selection || first.selection };
        this.activeTextEditor = visible;
        changeEditor(visible);
        return visible;
      },
      showSaveDialog: async () => projectDestination,
      showWarningMessage: message => warnings.push(message),
      showErrorMessage: message => errors.push(message),
      showInformationMessage: async (message, ...actions) => {
        notices.push({ message, actions });
        return chooseProject ? actions[0] : undefined;
      }
    },
    commands: { executeCommand: async (...args) => commands.push(args) },
    workspace: {
      onDidCloseTextDocument(callback) {
        closeDocument = callback; return { dispose() { disposed++; } };
      },
      openTextDocument: async options => ({ ...editor().document, content: options.fsPath ? readFileSync(options.fsPath, 'utf8') : options.content })
    }
  };
  const Module = require('node:module');
  const originalLoad = Module._load;
  Module._load = function (request, parent, isMain) {
    if (request === 'vscode') return vscode;
    if (request === './providers' && parent.filename.endsWith('/guiBuilder.js')) return { layouts: [] };
    return originalLoad.call(this, request, parent, isMain);
  };
  let openGuiBuilder;
  try {
    delete require.cache[require.resolve('../out/guiBuilder.js')];
    ({ openGuiBuilder } = require('../out/guiBuilder.js'));
  } finally {
    Module._load = originalLoad;
  }
  const context = { extensionUri: '/extension', extensionPath: path.resolve(import.meta.dirname, '..'), extension: { packageJSON: { version: '9.9.9' } }, subscriptions: [] };
  const state = { title: 'Native host test', slides: [{ layout: 'default', title: 'Inserted', body: 'Evidence' }] };
  const insert = () => receive({ type: 'insertSelectedSlide', state });
  const focusWebview = () => { vscode.window.activeTextEditor = undefined; changeEditor(undefined); };
  openGuiBuilder(context);
  focusWebview();
  await insert();
  assert.equal(shown[0].document, first.document);
  assert.equal(shown[0].options.selection, first.selection);
  assert.match(insertions[0].content, /# Inserted/);
  assert.equal(insertions[0].position.offset, original.length, 'append even when the cursor is inside headmatter');
  const before = await parser.parse(original);
  const after = await parser.parse(original + insertions[0].content);
  assert.equal(after.slides.length, before.slides.length + 1);
  assert.deepEqual(after.slides.slice(0, -1).map(s => [s.frontmatter, s.content]), before.slides.map(s => [s.frontmatter, s.content]));
  assert.equal(warnings.length, 0);

  changeEditor(editor('plaintext'));
  focusWebview();
  await insert();
  assert.equal(insertions.length, 1, 'a non-Markdown target must not fall back to the first file');
  assert.equal(warnings.length, 1);

  const untitled = editor();
  untitled.document.isUntitled = true;
  changeEditor(untitled);
  focusWebview();
  await insert();
  assert.equal(shown.at(-1).document, untitled.document);
  focusWebview();
  closeDocument(untitled.document);
  await insert();
  assert.equal(insertions.length, 2, 'closing the target clears it');
  assert.equal(warnings.length, 2);

  for (const whitespace of ['', '\n\n', '  \n\t\n']) {
    changeEditor(editor('markdown', whitespace));
    focusWebview();
    await insert();
    const change = insertions.at(-1);
    const content = whitespace.slice(0, change.position.offset) + change.content + whitespace.slice(change.end?.offset ?? change.position.offset);
    const empty = await parser.parse(content);
    assert.equal(empty.slides.length, 1, 'blank files must not gain an empty slide before the headmatter');
    assert.equal(empty.slides[0].frontmatter.theme, 'scholarly');
  }

  await receive({ type: 'generateNewDocument', state });
  assert.match(shown.at(-1).document.content, /^---\ntheme: scholarly/);
  const { BUILDER_TEMPLATES } = require('../out/sharedData.js');
  for (const template of BUILDER_TEMPLATES) {
    const previous = notices.length;
    await receive({ type: 'generateNewDocument', state: { ...template.deck, templateId: template.id } });
    if (['basic', 'zh', 'course-lecture', 'course-lecture-zh'].includes(template.id)) {
      assert.equal(notices.length, previous, 'plain templates need no bibliography prompt');
      if (template.id.startsWith('course-lecture')) {
        const deck = await parser.parse(shown.at(-1).document.content);
        assert.equal(deck.slides.length, 3);
        assert.equal(deck.slides[0].frontmatter.notes, false);
        assert.equal(deck.slides[2].frontmatter.notes.id, 'pooled-rate');
        assert.equal(deck.slides[2].frontmatter.section, template.id.endsWith('-zh') ? '合并计算与练习' : 'Pooling counts and practice');
        assert.equal(deck.slides[2].frontmatter.notes.section, undefined);
        assert.match(deck.slides[2].content, /<Notes audience="teacher">/);
      }
    } else {
      assert.equal(notices.length, previous + 1, `${template.id} must explain the bibliography dependency`);
      assert.match(notices.at(-1).message, /references\.bib/);
      assert.deepEqual(notices.at(-1).actions, ['Create complete project']);
    }
  }
  assert.equal(notices.length, 6);
  assert.equal(commands.length, 0, 'dismissing the prompt must leave the generated Markdown untouched');
  chooseProject = true;
  const paper = BUILDER_TEMPLATES.find(template => template.id === 'paper-talk');
  await receive({ type: 'generateNewDocument', state: { ...paper.deck, templateId: paper.id } });
  assert.deepEqual(commands, [], 'cancelled project destination writes nothing');
  assert.match(shown.at(-1).document.content, /bibFile: \.\/references\.bib/);
  const temporary = mkdtempSync(path.join(tmpdir(), 'scholarly-builder-host-'));
  try {
    chooseProject = false;
    projectDestination = { scheme: 'file', fsPath: path.join(temporary, 'My Talk') };
    const edited = { ...paper.deck, templateId: paper.id, title: 'My edited talk', slides: [{ layout: 'default', title: 'My custom slide', body: 'Edited material @lecun2015deep' }] };
    await receive({ type: 'createProject', state: edited });
    assert.match(readFileSync(path.join(projectDestination.fsPath, 'slides.md'), 'utf8'), /# My custom slide/);
    assert.match(readFileSync(path.join(projectDestination.fsPath, 'slides.md'), 'utf8'), /Edited material/);
    const manifest = JSON.parse(readFileSync(path.join(projectDestination.fsPath, 'package.json'), 'utf8'));
    const themeVersion = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')).version;
    assert.equal(manifest.devDependencies['slidev-theme-scholarly'], `^${themeVersion}`);
    assert.ok(existsSync(path.join(projectDestination.fsPath, 'references.bib')));
    const previousErrors = errors.length;
    await receive({ type: 'createProject', state: edited });
    assert.equal(errors.length, previousErrors + 1, 'existing projects cannot be overwritten');
    assert.match(errors.pop(), /not empty/);
    projectDestination = undefined;
  } finally { rmSync(temporary, { recursive: true, force: true }); }
  editSucceeds = false;
  focusWebview();
  await insert();
  assert.match(errors[0], /The slide could not be inserted/);
  disposePanel();
  assert.equal(disposed, 2, 'panel disposal removes target listeners');
  vscode.window.activeTextEditor = undefined;
  openGuiBuilder(context);
  await insert();
  assert.equal(warnings.length, 3, 'an empty editor environment has no stale target');
  assert.equal(errors.length, 1);
  disposePanel();
});
