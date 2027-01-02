import { isServer, PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';

import { focusVisible } from '../core/focus.js';
import { typeaheadLabel } from './controllers/list-controller.js';
import { ListItem } from './listitem.js';
import { Disableable } from './mixins/disableable.js';
import {
  internals,
  toggleState,
  updateInternals,
} from './mixins/internals-attached.js';

const selected = Symbol('selected');
const dirtySelected = Symbol('dirtySelected');
export const setOptionSelected = Symbol('setOptionSelected');

export class Option extends Disableable(ListItem) {
  protected override _role = 'option';

  @property({ type: Boolean, reflect: true }) focused = false;

  declare private [selected]?: boolean;
  declare private [dirtySelected]?: boolean;

  constructor() {
    super();
    this[updateInternals]();
  }

  @property({ type: Boolean, attribute: false })
  get selected() {
    return this[selected] ?? false;
  }
  set selected(value: boolean) {
    const changed = this.selected !== value;
    this[setOptionSelected](value);
    if (changed && !isServer && this.isConnected) {
      queueMicrotask(() => {
        this.dispatchEvent(
          new Event('option-selection-change', { bubbles: true })
        );
      });
    }
  }

  [setOptionSelected](value: boolean) {
    const previous = this.selected;
    this[selected] = value;
    this[dirtySelected] = true;
    this.requestUpdate('selected', previous);
  }

  @property({ type: Boolean, reflect: true, attribute: 'selected' })
  defaultSelected = false;

  override connectedCallback() {
    super.connectedCallback();
    this[updateInternals]();
    if (!isServer) {
      this.dispatchEvent(new Event('option-change', { bubbles: true }));
    }
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (
      changed.has('selected') ||
      changed.has('disabled') ||
      changed.has('focused')
    ) {
      this[updateInternals]();
    }
    if (
      this.hasUpdated &&
      this.isConnected &&
      (changed.has('disabled') || changed.has('value'))
    ) {
      this.dispatchEvent(new Event('option-change', { bubbles: true }));
    }
  }

  override [updateInternals]() {
    super[updateInternals]();
    this[internals].ariaSelected = this.selected ? 'true' : 'false';
    this[toggleState]('selected', this.selected);
    this[toggleState]('focus-visible', this.focused && focusVisible);
  }

  // `ListBox` tracks focus with `aria-activedescendant`; keep options untabbable.
  override _updateTabIndex(): void {}

  override focus(): void {
    this.focused = true;
  }

  override blur(): void {
    this.focused = false;
  }

  override attributeChangedCallback(
    name: string,
    old: string | null,
    value: string | null
  ) {
    super.attributeChangedCallback(name, old, value);
    if (name === 'selected' && !this[dirtySelected]) {
      this.setDefaultSelection(value !== null);
      if (this.isConnected) {
        this.dispatchEvent(new Event('option-change', { bubbles: true }));
      }
    }
  }

  resetSelection() {
    this[dirtySelected] = false;
    this.setDefaultSelection(this.hasAttribute('selected'));
  }

  setDefaultSelection(value: boolean) {
    const previous = this.selected;
    this[selected] = value;
    this.requestUpdate('selected', previous);
  }

  @property({ noAccessor: true })
  get value(): string {
    return this.getAttribute('value') ?? this[typeaheadLabel];
  }
  set value(value: string) {
    this.setAttribute('value', value);
  }
}
