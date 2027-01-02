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

import { activateMenuItem, type MenuItem } from './menuitem.js';
import { MenuGroup } from './menugroup.js';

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

  @queryAssignedElements({ flatten: true })
  private _slotItems!: Array<HTMLElement>;
  get $allItems(): Array<MenuItem> {
    const result: Array<MenuItem> = [];
    for (const el of this._slotItems ?? []) {
      if (el.getAttribute('seele-base') === 'menuitem') {
        result.push(el as MenuItem);
      } else if (el instanceof MenuGroup) {
        result.push(...el.$allItems);
      }
    }
    return result;
  }
  get $items() {
    return this.listController.items;
  }

  get currentIndex() {
    return this.listController?.currentIndex;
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
      @slotchange=${this.#handleSlotChange}
    ></slot>`;
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (changed.has('bare') && !isServer) {
      this.listController.enabled = !this.bare;
      if (this.bare) {
        this.clearHoverTimers();
      } else {
        const root = this.getRootNode();
        const active =
          root instanceof Document || root instanceof ShadowRoot
            ? root.activeElement
            : null;
        const item = this.$items.find((entry) => entry === active);
        if (item) this.listController.setFocusedItem(item);
        this.listController.requestFocusRevalidation();
      }
    }
  }

  constructor() {
    super();
    this[internals].role = 'menu';
    if (!isServer) {
      this.addEventListener('keydown', this.handleKeydown.bind(this));
      this.addEventListener('pointerover', this.#handlePointerOver.bind(this));
      this.addEventListener('pointerout', this.#handlePointerOut.bind(this));
      this.addEventListener('pointerdown', this.#handlePointerDown.bind(this));
      this.addEventListener('menu-group-slotchange', this.#handleSlotChange);
      setupPointerActivation(
        this,
        (event) => this.#getItemFromEvent(event),
        (item, index, event) => {
          this.clearHoverTimers();
          this.#activateOrOpen(item, index, event);
        },
        (item, event) => !(event.pointerType === 'mouse' && item.hasSubmenu)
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

  #handleSlotChange = () => {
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
      items[currentIndex].openSubmenu();
    }
  }

  #hoverItem: MenuItem | null = null;
  #hoverTimer: number | null = null;

  clearHoverTimers() {
    if (this.#hoverTimer !== null) window.clearTimeout(this.#hoverTimer);
    this.#hoverTimer = null;
    this.#hoverItem = null;
  }

  #handlePointerOver(event: PointerEvent) {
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
    const item = this.#findSlottedItem(event);
    if (!item || item.hidden) {
      if (
        allItems.some(
          (entry) =>
            entry.$submenu?.open &&
            event.composedPath().includes(entry.$submenu)
        )
      ) {
        this.clearHoverTimers();
      }
      return;
    }
    if (this.#hoverItem === item) return;
    this.clearHoverTimers();
    this.#hoverItem = item;
    setFocusVisible(false);

    const openSubmenus = allItems
      .filter((entry) => entry !== item && entry.$submenu?.open)
      .map((entry) => entry.$submenu!);
    const root = this.getRootNode();
    const active = root instanceof ShadowRoot ? root.host.getRootNode() : root;

    if (
      openSubmenus.length === 0 &&
      !item.disabled &&
      !item.$submenu?.contains(
        active instanceof Document || active instanceof ShadowRoot
          ? active.activeElement
          : null
      )
    ) {
      this.listController.focusItem(item);
    }

    if (
      openSubmenus.length ||
      (item.hasSubmenu && !item.disabled && !item.$submenu?.open)
    ) {
      this.#hoverTimer = window.setTimeout(async () => {
        this.#hoverTimer = null;
        if (this.bare || !this.isConnected) return;
        for (const submenu of openSubmenus) submenu.hide();
        await Promise.all(
          openSubmenus.map((submenu) => submenu.updateComplete)
        );
        if (this.#hoverItem !== item || !this.isConnected || this.bare) return;
        if (!item.disabled) {
          this.listController.focusItem(item);
          if (item.hasSubmenu) item.openSubmenu(false);
        }
      }, MENU_SHOW_DELAY);
    }
  }

  #handlePointerOut(event: PointerEvent) {
    if (this.bare || event.pointerType !== 'mouse') return;
    const next = event.relatedTarget as Node | null;
    if (this.#hoverItem && !this.#hoverItem.contains(next)) {
      this.clearHoverTimers();
    }

    const shadowRoot = this.getRootNode();
    let root: HTMLElement =
      shadowRoot instanceof ShadowRoot &&
      shadowRoot.host instanceof HTMLElement &&
      shadowRoot.host.localName === 'md-menu-list'
        ? shadowRoot.host
        : this;
    let parent = root.parentElement?.closest('md-menu-list');
    while (parent) {
      root = parent;
      parent = root.parentElement?.closest('md-menu-list');
    }
    if (root.contains(next)) return;

    const rootNode = root.getRootNode();
    const active =
      rootNode instanceof Document || rootNode instanceof ShadowRoot
        ? rootNode.activeElement
        : null;
    if (!(active instanceof HTMLElement) || !root.contains(active)) return;
    const menu = active.parentElement?.closest('md-menu-list')?.$menu ?? this;
    const focused = menu.listController.focusedItem;
    if (focused !== active) return;
    menu.listController.clearFocus();
    // menu.tabIndex = -1;
    // menu.focus({ preventScroll: true });
  }

  #handlePointerDown(event: PointerEvent) {
    if (this.bare || event.pointerType !== 'mouse' || event.button !== 0)
      return;
    const hit = this.#getItemFromEvent(event);
    if (!hit?.item.hasSubmenu) return;
    this.clearHoverTimers();
    for (const entry of this.$allItems) {
      if (entry !== hit.item) entry.$submenu?.hide();
    }
    hit.item.openSubmenu(false);
  }

  closeSubmenus() {
    this.clearHoverTimers();
    for (const item of this.$allItems) {
      item.$submenu?.hide();
    }
  }

  #ownsItem(item: MenuItem): boolean {
    const slotItems = this._slotItems ?? [];
    if (slotItems.includes(item)) return true;
    const group = item.closest('[seele-base=menugroup]');
    return (
      group instanceof MenuGroup &&
      slotItems.includes(group) &&
      group.$allItems.includes(item)
    );
  }

  #findSlottedItem(event: Event): MenuItem | null {
    const item = (event.target as HTMLElement).closest<MenuItem>(
      '[seele-base=menuitem]'
    );
    return item && this.#ownsItem(item) ? item : null;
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
    if (item.hasSubmenu) {
      item.openSubmenu();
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
        detail: detail,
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
