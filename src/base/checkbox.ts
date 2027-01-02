import { isServer, LitElement, PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';

import { Checkable } from './mixins/checkable.js';
import { FormAssociated } from './mixins/form-associated.js';
import {
  InternalsAttached,
  internals,
  replaceStates,
} from './mixins/internals-attached.js';
import { hiddenStyles } from './hidden-styles.css.js';

const PROPERTY_FROM_ARIA_CHECKED = {
  true: 'checked',
  false: 'unchecked',
  mixed: 'indeterminate',
};

const Base = Checkable(FormAssociated(InternalsAttached(LitElement)));

export class Checkbox extends Base {
  @property({ type: Boolean }) indeterminate = false;
  @property({ type: Boolean, reflect: true }) required = false;

  static override styles = [hiddenStyles];

  constructor() {
    super();
    this[internals].role = 'checkbox';

    this.indeterminate = this.hasAttribute('indeterminate');
    this.updateState();

    if (!isServer) {
      this.addEventListener('click', this.#handleClick);
      this.addEventListener('keydown', this.#handleKeyDown);
      this.addEventListener('keyup', this.#handleKeyUp);
    }
  }

  protected override updated(changed: PropertyValues<this>) {
    if (
      changed.has('checked') ||
      changed.has('disabled') ||
      changed.has('indeterminate') ||
      changed.has('required')
    ) {
      this.updateState();
    }
  }

  protected updateState() {
    const prevAriaChecked = this[internals]
      .ariaChecked as keyof typeof PROPERTY_FROM_ARIA_CHECKED;

    this[replaceStates](
      ['was-unchecked', 'was-checked', 'was-indeterminate'],
      []
    );

    if (prevAriaChecked && PROPERTY_FROM_ARIA_CHECKED[prevAriaChecked]) {
      this[internals].states.add(
        `was-${PROPERTY_FROM_ARIA_CHECKED[prevAriaChecked]}`
      );
    }

    this[internals].ariaChecked = this.indeterminate
      ? 'mixed'
      : this.checked
        ? 'true'
        : 'false';

    const currentAriaChecked = this[internals]
      .ariaChecked as keyof typeof PROPERTY_FROM_ARIA_CHECKED;

    this[replaceStates](
      ['unchecked', 'checked', 'indeterminate'],
      [PROPERTY_FROM_ARIA_CHECKED[currentAriaChecked]]
    );

    this.tabIndex = this.disabled ? -1 : 0;
    this[internals].ariaDisabled = String(this.disabled);

    this[internals].setFormValue(this.checked ? 'on' : null);

    if (this.required && !this.checked) {
      this[internals].setValidity(
        { valueMissing: true },
        // TODO: I18n
        'Please check this box if you want to proceed.'
      );
    } else {
      this[internals].setValidity({});
    }
  }

  #handleClick = (e: Event) => {
    e.stopPropagation();
    e.preventDefault();
    this.toggleChecked();
  };

  #handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  #handleKeyUp = (e: KeyboardEvent) => {
    if (e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      this.toggleChecked();
    }
  };

  protected toggleChecked() {
    if (this.disabled) return;

    this.checked = !this.checked;
    this.indeterminate = false;
    this.dispatchEvent(
      new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: this.checked,
      })
    );
  }

  formResetCallback() {
    this._resetChecked();
  }

  formStateRestoreCallback(state: string, _reason: string) {
    this.checked = state === 'on';
  }
}
