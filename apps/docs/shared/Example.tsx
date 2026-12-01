import { Component, reactive } from '@motifx/core';
import { Button } from '@motifx-community/ui';
import { tx } from '../app/texts';
import { Code } from './Code';

/** A live example: a bar with its title and "Show code", the example itself, and its source when asked for. */
export class Example extends Component<HTMLDivElement, { title: string; code?: string }> {
  static override elementTag = 'div';

  private readonly state = reactive({ code: false });

  override onConfigured(): void {
    this.class.add('docs-example');
  }

  override view() {
    const { title, code } = this.props;
    return (
      <>
        <div class="docs-example__bar">
          <h3 class="docs-example__title">{() => tx(title)}</h3>
          <div x-wait={() => !code}>
            <Button text={() => tx(this.state.code ? 'Hide code' : 'Show code')} size="sm" variant="ghost" toggle x-model={() => this.state.code} />
          </div>
        </div>
        <div class="docs-example__stage">{this.childs}</div>
        <div class="docs-example__code" x-wait={() => !this.state.code}>
          <Code code={code ?? ''} />
        </div>
      </>
    );
  }
}
