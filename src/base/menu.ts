import { LitElement, PropertyValues, html, isServer } from 'lit';
import { property, queryAssignedElements } from 'lit/decorators.js';

import { focusVisible, setFocusVisible } from '../core/focus.js';
import { getDirectionStep } from '../core/direction.js';
import { whenReady } from '../core/when-ready.js';
import { internals, InternalsAttached } from './mixins/internals-attached.js';
import {
  createTypeahead,
  handleKeydownPagedNavigation,
  typeaheadLabel,
  setupPointerActivation,
} from './controllers/list-controller.js';
import { RovingListController } from './controllers/roving-list-controller.js';

import {
  activateMenuItem,
  collectMenuItems,
  type MenuItem,
} from './menuitem.js';
import { getSubmenuGroup, type Submenu } from './submenu.js';
import type { MenuList } from './menulist.js';

// Same as Windows menu delay
const MENU_SHOW_DELAY = 400;

export interface MenuEventDetail {
  item: MenuItem;
  index: number;
}
export type MenuActionEvent = CustomEvent<MenuEventDetail>;
export type MenuItemFocusEvent = CustomEvent<MenuEventDetail>;

/**
 * @csspart items
 * @slot - menu items
 * @fires {MenuActionEvent} action - Fires when an item is activated.
 * @fires {MenuItemFocusEvent} item-focus - Fires when an item is focused.
 * @fires {Event} request-popup-hide - Fires when menu should be hidden.
 */
export class Menu extends InternalsAttached(LitElement) {
  /**
   * When true, emits `request-popup-hide` on `action`
   */
  @property({ type: Boolean, attribute: 'keep-open-action' })
  keepOpenAction = false;

  /**
   * When true, disables the menu's default focus management.
   */
  @property({ type: Boolean, reflect: true })
  bare = false;

  $menuList: MenuList | null = null;

  @queryAssignedElements({ flatten: true })
  private _slotItems!: Array<HTMLElement>;
  get $allItems(): Array<MenuItem> {
    return collectMenuItems(this._slotItems);
  }
  get $items() {
    return this.listController.items;
  }

  get currentIndex() {
    return this.listController.currentIndex;
  }
  focusFirstItem() {
    if (!this.bare) this.listController.focusFirstItem();
  }
  focusLastItem() {
    if (!this.bare) this.listController.focusLastItem();
  }
  focusItem(item: MenuItem) {
    if (!this.bare) this.listController.focusItem(item);
  }

  override render() {
    return html`<slot
      part="items"
      @slotchange=${this.#handleSlotchange}
    ></slot>`;
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (changed.has('bare') && !isServer) {
      this.listController.enabled = !this.bare;
      if (this.bare) {
        this.clearHoverTimers();
      } else {
        const active = (this.getRootNode() as Document | ShadowRoot)
          .activeElement;
        if (active && this.$items.includes(active as MenuItem)) {
          this.listController.setFocusedItem(active as MenuItem);
        }
        this.listController.requestFocusRevalidation();
      }
    }
  }

