import type { ComponentBase } from '@motifx/core';

export interface DiffUpdatedEventArgs {
  /** The number of places where the two texts differ. */
  changes: number;
  source: ComponentBase;
}
