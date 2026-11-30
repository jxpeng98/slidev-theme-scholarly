import * as vscode from 'vscode';
import * as path from 'node:path';
import { parseBuilderConfigSource, renderBuilderMarkdown, renderBuilderSlides, type BuilderDeckState } from './guiBuilderModel';
import { renderGuiBuilderHtml, type GuiBuilderLayoutOption } from './guiBuilderView';
import { layouts } from './providers';
import { BUILDER_TEMPLATES, COLOR_THEMES, CONTENT_MODES, FONT_THEMES, SURFACE_MODES } from './sharedData';
import { isChineseUi, localizeDetail, t } from './localization';

type BuilderMessage = {
  type?: 'generateNewDocument' | 'createProject' | 'insertSelectedSlide' | 'previewSelectedSlide';
  state?: BuilderDeckState;
};

let currentPanel: vscode.WebviewPanel | undefined;
let insertionTarget: vscode.TextEditor | undefined;
let creatingProject = false;

export function openGuiBuilder(context: vscode.ExtensionContext): void {
  if (vscode.window.activeTextEditor || !currentPanel)
    insertionTarget = vscode.window.activeTextEditor;
  if (currentPanel) {
    currentPanel.reveal(vscode.ViewColumn.One);
    return;
  }

  const panel = vscode.window.createWebviewPanel(
    'slidevScholarlyGuiBuilder',
    t('Slidev Scholarly Deck Builder'),
    vscode.ViewColumn.One,
    {
      enableScripts: true,
      retainContextWhenHidden: true,
      localResourceRoots: [
        vscode.Uri.joinPath(context.extensionUri, 'media'),
        vscode.Uri.joinPath(context.extensionUri, 'out')
      ]
    }
  );

  currentPanel = panel;
  const editorChanges = vscode.window.onDidChangeActiveTextEditor(editor => {
    // A Webview clears activeTextEditor. Keep the last explicit target, including
    // non-Markdown editors so they cannot silently fall back to an older file.
    if (editor) insertionTarget = editor;
  });
  const documentClosures = vscode.workspace.onDidCloseTextDocument(document => {
    if (insertionTarget?.document === document) insertionTarget = undefined;
  });
  panel.onDidDispose(() => {
    currentPanel = undefined;
    insertionTarget = undefined;
    editorChanges.dispose();
    documentClosures.dispose();
  }, null, context.subscriptions);

  panel.webview.html = renderGuiBuilderHtml({
    nonce: getNonce(),
    cspSource: panel.webview.cspSource,
    language: isChineseUi() ? 'zh-cn' : 'en',
    layouts: getLayoutOptions(panel.webview, context.extensionUri),
    templates: BUILDER_TEMPLATES.map(template => ({
      ...template,
      label: t(template.label),
      description: localizeDetail(template.description, t('Ready-to-use presentation workflow'))
    })),
    colorThemes: COLOR_THEMES.map(theme => ({
      ...theme,
      label: t(theme.label),
      description: localizeDetail(theme.description, t('Color palette for the presentation'))
    })),
    fontThemes: FONT_THEMES.map(theme => ({
      ...theme,
      label: t(theme.label),
      description: localizeDetail(theme.description, t('Font pairing for the presentation'))
    })),
    contentModes: CONTENT_MODES.map(mode => ({ ...mode, label: t(mode.label) })),
    surfaceModes: SURFACE_MODES.map(mode => ({ ...mode, label: t(mode.label) })),
    styleUri: panel.webview.asWebviewUri(
      vscode.Uri.joinPath(context.extensionUri, 'media', 'gui-builder.css')
    ).toString(),
    scriptUri: panel.webview.asWebviewUri(
      vscode.Uri.joinPath(context.extensionUri, 'out', 'guiBuilderWebview.js')
    ).toString(),
    validationScriptUri: panel.webview.asWebviewUri(
      vscode.Uri.joinPath(context.extensionUri, 'out', 'guiBuilderValidation.js')
    ).toString()
  });

  panel.webview.onDidReceiveMessage(
    message => handleBuilderMessage(panel, message, context),
    undefined,
    context.subscriptions
  );
}

