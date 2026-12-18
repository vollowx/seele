import { LitElement, html, isServer } from 'lit';
import { customElement } from 'lit/decorators.js';

import { RovingListController } from '../../base/controllers/roving-list-controller.js';
import { getAllFocusables } from '../../core/focus.js';

import type { M3NavigationRailItem } from './navigation-rail-item.js';
import { navigationRailStyles } from './navigation-rail-styles.css.js';

@customElement('md-nav-rail')
export class M3NavigationRail extends LitElement {
  get $items(): Array<M3NavigationRailItem> {
    return [...this.querySelectorAll('md-nav-rail-item')];
  }

  readonly #list = new RovingListController<HTMLElement>(this, {
    getItems: () => getAllFocusables(this.renderRoot),
    wrap: true,
    observeAttributes: true,
  });

  static override styles = [navigationRailStyles];
  override render() {
    return html`
      <div class="actions">
        <slot name="menu" @slotchange=${this.#list.handleSlotchange}></slot>
        <slot name="fab" @slotchange=${this.#list.handleSlotchange}></slot>
      </div>
      <div class="items">
        <slot @slotchange=${this.#list.handleSlotchange}></slot>
      </div>
    `;
  }

  constructor() {
    super();
    if (!isServer)
      this.addEventListener('keydown', this.#handleKeydown);
  }

  #handleKeydown(event: KeyboardEvent) {
    if (!event.defaultPrevented)
      this.#list.handleKeydown(event);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-nav-rail': M3NavigationRail;
  }
}
