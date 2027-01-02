import { customElement } from 'lit/decorators.js';

import { MenuItemRadio } from '../../base/menuitemradio.js';
import { M3ItemHostMixin, renderM3Item } from '../item/item-host.js';
import { listItemCheckmark } from '../styles/templates.js';

/**
 * @tag md-menu-radio
 *
 * @slot - contents in md-item
 */
@customElement('md-menu-radio')
export class M3MenuRadio extends M3ItemHostMixin(MenuItemRadio) {
  override render() {
    return renderM3Item({ start: listItemCheckmark });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-menu-radio': M3MenuRadio;
  }
}
