import { customElement } from 'lit/decorators.js';

import { typeaheadLabel } from '../../base/controllers/list-controller.js';
import { ListItem } from '../../base/listitem.js';
import { getM3ItemLabel, renderM3Item } from '../item/item-host.js';

import { listItemStyles } from './list-item-styles.css.js';

/**
 * @tag md-list-item
 *
 * @slot - contents in md-item
 */
@customElement('md-list-item')
export class M3ListItem extends ListItem {
  static override styles = [...super.styles, listItemStyles];

  override get [typeaheadLabel](): string {
    return getM3ItemLabel(this);
  }

  override render() {
    return renderM3Item({ nonInteractive: true });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-list-item': M3ListItem;
  }
}
