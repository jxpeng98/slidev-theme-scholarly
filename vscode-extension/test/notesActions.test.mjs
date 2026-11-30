import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Module = require('node:module');
const originalLoad = Module._load;
const sent = [];
let picks = [];
let saved = false;
let output = '/course project/teacher notes.pdf';
const terminal = { show() {}, sendText(text) { sent.push(text); } };
const folder = { uri: { fsPath: '/course project' } };
const vscode = {
  TreeItem: class {}, EventEmitter: class { event() {} },
  l10n: { t: value => value },
  workspace: { getWorkspaceFolder: () => folder, workspaceFolders: [folder] },
  window: {
    activeTextEditor: { document: { languageId: 'markdown', isDirty: true, uri: { fsPath: '/course project/slides.md' }, async save() { saved = true; return true; } } },
    terminals: [terminal], createTerminal: () => terminal,
    showInputBox: async () => '/course project/slides.md',
    showQuickPick: async () => picks.shift(),
    showSaveDialog: async () => output ? ({ fsPath: output }) : undefined,
    showInformationMessage: async () => {},
  }
};
Module._load = function (request, parent, main) { return request === 'vscode' ? vscode : originalLoad.call(this, request, parent, main); };
let runCliAction;
try { ({ runCliAction } = require('../out/commands.js')); }
finally { Module._load = originalLoad; }

test('Notes actions save source, use the installed CLI and pass explicit edition/output choices', async () => {
  picks = [{ value: 'teacher' }, { value: true }];
  await runCliAction('notesExport');
  assert.equal(saved, true);
  assert.match(sent.at(-1), /'npx' '--no' 'scholarly' 'notes' 'export'/);
  assert.match(sent.at(-1), /'--audience' 'teacher'.*'--output' '\/course project\/teacher notes.pdf' '--speaker-notes'/);
  picks = [{ value: 'teacher' }, { value: true }];
  await runCliAction('notesBuild');
  assert.match(sent.at(-1), /'notes' 'build'.*'--audience' 'teacher' '--speaker-notes'/);
  picks = [{ value: 'teacher' }, { value: false }];
  await runCliAction('notesBuild');
  assert.match(sent.at(-1), /'notes' 'build'.*'--audience' 'teacher'$/);
  picks = [{ value: 'student' }];
  await runCliAction('notesPreview');
  assert.match(sent.at(-1), /'notes' 'dev'.*'--audience' 'student'/);
  assert.doesNotMatch(sent.at(-1), /--speaker-notes/);
  const count = sent.length;
  picks = [undefined];
  await runCliAction('notesBuild');
  assert.equal(sent.length, count, 'cancelled edition selection must not launch a command');
});


test('student HTML action uses the installed CLI, saves source and honors export cancellation', async () => {
  saved = false; output = '/course project/student slides.html';
  await runCliAction('slidesHtml');
  assert.equal(saved, true);
  assert.match(sent.at(-1), /'npx' '--no' 'scholarly' 'export'/);
  assert.match(sent.at(-1), /'--format' 'html' '--output' '\/course project\/student slides.html'/);
  const count = sent.length; output = undefined;
  await runCliAction('slidesHtml');
  assert.equal(sent.length, count);
});

test('handout action passes the edition, paper and optional presenter notes to the local CLI', async () => {
  output = '/course project/handout.pdf';
  picks = [{ value: 'teacher' }, { value: 'letter' }, { value: true }];
  await runCliAction('handoutExport');
  assert.match(sent.at(-1), /'npx' '--no' 'scholarly' 'handout'.*'--audience' 'teacher' '--paper' 'letter'.*'--speaker-notes'/);
  picks = [{ value: 'student' }, { value: 'a4' }];
  await runCliAction('handoutExport');
  assert.match(sent.at(-1), /'--audience' 'student' '--paper' 'a4'/);
  assert.doesNotMatch(sent.at(-1), /--speaker-notes/);
  const count = sent.length;
  picks = [{ value: 'teacher' }, undefined];
  await runCliAction('handoutExport');
  assert.equal(sent.length, count);
  await runCliAction('checkOverflow');
  assert.match(sent.at(-1), /'npx' '--no' 'scholarly' 'check-overflow' '\/course project\/slides.md'/);
});
