import type { editor } from 'monaco-editor';
import type { MarkerSeverity } from './marker-severity';
import type { MonacoApi } from './monaco-api';
import type { MonacoMarker } from './monaco-marker';
import type { MonacoProblem } from './monaco-problem';

const NAMES: MarkerSeverity[] = ['error', 'warning', 'info', 'hint'];

/** The engine's numbers for the severities, by name. */
function numbers(monaco: MonacoApi): Record<MarkerSeverity, number> {
  const { Error, Warning, Info, Hint } = monaco.MarkerSeverity;
  return { error: Error, warning: Warning, info: Info, hint: Hint };
}

/** A marker as the engine takes it: what was left out is filled in from the text, and a line past its end is the last one. */
export function toMarkerData(monaco: MonacoApi, model: editor.ITextModel, marker: MonacoMarker): editor.IMarkerData {
  const last = model.getLineCount();
  const startLineNumber = Math.min(Math.max(1, marker.startLineNumber), last);
  const endLineNumber = Math.min(Math.max(startLineNumber, marker.endLineNumber ?? startLineNumber), last);
  return {
    message: marker.message,
    severity: numbers(monaco)[marker.severity ?? 'error'],
    startLineNumber,
    startColumn: marker.startColumn ?? 1,
    endLineNumber,
    endColumn: marker.endColumn ?? model.getLineMaxColumn(endLineNumber),
    source: marker.source,
    code: marker.code,
  };
}

/** A marker of the engine as the field reports it. `own` is the owner name of the markers given to the field. */
export function toProblem(monaco: MonacoApi, marker: editor.IMarker, own: string): MonacoProblem {
  const byNumber = numbers(monaco);
  return {
    message: marker.message,
    severity: NAMES.find((name) => byNumber[name] === marker.severity) ?? 'info',
    startLineNumber: marker.startLineNumber,
    startColumn: marker.startColumn,
    endLineNumber: marker.endLineNumber,
    endColumn: marker.endColumn,
    source: marker.source,
    code: typeof marker.code === 'string' ? marker.code : marker.code?.value,
    owner: marker.owner === own ? 'field' : marker.owner,
  };
}
