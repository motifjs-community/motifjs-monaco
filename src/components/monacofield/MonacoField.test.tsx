import { reactive, type Component } from '@motifx/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeMonaco } from '../../../tests/fakes/FakeMonaco';
import { mountHost, settled } from '../../../tests/helpers';
import { setMonacoLoader } from '../../monaco/load-monaco';
import { MonacoDiffEditor } from '../monacodiffeditor/MonacoDiffEditor';
import { MonacoEditor } from '../monacoeditor/MonacoEditor';

// What the fields of the package share: the engine's theme made from the look, and the problems of the text in the
// validation. The look is given here as the styles would give it, on the field itself.

const hosts: Component[] = [];
let monaco: FakeMonaco;

beforeEach(() => {
  monaco = new FakeMonaco();
  setMonacoLoader(() => Promise.resolve(monaco.api));
});

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.documentElement.removeAttribute('data-theme');
  document.body.innerHTML = '';
});

async function place<T extends MonacoEditor | MonacoDiffEditor>(field: T): Promise<T> {
  hosts.push(mountHost(field));
  await settled();
  return field;
}

function look(field: MonacoEditor | MonacoDiffEditor, values: Record<string, string>): void {
  for (const [name, value] of Object.entries(values)) field.element.style.setProperty(`--_monaco-editor-${name}`, value);
}

const ERROR = { message: 'Expected }', severity: 8, startLineNumber: 1, startColumn: 2, endLineNumber: 1, endColumn: 2 };

describe('the look of the fields', () => {
  it('shows the engine a theme made from the look, before the editor is drawn', async () => {
    const field = new MonacoEditor({ value: 'x' });
    look(field, { bg: '#101214', color: '#f0f0f0', 'piece-keyword-color': '#ffb89c' });
    await place(field);
    const theme = monaco.shownTheme!;
    expect(theme.base).toBe('vs-dark');
    expect(theme.colors['editor.background']).toBe('#101214');
    expect(theme.colors['editor.foreground']).toBe('#f0f0f0');
    expect(theme.rules.find((rule) => rule.token === 'keyword')?.foreground).toBe('ffb89c');
    // Set once, and the editor was made after it: it never showed another theme.
    expect(monaco.themeSets.length).toBe(1);
    expect(monaco.last.options.theme).toBeUndefined();
  });

  it('makes the theme again when the look changes, and has the fonts measured again', async () => {
    const field = new MonacoEditor();
    look(field, { bg: '#ffffff' });
    await place(field);
    const first = monaco.theme;
    expect(monaco.shownTheme?.base).toBe('vs');
    look(field, { bg: '#000000' });
    document.documentElement.setAttribute('data-theme', 'dark');
    await vi.waitFor(() => expect(monaco.theme).not.toBe(first));
    expect(monaco.shownTheme?.colors['editor.background']).toBe('#000000');
    expect(monaco.shownTheme?.base).toBe('vs-dark');
    expect(monaco.remeasured).toBe(1);
  });

  it('makes one theme for the editors that have the same look', async () => {
    const one = new MonacoEditor();
    const two = new MonacoDiffEditor();
    look(one, { bg: '#ffffff', color: '#111111' });
    look(two, { bg: '#ffffff', color: '#111111' });
    await place(one);
    await place(two);
    expect(monaco.themes.size).toBe(1);
  });

  it('gives the engine the font of the look, unless the developer gave one', async () => {
    // The engine arrives after the field is in the page, as it does in an app.
    let arrive = (): void => {};
    setMonacoLoader(() => new Promise((done) => (arrive = () => done(monaco.api))));
    const field = await place(new MonacoEditor());
    const host = field.element.querySelector<HTMLElement>('.mx-monaco-field__host')!;
    host.style.fontFamily = '"Mono One", monospace';
    host.style.fontSize = '15px';
    host.style.lineHeight = '22px';
    arrive();
    await settled();
    expect(monaco.last.options).toMatchObject({ fontFamily: '"Mono One", monospace', fontSize: 15, lineHeight: 22 });
    field.editorOptions = { fontSize: 18 };
    expect(monaco.last.options).toMatchObject({ fontFamily: '"Mono One", monospace', fontSize: 18, lineHeight: 22 });
  });

  it('shows the theme named instead, and the one of the look again when the name is taken away', async () => {
    const state = reactive({ theme: 'hc-black' as string | undefined });
    const field = new MonacoEditor({ theme: () => state.theme });
    look(field, { bg: '#ffffff' });
    await place(field);
    expect(monaco.theme).toBe('hc-black');
    expect(monaco.themes.size).toBe(0);
    state.theme = undefined;
    await settled();
    expect(monaco.shownTheme?.colors['editor.background']).toBe('#ffffff');
    field.theme = 'vs-dark';
    expect(monaco.theme).toBe('vs-dark');
  });

  it('stops following the look when the field goes', async () => {
    const field = new MonacoEditor();
    look(field, { bg: '#ffffff' });
    await place(field);
    await field.dispose();
    const sets = monaco.themeSets.length;
    document.documentElement.setAttribute('data-theme', 'dark');
    await settled(12);
    expect(monaco.themeSets.length).toBe(sets);
  });
});

