import { html } from 'lit';
import { Button } from '../../base/button.js';
import { ButtonToggleMixin } from '../../base/mixins/button-toggle-mixin.js';

import { chipStyles } from './chip-styles.css.js';
import { targetStyles } from '../target-styles.css.js';

import '../focus-ring/focus-ring.js';
import '../ripple/ripple.js';
import { property } from 'lit/decorators.js';

/**
 * @tag md-filter-chip
 *
 * @csspart label
 * @csspart icon
 * @csspart icon-checked
 *
 * @slot - label
 * @slot icon - unchecked icon
 * @slot icon-checked - checked icon
 *
 * TODO: Add dropdown trigger
 * TODO: Add chip group
 * TODO: [avatar] styles, pending thoughts on the avatar implementation
 */
export class M3FilterChip extends ButtonToggleMixin(Button) {
  @property({ reflect: true, type: Boolean })
  avatar = false;
  @property({ reflect: true, type: Boolean })
  elevated = false;

  static override styles = [...super.styles, chipStyles, targetStyles];
  override render() {
    return html`
      <md-focus-ring></md-focus-ring>
      <md-ripple></md-ripple>
      <span part="target"></span>
      <span class="leading" aria-hidden="true">
        <slot
          part="icon"
          name="icon"
          @slotchange=${this.#handleIconSlotchange}
        ></slot>
        <slot part="icon-checked" name="icon-checked">
          <svg viewBox="0 0 24 24">
            <path d="M0 0h24v24H0z" fill="none" />
            <path
              fill="currentColor"
              d="m9.55 18l-5.7-5.7l1.425-1.425L9.55 15.15l9.175-9.175L20.15 7.4z"
            />
          </svg>
        </slot>
      </span>
      <slot part="label"></slot>
    `;
  }

  override async firstUpdated() {
    await this.updateComplete;
    if (this.isConnected) this.#handleIconSlotchange();
  }

  #handleIconSlotchange() {
    const slot = this.renderRoot.querySelector<HTMLSlotElement>('slot');
    this.toggleAttribute(
      'has-icon',
      slot!.assignedElements({ flatten: true }).length > 0
    );
  }
}
