import { Component, ComponentBase, disposableCore, type IDisposable } from '@motifx/core';

const macrotask = () => new Promise<void>((done) => setTimeout(done, 0));

/** Waits for the work started to be over: a few timer turns, with the microtasks between them. */
export async function settled(turns = 6): Promise<void> {
  for (let t = 0; t < turns; t++) await macrotask();
}

/** The page's body as a root of the component tree: what is placed under it is in the document, and mounts. */
let page: Component<HTMLElement> | null = null;
function pageRoot(): Component<HTMLElement> {
  if (!page || page.isDisposed || page.element !== document.body) {
    page = new Component<HTMLElement>(document.body);
    // A wrapper places its children only once it is built.
    page.build();
  }
  return page;
}

/** Mounts a fresh host div under the body's root and adds the given children; dispose it in afterEach. */
export function mountHost(...children: ComponentBase[]): Component<HTMLDivElement> {
  const host = new Component<HTMLDivElement>('div');
  host.build();
  pageRoot().controls.add(host);
  host.controls.add(...children);
  return host;
}

/**
 * Counts live components through the disposable tracker.
 * markAsDisposed can arrive more than once per instance during teardown, hence the WeakSet.
 */
export function trackComponents() {
  let alive = 0;
  const seen = new WeakSet<IDisposable>();
  const previous = disposableCore.disposableTracker;
  disposableCore.disposableTracker = {
    trackDisposable(x) {
      if (x instanceof ComponentBase) alive++;
    },
    markAsDisposed(x) {
      if (!(x instanceof ComponentBase) || seen.has(x)) return;
      seen.add(x);
      alive--;
    },
    setParent() {},
    markAsSingleton() {},
  };
  return {
    get alive() {
      return alive;
    },
    stop() {
      disposableCore.disposableTracker = previous;
    },
  };
}
