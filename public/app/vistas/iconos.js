'use strict';
const icons = {
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  heart: '<path d="M20 5c-3-3-6-1-8 1-2-2-5-4-8-1s-1 7 8 14c9-7 11-11 8-14Z"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  bag: '<path d="M5 7h14l2 14H3L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',
  menu: '<path d="M3 5h18M3 12h18M3 19h18"/>',
};

const icon = (n) => html`
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    ${icons[n]}
  </svg>
`;
const logo = html`
  <a class="logo" href="#inicio" aria-label="Café Mercadillo, inicio">
    <svg viewBox="0 0 45 45" fill="none" stroke="currentColor" stroke-width="1.5">
      <path d="M8 15h25v12a11 11 0 0 1-22 0V15m22 3h3a6 6 0 0 1 0 12h-4M8 40h27M17 3v7m9-7v7" />
    </svg>
    <span>
      <span class="logo-name">Café Mercadillo</span>
      <span class="logo-tagline">DE LOJA, CON ORGULLO</span>
    </span>
  </a>
`;
