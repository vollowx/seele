import { LitElement, isServer, html, PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';

import { focusVisible } from '../core/focus.js';
import { InternalsAttached } from './mixins/internals-attached.js';
import { FocusDelegated } from './mixins/focus-delegated.js';
import { FormAssociated } from './mixins/form-associated.js';
import { SelectAPIMixin } from './mixins/select-api-mixin.js';
import {
  isTypeaheadKey,
  typeaheadLabel,
} from './controllers/list-controller.js';

import { closePopupOnFocusOut, type Popup } from './popup.js';
import type {
  ListBox,
  ListboxItemFocusEvent,
  ListboxSelectEvent,
} from './listbox.js';

const Base = SelectAPIMixin(
  FormAssociated(FocusDelegated(InternalsAttached(LitElement)))
);

/**
 * @csspart field
 * @csspart popup
 * @csspart listbox
 *
 * @fires {Event} change - Fires when the value is changed.
 * @fires {Event} input - Fires when the value is changed.
 */
export class Select extends Base {
  @property({ type: Boolean }) error = false;
  @property({ type: Boolean }) open = false;

  /**
   * Text to display in the field. Only set for SSR.
   */
  @property({ attribute: 'display-text' }) displayText = '';

  override get $allItems() {
    return this.$listbox?.$allItems ?? [];
  }

  @query('[part=field]') $field!: any;
  @query('[part=popup]') $popup!: Popup;
  @query('[part=listbox]') $listbox!: ListBox;

  get $items() {
    return this.$listbox?.$items ?? [];
  }
  get $slotItems() {
    return this.$listbox?.$slotItems ?? [];
  }
  get currentIndex() {
    return this.$listbox?.currentIndex ?? -1;
  }

  override render() {
    return html`${this.renderField()}${this.renderListbox()}`;
  }

  /**
   * Check example content from the m3 implementation
   */
  protected renderField() {
    return html``;
  }

  /**
   * Check example content from the m3 implementation
   */
  protected renderListbox() {
    return html``;
  }

  protected renderFieldContent() {
    return html`<span part="value">${this.displayText || html`&nbsp;`}</span>`;
  }

  constructor() {
    super();
    if (!isServer) {
      closePopupOnFocusOut(this, () => this.$popup);
    }
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);

    if (changed.has('open')) {
      if (this.open) {
        this.#focusSelectedItemOrFirst();
      } else {
        this.$listbox?.clearFocus();
        this.$field.ariaActiveDescendantElement = null;
      }
    }
  }

  protected _handleFieldKeydown(event: KeyboardEvent) {
    if (this._disabled || this.bare) return;

    if (!this.open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault();
        this.open = true;
        return;
      }
      if (!isTypeaheadKey(event)) return;
      this.open = true;
    }

    this.$listbox.handleKeydown(event);
  }

  protected _handleListboxSelect(event: ListboxSelectEvent) {
    if (this._disabled || this.bare) return;
    this._activateSelection(event.detail.item);
    this.$field.focus();
  }

  protected _handleListItemFocus(event: ListboxItemFocusEvent) {
    if (!this.bare) this.$field.ariaActiveDescendantElement = event.detail.item;
  }

  protected async _handleSlotChange() {
    await this.$listbox?.updateComplete;
    if (this.isConnected) this._revalidateSelection();
  }

  override _selectionChanged() {
    const selected = this.$selectedItems;
    if (selected.length) {
      this.displayText = selected
        .map((option) => option[typeaheadLabel])
        .join(', ');
    } else if (this.$allItems.length || !this.displayText) {
      this.displayText = '';
    }
  }

  #focusSelectedItemOrFirst() {
    // Defer until the popover is shown.
    requestAnimationFrame(() => {
      if (!this.open) return;
      const current = this.$listbox.listController.focusedItem;
      if (current) {
        if (focusVisible) current.scrollIntoView({ block: 'nearest' });
        return;
      }
      const item = this.$selectedItems[0];
      if (item && this.$listbox.$items.includes(item)) {
        this.$listbox.focusItem(item);
      } else {
        this.$listbox.focusFirstItem();
      }
    });
  }

  override formDisabledCallback(disabled: boolean) {
    super.formDisabledCallback(disabled);
    if (disabled) this.open = false;
  }

  toggle() {
    if (this._disabled) return;
    this.open = !this.open;
  }
}
