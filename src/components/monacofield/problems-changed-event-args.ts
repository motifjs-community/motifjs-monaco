import type { ComponentBase } from '@motifx/core';
import type { MonacoProblem } from '../../monaco/monaco-problem';

export interface ProblemsChangedEventArgs {
  /** Every marker the text carries now. */
  problems: readonly MonacoProblem[];
  /** How many of them are errors. */
  errors: number;
  /** How many of them are warnings. */
  warnings: number;
  source: ComponentBase;
}
