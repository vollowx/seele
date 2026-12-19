import { ReactiveController, ReactiveControllerHost, isServer } from 'lit';
import { getDirectionStep, type Orientation } from '../../core/direction.js';

const TYPEAHEAD_TIMEOUT = 500;

const hasModifier = (event: KeyboardEvent) =>
  event.altKey || event.ctrlKey || event.metaKey;

/**
 * Use this instead of accessing `listController.currentIndex` to reduce DOM
 * queries on `items`.
 */
const indexOfFocused = <Item extends HTMLElement>(
  list: ListController<Item>,
  items: Item[]
) => (list.focusedItem ? items.indexOf(list.focusedItem) : -1);

export interface ListControllerConfig<Item extends HTMLElement> {
  getItems: () => Item[];
  wrap?: boolean;
  memory?: boolean;
  orientation?: Orientation;
  onFocus?: (item: Item, index: number, items: Item[]) => void;
  onBlur?: (item: Item) => void;
  onRevalidate?: (prev: Item | null, next: Item | null, items: Item[]) => void;
}

export class ListController<
  Item extends HTMLElement,
> implements ReactiveController {
  host: ReactiveControllerHost & HTMLElement;
  wrap: boolean;
  memory: boolean;
  orientation: Orientation;
  protected readonly _config: ListControllerConfig<Item>;

  #revalidationPending = false;
  #lastKnownIndex = -1;

  get items(): Item[] {
    return this._config.getItems();
  }
  get currentIndex(): number {
    return indexOfFocused(this, this.items);
  }
  focusedItem: Item | null = null;

  constructor(
    host: ReactiveControllerHost & HTMLElement,
    config: ListControllerConfig<Item>
  ) {
    this._config = config;
    this.wrap = !!config.wrap;
    this.memory = !!config.memory;
    this.orientation = config.orientation ?? 'vertical';
    (this.host = host).addController(this);
  }
  hostConnected(): void {
    if (isServer) return;
    if (!this.memory) {
      this.host.addEventListener('focusout', this.#handleFocusOut);
    }
    this.requestFocusRevalidation();
  }
  hostDisconnected(): void {
    if (isServer) return;
    this.host.removeEventListener('focusout', this.#handleFocusOut);
  }

  #handleFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !this.host.contains(next)) {
      this.clearFocus();
    }
  };

  handleSlotchange = () => this.revalidateFocus();

  protected _onFocus(item: Item, index: number, items: Item[]) {
    this._config.onFocus?.(item, index, items);
  }
  protected _onBlur(item: Item) {
    this._config.onBlur?.(item);
  }
  protected _onRevalidate(prev: Item | null, next: Item | null, items: Item[]) {
    this._config.onRevalidate?.(prev, next, items);
  }

  setFocusedItem(item: Item | null, index?: number, items?: Item[]) {
    const prev = this.focusedItem;
    if (prev && prev !== item) this._onBlur(prev);
    this.focusedItem = item;
    this.#lastKnownIndex = item
      ? (index ?? (items ?? this.items).indexOf(item))
      : -1;
  }

  /**
   * @returns `Item` if the currentItem is changed; `null` otherwise
   */
  focusItem(item: Item, index?: number, items?: Item[]): Item | null {
    const resolvedItems = items ?? this.items;
    const resolvedIndex = index ?? resolvedItems.indexOf(item);
    if (this.focusedItem === item && this.#lastKnownIndex === resolvedIndex)
      return null;
    this.setFocusedItem(item, resolvedIndex, resolvedItems);
    this._onFocus(item, resolvedIndex, resolvedItems);
    return item;
  }

  clearFocus() {
    this.setFocusedItem(null);
  }

  focusFirstItem(items = this.items) {
    return items.length ? this.focusItem(items[0], 0, items) : null;
  }

  focusLastItem(items = this.items) {
    const last = items.length - 1;
    return last >= 0 ? this.focusItem(items[last], last, items) : null;
  }

  focusSiblingItem(direction: -1 | 1, items = this.items) {
    const count = items.length;
    if (!count) return null;

    let nextIndex = indexOfFocused(this, items) + direction;
    if (nextIndex < 0) nextIndex = this.wrap ? count - 1 : 0;
    else if (nextIndex >= count) nextIndex = this.wrap ? 0 : count - 1;

    return this.focusItem(items[nextIndex], nextIndex, items);
  }

  requestFocusRevalidation() {
    if (this.#revalidationPending) return;
    this.#revalidationPending = true;
    queueMicrotask(() => {
      this.#revalidationPending = false;
      if (this.host.isConnected) {
        this.revalidateFocus();
      }
    });
  }

  revalidateFocus() {
    const items = this.items;
    const prevItem = this.focusedItem;
    const prevIndex = indexOfFocused(this, items);
    const fallbackIndex = Math.min(
      Math.max(this.#lastKnownIndex, 0),
      items.length - 1
    );
    const nextIndex = prevIndex >= 0 ? prevIndex : fallbackIndex;
    const nextItem = nextIndex >= 0 ? (items[nextIndex] ?? null) : null;

    if (prevItem) {
      this.focusedItem = nextItem;
      this.#lastKnownIndex = nextIndex;
      if (nextItem !== prevItem) this._onBlur(prevItem);
    }
    this._onRevalidate(prevItem, nextItem, items);
  }

  /**
   * @param [items=this.items] Set if this function is part of a bigger `handleKeydown()`, to prevent multiple DOM queries
   * @returns Whether the keystroke is handled or not
   */
  handleKeydown(event: KeyboardEvent, items?: Item[]): boolean {
    if (hasModifier(event)) return false;
    items ??= this.items;
    if (!items.length) return false;

    switch (event.key) {
      case 'Home':
        event.preventDefault();
        this.focusFirstItem(items);
        return true;
      case 'End':
        event.preventDefault();
        this.focusLastItem(items);
        return true;
      case 'ArrowUp':
      case 'ArrowDown':
        event.preventDefault();
        this.focusSiblingItem(event.key === 'ArrowUp' ? -1 : 1, items);
        return true;
    }

    if (this.orientation === 'horizontal') {
      const step = getDirectionStep(event.key, 'horizontal', this.host);
      if (step !== 0) {
        event.preventDefault();
        this.focusSiblingItem(step, items);
        return true;
      }
    }
    return false;
  }
}

export function handleKeydownPagedNavigation<Item extends HTMLElement>(
  list: ListController<Item>,
  event: KeyboardEvent,
  items?: Item[]
): boolean {
  if (
    hasModifier(event) ||
    (event.key !== 'PageUp' && event.key !== 'PageDown')
  )
    return false;
  items ??= list.items;
  if (!items.length) return false;

  event.preventDefault();
  const container = list.host;
  const containerRect = container.getBoundingClientRect();
  const style = getComputedStyle(container);
  const paddingTop = parseFloat(style.scrollPaddingTop) || 0;
  const paddingBottom = parseFloat(style.scrollPaddingBottom) || 0;
  const top = containerRect.top + container.clientTop + paddingTop;
  const bottom = top + container.clientHeight - paddingTop - paddingBottom;

  let first = -1;
  let last = -1;
  for (let i = 0; i < items.length; i++) {
    const rect = items[i].getBoundingClientRect();
    if (rect.top < bottom && rect.bottom > top) {
      if (first === -1) first = i;
      last = i;
    } else if (first !== -1) {
      break;
    }
  }

  if (first === -1) {
    first = 0;
    last = 0;
  }
  const pageSize = last - first + 1;
  const current = indexOfFocused(list, items);
  const isDown = event.key === 'PageDown';
  const atBoundary =
    current >= 0 && (isDown ? current >= last : current <= first);
  const nextIndex = Math.max(
    0,
    Math.min(
      items.length - 1,
      atBoundary
        ? current + (isDown ? pageSize : -pageSize)
        : isDown
          ? last
          : first
    )
  );
  list.focusItem(items[nextIndex], nextIndex, items);
  return true;
}

export function isTypeaheadKey(event: KeyboardEvent): boolean {
  return event.key.length === 1 && event.key !== ' ' && !hasModifier(event);
}

// TODO: apply labelGetter to menus and lists, the bug might not show up with
//       iconify but will occur with text icons
export function createTypeahead<Item extends HTMLElement>(
  list: ListController<Item>,
  labelGetter: symbol | null = null
) {
  let search = '';
  let timer: number | undefined;
  const clear = () => {
    clearTimeout(timer);
    timer = undefined;
    search = '';
  };

  return (event: KeyboardEvent, items: Item[] = list.items): boolean => {
    if (!isTypeaheadKey(event) || !items.length) return false;
    clearTimeout(timer);
    timer = setTimeout(clear, TYPEAHEAD_TIMEOUT);
    search += event.key.toLowerCase();

    const start = (list.focusedItem ? items.indexOf(list.focusedItem) : -1) + 1;
    const match = (prefix: string) => {
      for (let i = 0; i < items.length; i++) {
        const idx = (start + i) % items.length;
        const text = (items[idx][labelGetter || 'textContent'] ?? '')
          .trim()
          .toLowerCase();
        if (text.startsWith(prefix)) return idx;
      }
      return -1;
    };

    let index = match(search);
    if (
      index < 0 &&
      search.length > 1 &&
      [...search].every((c) => c === search[0])
    ) {
      index = match(search[0]);
    }
    if (index >= 0) {
      list.focusItem(items[index], index, items);
      return true;
    }
    clear();
    return false;
  };
}

export function setupPointerActivation<Item extends HTMLElement>(
  host: HTMLElement,
  getItem: (event: Event) => { item: Item; index: number } | null,
  onActivate: (item: Item, index: number, event: Event) => void,
  shouldActivatePointerUp?: (item: Item, event: PointerEvent) => boolean
) {
  let suppressClick = false;
  host.addEventListener('pointerdown', () => (suppressClick = false));
  host.addEventListener('pointerup', (event: PointerEvent) => {
    if (event.pointerType === 'touch' || event.button !== 0) return;
    const hit = getItem(event);
    if (!hit) return;
    // Ignore the `click` that follows a mouse/pen release on an item.
    suppressClick = true;
    setTimeout(() => (suppressClick = false), 0);
    if (shouldActivatePointerUp && !shouldActivatePointerUp(hit.item, event)) {
      return;
    }
    onActivate(hit.item, hit.index, event);
  });
  host.addEventListener('click', (event: MouseEvent) => {
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    const hit = getItem(event);
    if (hit) onActivate(hit.item, hit.index, event);
  });
}
