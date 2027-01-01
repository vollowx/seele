import { html, type PropertyValues } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';

import { Button } from '../../base/button.js';
import { internals } from '../../base/mixins/internals-attached.js';
import '../focus-ring/focus-ring.js';
import '../ripple/ripple.js';
import { type M3FocusRing } from '../focus-ring/focus-ring.js';
import { type M3Ripple } from '../ripple/ripple.js';

import { navigationBarItemStyles } from './navigation-bar-item-styles.css.js';

@customElement('md-nav-bar-item')
export class M3NavigationBarItem extends Button {
  @property() label = '';
  @property({ type: Boolean, reflect: true }) active = false;
  @property({ reflect: true }) layout: 'vertical' | 'horizontal' = 'vertical';

  @query('md-focus-ring') $focusRing!: M3FocusRing | null;
  @query('md-ripple') $ripple!: M3Ripple | null;

  static override styles = [navigationBarItemStyles];
  override render() {
    return html`
      <div class="pill-root">
        <div class="pill">
          <md-focus-ring></md-focus-ring>
          <md-ripple></md-ripple>
        </div>
        <div class="icon">
          <slot aria-hidden="true"></slot>
          <slot aria-hidden="true" name="active"></slot>
        </div>
        <slot name="badge"></slot>
        <span class="label" aria-hidden="true">${this.label}</span>
      </div>
    `;
  }

  override updated(changed: PropertyValues) {
    if (changed.has('label')) this[internals].ariaLabel = this.label;
    if (changed.has('active'))
      this[internals].ariaCurrent = this.active ? 'true' : null;
  }

  override firstUpdated() {
    this.$focusRing!.attach(this);
    this.$ripple!.attach(this);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-nav-bar-item': M3NavigationBarItem;
  }
}
