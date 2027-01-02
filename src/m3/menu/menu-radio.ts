import { customElement } from 'lit/decorators.js';

import { MenuItemRadio } from '../../base/menuitemradio.js';
import { M3ListItemLookalike } from '../list/list-item.js';
import { listItemCheckmark } from '../styles/templates.js';

/**
 * @tag md-menu-radio
 *
 * @slot - contents in md-item
 */
@customElement('md-menu-radio')
export class M3MenuRadio extends M3ListItemLookalike(MenuItemRadio) {
  override render() {
    return this.renderM3ListItem({ start: listItemCheckmark });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-menu-radio': M3MenuRadio;
  }
}
