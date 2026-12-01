import { Component } from '@motifx/core';
import { tx } from '../app/texts';

/** One part of a page, on a card. */
export class Section extends Component<HTMLElement, { anchor: string; title: string }> {
  static override elementTag = 'section';

  override onConfigured(): void {
    this.class.add('docs-section');
    this.attr.add({ 'aria-labelledby': this.props.anchor });
  }

  override view() {
    return (
      <>
        <h2 id={this.props.anchor}>{() => tx(this.props.title)}</h2>
        {this.childs}
      </>
    );
  }
}
