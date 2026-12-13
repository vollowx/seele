import { M3ChipSet } from './M3ChipSet.js';

customElements.define('md-chip-set', M3ChipSet);
export { M3ChipSet };

declare global {
  interface HTMLElementTagNameMap {
    'md-chip-set': M3ChipSet;
  }
}