async function handleBuilderMessage(panel: vscode.WebviewPanel, message: BuilderMessage, context: vscode.ExtensionContext): Promise<void> {
  if (!message?.type || !message.state) return;
  try {
    if (message.type === 'previewSelectedSlide') {
      const slide = message.state.slides?.[0];
      await panel.webview.postMessage({
        type: 'selectedSlidePreview',
        markdown: slide ? renderBuilderSlides([slide], message.state.lang).trim() : ''
      });
      return;
    }

    if (message.type === 'generateNewDocument' || message.type === 'createProject') {
      if (typeof message.state.title !== 'string' || !message.state.title.trim())
        throw new Error(t('Add a presentation title before creating Markdown.'));
      if (!Array.isArray(message.state.slides) || !message.state.slides.length)
        throw new Error(t('Add at least one slide before creating Markdown.'));
      if (message.type === 'createProject') {
        if (creatingProject) return;
        creatingProject = true;
        try {
          await createBuilderProject(message.state, context);
        } finally {
          creatingProject = false;
        }
        return;
      }
      const document = await vscode.workspace.openTextDocument({
        language: 'markdown',
        content: renderBuilderMarkdown(message.state)
      });
      await vscode.window.showTextDocument(document);
      const bibFile = parseBuilderConfigSource(message.state.frontmatterSource || '').bibFile;
      if (typeof bibFile === 'string' && bibFile.trim()) {
        const template = BUILDER_TEMPLATES.find(item => item.id === message.state?.templateId);
        const action = t('Create complete project');
        const selected = await vscode.window.showInformationMessage(
          t('This outline needs {0} beside the saved Markdown. Create a complete project to include it with your current outline.', bibFile),
          ...(template ? [action] : [])
        );
        if (template && selected === action)
          await createBuilderProject(message.state, context);
      }
      return;
    }

    if (message.type === 'insertSelectedSlide') {
      const target = vscode.window.activeTextEditor || insertionTarget;
      if (!target || target.document.isClosed || target.document.languageId !== 'markdown') {
        vscode.window.showWarningMessage(t('Open a Markdown file before inserting a slide'));
        return;
      }

      const slide = message.state.slides?.[0];
      if (!slide) return;
      const selection = target.selection;
      const editor = await vscode.window.showTextDocument(target.document, {
        viewColumn: target.viewColumn,
        selection
      });
      const content = editor.document.getText();
      const markdown = content.trim()
        ? '\n\n' + renderBuilderSlides([slide], message.state.lang)
        : renderBuilderMarkdown({ lang: message.state.lang, slides: [slide] });
      const inserted = await editor.edit(editBuilder => {
        const end = editor.document.positionAt(content.length);
        if (content.trim()) editBuilder.insert(end, markdown);
        else editBuilder.replace(new vscode.Range(editor.document.positionAt(0), end), markdown);
      });
      if (!inserted) throw new Error(t('The slide could not be inserted. Try again in the target Markdown file.'));
    }
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    if (message.type === 'previewSelectedSlide') {
      await panel.webview.postMessage({ type: 'selectedSlidePreview', markdown: '', error: detail });
      return;
    }
    vscode.window.showErrorMessage(t('Deck Builder could not finish the action: {0}', detail));
  } finally {
    if (message.type === 'createProject' && !creatingProject)
      await panel.webview.postMessage({ type: 'projectCreationFinished' });
  }
}

async function createBuilderProject(state: BuilderDeckState, context: vscode.ExtensionContext): Promise<void> {
  const template = BUILDER_TEMPLATES.find(item => item.id === state.templateId);
  if (!template) throw new Error(t('Choose a workflow before creating a project.'));
  const config = parseBuilderConfigSource(state.frontmatterSource || '');
  const bibFile = config.bibFile === undefined ? './references.bib' : config.bibFile;
  const markdown = renderBuilderMarkdown(config.bibFile !== undefined ? state : {
    ...state, frontmatterSource: `${state.frontmatterSource || ''}\nbibFile: ./references.bib`
  });
  const base = vscode.workspace.workspaceFolders?.[0]?.uri;
  const destination = await vscode.window.showSaveDialog({
    title: t('Choose a new or empty project folder'),
    saveLabel: t('Create project'),
    defaultUri: base ? vscode.Uri.joinPath(base, 'my-talk') : undefined
  });
  if (!destination) return;
  if (destination.scheme !== 'file')
    throw new Error(t('Choose a folder on the extension host filesystem. Virtual workspaces are not supported.'));
  const { createProject } = require('../shared/project.cjs');
  createProject({
    templateRoot: path.join(context.extensionPath, 'templates'),
    targetDir: destination.fsPath, template: template.id,
    version: context.extension.packageJSON.version, markdown, bibFile
  });
  const document = await vscode.workspace.openTextDocument(vscode.Uri.joinPath(destination, 'slides.md'));
  await vscode.window.showTextDocument(document);
  const open = t('Open project folder');
  void vscode.window.showInformationMessage(
    t('Project created with your outline and bibliography. Run pnpm install, then pnpm run dev in the project folder.'), open
  ).then(async choice => {
    if (choice !== open) return;
    try {
      await vscode.commands.executeCommand('vscode.openFolder', destination, { forceNewWindow: true });
    } catch (error) {
      vscode.window.showErrorMessage(t('Deck Builder could not finish the action: {0}', String(error)));
    }
  });
}

function getLayoutOptions(webview: vscode.Webview, extensionUri: vscode.Uri): GuiBuilderLayoutOption[] {
  return layouts.map(layout => ({
    id: layout.id || layout.label,
    label: layout.label,
    description: layout.description,
    category: layout.category,
    image: webview.asWebviewUri(
      vscode.Uri.joinPath(
        extensionUri,
        'media',
        'previews',
        'layouts',
        `${layout.id || layout.label}.png`
      )
    ).toString(),
    useFor: layout.details?.useFor,
    features: layout.details?.features,
    tags: layout.details?.tags,
    config: layout.details?.config,
    slots: layout.details?.slots
  }));
}

function getNonce(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let nonce = '';
  for (let i = 0; i < 32; i += 1) {
    nonce += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return nonce;
}
