import { html, nothing, PropertyValues } from 'lit';
import { property, queryAssignedElements } from 'lit/decorators.js';

import { internals } from './mixins/internals-attached.js';
import { List } from './list.js';
import type { MenuItem } from './menuitem.js';

/**
 * @csspart label
 * @csspart items
 */
export class MenuGroup extends List {
  protected override _role = 'group';

  @property({ reflect: true }) label = '';

  @queryAssignedElements({ flatten: true })
  private _slotItems!: Array<HTMLElement>;

  override connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('seele-base')) {
      this.setAttribute('seele-base', 'menugroup');
    }
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (changed.has('label')) {
      this[internals].ariaLabel = this.label || null;
    }
  }

  override render() {
    return html`
      ${
        this.label
          ? html`<div part="label" aria-hidden="true">${this.label}</div>`
          : nothing
      }
      <slot part="items" @slotchange=${this.#handleSlotchange}></slot>
    `;
  }

  #handleSlotchange() {
    this.dispatchEvent(new Event('menu-group-slotchange', { bubbles: true }));
  }

  get $allItems(): Array<MenuItem> {
    return (this._slotItems ?? []).filter(
      (item): item is MenuItem => item.getAttribute('seele-base') === 'menuitem'
    );
  }
}
