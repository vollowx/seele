import { html, PropertyValues } from 'lit';
import { query } from 'lit/decorators.js';

import { whenReady } from '../core/when-ready.js';
import { internals } from './mixins/internals-attached.js';
import { handleControlChange } from './mixins/attachable.js';
import { Popup } from './popup.js';

import type { Menu } from './menu.js';

function setInternalsAriaHasPopup(el: HTMLElement, value: string | null) {
  if (internals in el) {
    (el as HTMLElement & { [internals]: ElementInternals })[
      internals
    ].ariaHasPopup = value;
  }
}

/**
 * A popup that wraps a `Menu`. Use this for standalone menus anchored to a
 * button or other control.
 *
 * @slot - menu items
 * @csspart menu - the internal menu part
 */
export class MenuList extends Popup {
  @query('md-menu') $menu!: Menu | null;

  submenu = false;

  #focusOnOpen = true;
  #submenuControl: HTMLElement | null = null;

  get $parentMenuList(): MenuList | null {
    if (!this.submenu) return null;
    let el = this.$control?.parentElement ?? this.parentElement;
    while (el) {
      if (el instanceof MenuList) return el;
      el = el.parentElement;
    }
    return null;
  }

  override render() {
    return html`<md-menu part="menu"><slot></slot></md-menu>`;
  }

  constructor() {
    super();
    this[internals].role = 'application';
    this[internals].ariaRoleDescription = 'Menu';
    // You should set this to "Menu" in the language of your webpage
  }

  protected override async firstUpdated(changed: PropertyValues<this>) {
    super.firstUpdated(changed);
    const menu = this.$menu;
    await whenReady(menu);
    if (menu) menu.$menuList = this;
  }

  override [handleControlChange](
    prev: HTMLElement | null,
    next: HTMLElement | null
  ): void {
    if (prev) {
      if (prev === this.#submenuControl) {
        setInternalsAriaHasPopup(prev, null);
        this.#submenuControl = null;
      } else {
        super[handleControlChange](prev, null);
      }
      prev.ariaControlsElements = null;
    }

    if (next) {
      if (this.submenu) {
        setInternalsAriaHasPopup(next, 'menu');
        this.#submenuControl = next;
      } else {
        next.ariaHasPopup = 'menu';
        super[handleControlChange](null, next);
      }

      this.updateComplete.then(() => {
        const menu = this.$menu!;
        whenReady(menu).then(() => {
          if (this.$control !== next) return;
          next.ariaControlsElements = [menu];
          menu[internals].ariaLabelledByElements = [next];
        });
      });
    }
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (changed.has('open') && !this.open) {
      this.#focusOnOpen = true;
    }
  }

  showWithoutFocus() {
    if (this.open) return;
    this.#focusOnOpen = false;
    super.show();
  }

  override hide() {
    this.$menu?.closeSubmenus();
    super.hide();
  }

  protected override _isPointerDownInside(): boolean {
    return (
      super._isPointerDownInside() ||
      (this.$parentMenuList?._isPointerDownInside() ?? false)
    );
  }

  override _focusFirstInteractiveElement() {
    if (this.#focusOnOpen) this.$menu!.focusFirstItem();
    this.#focusOnOpen = true;
  }
}
