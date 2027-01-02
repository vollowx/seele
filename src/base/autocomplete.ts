import { LitElement, html, PropertyValues, isServer } from 'lit';
import { property, query, queryAssignedElements } from 'lit/decorators.js';

import { whenReady } from '../core/when-ready.js';
import { typeaheadLabel } from './controllers/list-controller.js';
import { InternalsAttached } from './mixins/internals-attached.js';
import { FocusDelegated } from './mixins/focus-delegated.js';

import type { Input } from './input.js';
import type { Option } from './option.js';
import { closePopupOnFocusOut, type Popup } from './popup.js';
import type { MenuActionEvent } from './menu.js';
import type {
  ListBox,
  ListboxItemFocusEvent,
  ListboxSelectEvent,
} from './listbox.js';

const Base = FocusDelegated(InternalsAttached(LitElement));

export type AutocompleteMode = 'none' | 'list' | 'both';

export class Autocomplete extends Base {
  @property({ type: Boolean }) open = false;
  @property() mode: AutocompleteMode = 'none';

  @query('[part=popup]') $popup!: Popup;
  @query('[part~=listbox]') $listbox!: ListBox;
  @queryAssignedElements({ slot: 'input', flatten: true })
  $slottedInput!: HTMLElement[];
  @queryAssignedElements({ flatten: true })
  $slottedItems!: Option[];

  get $input(): Input | undefined {
    return this.$slottedInput[0] as Input | undefined;
  }

  #boundInput: Input | null = null;
  #awaitingMatch = false;
  #inputListener = this.#handleInput.bind(this);
  #keydownListener = this.#handleInputKeydown.bind(this);

  override render() {
    return html`
      <slot name="input" @slotchange=${this.#handleInputSlotChange}></slot>
      ${this.renderMenu()}
    `;
  }

  /** Override to render the popup and listbox. */
  renderMenu() {
    return html``;
  }

  constructor() {
    super();
    if (!isServer) {
      closePopupOnFocusOut(this, () => this.$popup);
    }
  }

  override connectedCallback() {
    super.connectedCallback();
    void this.#handleInputSlotChange();
  }

  override disconnectedCallback() {
    this.#unbindInput();
    super.disconnectedCallback();
  }

  protected override updated(changed: PropertyValues) {
    if (changed.has('open') && this.#boundInput) {
      const $input = this.#boundInput.$inputOrTextarea;
      if ($input) {
        $input.ariaExpanded = String(this.open);
        if (!this.open) {
          this.#awaitingMatch = false;
          $input.ariaActiveDescendantElement = null;
        }
      }
    }
  }

  async #handleInputSlotChange() {
    if (this.#boundInput && this.#boundInput !== this.$input) {
      this.#unbindInput();
    }

