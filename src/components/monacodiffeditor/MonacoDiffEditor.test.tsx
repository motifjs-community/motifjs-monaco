import { reactive, type Component } from '@motifx/core';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FakeMonaco } from '../../../tests/fakes/FakeMonaco';
import { mountHost, settled, trackComponents } from '../../../tests/helpers';
import { setMonacoLoader } from '../../monaco/load-monaco';
import { MonacoDiffEditor } from './MonacoDiffEditor';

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

async function place(editor: MonacoDiffEditor): Promise<MonacoDiffEditor> {
  hosts.push(mountHost(editor));
  await settled();
  return editor;
}

describe('MonacoDiffEditor', () => {
  it('makes the editor with the two texts, in the language given', async () => {
    const field = await place(new MonacoDiffEditor({ label: 'Review', original: 'a', value: 'b', language: 'sql', sideBySide: false }));
    const editor = monaco.lastDiff;
    const { original, modified } = editor.getModel()!;
    expect(editor.element).toBe(field.element.querySelector('.mx-monaco-field__host'));
    expect([original.getValue(), original.language]).toEqual(['a', 'sql']);
    expect([modified.getValue(), modified.language]).toEqual(['b', 'sql']);
    expect(editor.options).toMatchObject({ renderSideBySide: false, readOnly: false, ariaLabel: 'Review' });
    expect(field.editor).toBe(editor);
    expect(field.element.classList.contains('mx-monaco-diff-editor')).toBe(true);
  });

  it('names both texts for screen readers: the label, and `originalLabel` for the original', async () => {
    const field = await place(new MonacoDiffEditor({ label: '&Query', original: 'a', value: 'b' }));
    const editor = monaco.lastDiff;
    expect([editor.originalEditor.options.ariaLabel, editor.modifiedEditor.options.ariaLabel]).toEqual(['Query', 'Query']);
    field.originalLabel = 'Saved query';
    expect([editor.originalEditor.options.ariaLabel, editor.modifiedEditor.options.ariaLabel]).toEqual(['Saved query', 'Query']);
    field.label = 'Draft';
    expect([editor.originalEditor.options.ariaLabel, editor.modifiedEditor.options.ariaLabel]).toEqual(['Saved query', 'Draft']);
  });

  it('leaves the layout to the engine when it is not given, and follows it when it is', async () => {
    const state = reactive({ beside: true });
    await place(new MonacoDiffEditor());
    expect('renderSideBySide' in monaco.lastDiff.options).toBe(false);
    await place((<MonacoDiffEditor sideBySide={() => state.beside} />) as MonacoDiffEditor);
    expect(monaco.lastDiff.options.renderSideBySide).toBe(true);
    state.beside = false;
    await settled();
    expect(monaco.lastDiff.options.renderSideBySide).toBe(false);
  });

  it('binds the changed text both ways, and writes a text from outside as a step of its own', async () => {
    const state = reactive({ draft: 'b' });
    const changes: boolean[] = [];
    await place((<MonacoDiffEditor original="a" x-model={() => state.draft} onValueChanged={(e) => changes.push(e.byUser)} />) as MonacoDiffEditor);
    changes.length = 0;
    const { modified } = monaco.lastDiff.getModel()!;
    modified.change('bc');
    await settled();
    expect(state.draft).toBe('bc');
    expect(modified.writes).toBe(0);
    state.draft = 'd';
    await settled();
    expect(modified.getValue()).toBe('d');
    expect(modified.history).toEqual(['stop', 'edit', 'stop']);
    expect(changes).toEqual([true, false]);
  });

  it('follows the original text and the language', async () => {
    const state = reactive({ saved: 'a', language: 'json' });
    const field = await place((<MonacoDiffEditor original={() => state.saved} language={() => state.language} value="b" />) as MonacoDiffEditor);
    const { original, modified } = monaco.lastDiff.getModel()!;
    state.saved = 'a2';
    state.language = 'yaml';
    await settled();
    expect(original.getValue()).toBe('a2');
    expect(original.sets).toBe(1);
    expect([original.language, modified.language]).toEqual(['yaml', 'yaml']);
    state.saved = 'a2';
    await settled();
    expect(original.sets).toBe(1);
    // The original is not the value: it changes nothing the field reports.
    expect(field.value).toBe('b');
  });

  it('tells how many places differ, and moves between them', async () => {
    const counts: number[] = [];
    const field = await place(new MonacoDiffEditor({ original: 'a', value: 'b', onDiffUpdated: (e) => counts.push(e.changes) }));
    expect(field.changeCount).toBe(0);
    monaco.lastDiff.compared(3);
    expect(counts).toEqual([3]);
    expect(field.changeCount).toBe(3);
    field.goToNextChange();
    field.goToPreviousChange();
    expect(monaco.lastDiff.went).toEqual(['next', 'previous']);
  });

  it('hands read-only, disabled and the width of a tab on', async () => {
    const field = await place(new MonacoDiffEditor({ original: 'a', value: 'b', tabSize: 2 }));
    const editor = monaco.lastDiff;
    const { original, modified } = editor.getModel()!;
    expect([original.options.tabSize, modified.options.tabSize]).toEqual([2, 2]);
    field.tabSize = 8;
    expect([original.options.tabSize, modified.options.tabSize]).toEqual([8, 8]);
    field.readOnly = true;
    expect(editor.options).toMatchObject({ readOnly: true, tabIndex: 0 });
    field.readOnly = false;
    field.enabled = false;
    expect(editor.options).toMatchObject({ readOnly: true, domReadOnly: true, tabIndex: -1 });
  });

  it('puts focus and the commands in the changed text', async () => {
    const field = await place(new MonacoDiffEditor({ original: 'a', value: 'b' }));
    const editor = monaco.lastDiff;
    expect(field.focus()).toBe(true);
    expect(editor.modifiedEditor.focused).toBe(true);
    expect(editor.originalEditor.focused).toBe(false);
    editor.modifiedEditor.selection = { start: 1, end: 1 };
    field.insertText('!');
    expect(field.value).toBe('b!');
  });

  it('disposes the editor and both texts with the field', async () => {
    const field = await place(new MonacoDiffEditor({ original: 'a', value: 'b' }));
    const editor = monaco.lastDiff;
    const { original, modified } = editor.getModel()!;
    await field.dispose();
    expect(editor.disposed).toBe(true);
    expect([original.disposed, modified.disposed]).toEqual([true, true]);
    expect(field.editor).toBeNull();
  });

  it('leaves no component, editor or text behind after 100 mounts', async () => {
    const tracker = trackComponents();
    try {
      const before = tracker.alive;
      for (let i = 0; i < 100; i++) {
        const host = mountHost(new MonacoDiffEditor({ label: 'Review', original: 'a', value: String(i) }));
        await settled(2);
        await host.dispose();
      }
      await settled();
      expect(tracker.alive).toBe(before);
      expect(monaco.diffEditors.length).toBe(100);
      expect(monaco.diffEditors.every((editor) => editor.disposed)).toBe(true);
      expect(monaco.models.length).toBe(200);
      expect(monaco.models.every((model) => model.disposed)).toBe(true);
    } finally {
      tracker.stop();
    }
  });
});
