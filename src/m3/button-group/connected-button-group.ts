import { LitElement, html, type PropertyValues } from 'lit';
import { property, queryAssignedElements } from 'lit/decorators.js';
import { customElement } from '../../core/decorators.js';
import { whenReady } from '../../core/when-ready.js';
import type { ToggleButton } from '../../base/toggle-button.js';
import { connectedButtonGroupStyles } from './connected-button-group-styles.css.js';

/**
 * @tag md-connected-button-group
 *
 * @slot - toggle buttons
 */
@customElement('md-connected-button-group')
export class M3ConnectedButtonGroup extends LitElement {
  @property({ type: Boolean }) multiple = false;
  @property({ type: Boolean, attribute: 'require-selection' })
  requireSelection = false;
  @queryAssignedElements() $buttons!: Array<ToggleButton>;

  static override styles = [connectedButtonGroupStyles];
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
    if (!this.$buttons.includes(target)) return;
    this.$buttons.forEach((btn) => {
      if (btn !== target && !this.multiple)
        // NOTE: there will not be an event dispatched and user should listen on
        //       the button group directly.
        btn.checked = false;
    });

    if (this.requireSelection && !this.#hasSelection()) {
      target.checked = true;
      e.stopPropagation();
    }
  };

  #handleSlotchange = () => {
    void this.#ensureSelection();
  };

  #hasSelection(buttons = this.$buttons) {
    return buttons.some((btn) => btn.checked);
  }

  async #ensureSelection() {
    if (!this.requireSelection) return;
    await whenReady(...this.$buttons);
    if (!this.isConnected || !this.requireSelection) return;

    const buttons = this.$buttons;
    if (this.#hasSelection(buttons)) return;
    const button = buttons.find((btn) => !btn.disabled);
    if (button) button.checked = true;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-connected-button-group': M3ConnectedButtonGroup;
  }
}
