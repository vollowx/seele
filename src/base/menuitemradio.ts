import { PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';

import {
  internals,
  toggleState,
  updateInternals,
} from './mixins/internals-attached.js';
import { activateMenuItem, MenuItem } from './menuitem.js';

const GROUP_SELECTOR = '[seele-base=menugroup], md-menu';

export class MenuItemRadio extends MenuItem {
  protected override _role = 'menuitemradio';

  @property({ type: Boolean }) checked = false;
  @property() value = '';

  constructor() {
    super();
    this.checked = this.hasAttribute('checked');
    this[updateInternals]();
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.checked) this.#uncheckSiblings();
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (changed.has('checked')) {
      if (this.checked) this.#uncheckSiblings();
      this[updateInternals]();
    }
  }

  override [updateInternals]() {
    super[updateInternals]();
    this[internals].ariaChecked = String(this.checked);
    this[toggleState]('checked', this.checked);
  }

  #findGroupContainer(): Element | Node {
    return this.closest(GROUP_SELECTOR) ?? this.getRootNode();
  }

  #uncheckSiblings() {
    const container = this.#findGroupContainer();
    if (!(
      container instanceof Element ||
      container instanceof Document ||
      container instanceof ShadowRoot
    )) {
      return;
    }
    for (const el of container.querySelectorAll('[seele-base=menuitem]')) {
      if (
        el instanceof MenuItemRadio &&
        el !== this &&
        el.checked &&
        el.#findGroupContainer() === container
      ) {
        el.checked = false;
      }
    }
  }

  override [activateMenuItem]() {
    if (this.disabled || this.checked) return;
    this.checked = true;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }
}
