import { errorHandler, reactive, type Component } from '@motifx/core';
import { Stack } from '@motifx-community/ui';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FakeMonaco } from '../../../tests/fakes/FakeMonaco';
import { mountHost, settled, trackComponents } from '../../../tests/helpers';
import { setMonacoLoader } from '../../monaco/load-monaco';
import type { MonacoLoader } from '../../monaco/monaco-loader';
import type { MonacoMarker } from '../../monaco/monaco-marker';
import { MonacoEditor } from './MonacoEditor';

// Checked by the compiler only: the engine's editor-only entry gives what a loader must.
export const editorOnly: MonacoLoader = () => import('monaco-editor/editor');

const hosts: Component[] = [];
let monaco: FakeMonaco;

beforeEach(() => {
  monaco = new FakeMonaco();
  setMonacoLoader(() => Promise.resolve(monaco.api));
});

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.body.innerHTML = '';
});

async function place(editor: MonacoEditor): Promise<MonacoEditor> {
  hosts.push(mountHost(editor));
  await settled();
  return editor;
}

describe('MonacoEditor', () => {
  it('makes the editor once it is in the page, with its value, language, read-only state and name', async () => {
    const field = new MonacoEditor({ label: '&Query', value: 'select 1', language: 'sql', readOnly: true });
    expect(monaco.editors.length).toBe(0);
    await place(field);
    expect(monaco.editors.length).toBe(1);
    const editor = monaco.last;
    expect(editor.element).toBe(field.element.querySelector('.mx-monaco-field__host'));
    expect(editor.options).toMatchObject({ value: 'select 1', language: 'sql', readOnly: true, ariaLabel: 'Query', automaticLayout: true });
    expect(field.editor).toBe(editor);
    expect(field.element.classList.contains('mx-monaco-editor')).toBe(true);
    expect(field.element.hasAttribute('data-stretch')).toBe(true);
  });

  it('gives the text the user types to x-model and reports it as the user’s', async () => {
    const state = reactive({ code: 'a' });
    const changes: { value: string; byUser: boolean }[] = [];
    const field = await place((<MonacoEditor x-model={() => state.code} onValueChanged={(e) => changes.push({ value: e.value, byUser: e.byUser })} />) as MonacoEditor);
    // The model's own value arriving is the field's news, not the user's.
    changes.length = 0;
    monaco.last.model.change('ab');
    await settled();
    expect(state.code).toBe('ab');
    expect(field.value).toBe('ab');
    expect(changes).toEqual([{ value: 'ab', byUser: true }]);
    // The text came from the editor: it is not written back into it.
    expect(monaco.last.model.writes).toBe(0);
  });

  it('writes a value changed outside into the editor once, and not as the user’s change', async () => {
    const state = reactive({ code: 'a' });
    const changes: boolean[] = [];
    await place((<MonacoEditor x-model={() => state.code} onValueChanged={(e) => changes.push(e.byUser)} />) as MonacoEditor);
    changes.length = 0;
    state.code = 'b';
    await settled();
    const model = monaco.last.model;
    expect(model.getValue()).toBe('b');
    expect(model.writes).toBe(1);
    // A step of its own in the undo history: one undo takes back this write alone.
    expect(model.history).toEqual(['stop', 'edit', 'stop']);
    expect(changes).toEqual([false]);
    state.code = 'b';
    await settled();
    expect(model.writes).toBe(1);
  });

  it('takes a value set programmatically before and after the engine arrives', async () => {
    const field = new MonacoEditor({ value: 'first' });
    field.value = 'second';
    await place(field);
    expect(monaco.last.model.getValue()).toBe('second');
    field.value = 'third';
    expect(monaco.last.model.getValue()).toBe('third');
  });

  it('hands a new language, read-only state and label on to the engine', async () => {
    const state = reactive({ language: 'json', locked: false, label: 'Settings' });
    const field = await place((<MonacoEditor label={() => state.label} language={() => state.language} readOnly={() => state.locked} />) as MonacoEditor);
    const editor = monaco.last;
    state.language = 'yaml';
    state.locked = true;
    state.label = 'Options';
    await settled();
    expect(editor.model.language).toBe('yaml');
    expect(editor.options.readOnly).toBe(true);
    expect(editor.options.ariaLabel).toBe('Options');
    expect(field.element.hasAttribute('data-readonly')).toBe(true);
    field.language = 'sql';
    expect(editor.model.language).toBe('sql');
  });

  it('writes the height given, and takes it away again', async () => {
    const field = await place(new MonacoEditor({ height: '12rem' }));
    expect(field.element.style.getPropertyValue('--_monaco-editor-height')).toBe('12rem');
    field.height = '';
    expect(field.element.style.getPropertyValue('--_monaco-editor-height')).toBe('');
  });

  it('puts focus in the editor, and not while it is disabled', async () => {
    const field = await place(new MonacoEditor({ label: 'Script' }));
    expect(field.focus()).toBe(true);
    expect(monaco.last.focused).toBe(true);
    monaco.last.focused = false;
    field.enabled = false;
    expect(field.focus()).toBe(false);
    expect(monaco.last.focused).toBe(false);
  });

  it('hands the options given to the engine, and the field’s own win over them', async () => {
    const state = reactive({ numbers: false, options: { fontSize: 13, readOnly: true, minimap: { side: 'left' as const } } });
    const field = await place(
      (<MonacoEditor lineNumbers={() => state.numbers} minimap={false} wordWrap tabSize={2} placeholder="Type a query" required editorOptions={() => state.options} />) as MonacoEditor,
    );
    const options = monaco.last.options;
    expect(options).toMatchObject({ fontSize: 13, lineNumbers: 'off', wordWrap: 'on', tabSize: 2, placeholder: 'Type a query', ariaRequired: true, tabIndex: 0 });
    expect(options.minimap).toEqual({ side: 'left', enabled: false });
    // `readOnly` is the field's to decide.
    expect(options.readOnly).toBe(false);
    state.numbers = true;
    state.options = { ...state.options, fontSize: 15 };
    await settled();
    expect(options).toMatchObject({ fontSize: 15, lineNumbers: 'on' });
    field.minimap = true;
    expect(options.minimap).toEqual({ side: 'left', enabled: true });
  });

  it('leaves to the engine what is not given, and reads options changed in place on refresh()', async () => {
    const given = { fontSize: 12 };
    const field = await place(new MonacoEditor({ editorOptions: given }));
    const options = monaco.last.options;
    expect('lineNumbers' in options || 'minimap' in options || 'wordWrap' in options || 'tabSize' in options).toBe(false);
    given.fontSize = 18;
    field.refresh();
    expect(options.fontSize).toBe(18);
  });

  it('tells when the editor is created, to a listener and to whoever waits', async () => {
    const created: unknown[] = [];
    const field = new MonacoEditor({ onEditorCreated: (e) => created.push(e.editor, e.monaco, e.source) });
    const waited = field.whenReady();
    expect(field.editor).toBeNull();
    expect(field.monaco).toBeNull();
    await place(field);
    expect(created).toEqual([monaco.last, monaco.api, field]);
    expect(await waited).toBe(monaco.last);
    expect(await field.whenReady()).toBe(monaco.last);
    expect(field.monaco).toBe(monaco.api);
  });

  it('takes no typing and no Tab stop while it is disabled', async () => {
    const field = await place(new MonacoEditor({ value: 'x' }));
    const options = monaco.last.options;
    expect(options).toMatchObject({ readOnly: false, domReadOnly: false, tabIndex: 0 });
    field.enabled = false;
    expect(options).toMatchObject({ readOnly: true, domReadOnly: true, tabIndex: -1 });
    field.insertText('y');
    expect(field.value).toBe('x');
    field.enabled = true;
    expect(options).toMatchObject({ readOnly: false, domReadOnly: false, tabIndex: 0 });
    field.tabStop = false;
    expect(options.tabIndex).toBe(-1);
  });

  it('takes no typing as soon as what holds it is disabled, and says so to screen readers', async () => {
    const state = reactive({ off: false });
    const field = new MonacoEditor({ value: 'x' });
    const holder = (<Stack enabled={() => !state.off} />) as Stack;
    holder.controls.add(field);
    hosts.push(mountHost(holder));
    await settled();
    const editor = monaco.last;
    const host = field.element.querySelector('.mx-monaco-field__host')!;
    state.off = true;
    await settled();
    expect(field.isEnabled).toBe(false);
    expect(field.enabled).toBe(true);
    expect(editor.options).toMatchObject({ readOnly: true, domReadOnly: true, tabIndex: -1 });
    expect(host.getAttribute('aria-disabled')).toBe('true');
    state.off = false;
    await settled();
    expect(editor.options).toMatchObject({ readOnly: false, domReadOnly: false, tabIndex: 0 });
    expect(host.hasAttribute('aria-disabled')).toBe(false);
  });

  it('is made unusable when it is placed into a holder that is disabled already', async () => {
    const holder = (<Stack enabled={false} />) as Stack;
    hosts.push(mountHost(holder));
    await settled();
    const field = new MonacoEditor({ value: 'x' });
    holder.controls.add(field);
    await settled();
    expect(monaco.last.options).toMatchObject({ readOnly: true, tabIndex: -1 });
    expect(field.focus()).toBe(false);
  });

  it('runs the engine’s actions, and says when there is none', async () => {
    const field = await place(new MonacoEditor());
    expect(await field.format()).toBe(false);
    monaco.last.actions.set('editor.action.formatDocument', 0);
    expect(await field.format()).toBe(true);
    expect(monaco.last.actions.get('editor.action.formatDocument')).toBe(1);
    expect(await field.runAction('no.such.action')).toBe(false);
  });

  it('inserts text at the selection as the user’s change, in a step of its own', async () => {
    const state = reactive({ code: 'ab' });
    const changes: boolean[] = [];
    const field = await place((<MonacoEditor x-model={() => state.code} onValueChanged={(e) => changes.push(e.byUser)} />) as MonacoEditor);
    changes.length = 0;
    const editor = monaco.last;
    editor.selection = { start: 1, end: 1 };
    field.insertText('-');
    await settled();
    expect(state.code).toBe('a-b');
    expect(changes).toEqual([true]);
    expect(editor.model.history).toEqual(['stop', 'edit', 'stop']);
    field.selectAll();
    expect(editor.selection).toBe('all');
    field.insertText('z');
    expect(field.value).toBe('z');
    field.undo();
    field.redo();
    expect(editor.triggered).toEqual(['undo', 'redo']);
  });

  it('marks the places given, filling in what is left out', async () => {
    const state = reactive({ markers: [{ message: 'Unknown column', startLineNumber: 2 }] as MonacoMarker[] });
    const field = await place(new MonacoEditor({ value: 'select x\nfrom t', markers: () => state.markers }));
    const own = () => monaco.markers.map(({ message, severity, startLineNumber, startColumn, endLineNumber, endColumn, source }) => ({ message, severity, startLineNumber, startColumn, endLineNumber, endColumn, source }));
    expect(own()).toEqual([{ message: 'Unknown column', severity: 8, startLineNumber: 2, startColumn: 1, endLineNumber: 2, endColumn: 7, source: undefined }]);
    state.markers = [{ message: 'Slow', severity: 'warning', startLineNumber: 1, startColumn: 8, endColumn: 9, source: 'server' }, { message: 'Past the end', startLineNumber: 9 }];
    await settled();
    expect(own()).toEqual([
      { message: 'Slow', severity: 4, startLineNumber: 1, startColumn: 8, endLineNumber: 1, endColumn: 9, source: 'server' },
      { message: 'Past the end', severity: 8, startLineNumber: 2, startColumn: 1, endLineNumber: 2, endColumn: 7, source: undefined },
    ]);
    field.markers = [];
    expect(monaco.markers).toEqual([]);
  });

  it('reports the problems of its text: its own markers and the ones a language service found', async () => {
    const heard: { errors: number; warnings: number; owners: string[] }[] = [];
    const field = await place(new MonacoEditor({ value: '{', language: 'json', onProblemsChanged: (e) => heard.push({ errors: e.errors, warnings: e.warnings, owners: e.problems.map((p) => p.owner) }) }));
    const other = await place(new MonacoEditor({ value: 'x' }));
    const [model, otherModel] = monaco.editors.map((editor) => editor.model);
    expect(field.problems).toEqual([]);
    heard.length = 0;
    monaco.editor.setModelMarkers(model, 'json', [{ message: 'Expected }', severity: 8, startLineNumber: 1, startColumn: 2, endLineNumber: 1, endColumn: 2 }]);
    field.markers = [{ message: 'Too short', severity: 'warning', startLineNumber: 1 }];
    // Markers of another text are not this field's news.
    monaco.editor.setModelMarkers(otherModel, 'json', [{ message: 'Elsewhere', severity: 8, startLineNumber: 1, startColumn: 1, endLineNumber: 1, endColumn: 2 }]);
    expect(heard).toEqual([
      { errors: 1, warnings: 0, owners: ['json'] },
      { errors: 1, warnings: 1, owners: ['json', 'field'] },
    ]);
    expect(field.problems.map((p) => [p.owner, p.severity, p.message])).toEqual([['json', 'error', 'Expected }'], ['field', 'warning', 'Too short']]);
    expect(other.problems.map((p) => p.message)).toEqual(['Elsewhere']);
    await field.dispose();
    await other.dispose();
    expect(monaco.markerListeners.size).toBe(0);
  });

  it('shows the text of a path, in the language the engine tells from it', async () => {
    const field = await place(new MonacoEditor({ path: 'src/orders.ts', value: 'export const a = 1;' }));
    const model = monaco.last.model;
    expect(String(model.uri)).toBe('file:///src/orders.ts');
    expect([model.getValue(), model.language]).toEqual(['export const a = 1;', 'typescript']);
    expect(field.language).toBe('typescript');
    expect(monaco.last.options.model).toBe(model);
  });

  it('keeps a text per path: each with its own content, undo history and place', async () => {
    const files = reactive([
      { path: 'a.sql', text: 'select 1' },
      { path: 'b.json', text: '{}' },
    ]);
    const state = reactive({ active: 0 });
    const field = await place((<MonacoEditor path={() => files[state.active].path} value={() => files[state.active].text} onValueChanged={(e) => e.byUser && (files[state.active].text = e.value)} />) as MonacoEditor);
    const editor = monaco.last;
    const a = editor.model;
    a.change('select 2');
    await settled();
    expect(files[0].text).toBe('select 2');

    state.active = 1;
    await settled();
    const b = editor.model;
    expect(b).not.toBe(a);
    expect([String(b.uri), b.getValue(), b.language]).toEqual(['file:///b.json', '{}', 'json']);
    // The first text is as the user left it: nothing was written into it on the way out.
    expect([a.getValue(), a.writes, a.sets]).toEqual(['select 2', 0, 0]);
    expect(field.value).toBe('{}');

    state.active = 0;
    await settled();
    expect(editor.model).toBe(a);
    expect(a.writes).toBe(0);
    expect(editor.restored).toEqual([null, { of: 'file:///a.sql' }]);
    expect(field.value).toBe('select 2');
  });

  it('does not write one document’s text into another when the value arrives before the path', async () => {
    const field = await place(new MonacoEditor({ path: 'a.sql', value: 'select 1' }));
    const editor = monaco.last;
    const a = editor.model;
    field.value = '{}';
    field.path = 'b.json';
    await settled();
    expect([a.getValue(), a.writes]).toEqual(['select 1', 0]);
    expect(editor.model.getValue()).toBe('{}');
  });

  it('takes the text of a document as its value when only the path changes', async () => {
    const changes: [string, boolean][] = [];
    const field = await place(new MonacoEditor({ path: 'a.sql', value: 'select 1', onValueChanged: (e) => changes.push([e.value, e.byUser]) }));
    const editor = monaco.last;
    field.path = 'b.sql';
    await settled();
    // A new document starts from the value there was.
    expect(editor.model.getValue()).toBe('select 1');
    editor.model.change('select 2');
    field.path = 'a.sql';
    await settled();
    expect(field.value).toBe('select 1');
    field.path = 'b.sql';
    await settled();
    expect(field.value).toBe('select 2');
    expect(changes).toEqual([['select 2', true], ['select 1', false], ['select 2', false]]);
    expect(monaco.models.every((model) => model.writes === 0)).toBe(true);
  });

  it('uses a text the engine already has under the path, and leaves it when it goes', async () => {
    const shared = monaco.editor.createModel('shared', 'sql', monaco.Uri.file('shared.sql'));
    const field = await place(new MonacoEditor({ path: 'shared.sql' }));
    expect(monaco.last.model).toBe(shared);
    expect(field.value).toBe('shared');
    field.path = 'own.sql';
    await settled();
    const own = monaco.last.model;
    await field.dispose();
    expect([shared.disposed, own.disposed]).toEqual([false, true]);
  });

  it('closes the text of a path it made, and not the one it shows', async () => {
    const field = await place(new MonacoEditor({ path: 'a.sql', value: 'a' }));
    const a = monaco.last.model;
    field.path = 'b.sql';
    await settled();
    const b = monaco.last.model;
    field.closePath('b.sql');
    expect(b.disposed).toBe(false);
    field.closePath('a.sql');
    expect(a.disposed).toBe(true);
    field.path = 'a.sql';
    await settled();
    // Closed, the path starts again as a new text.
    expect(monaco.last.model).not.toBe(a);
    expect(monaco.last.restored[monaco.last.restored.length - 1]).toBeNull();
  });

  it('sets the markers given on the text shown', async () => {
    const field = await place(new MonacoEditor({ path: 'a.sql', value: 'x', markers: [{ message: 'Bad', startLineNumber: 1 }] }));
    expect(monaco.markers.map((marker) => marker.address)).toEqual(['file:///a.sql']);
    field.path = 'b.sql';
    await settled();
    expect(monaco.markers.map((marker) => marker.address)).toEqual(['file:///a.sql', 'file:///b.sql']);
  });

  it('says whether the text has focus', async () => {
    const field = await place(new MonacoEditor());
    expect(field.focused).toBe(false);
    field.focus();
    expect(field.focused).toBe(true);
  });

  it('disposes the editor and its model with the field', async () => {
    const field = await place(new MonacoEditor({ value: 'x' }));
    const editor = monaco.last;
    await field.dispose();
    expect(editor.disposed).toBe(true);
    expect(editor.model.disposed).toBe(true);
    expect(field.editor).toBeNull();
  });

  it('makes no editor when the engine arrives after the field is gone', async () => {
    let arrive!: () => void;
    setMonacoLoader(() => new Promise((done) => (arrive = () => done(monaco.api))));
    const field = await place(new MonacoEditor());
    await field.dispose();
    arrive();
    await settled();
    expect(monaco.editors.length).toBe(0);
  });

  it('reports a load that failed, and the next editor loads again', async () => {
    const reported: unknown[] = [];
    const stop = errorHandler.addListener((error) => reported.push(error));
    let calls = 0;
    setMonacoLoader(() => (++calls === 1 ? Promise.reject(new Error('offline')) : Promise.resolve(monaco.api)));
    try {
      await place(new MonacoEditor());
      expect(monaco.editors.length).toBe(0);
      expect(reported.length).toBe(1);
      await place(new MonacoEditor());
      expect(calls).toBe(2);
      expect(monaco.editors.length).toBe(1);
    } finally {
      stop();
    }
  });

  it('leaves no component and no editor behind after 100 mounts', async () => {
    const tracker = trackComponents();
    try {
      const before = tracker.alive;
      for (let i = 0; i < 100; i++) {
        const host = mountHost(new MonacoEditor({ label: 'Code', value: String(i) }));
        await settled(2);
        await host.dispose();
      }
      await settled();
      expect(tracker.alive).toBe(before);
      expect(monaco.editors.length).toBe(100);
      expect(monaco.editors.every((editor) => editor.disposed && editor.model.disposed)).toBe(true);
    } finally {
      tracker.stop();
    }
  });
});
