import { LitElement, html } from 'lit';
import { property, queryAssignedElements } from 'lit/decorators.js';
import type { ToggleButton } from '../../base/toggle-button.js';
import { chipSetStyles } from './chip-set-styles.css.js';

/**
 * @tag md-chip-set
 *
 * @slot - chips
 */
export class M3ChipSet extends LitElement {
  @property({ type: Boolean, reflect: true }) scrollable = false;
  @property({ type: Boolean }) multiple = false;
  @queryAssignedElements() $chips!: Array<ToggleButton>;

  static override styles = [chipSetStyles];
  override render() {
    return html`<slot @change=${this.#handleChange}></slot>`;
  }

  #handleChange = (e: Event) => {
    this.$chips.forEach((chip, _) => {
      if (chip !== e.target && !this.multiple)
        // NOTE: there will not be an event dispatched and user should listen on
        //       the chip set directly.
        chip.checked = false;
    });
  }
}
