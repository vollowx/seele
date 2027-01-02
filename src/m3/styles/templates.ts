import { html } from 'lit';

export const checkmark = html`
  <svg class="checkmark" viewBox="0 0 24 24">
    <path d="M0 0h24v24H0z" fill="none" />
    <path
      fill="currentColor"
      d="m9.55 18l-5.7-5.7l1.425-1.425L9.55 15.15l9.175-9.175L20.15 7.4z"
    />
  </svg>
`;

export const listItemCheckmark = html`
  <span class="checkmark-container" aria-hidden="true">${checkmark}</span>
`;
