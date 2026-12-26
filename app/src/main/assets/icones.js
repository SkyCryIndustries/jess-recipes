/* Icônes dessinées pour l'app : formes pleines et rondes, deux tons (--a et --b). */
'use strict';
const A = 'fill="var(--a)"', B = 'fill="var(--b)"', T = 'fill="none" stroke="var(--a)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
const ICONES = {
  patisserie: `<path ${A} d="M7 14h18a9 9 0 0 0-18 0Z"/><circle ${B} cx="16" cy="5.5" r="2.6"/><path ${B} d="M8 16h16l-2.2 9.4a2 2 0 0 1-2 1.6h-7.6a2 2 0 0 1-2-1.6Z"/>`,
  dessert: `<circle ${A} cx="11.5" cy="10" r="5.5"/><circle ${B} cx="20.5" cy="10" r="5.5"/><path ${A} d="M6 15h20a10 8.5 0 0 1-8.6 8.4V26H21a1 1 0 0 1 0 2H11a1 1 0 0 1 0-2h3.6v-2.6A10 8.5 0 0 1 6 15Z"/>`,
  petitdej: `<path ${A} d="M16 4c5 0 6 3.5 9 6s3.5 7 1 10.5-5 6.5-10 6.5-10-1.5-11.5-6S4 13 7 9s5-5 9-5Z"/><circle ${B} cx="16" cy="16" r="5.5"/>`,
  pain: `<path ${A} d="M4 13c0-4 3-6 6-6h12c3 0 6 2 6 6 0 2-1 3-2 3.6V24a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-7.4C5 16 4 15 4 13Z"/><path d="M11 11v4M16 11v4M21 11v4" fill="none" stroke="var(--b)" stroke-width="2.4" stroke-linecap="round"/>`,
  entree: `<path ${T} d="M26 5 6 27"/><circle ${A} cx="20.5" cy="11" r="4.6"/><circle ${B} cx="11.5" cy="21" r="4.6"/>`,
  soupe: `<path ${A} d="M4 15h24a12 11 0 0 1-24 0Z"/><path d="M11 5c-2 2 2 4 0 6.5M16 5c-2 2 2 4 0 6.5M21 5c-2 2 2 4 0 6.5" fill="none" stroke="var(--b)" stroke-width="2.4" stroke-linecap="round"/>`,
  salade: `<path ${A} d="M27 5c1 11-4 18-12 18-5 0-8-3-8-7C7 8 16 5 27 5Z"/><path d="M5 28c3-7 8-12 15-16" fill="none" stroke="var(--b)" stroke-width="2.4" stroke-linecap="round"/>`,
  pates: `<path ${A} d="M4 17h24a12 10 0 0 1-24 0Z"/><path d="M7 14.5a4.5 4.5 0 0 1 9 0M12 14.5a4.5 4.5 0 0 1 9 0M16.5 14.5a4.5 4.5 0 0 1 8.5 0" fill="none" stroke="var(--b)" stroke-width="2.4" stroke-linecap="round"/>`,
  tarte: `<path ${A} d="M4 9c7-5 17-5 24 0L17.5 27.5a1.7 1.7 0 0 1-3 0Z"/><circle ${B} cx="12.5" cy="12" r="2.3"/><circle ${B} cx="19.5" cy="13" r="2.3"/><circle ${B} cx="16" cy="19" r="2"/>`,
  viande: `<path ${B} d="m12 18 3 3-5 4.5a2.6 2.6 0 1 1-3-3Z"/><path ${A} d="M27 7c3 5 0 13-6 15-4 1.5-8-.5-9.5-4C10 14 12 8 17 5.5 21 3.5 25 4 27 7Z"/>`,
  poisson: `<path ${A} d="M3 16c4-7 13-9 19-2l6-5c-1 4-1 10 0 14l-6-5C16 25 7 23 3 16Z"/><circle ${B} cx="9.5" cy="14.8" r="1.7"/>`,
  legume: `<path ${B} d="M19 11c-2-3-1-6 0-8 2 1 3 3 3 5 2-2 4-2 7-2 0 3-2 5-4 5 2 1 3 2 4 4-3 1-6 0-8-2Z"/><path ${A} d="M13 11c4-2 9 2 8 7C19 22 9 27 5 28c-1 0-1.5-.5-1-1.5C5 22 9 13 13 11Z"/>`,
  sauce: `<path ${A} d="M4 13h18c0-3 2-4.5 5.5-4.5-.5 8-3 15-12.5 15S4 19 4 13Z"/><ellipse ${B} cx="14" cy="26.5" rx="7" ry="1.8"/>`,
  boisson: `<path d="M17 12 20 3h5" fill="none" stroke="var(--b)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path ${A} d="M7 9h18l-2 17a2.2 2.2 0 0 1-2.2 2h-9.6A2.2 2.2 0 0 1 9 26Z"/><path ${B} d="M8.7 17h14.6l-.8 6.5h-13Z"/>`,
  autre: `<path ${A} d="M6 15h20v7a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5Z"/><rect ${B} x="4" y="10.5" width="24" height="3.2" rx="1.6"/><circle ${B} cx="16" cy="7.5" r="2.2"/>`,
};
// Fond de la pastille, ton principal, second ton.
const TONS = {
  patisserie: ['#EDB63E', '#5A2142', '#FFF6DC'], dessert: ['#5A2142', '#EDB63E', '#8FB6C0'], petitdej: ['#8FB6C0', '#FFF6DC', '#EDB63E'],
  pain: ['#7A4A2B', '#EDB63E', '#7A4A2B'], entree: ['#2F6173', '#EDB63E', '#FFF6DC'], soupe: ['#EDB63E', '#7A4A2B', '#FFF6DC'],
  salade: ['#8FB6C0', '#2F6173', '#FFF6DC'], pates: ['#5A2142', '#8FB6C0', '#EDB63E'], tarte: ['#7A4A2B', '#EDB63E', '#5A2142'],
  viande: ['#8FB6C0', '#7A4A2B', '#FFF6DC'], poisson: ['#2F6173', '#8FB6C0', '#5A2142'], legume: ['#5A2142', '#EDB63E', '#8FB6C0'],
  sauce: ['#EDB63E', '#5A2142', '#7A4A2B'], boisson: ['#7A4A2B', '#FFF6DC', '#EDB63E'], autre: ['#2F6173', '#FFF6DC', '#EDB63E'],
};
const pastille = c => { const [f, a, b] = TONS[c] || TONS.autre; return `<svg viewBox="0 0 32 32" aria-hidden="true" style="--a:${a};--b:${b};background:${f}">${ICONES[c] || ICONES.autre}</svg>`; };
// La fleur-œuf : même dessin que le logo.
const PETALES = [...Array(8)].map((_, i) => `<ellipse cx="50" cy="25" rx="14.5" ry="21" transform="rotate(${i * 45} 50 50)"/>`).join('');
const fleur = (p = '#FFF6DC') => `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="${p}">${PETALES}<circle cx="50" cy="50" r="24"/></g><circle cx="50" cy="50" r="17" fill="#EDB63E"/><path d="M40 47a10.5 10.5 0 0 1 8-7.6" fill="none" stroke="#FFF6DC" stroke-width="3.4" stroke-linecap="round"/></svg>`;
const ARCS = (x, y, c) => [92, 74, 56, 38, 20].map((r, i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c[i % c.length]}"/>`).join('');
// Une couverture différente pour chaque langue.
const COUVERTURES = {
  fr: ['#2F6173', '#FFF6DC', ARCS(100, 133, ['#8FB6C0', '#FFF6DC', '#EDB63E', '#7A4A2B', '#5A2142'])],
  pt: ['#5A2142', '#FFF6DC', `<rect y="98" width="100" height="36" fill="#7A4A2B"/><rect y="110" width="100" height="24" fill="#EDB63E"/><rect y="122" width="100" height="12" fill="#8FB6C0"/><svg x="17" y="48" width="74" height="74" viewBox="0 0 100 100">${fleur().replace(/<\/?svg[^>]*>/g, '')}</svg>`],
  en: ['#EDB63E', '#3A1A2C', ARCS(54, 133, ['#FFF6DC', '#7A4A2B', '#5A2142', '#8FB6C0', '#2F6173']).replace(/r="92"/, 'r="70"').replace(/r="74"/, 'r="58"').replace(/r="56"/, 'r="46"').replace(/r="38"/, 'r="32"').replace(/r="20"/, 'r="17"')],
};
document.getElementById('defs').innerHTML = [
  ['retour', '<path d="M15 5l-7 7 7 7"/>'], ['fermer', '<path d="M6 6l12 12M18 6L6 18"/>'], ['loupe', '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'],
  ['film', '<path d="M4 5h16v14H4zM8 5v14M16 5v14M4 9.7h4M4 14.3h4M16 9.7h4M16 14.3h4"/>'],
  ['video', '<rect x="3" y="4.5" width="18" height="15" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>'], ['photo', '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.4"/>'], ['image', '<rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M4 17l5-4 3 2.5 4-4.5 5 5"/>'],
  ['suite', '<path d="M9 5l7 7-7 7"/>'], ['crayon', '<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5"/>'], ['poubelle', '<path d="M5 7h14M9.5 7V4.5h5V7M7 7l1 13h8l1-13"/>'],
  ['micro', '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'],
  ['reglages', '<path d="M4 7h7M17 7h3M4 17h3M13 17h7"/><circle cx="14" cy="7" r="2.7"/><circle cx="10" cy="17" r="2.7"/>'],
].map(([n, d]) => `<symbol id="i-${n}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</g></symbol>`).join('');
