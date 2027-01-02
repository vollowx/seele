import { PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';

import {
  internals,
  toggleState,
  updateInternals,
} from './mixins/internals-attached.js';
import { activateMenuItem, MenuItem } from './menuitem.js';

export class MenuItemCheckbox extends MenuItem {
  protected override _role = 'menuitemcheckbox';

  @property({ type: Boolean }) checked = false;
  @property() value = '';

  constructor() {
    super();
    this.checked = this.hasAttribute('checked');
    this[updateInternals]();
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (changed.has('checked')) {
      this[updateInternals]();
    }
  }

  override [updateInternals]() {
    super[updateInternals]();
    this[internals].ariaChecked = String(this.checked);
    this[toggleState]('checked', this.checked);
  }

  override [activateMenuItem]() {
    if (this.disabled) return;
    this.checked = !this.checked;
    this.dispatchEvent(
      new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: this.checked,
      })
    );
  }
}
