import { html, isServer, nothing } from 'lit';
import { property, query } from 'lit/decorators.js';

import { activateMenuItem, MenuItem } from './menuitem.js';

export class MenuItemAnchor extends MenuItem {
  static override shadowRootOptions: ShadowRootInit = {
    ...MenuItem.shadowRootOptions,
    delegatesFocus: true,
  };

  protected override _role = 'presentation';

  @property() href = '';
  @property() target = '';
  @property() rel = '';
  @property() download: string | null = null;
  @property() hreflang = '';
  @property() referrerpolicy = '';
  @property({
    converter: {
      fromAttribute: (value: string | null) =>
        value?.split(/\s+/).filter(Boolean) ?? [],
      toAttribute: (value: Array<string>) => value.join(' '),
    },
  })
  ping: Array<string> = [];
  @query('a') $anchor!: HTMLAnchorElement | null;

  #pointerDownInside = false;

  constructor() {
    super();
    if (!isServer) {
      this.addEventListener('pointerdown', () => {
        this.#pointerDownInside = true;
      });
    }
  }

  _renderAnchor(content: unknown) {
    return html`
      <a
        part="anchor"
        role="menuitem"
        href=${this.disabled || !this.href ? nothing : this.href}
        target=${this.target || nothing}
        rel=${this.rel || nothing}
        download=${this.download ?? nothing}
        hreflang=${this.hreflang || nothing}
        referrerpolicy=${this.referrerpolicy || nothing}
        ping=${this.ping.join(' ') || nothing}
        aria-disabled=${this.disabled ? 'true' : nothing}
        tabindex=${this.disabled ? '-1' : this.href ? nothing : '0'}
        @click=${this.#handleAnchorClick}
      >
        ${content}
      </a>
    `;
  }

  #handleAnchorClick(e: Event) {
    this.#pointerDownInside = false;
    if (this.disabled) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  override [activateMenuItem](event?: Event): boolean | void {
    if (this.disabled) return;
    const pointerDownInside = this.#pointerDownInside;
    this.#pointerDownInside = false;
    // Mouse clicks with pointerdown on this link already trigger native `click`.
    if (event instanceof PointerEvent && pointerDownInside) return true;
    this.$anchor?.click();
  }

  override click() {
    if (this.disabled) return;
    this.$anchor?.click();
  }
}
