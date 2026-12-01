import { Component } from '@motifx/core';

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
        <h2 id={this.props.anchor}>{this.props.title}</h2>
        {this.childs}
      </>
    );
  }
}
