import type { MarkerSeverity } from './marker-severity';

/**
 * A place in the text to mark, with what is wrong there: an error from the server, a warning of the app's own.
 * Lines and columns count from 1. Only the message and the first line are needed.
 */
export interface MonacoMarker {
  message: string;
  /** The default is `'error'`. */
  severity?: MarkerSeverity;
  startLineNumber: number;
  /** The default is the start of the line. */
  startColumn?: number;
  /** The default is the first line. */
  endLineNumber?: number;
  /** The default is the end of the last line. */
  endColumn?: number;
  /** Who says so, shown with the message: `'server'`, the name of a check. */
  source?: string;
  code?: string;
}
