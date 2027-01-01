import { html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { Button } from '../../base/button.js';

import '../focus-ring/focus-ring.js';
import '../ripple/ripple.js';

import { fabStyles } from './fab-styles.css.js';
import { targetStyles } from '../target-styles.css.js';

/**
 * @tag md-fab
 *
 * @csspart icon
 * @csspart label
 *
 * @slot - icon
 * @slot label - label
 */
@customElement('md-fab')
export class M3Fab extends Button {
  @property({ reflect: true }) size: 's' | 'm' | 'l' = 's'; // s for default
  @property({ reflect: true }) color:
    | 'surface'
    | 'primary-container'
    | 'secondary-container'
    | 'tertiary-container'
    | 'primary'
    | 'secondary'
    | 'tertiary' = 'primary';
  @property({ type: Boolean, reflect: true, attribute: 'hide-label' })
  hideLabel = false;

  static override styles = [...super.styles, targetStyles, fabStyles];
  override render() {
    return html`
      <md-focus-ring></md-focus-ring>
      <md-ripple></md-ripple>
      <span part="target"></span>
      <slot part="icon" aria-hidden="true"></slot>
      <span part="label">
        <slot name="label" @slotchange=${this.#handleSlotchange}></slot>
      </span>
    `;
  }

  override async firstUpdated() {
    await this.updateComplete;
    if (this.isConnected) this.#handleSlotchange();
  }

  #handleSlotchange() {
    const slot =
      this.renderRoot.querySelector<HTMLSlotElement>('slot[name=label]');
    this.toggleAttribute(
      'has-label',
      slot!.assignedElements({ flatten: true }).length > 0
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-fab': M3Fab;
  }
}
