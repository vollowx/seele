import { html } from 'lit';
import { Button } from '../../base/button.js';
import { ButtonToggleMixin } from '../../base/mixins/button-toggle-mixin.js';

import { chipStyles } from './chip-styles.css.js';
import { targetStyles } from '../target-styles.css.js';

import '../focus-ring/focus-ring.js';
import '../ripple/ripple.js';

/**
 * @tag md-filter-chip
 */
export class M3FilterChip extends ButtonToggleMixin(Button) {
  static override styles = [...super.styles, chipStyles, targetStyles];
  override render() {
    return html`
      <md-focus-ring></md-focus-ring>
      <md-ripple></md-ripple>
      <span part="target"></span>
      <slot part="icon" name="icon" aria-hidden="true">
        <slot part="icon-checked" name="icon-checked">
          <svg viewBox="0 0 24 24">
            <path d="M0 0h24v24H0z" fill="none" />
            <path
              fill="currentColor"
              d="m9.55 18l-5.7-5.7l1.425-1.425L9.55 15.15l9.175-9.175L20.15 7.4z"
            />
          </svg>
        </slot>
      </slot>
      <slot part="label unchecked"></slot>
      <slot part="label checked" name="checked"></slot>
    `;
  }
}
