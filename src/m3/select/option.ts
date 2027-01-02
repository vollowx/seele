import { PropertyValues } from 'lit';
import { customElement } from 'lit/decorators.js';

import { Option } from '../../base/option.js';
import { M3ItemHostMixin, renderM3Item } from '../item/item-host.js';
import { listItemCheckmark } from '../styles/templates.js';

/**
 * @tag md-option
 *
 * @slot - contents in md-item
 */
@customElement('md-option')
export class M3Option extends M3ItemHostMixin(Option) {
  override render() {
    return renderM3Item({ start: listItemCheckmark });
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (changed.has('focused')) {
      if (this.focused) {
        this.$focusRing?.visualFocus();
      } else {
        this.$focusRing?.visualBlur();
      }
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-option': M3Option;
  }
}
