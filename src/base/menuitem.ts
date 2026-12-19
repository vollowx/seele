import { LitElement } from 'lit';
import { isRTL } from '../core/direction.js';

import {
  InternalsAttached,
  internals,
  replaceStates,
  updateInternals,
} from './mixins/internals-attached.js';
import { Disableable } from './mixins/disableable.js';
import type { MenuList } from './menulist.js';

import { hiddenStyles } from './hidden-styles.css.js';

export class MenuItem extends Disableable(InternalsAttached(LitElement)) {
  get displayText(): string {
    return this.innerText.trim();
  }

  static override styles = [hiddenStyles];

  constructor() {
    super();
    this[internals].role = 'menuitem';
    this[updateInternals]();
  }

  override connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('seele-base')) {
      this.setAttribute('seele-base', 'menuitem');
    }
    this[internals].ariaHasPopup = this.hasSubmenu ? 'menu' : null;
  }

  get $submenu(): MenuList | null {
    return this.querySelector<MenuList>('md-menu-list');
  }

  get hasSubmenu(): boolean {
    return this.$submenu !== null;
  }

  // Mirrors the submenu's `open` state; `MenuList` keeps it in sync so CSS can
  // style the trigger via `:state(submenu-open)`.
  #submenuOpen = false;
  get submenuOpen(): boolean {
    return this.#submenuOpen;
  }
  set submenuOpen(value: boolean) {
    if (this.#submenuOpen === value) return;
    this.#submenuOpen = value;
    this[replaceStates](['submenu-open'], [value ? 'submenu-open' : null]);
  }

  openSubmenu(focus = true) {
    const submenu = this.$submenu;
    if (!submenu) return;
    submenu.align = isRTL(this) ? 'left-start' : 'right-start';
    submenu.offset = 4;
    submenu.attach(this);
    if (focus && submenu.open) submenu.$menu?.focusFirstItem();
    else if (focus) submenu.show();
    else submenu.showWithoutFocus();
  }
}
