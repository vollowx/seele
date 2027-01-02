import { html, LitElement, nothing, PropertyValues, TemplateResult } from 'lit';
import { query } from 'lit/decorators.js';

import './item.js';
import '../ripple/ripple.js';
import '../focus-ring/focus-ring.js';
import type { M3Ripple } from '../ripple/ripple.js';
import type { M3FocusRing } from '../focus-ring/focus-ring.js';

import { typeaheadLabel } from '../../base/controllers/list-controller.js';

import { itemHostStyles } from './item-host-styles.css.js';

type ItemRenderOptions = {
  nonInteractive?: boolean;
  start?: TemplateResult;
};

export function renderM3Item({
  nonInteractive = false,
  start = html``,
}: ItemRenderOptions = {}): TemplateResult {
  return html`
    <md-item>
      ${
        nonInteractive
          ? nothing
          : html`<div slot="container">
              <md-focus-ring inward></md-focus-ring>
              <md-ripple></md-ripple>
            </div>`
      }
      <slot slot="start" name="start">${start}</slot>
      <slot slot="overline" name="overline"></slot>
      <slot></slot>
      <slot slot="headline" name="headline"></slot>
      <slot slot="supporting-text" name="supporting-text"></slot>
      <slot
        slot="trailing-supporting-text"
        name="trailing-supporting-text"
      ></slot>
      <slot slot="end" name="end"></slot>
    </md-item>
  `;
}

export function getM3ItemLabel(host: LitElement): string {
  const defaultSlot =
    host.renderRoot?.querySelector<HTMLSlotElement>('slot:not([name])');
  if (!defaultSlot) return '';
  return Array.from(defaultSlot.assignedNodes({ flatten: true }))
    .map((node) => node.textContent)
    .join('')
    .trim();
}

export declare class M3ItemHostInterface {
  $ripple: M3Ripple | null;
  $focusRing: M3FocusRing | null;
  readonly [typeaheadLabel]: string;
}

export const M3ItemHostMixin = <T extends Constructor<LitElement>>(
  superClass: T
) => {
  class ItemHost extends superClass {
    @query('md-ripple') $ripple!: M3Ripple | null;
    @query('md-focus-ring') $focusRing!: M3FocusRing | null;

    // @ts-ignore
    static override styles = [...super.styles, itemHostStyles];

    get [typeaheadLabel](): string {
      return getM3ItemLabel(this);
    }

    override firstUpdated(changed: PropertyValues) {
      super.firstUpdated(changed);
      this.$ripple?.attach(this);
      this.$focusRing?.attach(this);
    }
  }

  return ItemHost as Constructor<M3ItemHostInterface> & T;
};
