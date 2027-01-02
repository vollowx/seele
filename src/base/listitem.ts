import { LitElement } from 'lit';

import { typeaheadLabel } from './controllers/list-controller.js';
import { InternalsAttached, internals } from './mixins/internals-attached.js';

import { hiddenStyles } from './hidden-styles.css.js';

export class ListItem extends InternalsAttached(LitElement) {
  protected _role = 'listitem';

  static override styles = [hiddenStyles];

  get [typeaheadLabel](): string {
    return this.innerText.trim();
  }

  override connectedCallback() {
    super.connectedCallback();
    this[internals].role = this._role;
    if (!this.hasAttribute('seele-base')) {
      this.setAttribute('seele-base', this._role);
    }
  }
}
