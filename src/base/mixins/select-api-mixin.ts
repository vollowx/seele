import { LitElement, isServer } from 'lit';
import { property, state } from 'lit/decorators.js';
import { Option, setOptionSelected } from '../option.js';
import type { FormAssociatedInterface } from './form-associated.js';
import { internals, InternalsAttachedInterface } from './internals-attached.js';

export declare class SelectAPIInterface {
  bare: boolean;
  required: boolean;
  multiple: boolean;
  value: string;
  selectedIndex: number;
  get $allItems(): Option[];
  readonly $selectedItems: Option[];

  select(value: string): void;
  selectIndex(index: number): void;
  selectItem(item: Option | null): void;
  reset(): void;
  formResetCallback(): void;
  formStateRestoreCallback(state: string | File | FormData | null): void;

  readonly _disabled: boolean;
  _selectionChanged(): void;
  _activateSelection(item: Option): void;
  _revalidateSelection(): void;
}

export const SelectAPIMixin = <
  T extends Constructor<
    LitElement & InternalsAttachedInterface & FormAssociatedInterface
  >,
>(
  superClass: T
) => {
  class SelectAPIElement extends superClass {
    /**
     * When true, an external control owns focus and selection.
     */
    @property({ type: Boolean, reflect: true }) bare = false;

    @property({ type: Boolean, noAccessor: true })
    get required() {
      return this.hasAttribute('required');
    }
    set required(value: boolean) {
      this.toggleAttribute('required', value);
    }

    @property({ type: Boolean, noAccessor: true })
    get multiple() {
      return this.hasAttribute('multiple');
    }
    set multiple(value: boolean) {
      this.toggleAttribute('multiple', value);
    }

    get $allItems(): Option[] {
      throw new Error('SelectAPIMixin requires an option collection.');
    }

    get $selectedItems() {
      return this.$allItems.filter((option) => option.selected);
    }

    @property()
    get value() {
      return this.$allItems.find((option) => option.selected)?.value ?? '';
    }
    set value(value: string) {
      this.select(value);
    }

    @property({ type: Number, attribute: 'selected-index' })
    get selectedIndex() {
      return this.$allItems.findIndex((option) => option.selected);
    }
    set selectedIndex(index: number) {
      this.selectIndex(index);
    }

    @state() private formDisabled = false;

    #pending: string | number | FormData | null = null;
    #explicitlyDeselected = false;
    #revalidationPending = false;
    #previousValue = '';
    #previousIndex = -1;

    select(value: string) {
      this.#selectOrDefer(
        value,
        (items) => items.find((option) => option.value === value) ?? null
      );
    }

    selectIndex(index: number) {
      this.#selectOrDefer(index, (items) => items[index] ?? null);
    }

    selectItem(item: Option | null) {
      const items = this.$allItems;
      if (item && !items.includes(item)) {
        throw new RangeError('The item does not belong to this element.');
      }
      this.#pending = null;
      this.#replace(item, items);
    }

    #selectOrDefer(
      pending: string | number,
      pick: (items: Option[]) => Option | null
    ) {
      const items = this.$allItems;
      if (!items.length) {
        this.#pending = pending;
        return;
      }
      this.#pending = null;
      this.#replace(pick(items), items);
    }

    reset() {
      this.#pending = null;
      this.#explicitlyDeselected = false;
      for (const option of this.$allItems) option.resetSelection();
      this._revalidateSelection();
    }

    override attributeChangedCallback(
      name: string,
      old: string | null,
      value: string | null
    ) {
      super.attributeChangedCallback(name, old, value);
      if (old === value) return;
      if (name === 'required' || name === 'multiple') {
        this.requestUpdate(name, old !== null);
        this._revalidateSelection();
      } else if (name === 'name') {
        this.#updateSelection();
      }
    }

    override connectedCallback() {
      super.connectedCallback();
      if (isServer) return;
      this.addEventListener(
        'option-selection-change',
        this.#handleSelectionChange
      );
      this.addEventListener('option-change', this.#handleOptionChange);
      this._revalidateSelection();
    }

    override disconnectedCallback() {
      this.removeEventListener(
        'option-selection-change',
        this.#handleSelectionChange
      );
      this.removeEventListener('option-change', this.#handleOptionChange);
      super.disconnectedCallback();
    }

    formResetCallback() {
      this.reset();
    }
    override formDisabledCallback(disabled: boolean) {
      this.formDisabled = disabled;
    }

    formStateRestoreCallback(state: string | File | FormData | null) {
      if (typeof state === 'string') {
        this.select(state);
      } else if (state instanceof FormData && this.multiple) {
        const items = this.$allItems;
        if (!items.length) {
          this.#pending = state;
          return;
        }
        const values = state
          .getAll('value')
          .filter((value): value is string => typeof value === 'string');
        for (const option of items) {
          const index = values.indexOf(option.value);
          option[setOptionSelected](index !== -1);
          if (index !== -1) values.splice(index, 1);
        }
        this.#explicitlyDeselected = !items.some((option) => option.selected);
        this.#updateSelection(items);
      }
    }

    get _disabled() {
      return this.disabled || this.formDisabled;
    }

    _selectionChanged() {}

    _activateSelection(item: Option) {
      const previous = item.selected;
      if (this.multiple) {
        item[setOptionSelected](!previous);
        this.#pending = null;
        const items = this.$allItems;
        this.#explicitlyDeselected = !items.some((option) => option.selected);
        this.#updateSelection(items);
      } else {
        this.selectItem(item);
      }
      if (previous !== item.selected) {
        this.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        this.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    _revalidateSelection() {
      if (this.bare) return;
      const options = this.$allItems;
      if (options.length && this.#pending !== null) {
        const pending = this.#pending;
        this.#pending = null;
        if (typeof pending === 'string') this.select(pending);
        else if (typeof pending === 'number') this.selectIndex(pending);
        else this.formStateRestoreCallback(pending);
        return;
      }
      if (!this.multiple) {
        const selected = options.filter((option) => option.selected);
        if (selected.length > 1) {
          const last = selected[selected.length - 1];
          for (const option of options) {
            option.setDefaultSelection(option === last);
          }
        } else if (!selected.length && !this.#explicitlyDeselected) {
          options.find((option) => !option.disabled)?.setDefaultSelection(true);
        }
      }
      this.#updateSelection(options);
    }

    #updateSelection(options = this.$allItems) {
      if (this.bare) return;
      const selected = options.filter((option) => option.selected);
      const enabled = selected.filter((option) => !option.disabled);
      const selectedValue = selected[0]?.value ?? '';
      const selectedIndex = options.indexOf(selected[0]);

      if (this.multiple) {
        const value = new FormData();
        const state = new FormData();
        for (const option of enabled) {
          if (this.name) value.append(this.name, option.value);
        }
        for (const option of selected) state.append('value', option.value);
        this[internals].setFormValue(
          enabled.length && this.name ? value : null,
          state
        );
      } else {
        const option = selected[0];
        this[internals].setFormValue(
          option && !option.disabled ? selectedValue : null,
          selectedValue
        );
      }

      const missing =
        this.required &&
        (!selected.length ||
          (!this.multiple &&
            selected[0] === options[0] &&
            selected[0].value === ''));
      this[internals].setValidity(
        missing ? { valueMissing: true } : {},
        missing ? 'Please select an item.' : undefined
      );

      if (this.#previousValue !== selectedValue) {
        this.requestUpdate('value', this.#previousValue);
        this.#previousValue = selectedValue;
      }
      if (this.#previousIndex !== selectedIndex) {
        this.requestUpdate('selectedIndex', this.#previousIndex);
        this.#previousIndex = selectedIndex;
      }
      this._selectionChanged();
    }

    #handleOptionChange = (event: Event) => {
      if (this.bare || this.#revalidationPending) return;
      const option = event.target;
      if (option instanceof Option && this.$allItems.includes(option)) {
        this.#revalidationPending = true;
        queueMicrotask(() => {
          this.#revalidationPending = false;
          if (this.isConnected) this._revalidateSelection();
        });
      }
    };

    #handleSelectionChange = (event: Event) => {
      if (this.bare) return;
      const option = event.target;
      const items = this.$allItems;
      if (!(option instanceof Option) || !items.includes(option)) return;
      if (option.selected && !this.multiple) {
        this.#replace(option, items);
      } else {
        this.#explicitlyDeselected = !items.some((item) => item.selected);
        this.#updateSelection(items);
      }
    };

    #replace(selected: Option | null, options = this.$allItems) {
      this.#explicitlyDeselected = !selected;
      for (const option of options) {
        const next = option === selected;
        if (option.selected !== next) option[setOptionSelected](next);
      }
      this.#updateSelection(options);
    }
  }
  return SelectAPIElement as Constructor<SelectAPIInterface> & T;
};
