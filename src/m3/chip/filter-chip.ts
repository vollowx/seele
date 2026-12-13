import { M3FilterChip } from './M3FilterChip.js';

customElements.define('md-filter-chip', M3FilterChip);
export { M3FilterChip };

declare global {
  interface HTMLElementTagNameMap {
    'md-filter-chip': M3FilterChip;
  }
}
