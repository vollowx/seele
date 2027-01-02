import { customElement } from 'lit/decorators.js';

import { MenuGroup } from '../../base/menugroup.js';
import { menuGroupStyles } from './menu-group-styles.css.js';

/**
 * @tag md-menu-group
 *
 * @csspart label
 * @csspart items
 *
 * @slot - menu items
 */
@customElement('md-menu-group')
export class M3MenuGroup extends MenuGroup {
  static override styles = [menuGroupStyles];
}

declare global {
  interface HTMLElementTagNameMap {
    'md-menu-group': M3MenuGroup;
  }
}
