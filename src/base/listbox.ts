import { PropertyValues, html, isServer } from 'lit';
import { queryAssignedElements } from 'lit/decorators.js';
import { focusVisible, setFocusVisible } from '../core/focus.js';

import { internals } from './mixins/internals-attached.js';
import { FormAssociated } from './mixins/form-associated.js';
import { SelectAPIMixin } from './mixins/select-api-mixin.js';
import {
  ListController,
  createTypeahead,
  handleKeydownPagedNavigation,
  typeaheadLabel,
  setupPointerActivation,
} from './controllers/list-controller.js';

import { List } from './list.js';
import type { Option } from './option.js';

export interface OptionDetail {
  item: Option;
  index: number;
}

export type ListboxItemFocusEvent = CustomEvent<OptionDetail>;
export type ListboxSelectEvent = CustomEvent<OptionDetail>;
export type ListboxSelectDetail = OptionDetail;

/**
 * @csspart items
 * @fires {ListboxSelectEvent} select - Fires when an item is selected.
 * @fires {ListboxItemFocusEvent} item-focus - Fires when an item is focused.
 */
export class ListBox extends SelectAPIMixin(FormAssociated(List)) {
  protected override _role = 'listbox';
  protected _itemRole = 'option';

  @queryAssignedElements({ flatten: true }) $slotItems!: Array<HTMLElement>;

  override get $allItems() {
    return (this.$slotItems ?? []).filter((item) => this.#isItem(item));
  }

  get $items() {
    return this.listController.items;
  }

  #savedTabIndex: string | null | undefined;

  override _updateTabIndex() {
    if (this._disabled) {
      if (this.#savedTabIndex === undefined) {
        this.#savedTabIndex = this.getAttribute('tabindex');
      }
      this.setAttribute('tabindex', '-1');
    } else if (this.#savedTabIndex !== undefined) {
      const previous = this.#savedTabIndex;
      this.#savedTabIndex = undefined;
      if (previous === null) this.removeAttribute('tabindex');
      else this.setAttribute('tabindex', previous);
    } else if (!this.bare) {
      super._updateTabIndex();
    }
  }

  override formDisabledCallback(disabled: boolean) {
    super.formDisabledCallback(disabled);
    this._updateTabIndex();
  }

  get currentIndex() {
    return this.listController?.currentIndex;
  }

  focusFirstItem() {
    this.listController.focusFirstItem();
  }

  focusLastItem() {
    this.listController.focusLastItem();
  }

  focusItem(item: Option) {
    this.listController.focusItem(item);
  }

  clearFocus() {
    this.listController.clearFocus();
  }

  override render() {
    return html`<slot
      part="items"
      @slotchange=${this.#handleSlotChange}
    ></slot>`;
  }

  constructor() {
    super();
    if (!isServer) {
      this.addEventListener('keydown', this.handleKeydown.bind(this));
      this.addEventListener('focusin', this.#handleFocusIn.bind(this));
      this.addEventListener('pointerover', this.#handlePointerOver.bind(this));
      this.addEventListener('option-change', () =>
        this.listController.requestFocusRevalidation()
      );
      setupPointerActivation(
        this,
        (event) => this.#getItemFromEvent(event),
        (item, index) => {
          this.listController.focusItem(item, index);
          this._activate(item, index);
        }
      );
    }
  }

  override connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('tabindex')) {
      this.setAttribute('tabindex', '0');
    }
  }

  #handleSlotChange = () => {
    this.listController.handleSlotchange();
    this._revalidateSelection();
  };

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (changed.has('multiple')) {
      this[internals].ariaMultiSelectable = this.multiple ? 'true' : null;
    }
  }

  readonly listController = new ListController<Option>(this, {
    getItems: () =>
      (this.$slotItems ?? []).filter(
        (item): item is Option =>
          this.#isItem(item) && !item.hasAttribute('disabled') && !item.hidden
      ),
    onBlur: (item: Option) => {
      item.focused = false;
    },
    onFocus: (item: Option, index: number) => {
      const alreadyFocused = item.focused;
      item.focused = true;
      // The same item can regain focus with a different input modality.
      if (alreadyFocused) item.requestUpdate('focused', false);
      if (!this.bare) {
        this[internals].ariaActiveDescendantElement = item;
      }
      if (focusVisible) item.scrollIntoView({ block: 'nearest' });
      this.dispatchEvent(
        new CustomEvent('item-focus', {
          detail: { item, index },
          bubbles: true,
          composed: true,
        })
      );
    },
    onRevalidate: (prev, next) => {
      if (!next && !this.bare) {
        this[internals].ariaActiveDescendantElement = null;
      } else if (
        !isServer &&
        prev !== next &&
        next &&
        this.contains(document.activeElement)
      ) {
        this.listController.focusItem(next);
      }
    },
  });
  readonly #typeahead = createTypeahead(this.listController, typeaheadLabel);

  #isItem(item: HTMLElement): item is Option {
    return item.getAttribute('seele-base') === this._itemRole;
  }

  #handleFocusIn() {
    if (this.bare) return;
    const items = this.$items;
    const current = this.listController.focusedItem;
    const index = current ? items.indexOf(current) : -1;
    if (index === -1) {
      this.listController.focusFirstItem(items);
    } else {
      this.listController.focusItem(items[index], index, items);
    }
  }

  handleKeydown(event: KeyboardEvent) {
    if (this._disabled || event.defaultPrevented) return;
    const items = this.$items;

    if (this.listController.handleKeydown(event, items)) return;
    if (handleKeydownPagedNavigation(this.listController, event, items)) return;
    if (this.#typeahead(event, items)) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      this.dispatchEvent(
        new Event('request-popup-hide', { bubbles: true, composed: true })
      );
    } else if (
      event.key === 'Enter' ||
      event.key === ' ' ||
      (event.key === 'ArrowUp' && event.altKey)
    ) {
      event.preventDefault();
      const item = this.listController.focusedItem;
      const index = item ? items.indexOf(item) : -1;
      if (index >= 0) this._activate(items[index], index);
    }
  }

  #handlePointerOver(event: PointerEvent) {
    if (event.pointerType === 'touch') return;
    const wasFocusVisible = focusVisible;
    setFocusVisible(false);
    const hit = this.#getItemFromEvent(event);
    if (hit && this.listController.focusedItem !== hit.item) {
      this.listController.focusItem(hit.item, hit.index);
    } else if (wasFocusVisible && this.listController.focusedItem) {
      this.listController.focusItem(this.listController.focusedItem);
    }
  }

  #getItemFromEvent(event: Event) {
    if (this._disabled) return null;
    const item = (event.target as HTMLElement).closest<Option>(
      `[seele-base=${this._itemRole}]`
    );
    if (!item) return null;
    const items = this.$items;
    const index = items.indexOf(item);
    return index >= 0 ? { item, index } : null;
  }

  protected _activate(item: Option, index: number) {
    if (!this.bare) this._activateSelection(item);
    this.dispatchEvent(
      new CustomEvent('select', {
        detail: { item, index },
        bubbles: true,
        composed: true,
      })
    );
    if (!this.multiple) {
      this.dispatchEvent(
        new Event('request-popup-hide', { bubbles: true, composed: true })
      );
    }
  }
}
