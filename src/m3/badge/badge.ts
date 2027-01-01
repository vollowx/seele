import { LitElement, html } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';

import { badgeStyles } from './badge-styles.css.js';

// TODO: integrate with md-tab
@customElement('md-badge')
export class M3Badge extends LitElement {
  @property({ type: Number }) value: number | null = null;
  @property({ type: Number }) max: number | null = null;
  @property({ type: String }) label = '';
  @property({ type: Boolean, reflect: true, attribute: 'show-zero' }) showZero =
    false;
  @property({ type: Boolean, reflect: true }) small = false;
  @property({ reflect: true })
  color: 'tertiary' | 'error' = 'error';
  @property({ type: Boolean, reflect: true }) start = false;
  @property({ type: Boolean, reflect: true, attribute: 'block-end' })
  blockEnd = false;
  @query('[part~="badge"]') $badge!: HTMLSpanElement | null;

  static override styles = [badgeStyles];
  override render() {
    return html`
      <div part="root">
        <slot></slot>
        <span part="badge" aria-hidden="true">${this.#getDisplayValue()}</span>
      </div>
    `;
  }

  #getDisplayValue() {
    if (this.label) return this.label;
    if (this.value === null) return '';
    const max = this.max;
    if (max !== null && this.value > max) return `${max}+`;
    return String(this.value);
  }
}
