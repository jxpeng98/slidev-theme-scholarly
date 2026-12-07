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
let suggestedFile;
let siteFolder = value => value;
const terminal = { show() {}, sendText(text) { sent.push(text); } };
const folder = { uri: { fsPath: '/course project' } };
const vscode = {
  TreeItem: class {}, EventEmitter: class { event() {} },
  Uri: { file: fsPath => ({ fsPath }) },
  l10n: { t: value => value },
  workspace: { getWorkspaceFolder: () => folder, workspaceFolders: [folder] },
  window: {
    activeTextEditor: { document: { languageId: 'markdown', isDirty: true, uri: { fsPath: '/course project/slides.md' }, async save() { saved = true; return true; } } },
    terminals: [terminal], createTerminal: () => terminal,
    showInputBox: async options => options.prompt.startsWith('Choose the output folder') ? siteFolder(options.value) : '/course project/slides.md',
    showQuickPick: async () => picks.shift(),
    showSaveDialog: async options => { suggestedFile = options.defaultUri?.fsPath; return output ? ({ fsPath: output }) : undefined; },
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
  assert.equal(suggestedFile, '/course project/private/notes-teacher-speaker-notes.pdf');
  assert.match(sent.at(-1), /'npx' '--no' 'scholarly' 'notes' 'export'/);
  assert.match(sent.at(-1), /'--audience' 'teacher' '--speaker-notes' '--output' '\/course project\/teacher notes.pdf'$/);
  picks = [{ value: 'teacher' }, { value: true }];
  await runCliAction('notesBuild');
  assert.match(sent.at(-1), /'notes' 'build'.*'--audience' 'teacher' '--speaker-notes' '--output' 'private\/notes-site-teacher-speaker-notes'$/);
  picks = [{ value: 'teacher' }, { value: false }];
  await runCliAction('notesBuild');
  assert.match(sent.at(-1), /'notes' 'build'.*'--audience' 'teacher' '--output' 'private\/notes-site-teacher'$/);
  picks = [{ value: 'student' }];
  await runCliAction('notesBuild');
  assert.match(sent.at(-1), /'--audience' 'student' '--output' 'dist\/notes-site'$/);
  picks = [{ value: 'student' }];
  await runCliAction('notesPreview');
  assert.match(sent.at(-1), /'notes' 'dev'.*'--audience' 'student'$/);
  const count = sent.length;
  picks = [undefined];
  await runCliAction('notesBuild');
  assert.equal(sent.length, count, 'cancelled edition selection must not launch a command');
  picks = [{ value: 'student' }];
  siteFolder = () => undefined;
  await runCliAction('notesBuild');
  siteFolder = value => value;
  assert.equal(sent.length, count, 'cancelled output folder must not launch a command');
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
  picks = [{ value: 'teacher' }, { value: true }, { value: 'letter' }];
  await runCliAction('handoutExport');
  assert.equal(suggestedFile, '/course project/private/slides-handout-teacher-speaker-notes.pdf');
  assert.match(sent.at(-1), /'npx' '--no' 'scholarly' 'handout'.*'--audience' 'teacher' '--speaker-notes' '--paper' 'letter' '--output' '\/course project\/handout.pdf'$/);
  picks = [{ value: 'student' }, { value: 'a4' }];
  await runCliAction('handoutExport');
  assert.equal(suggestedFile, '/course project/slides-handout-student.pdf');
  assert.match(sent.at(-1), /'--audience' 'student' '--paper' 'a4'/);
  assert.doesNotMatch(sent.at(-1), /--speaker-notes/);
  const count = sent.length;
  picks = [{ value: 'teacher' }, undefined];
  await runCliAction('handoutExport');
  assert.equal(sent.length, count);
  await runCliAction('checkOverflow');
  assert.match(sent.at(-1), /'npx' '--no' 'scholarly' 'check-overflow' '\/course project\/slides.md'/);
});
