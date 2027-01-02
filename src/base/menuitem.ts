import { LitElement } from 'lit';
import { isRTL } from '../core/direction.js';

import {
  InternalsAttached,
  internals,
  toggleState,
  updateInternals,
} from './mixins/internals-attached.js';
import { typeaheadLabel } from './controllers/list-controller.js';
import { Disableable } from './mixins/disableable.js';
import type { MenuList } from './menulist.js';

import { hiddenStyles } from './hidden-styles.css.js';

export const activateMenuItem = Symbol('activateMenuItem');

export class MenuItem extends Disableable(InternalsAttached(LitElement)) {
  protected _role = 'menuitem';

  get [typeaheadLabel](): string {
    return this.innerText.trim();
  }

  static override styles = [hiddenStyles];

  constructor() {
    super();
    this[updateInternals]();
  }

  override connectedCallback() {
    super.connectedCallback();
    this[internals].role = this._role;
    if (!this.hasAttribute('seele-base')) {
      this.setAttribute('seele-base', 'menuitem');
    }
    this[internals].ariaHasPopup = this.hasSubmenu ? 'menu' : null;
  }

  [activateMenuItem](_event?: Event): boolean | void {}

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
    this[toggleState]('submenu-open', value);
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
