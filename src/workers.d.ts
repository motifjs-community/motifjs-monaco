/**
 * Tells the engine how to start its workers: the editor's own, and those of the language services (JSON, CSS, HTML,
 * TypeScript and JavaScript). Call it once where the app starts, before the first editor is shown.
 *
 * @example
 * import { provideMonacoWorkers } from '@motifx-community/monaco/workers';
 *
 * provideMonacoWorkers();
 */
export declare function provideMonacoWorkers(): void;
