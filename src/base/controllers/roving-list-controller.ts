import { ReactiveControllerHost, isServer } from 'lit';
import {
  ListController,
  type ListControllerConfig,
} from './list-controller.js';

export interface RovingListConfig<
  Item extends HTMLElement,
> extends ListControllerConfig<Item> {
  /** Default active item when reconciling without a focused item (defaults to `items[0]`). */
  getInitialItem?: (items: Item[]) => Item | undefined;
  /** Observe `host` subtree once (`true`) or items returned on `slotchange`. */
  observeAttributes?: boolean | (() => HTMLElement[]);
}

export class RovingListController<
  Item extends HTMLElement,
> extends ListController<Item> {
  declare protected readonly _config: RovingListConfig<Item>;
  #enabled = true;
  #observer: MutationObserver | null = null;
  // Removing a focused item may not fire focusout, so track focus manually.
  #hasFocusWithin = false;

  get enabled(): boolean {
    return this.#enabled;
  }
  set enabled(value: boolean) {
    this.#enabled = value;
    if (!value) this.#hasFocusWithin = false;
  }

  get hasFocusWithin(): boolean {
    return (
      !isServer &&
      (this.#hasFocusWithin || this.host.contains(document.activeElement))
    );
  }

  constructor(
    host: ReactiveControllerHost & HTMLElement,
    config: RovingListConfig<Item>
  ) {
    super(host, config);
  }
  override hostConnected(): void {
    super.hostConnected();
    if (isServer) return;
    this.host.addEventListener('focusin', this.#handleFocusin);
    this.host.addEventListener('focusout', this.#handleRovingFocusout);

    const { observeAttributes } = this._config;
    if (observeAttributes && typeof MutationObserver !== 'undefined') {
      this.#observer = new MutationObserver(() =>
        this.requestFocusRevalidation()
      );
      if (observeAttributes === true) {
        this.#observer.observe(this.host, {
          subtree: true,
          attributes: true,
          attributeFilter: ['disabled', 'hidden'],
        });
      } else {
        this.#updateObservedItems();
      }
    }
  }
  override hostDisconnected(): void {
    if (!isServer) {
      this.host.removeEventListener('focusin', this.#handleFocusin);
      this.host.removeEventListener('focusout', this.#handleRovingFocusout);
      this.#observer?.disconnect();
      this.#observer = null;
      this.#hasFocusWithin = false;
    }
    super.hostDisconnected();
  }

  protected override _onFocus(item: Item, index: number, items: Item[]) {
    if (this.enabled) {
      item.tabIndex = 0;
      item.focus({ preventScroll: true });
    }
    super._onFocus(item, index, items);
  }

  protected override _onBlur(item: Item) {
    if (this.enabled) item.tabIndex = -1;
    super._onBlur(item);
  }

  protected override _onRevalidate(
    prev: Item | null,
    next: Item | null,
    items: Item[]
  ) {
    if (this.enabled) {
      this.updateTabIndicies(items);
      if (prev && prev !== next && next && this.hasFocusWithin) {
        this._onFocus(next, items.indexOf(next), items);
      }
    }
    super._onRevalidate(prev, next, items);
  }

  override clearFocus() {
    super.clearFocus();
    this.updateTabIndicies();
  }

  #updateObservedItems() {
    const { observeAttributes } = this._config;
    if (!this.#observer || typeof observeAttributes !== 'function') return;
    this.#observer.disconnect();
    for (const el of observeAttributes()) {
      this.#observer.observe(el, {
        attributes: true,
        attributeFilter: ['disabled', 'hidden'],
      });
    }
  }

  #handleFocusin = (event: FocusEvent) => {
    if (!this.enabled) return;
    this.#hasFocusWithin = true;
    const target = event.target;
    const items = this.items;
    const index =
      target instanceof HTMLElement ? items.indexOf(target as Item) : -1;
    if (index >= 0 && this.focusedItem !== items[index]) {
      this.setFocusedItem(items[index], index, items);
    }
    this.updateTabIndicies(items);
  };

  #handleRovingFocusout = (event: FocusEvent) => {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !this.host.contains(next)) {
      this.#hasFocusWithin = false;
    }
  };

  override handleSlotchange = () => {
    this.#updateObservedItems();
    this.revalidateFocus();
  };

  updateTabIndicies(items: Item[] = this.items) {
    if (!this.enabled) return;
    const focused = this.focusedItem;
    const active =
      focused && items.includes(focused)
        ? focused
        : (this._config.getInitialItem?.(items) ?? items[0]);
    for (const item of items) item.tabIndex = item === active ? 0 : -1;
  }
}
