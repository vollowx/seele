import { customElement } from 'lit/decorators.js';

import { MenuItemCheckbox } from '../../base/menuitemcheckbox.js';
import { M3ItemHostMixin, renderM3Item } from '../item/item-host.js';
import { listItemCheckmark } from '../styles/templates.js';

/**
 * @tag md-menu-checkbox
 *
 * @slot - contents in md-item
 */
@customElement('md-menu-checkbox')
export class M3MenuCheckbox extends M3ItemHostMixin(MenuItemCheckbox) {
  override render() {
    return renderM3Item({ start: listItemCheckmark });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-menu-checkbox': M3MenuCheckbox;
  }
}
