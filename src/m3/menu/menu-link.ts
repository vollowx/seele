import { customElement } from 'lit/decorators.js';

import { MenuItemAnchor } from '../../base/menuitem-anchor.js';
import { M3ListItemLookalike } from '../list/list-item.js';
import { menuLinkStyles } from './menu-link-styles.css.js';

/**
 * @tag md-menu-link
 *
 * @csspart anchor
 *
 * @slot - contents in md-item
 */
@customElement('md-menu-link')
export class M3MenuLink extends M3ListItemLookalike(MenuItemAnchor) {
  static override styles = [...super.styles, menuLinkStyles];

  override render() {
    return this._renderAnchor(this.renderM3ListItem());
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-menu-link': M3MenuLink;
  }
}
