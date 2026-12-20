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

  readonly listController = new RovingListController<HTMLElement>(this, {
    getItems: () => getAllFocusables(this.renderRoot),
    wrap: true,
    observeAttributes: true,
  });

  static override styles = [navigationRailStyles];
  override render() {
    return html`
      <div class="actions">
        <slot name="menu"></slot>
        <slot name="fab"></slot>
      </div>
      <div class="items">
        <slot></slot>
      </div>
    `;
  }

  constructor() {
    super();
    if (!isServer) this.addEventListener('keydown', this.#handleKeydown);
  }

  protected override firstUpdated() {
    this.renderRoot.addEventListener(
      'slotchange',
      this.listController.handleSlotchange
    );
  }

  #handleKeydown(event: KeyboardEvent) {
    if (!event.defaultPrevented) this.listController.handleKeydown(event);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-nav-rail': M3NavigationRail;
  }
}
