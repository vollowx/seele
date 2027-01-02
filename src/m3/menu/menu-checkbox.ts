import { customElement } from 'lit/decorators.js';

import { MenuItemCheckbox } from '../../base/menuitemcheckbox.js';
import { M3ListItemLookalike } from '../list/list-item.js';
import { listItemCheckmark } from '../styles/templates.js';

/**
 * @tag md-menu-checkbox
 *
 * @slot - contents in md-item
 */
@customElement('md-menu-checkbox')
export class M3MenuCheckbox extends M3ListItemLookalike(MenuItemCheckbox) {
  override render() {
    return this.renderM3ListItem({ start: listItemCheckmark });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-menu-checkbox': M3MenuCheckbox;
  }
}
