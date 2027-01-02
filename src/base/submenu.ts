import { html, LitElement, PropertyValues } from 'lit';
import { queryAssignedElements } from 'lit/decorators.js';

import { getDirectionStep, isRTL } from '../core/direction.js';
import { whenReady } from '../core/when-ready.js';
import {
  internals,
  InternalsAttached,
  toggleState,
} from './mixins/internals-attached.js';
import type { MenuItem } from './menuitem.js';
import { MenuList } from './menulist.js';

export function getSubmenuGroup(item: HTMLElement): Submenu | null {
  const parent = item.parentElement;
  return parent?.getAttribute('seele-base') === 'submenu'
    ? (parent as Submenu)
    : null;
}

/**
 * @slot - menuitem
 * @slot submenu - menulist
 * @fires {Event} menu-items-change - Fires when slotted items change.
 */
export class Submenu extends InternalsAttached(LitElement) {
  @queryAssignedElements({ flatten: true })
  private _slotItems!: Array<HTMLElement>;
  @queryAssignedElements({ slot: 'submenu', flatten: true })
  private _submenuSlotItems!: Array<HTMLElement>;

  #paired = false;

  get $item(): MenuItem | null {
    return (this._slotItems?.[0] as MenuItem) ?? null;
  }

  get $allItems(): Array<MenuItem> {
    return this.$item ? [this.$item] : [];
  }

  get $submenu(): MenuList | null {
    return (
      (this._submenuSlotItems ?? []).find(
        (el): el is MenuList => el instanceof MenuList
      ) ?? null
    );
  }

  get isOpen(): boolean {
    return this.$submenu?.open ?? false;
  }

  constructor() {
    super();
    this[internals].role = 'none';
  }

  override connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('seele-base')) {
      this.setAttribute('seele-base', 'submenu');
    }
  }

  override render() {
    return html`
      <slot @slotchange=${this.#handleSlotchange}></slot>
      <slot name="submenu" @slotchange=${this.#handleSlotchange}></slot>
    `;
  }

  override firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    void this.#pairSubmenu();
  }

  #handleSlotchange() {
    void this.#pairSubmenu();
    this.dispatchEvent(new Event('menu-items-change', { bubbles: true }));
  }

  #handleSubmenuToggle(event: Event) {
    const open = (event as ToggleEvent).newState === 'open';
    const item = this.$item!;
    item[toggleState]('submenu-open', open);
    item.ariaExpanded = String(open);
  }

  // Logical back key closes the submenu and returns focus to its parent item.
  #handleSubmenuKeydown(event: KeyboardEvent) {
    const submenu = this.$submenu!;
    if (
      !submenu.open ||
      getDirectionStep(event.key, 'horizontal', submenu) !== -1
    ) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.close();
  }

  async #pairSubmenu() {
    if (this.#paired) return;
    this.#paired = true;
    const item = this.$item!;
    const submenu = this.$submenu!;
    await whenReady(item, submenu);
    if (!this.isConnected) return;

    submenu.submenu = true;
    submenu.align = isRTL(item) ? 'left-start' : 'right-start';
    submenu.offset = 4;
    submenu.attach(item);
    submenu.addEventListener('toggle', this.#handleSubmenuToggle.bind(this));
    submenu.addEventListener('keydown', this.#handleSubmenuKeydown.bind(this));
    item[internals].ariaHasPopup = 'menu';
    item[toggleState]('submenu-open', submenu.open);
    item.ariaExpanded = String(submenu.open);
  }

  open(focus = true) {
    const submenu = this.$submenu;
    if (!submenu) return;
    if (focus && submenu.open) submenu.$menu?.focusFirstItem();
    else if (focus) submenu.show();
    else submenu.showWithoutFocus();
  }

  close() {
    this.$submenu?.hide();
  }

  override contains(node: Node | null): boolean {
    return this.$submenu?.contains(node) ?? false;
  }
}
