import { LitElement, html, isServer, PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { RovingListController } from '../../base/controllers/roving-list-controller.js';
import { getAllFocusables } from '../../core/focus.js';

import type { M3NavigationRailItem } from './navigation-rail-item.js';
import { navigationRailStyles } from './navigation-rail-styles.css.js';

@customElement('md-nav-rail')
export class M3NavigationRail extends LitElement {
  @property({ type: Boolean, reflect: true }) expanded = false;
  @property({ type: Boolean, reflect: true }) centered = false;
  @property({ type: Boolean, reflect: true, attribute: 'wide-indicator' })
  wideIndicator = false;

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
    this.renderRoot.addEventListener('slotchange', this.#handleSlotchange);
    this.#updateItemsExpanded();
  }

  expand() {
    this.expanded = true;
  }

  collapse() {
    this.expanded = false;
  }

  protected override updated(changed: PropertyValues<this>) {
    if (changed.has('expanded')) {
      this.#updateItemsExpanded();
    }
  }

  #updateItemsExpanded() {
    this.$items.forEach((item) =>
      item.toggleAttribute('expanded', this.expanded)
    );
  }

  #handleSlotchange = () => {
    this.listController.handleSlotchange();
    this.#updateItemsExpanded();
  };

  #handleKeydown(event: KeyboardEvent) {
    if (!event.defaultPrevented) this.listController.handleKeydown(event);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-nav-rail': M3NavigationRail;
  }
}
