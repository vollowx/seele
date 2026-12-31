import { LitElement, html, isServer, PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { RovingListController } from '../../base/controllers/roving-list-controller.js';
import {
  internals,
  InternalsAttached,
} from '../../base/mixins/internals-attached.js';
import { getAllFocusables } from '../../core/focus.js';

import type { M3NavigationBarItem } from './navigation-bar-item.js';
import { navigationBarStyles } from './navigation-bar-styles.css.js';

@customElement('md-nav-bar')
export class M3NavigationBar extends InternalsAttached(LitElement) {
  @property({ type: String, reflect: true }) layout: 'vertical' | 'horizontal' =
    'vertical';

  get $items(): Array<M3NavigationBarItem> {
    return [...this.querySelectorAll('md-nav-bar-item')];
  }

  readonly listController = new RovingListController<HTMLElement>(this, {
    getItems: () => getAllFocusables(this.renderRoot),
    orientation: 'horizontal',
    wrap: true,
    observeAttributes: true,
  });

  static override styles = [navigationBarStyles];
  override render() {
    return html`<slot @slotchange=${this.#handleSlotchange}></slot>`;
  }

  constructor() {
    super();
    this[internals].role = 'navigation';
    if (!isServer) this.addEventListener('keydown', this.#handleKeydown);
  }

  protected override firstUpdated() {
    this.#updateItemsLayout();
  }

  protected override updated(changed: PropertyValues<this>) {
    if (changed.has('layout')) {
      this.#updateItemsLayout();
    }
  }

  #updateItemsLayout() {
    this.$items.forEach((item) => (item.layout = this.layout));
  }

  #handleSlotchange = () => {
    this.listController.handleSlotchange();
    this.#updateItemsLayout();
  };

  #handleKeydown(event: KeyboardEvent) {
    if (!event.defaultPrevented) this.listController.handleKeydown(event);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-nav-bar': M3NavigationBar;
  }
}
