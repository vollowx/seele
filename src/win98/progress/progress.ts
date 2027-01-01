import { html } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { customElement, property } from 'lit/decorators.js';

import { ProgressBar } from '../../base/progressbar.js';

import { progressStyles } from './progress-styles.css.js';

/**
 * @tag win98-progress
 *
 * @csspart bar
 */
@customElement('win98-progress')
export class Win98Progress extends ProgressBar {
  @property({ type: Boolean, reflect: true }) segmented = false;

  static override styles = [progressStyles];

  override render() {
    const progress = Math.min(Math.max(this.value, 0), 100);
    const barStyle = {
      width: this.indeterminate ? '100%' : `${progress}%`,
    };

    return html`<div part="bar" style=${styleMap(barStyle)}></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'win98-progress': Win98Progress;
  }
}