    await this.updateComplete;
    if (!this.isConnected) return;
    const input = this.$input;
    if (!input || input === this.#boundInput) return;

    await whenReady(input, this.$popup, this.$listbox);
    if (
      !this.isConnected ||
      input !== this.$input ||
      input === this.#boundInput
    )
      return;

    const $realInput = input.$inputOrTextarea;

    $realInput.role = 'combobox';
    $realInput.ariaHasPopup = 'listbox';
    $realInput.ariaAutoComplete = this.mode;
    $realInput.ariaControlsElements = [this.$listbox];

    input.addEventListener('input', this.#inputListener);
    input.addEventListener('keydown', this.#keydownListener);

    this.$popup.$ariaControl = $realInput;
    this.$popup.attach(input);
    this.#boundInput = input;
    // The initial slotchange may have happened before hydration or binding.
    this._handleItemsSlotChange();
    $realInput.ariaExpanded = String(this.open);
  }

  #unbindInput() {
    if (!this.#boundInput) return;
    this.#boundInput.removeEventListener('input', this.#inputListener);
    this.#boundInput.removeEventListener('keydown', this.#keydownListener);
    this.$popup.hide();
    this.open = false;
    this.$popup.detach();
    this.$popup.$ariaControl = null;
    this.#boundInput = null;
    this.#awaitingMatch = false;
  }

  protected _handleItemsSlotChange() {
    if (this.#boundInput) this.#filterOptions(this.#boundInput.value);
    for (const item of this.$slottedItems) {
      void this.#handleItemReady(item);
    }
  }

  async #handleItemReady(item: Option) {
    await whenReady(item);
    if (!this.isConnected || !this.$slottedItems.includes(item)) return;
    if (!this.#boundInput || !this.#awaitingMatch || !this.open) return;
    const inputEl = this.#boundInput.$inputOrTextarea;
    const firstMatch = this.#firstMatch(inputEl.value);
    if (firstMatch) {
      this.#awaitingMatch = false;
      this.$listbox.focusItem(firstMatch);
    }
  }

  #firstMatch(value: string) {
    if (!value) return undefined;
    return this.$listbox.$items.find((item) =>
      item[typeaheadLabel].toLowerCase().startsWith(value.toLowerCase())
    );
  }

  #handleInput(event: InputEvent) {
    const inputEl = this.#boundInput!.$inputOrTextarea as HTMLInputElement;
    const currentValue = inputEl.value;

    this.open = true;

    this.#filterOptions(currentValue);
    const firstMatch = this.#firstMatch(currentValue);
    this.#awaitingMatch = !!currentValue && !firstMatch;
    this.$listbox.clearFocus();
    if (firstMatch) this.$listbox.focusItem(firstMatch);
    else inputEl.ariaActiveDescendantElement = null;

    if (
      this.mode === 'both' &&
      !event.inputType?.startsWith('delete') &&
      firstMatch &&
      currentValue.length > 0
    ) {
      this.#applyInlineAutoComplete(inputEl, firstMatch, currentValue);
    }
  }

  #applyInlineAutoComplete(
    inputEl: HTMLInputElement,
    item: Option,
    typedValue: string
  ) {
    const suggestion = item[typeaheadLabel];

    if (suggestion.toLowerCase().startsWith(typedValue.toLowerCase())) {
      this.#boundInput!.value = suggestion;
      inputEl.value = suggestion;
      inputEl.setSelectionRange(typedValue.length, suggestion.length);
    }
  }

  #filterOptions(searchTerm: string) {
    if (this.mode === 'none') return;

    const normalizedSearch = searchTerm.toLowerCase();

    this.$slottedItems.forEach((item) => {
      const text = item[typeaheadLabel].toLowerCase();
      const isMatch = text.startsWith(normalizedSearch);

      item.hidden = !isMatch;
    });
  }

  #handleInputKeydown(event: KeyboardEvent) {
    if (this.#boundInput?.disabled) return;

    if (
      [
        'Enter',
        'Escape',
        'ArrowUp',
        'ArrowDown',
        'PageUp',
        'PageDown',
      ].includes(event.key)
    ) {
      this.#awaitingMatch = false;
      if (!this.open && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
        event.preventDefault();
        this.open = true;
        return;
      }
      if (this.open) {
        this.$listbox.handleKeydown(event);
      }
    }
  }

  protected _handleListItemFocus(event: ListboxItemFocusEvent) {
    const input = this.#boundInput?.$inputOrTextarea;
    if (input) input.ariaActiveDescendantElement = event.detail.item;
  }

  protected async _handleMenuAction(
    event: MenuActionEvent | ListboxSelectEvent
  ) {
    const selectedItem = event.detail.item;
    const newValue =
      selectedItem.getAttribute('value') || selectedItem[typeaheadLabel];

    const input = this.#boundInput;
    if (input) {
      input.value = newValue;
      await input.updateComplete;
      if (this.#boundInput !== input) return;
      input.$inputOrTextarea.focus({ preventScroll: true });
      input.select();
    }
  }
}
