import { customElement } from 'lit/decorators.js';

import { Submenu } from '../../base/submenu.js';
import { submenuStyles } from './submenu-styles.css.js';

/**
 * @tag md-submenu
 *
 * @slot - trigger menu item
 * @slot submenu - nested `md-menu-list` fly-out submenu
 */
@customElement('md-submenu')
export class M3Submenu extends Submenu {
  static override styles = [submenuStyles];
}

declare global {
  interface HTMLElementTagNameMap {
    'md-submenu': M3Submenu;
  }
}
