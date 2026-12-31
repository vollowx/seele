import { LitElement, html, type PropertyValues } from 'lit';
import { property, queryAssignedElements } from 'lit/decorators.js';
import { whenReady } from '../../core/when-ready.js';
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
  @property({ type: Boolean, attribute: 'require-selection' })
  requireSelection = false;
  @queryAssignedElements() $chips!: Array<ToggleButton>;

  static override styles = [chipSetStyles];
  override render() {
    return html`<slot
      @change=${this.#handleChange}
      @slotchange=${this.#handleSlotchange}
    ></slot>`;
  }

  override async firstUpdated() {
    await this.updateComplete;
    if (this.isConnected) await this.#ensureSelection();
  }

  override updated(changed: PropertyValues<this>) {
    if (changed.has('requireSelection')) void this.#ensureSelection();
  }

  #handleChange = (e: Event) => {
    const target = e.target as ToggleButton;
    if (!this.$chips.includes(target)) return;
    this.$chips.forEach((chip) => {
      if (chip !== target && !this.multiple)
        // NOTE: there will not be an event dispatched and user should listen on
        //       the chip set directly.
        chip.checked = false;
    });

    if (this.requireSelection && !this.#hasSelection()) {
      target.checked = true;
      e.stopPropagation();
    }
  };

  #handleSlotchange = () => {
    void this.#ensureSelection();
  };

  #hasSelection(chips = this.$chips) {
    return chips.some((chip) => chip.checked);
  }

  async #ensureSelection() {
    if (!this.requireSelection) return;
    await whenReady(...this.$chips);
    if (!this.isConnected || !this.requireSelection) return;

    const chips = this.$chips;
    if (this.#hasSelection(chips)) return;
    const chip = chips.find((chip) => !chip.disabled);
    if (chip) chip.checked = true;
  }
}
