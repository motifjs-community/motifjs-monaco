import type { MarkerSeverity } from './marker-severity';

/** A marker the text carries now: one the app gave, or one a language service of the engine found. */
export interface MonacoProblem {
  message: string;
  severity: MarkerSeverity;
  startLineNumber: number;
  startColumn: number;
  endLineNumber: number;
  endColumn: number;
  source?: string;
  code?: string;
  /** Who set it: `'field'` for the markers given to the field, else the engine's name for the service (`'json'`, `'typescript'` …). */
  owner: string;
}