describe('the problems of the text in the validation', () => {
  it('fails the field on an error a language service found, with the error’s own message', async () => {
    const field = await place(new MonacoEditor({ value: '{', language: 'json' }));
    monaco.editor.setModelMarkers(monaco.last.model, 'json', [ERROR]);
    expect(field.isValid).toBe(true);
    expect(await field.validate()).toBe(false);
    expect(field.isValid).toBe(false);
    expect(field.validationMessage).toBe('Expected }');
  });

  it('fails on an error among the markers given, the first in the text, and passes warnings', async () => {
    const field = await place(new MonacoEditor({ value: 'a\nb\nc', markers: [{ message: 'Slow', severity: 'warning', startLineNumber: 1 }] }));
    expect(await field.validate()).toBe(true);
    field.markers = [
      { message: 'Third', startLineNumber: 3 },
      { message: 'Second', startLineNumber: 2 },
      { message: 'Slow', severity: 'warning', startLineNumber: 1 },
    ];
    await settled();
    expect(field.isValid).toBe(false);
    expect(field.validationMessage).toBe('Second');
  });

  it('checks itself again when the problems change, once it was validated', async () => {
    const field = await place(new MonacoEditor({ value: '{', language: 'json' }));
    const model = monaco.last.model;
    monaco.editor.setModelMarkers(model, 'json', [ERROR]);
    // Not validated yet: the problems are told, and the field shows no error of its own.
    expect(field.isValid).toBe(true);
    await field.validate();
    expect(field.isValid).toBe(false);
    monaco.editor.setModelMarkers(model, 'json', []);
    await settled();
    expect(field.isValid).toBe(true);
    field.resetValidation();
    monaco.editor.setModelMarkers(model, 'json', [ERROR]);
    await settled();
    expect(field.isValid).toBe(true);
  });

  it('waits for the problems of a text that just changed, and answers with them', async () => {
    const field = await place(new MonacoEditor({ value: '{}', language: 'json' }));
    const model = monaco.last.model;
    monaco.editor.setModelMarkers(model, 'json', []);
    model.change('{');
    let answered = false;
    const answer = field.validate().then((valid) => {
      answered = true;
      return valid;
    });
    await settled();
    expect(answered).toBe(false);
    monaco.editor.setModelMarkers(model, 'json', [ERROR]);
    expect(await answer).toBe(false);
    expect(field.validationMessage).toBe('Expected }');
  });

  it('ends the wait when the service tells nothing: it found nothing new', async () => {
    const field = await place(new MonacoEditor({ value: '{}', language: 'json' }));
    monaco.last.model.change('{ }');
    const started = performance.now();
    expect(await field.validate()).toBe(true);
    expect(performance.now() - started).toBeGreaterThan(600);
    // Nothing changed since: the next one answers at once.
    const again = performance.now();
    expect(await field.validate()).toBe(true);
    expect(performance.now() - again).toBeLessThan(200);
  });

  it('does not wait for a text no service looks at', async () => {
    const field = await place(new MonacoEditor({ value: 'a', language: 'sql' }));
    monaco.last.model.change('ab');
    const started = performance.now();
    expect(await field.validate()).toBe(true);
    expect(performance.now() - started).toBeLessThan(200);
  });

  it('waits for a checker of the app’s own once it told problems for the language', async () => {
    const field = await place(new MonacoEditor({ value: 'select', language: 'sql' }));
    const model = monaco.last.model;
    monaco.editor.setModelMarkers(model, 'sql-checker', [ERROR]);
    monaco.editor.setModelMarkers(model, 'sql-checker', []);
    model.change('select 1');
    let answered = false;
    const answer = field.validate().then((valid) => {
      answered = true;
      return valid;
    });
    await settled();
    expect(answered).toBe(false);
    monaco.editor.setModelMarkers(model, 'sql-checker', [ERROR]);
    expect(await answer).toBe(false);
  });

  it('leaves the problems out of the validation when it is told to', async () => {
    const field = await place(new MonacoEditor({ value: '{', language: 'json', checkProblems: false }));
    monaco.editor.setModelMarkers(monaco.last.model, 'json', [ERROR]);
    expect(await field.validate()).toBe(true);
    field.checkProblems = true;
    expect(await field.validate()).toBe(false);
    field.checkProblems = false;
    await settled();
    expect(field.isValid).toBe(true);
  });

  it('checks the changed text of a diff editor the same way', async () => {
    const field = await place(new MonacoDiffEditor({ original: '{}', value: '{', language: 'json' }));
    const changed = monaco.lastDiff.getModel()!.modified;
    monaco.editor.setModelMarkers(changed, 'json', [ERROR]);
    expect(await field.validate()).toBe(false);
    expect(field.validationMessage).toBe('Expected }');
  });

  it('lets a validation that waits go when the field is disposed', async () => {
    const field = await place(new MonacoEditor({ value: '{}', language: 'json' }));
    monaco.last.model.change('{ }');
    const answer = field.validate();
    await field.dispose();
    await expect(answer).resolves.toBeTypeOf('boolean');
  });
});
