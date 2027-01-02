import { LitElement } from 'lit';

import {
  InternalsAttached,
  internals,
  updateInternals,
} from './mixins/internals-attached.js';
import { typeaheadLabel } from './controllers/list-controller.js';
import { Disableable } from './mixins/disableable.js';

import { hiddenStyles } from './hidden-styles.css.js';

export const activateMenuItem = Symbol('activateMenuItem');

export function collectMenuItems(
  elements: Iterable<HTMLElement> = []
): Array<MenuItem> {
  const result: Array<MenuItem> = [];
  for (const el of elements) {
    const base = el.getAttribute('seele-base');
    if (base === 'menuitem') result.push(el as MenuItem);
    else if (base === 'menugroup' || base === 'submenu')
      result.push(...(el as any as { $allItems: Array<MenuItem> }).$allItems);
  }
  return result;
}

export class MenuItem extends Disableable(InternalsAttached(LitElement)) {
  protected _role = 'menuitem';

  get [typeaheadLabel](): string {
    return this.innerText.trim();
  }

  static override styles = [hiddenStyles];

  constructor() {
    super();
    this[updateInternals]();
  }

  override connectedCallback() {
    super.connectedCallback();
    this[internals].role = this._role;
    if (!this.hasAttribute('seele-base')) {
      this.setAttribute('seele-base', 'menuitem');
    }
  }

  [activateMenuItem](_event?: Event): boolean | void {}
}
