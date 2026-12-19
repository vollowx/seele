import { LitElement, html, isServer } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import {
  internals,
  InternalsAttached,
} from '../../base/mixins/internals-attached.js';
import { RovingListController } from '../../base/controllers/roving-list-controller.js';
import { getAllFocusables } from '../../core/focus.js';

import { toolbarStyles } from './toolbar-styles.css.js';

/**
 * @tag md-toolbar
 *
 * @csspart container
 * @csspart fab-slot
 *
 * @slot - toolbar contents
 * @slot fab - FAB element
 */
@customElement('md-toolbar')
export class M3Toolbar extends InternalsAttached(LitElement) {
  @property({ reflect: true }) type: 'docked' | 'floating' = 'docked';
  @property({ reflect: true }) color: 'standard' | 'vibrant' = 'standard';
  @property({ reflect: true }) orientation: 'horizontal' | 'vertical' =
    'horizontal';

  static override styles = [toolbarStyles];

  override render() {
    return html`
      <div part="container">
        <slot @slotchange=${this.listController.handleSlotchange}></slot>
      </div>
      <div part="fab-slot">
        <slot
          name="fab"
          @slotchange=${this.listController.handleSlotchange}
        ></slot>
      </div>
    `;
  }

  constructor() {
    super();
    this[internals].role = 'toolbar';
    this[internals].ariaOrientation = this.orientation;
    if (!isServer) {
      this.addEventListener('keydown', (event) => {
        if (!event.defaultPrevented) this.listController.handleKeydown(event);
      });
    }
  }

  private readonly listController = new RovingListController<HTMLElement>(
    this,
    {
      getItems: () => getAllFocusables(this.renderRoot),
      wrap: true,
      orientation: this.orientation,
      memory: true,
      observeAttributes: true,
    }
  );

  protected override updated(changed: Map<string, unknown>) {
    if (changed.has('orientation')) {
      this[internals].ariaOrientation = this.orientation;
      this.listController.orientation = this.orientation;
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'md-toolbar': M3Toolbar;
  }
}