  constructor() {
    super();
    this[internals].role = 'menu';
    if (!isServer) {
      this.addEventListener('keydown', this.handleKeydown.bind(this));
      this.addEventListener('pointerover', this.#handlePointerover.bind(this));
      this.addEventListener('pointerout', this.#handlePointerout.bind(this));
      this.addEventListener('pointerdown', this.#handlePointerdown.bind(this));
      this.addEventListener('menu-items-change', this.#handleSlotchange);
      setupPointerActivation(
        this,
        (event) => this.#getItemFromEvent(event),
        (item, index, event) => {
          this.clearHoverTimers();
          this.#activateOrOpen(item, index, event);
        },
        (item, event) =>
          !(event.pointerType === 'mouse' && getSubmenuGroup(item)?.$submenu)
      );
    }
  }

  override disconnectedCallback() {
    this.clearHoverTimers();
    super.disconnectedCallback();
  }

  readonly listController = new RovingListController<MenuItem>(this, {
    getItems: () =>
      this.$allItems.filter(
        (item) => !item.hasAttribute('disabled') && !item.hidden
      ),
    wrap: true,
    observeAttributes: () => this.$allItems,
    onFocus: (item: MenuItem, index: number) => {
      if (focusVisible) item.scrollIntoView({ block: 'nearest' });
      this.dispatchEvent(
        new CustomEvent('item-focus', {
          detail: { item, index },
          bubbles: true,
          composed: true,
        })
      );
    },
  });
  readonly #typeahead = createTypeahead(this.listController, typeaheadLabel);

  #handleSlotchange = () => {
    this.listController.handleSlotchange();
    const undefinedItems = [
      ...(this._slotItems ?? []),
      ...this.$allItems,
    ].filter((el) => el.matches(':not(:defined)'));
    if (undefinedItems.length) {
      whenReady(...undefinedItems).then(() => {
        if (this.isConnected) this.listController.requestFocusRevalidation();
      });
    }
  };

  handleKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || this.bare) return;

    this.clearHoverTimers();
    const items = this.$items;

    if (this.listController.handleKeydown(event, items)) return;
    if (handleKeydownPagedNavigation(this.listController, event, items)) return;
    if (this.#typeahead(event, items)) return;

    const currentItem = this.listController.focusedItem;
    const currentIndex = currentItem ? items.indexOf(currentItem) : -1;
    if (currentIndex < 0) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.#activateOrOpen(items[currentIndex], currentIndex, event);
    } else if (getDirectionStep(event.key, 'horizontal', this) === 1) {
      event.preventDefault();
      getSubmenuGroup(items[currentIndex])?.open();
    }
  }

  #hoverItem: MenuItem | null = null;
  #hoverTimer: number | null = null;

  clearHoverTimers() {
    if (this.#hoverTimer !== null) window.clearTimeout(this.#hoverTimer);
    this.#hoverTimer = null;
    this.#hoverItem = null;
  }

  #handlePointerover(event: PointerEvent) {
    if (this.bare) return;
    if (event.pointerType === 'pen') {
      const hit = this.#getItemFromEvent(event);
      if (hit && this.listController.focusedItem !== hit.item) {
        setFocusVisible(false);
        this.listController.focusItem(hit.item, hit.index);
      }
      return;
    }
    if (event.pointerType !== 'mouse') return;
    const allItems = this.$allItems;
    const item = this.#findSlottedItem(event, allItems);
    if (!item) {
      const target = event.target as Node | null;
      if (
        allItems.some((entry) => {
          const submenu = getSubmenuGroup(entry);
          return submenu?.isOpen && submenu.contains(target);
        })
      ) {
        this.clearHoverTimers();
      }
      return;
    }
    if (this.#hoverItem === item) return;
    this.clearHoverTimers();
    this.#hoverItem = item;
    setFocusVisible(false);

    const itemSubmenu = getSubmenuGroup(item);
    const openSubmenus: Array<Submenu> = [];
    for (const entry of allItems) {
      const submenu = getSubmenuGroup(entry);
      if (submenu && submenu !== itemSubmenu && submenu.isOpen) {
        openSubmenus.push(submenu);
      }
    }

    const root = this.getRootNode();
    const activeRoot =
      root instanceof ShadowRoot ? root.host.getRootNode() : root;
    const active = (activeRoot as Document | ShadowRoot).activeElement ?? null;

    if (
      openSubmenus.length === 0 &&
      !item.disabled &&
      !itemSubmenu?.contains(active)
    ) {
      this.listController.focusItem(item);
    }

    if (
      openSubmenus.length ||
      (itemSubmenu?.$submenu && !item.disabled && !itemSubmenu.isOpen)
    ) {
      this.#hoverTimer = window.setTimeout(async () => {
        this.#hoverTimer = null;
        for (const submenu of openSubmenus) submenu.close();
        await Promise.all(
          openSubmenus.map((submenu) => submenu.$submenu!.updateComplete)
        );
        if (this.#hoverItem !== item) return;
        if (!item.disabled) {
          this.listController.focusItem(item);
          itemSubmenu?.open(false);
        }
      }, MENU_SHOW_DELAY);
    }
  }

  #handlePointerout(event: PointerEvent) {
    if (this.bare || event.pointerType !== 'mouse') return;
    const next = event.relatedTarget as Node | null;
    if (this.#hoverItem && !this.#hoverItem.contains(next)) {
      this.clearHoverTimers();
    }

    let rootList = this.$menuList;
    while (rootList?.$parentMenuList) {
      rootList = rootList.$parentMenuList;
    }
    const root: HTMLElement = rootList ?? this;
    if (root.contains(next)) return;

    const active = (root.getRootNode() as Document | ShadowRoot).activeElement;
    if (active instanceof HTMLElement && root.contains(active)) {
      this.#clearFocusedItem(rootList?.$menu ?? this, active);
    }
  }

  #clearFocusedItem(menu: Menu, active: HTMLElement): boolean {
    if (menu.listController.focusedItem === active) {
      menu.listController.clearFocus();
      return true;
    }
    for (const item of menu.$allItems) {
      const submenu = getSubmenuGroup(item);
      if (submenu?.isOpen && submenu.$submenu?.$menu) {
        if (this.#clearFocusedItem(submenu.$submenu.$menu, active)) {
          return true;
        }
      }
    }
    return false;
  }

  #handlePointerdown(event: PointerEvent) {
    if (this.bare || event.pointerType !== 'mouse' || event.button !== 0)
      return;
    const hit = this.#getItemFromEvent(event);
    const submenu = hit && getSubmenuGroup(hit.item);
    if (!submenu?.$submenu) return;
    this.#closeSubmenus(submenu);
    submenu.open(false);
  }

  closeSubmenus() {
    this.#closeSubmenus();
  }

  #closeSubmenus(except?: Submenu) {
    this.clearHoverTimers();
    for (const item of this.$allItems) {
      const submenu = getSubmenuGroup(item);
      if (submenu && submenu !== except) submenu.close();
    }
  }

  #findSlottedItem(event: Event, allItems = this.$allItems): MenuItem | null {
    const item = (event.target as Element | null)?.closest<MenuItem>(
      '[seele-base=menuitem]'
    );
    return item && allItems.includes(item) ? item : null;
  }

  #getItemFromEvent(event: Event) {
    const item = this.#findSlottedItem(event);
    if (!item) return null;
    const items = this.$items;
    const index = items.indexOf(item);
    return index >= 0 ? { item, index } : null;
  }

  // Submenu items open their submenu instead of activating, for every
  // trigger (Enter, Space, ArrowRight, mouse click).
  #activateOrOpen(item: MenuItem, index: number, event: Event) {
    const submenu = getSubmenuGroup(item);
    if (submenu?.$submenu) {
      submenu.open();
      return;
    }
    const deferHide = item[activateMenuItem](event);
    item.blur();
    this.#dispatchAction({ item, index });
    if (!this.keepOpenAction) {
      if (deferHide) {
        // Let native `<a>` click complete before hiding the popover.
        setTimeout(() => this.#dispatchHide(), 0);
      } else {
        this.#dispatchHide();
      }
    }
  }

  #dispatchAction(detail: MenuEventDetail) {
    this.dispatchEvent(
      new CustomEvent('action', {
        detail,
        bubbles: true,
        composed: true,
      })
    );
  }
  #dispatchHide() {
    this.dispatchEvent(
      new Event('request-popup-hide', { bubbles: true, composed: true })
    );
  }
}
