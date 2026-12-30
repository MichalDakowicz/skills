import { fontsReady } from './film.js';
const P = {
  play: '<path d="M7 4.5v15l12.5-7.5z"/>', pause: '<path d="M6 4.5h4.4v15H6zM13.6 4.5H18v15h-4.4z"/>', plus: '<path d="M10.6 4h2.8v6.6H20v2.8h-6.6V20h-2.8v-6.6H4v-2.8h6.6z"/>', check: '<path d="M9.6 19.2 3 12.6l2.1-2.1 4.5 4.5L19 5.500l2.1 2.100z"/>',
  close: '<path d="m5.6 3.6 6.4 6.4 6.4-6.4 2 2L14 12l6.4 6.4-2 2L12 14l-6.4 6.4-2-2L10 12 3.6 5.600z"/>', back: '<path d="M11.5 4 3.5 12l8 8 2-2-4.6-4.600H21v-2.800H8.900L13.5 6z"/>', next: '<path d="M5 4.500v15L16 12zM16.5 4.500h3v15h-3z"/>',
  find: '<path d="M10.5 3a7.5 7.5 0 1 0 4.5 13.500l4.6 4.5 2-2-4.6-4.600A7.5 7.5 0 0 0 10.5 3m0 2.800a4.7 4.7 0 1 1 0 9.4 4.7 4.7 0 0 1 0-9.4"/>', tonight: '<path d="M13.5 2.500a9.5 9.5 0 1 0 8 13.500A8.5 8.5 0 0 1 13.5 2.5"/>', list: '<path d="M6 3h12v18l-6-4.600L6 21z"/>', dials: '<path d="M4 6h8.300a3.2 3.2 0 0 1 6 0H20v2.600h-1.700a3.2 3.2 0 0 1-6 0H4zM4 15.400h1.700a3.2 3.2 0 0 1 6 0H20V18h-8.300a3.2 3.2 0 0 1-6 0H4z"/>',
  loud: '<path d="M3 9v6h4l5.5 4.500v-15L7 9zM15 8.200v7.600a4.5 4.5 0 0 0 0-7.600M15 3.600v2.300a6.6 6.6 0 0 1 0 12.200v2.300a8.7 8.7 0 0 0 0-16.8"/>', mute: '<path d="M3 9v6h4l5.5 4.500v-15L7 9zM15 9.700l1.7-1.7 2 2 2-2L22.4 9.700l-2 2.1 2 2-1.7 1.7-2-2-2 2L15 13.800l2-2z"/>',
  cc: '<path fill-rule="evenodd" d="M4 4.500h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2m1.5 8v2.300h8v-2.300zm10 0v2.300h3v-2.300zm-10-4v2.300h3V8.500zm5 0v2.300h8V8.500z"/>', full: '<path d="M3.5 9.500v-6h6v2.800H6.300v3.200zM14.5 3.500h6v6h-2.800V6.300h-3.200zM3.5 14.500h2.800v3.200h3.200v2.800h-6zM17.7 14.500h2.800v6h-6v-2.800h3.200z"/>', unfull: '<path d="M6.7 3.500h2.800v6h-6V6.700h3.200zM14.5 3.500h2.800v3.200h3.200v2.800h-6zM3.5 14.500h6v6H6.700v-3.200H3.500zM14.5 14.500h6v2.800h-3.200v3.200h-2.800z"/>',
  parts: '<path d="M3 5h12v2.700H3zM3 10.700h12v2.700H3zM3 16.300h7V19H3zM14 14.500v7l6-3.500z"/>', keys: '<path fill-rule="evenodd" d="M3 6h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1m2 2.500V11h2.300V8.500zm4 0V11h2.300V8.500zm4 0V11h2.300V8.500zm4 0V11h2V8.500zM7 13v2.500h10V13z"/>', again: '<path d="M12 5.200V1.800L6.8 6.600l5.2 4.800V8a5.2 5.2 0 1 1-5.2 5.200H4A8 8 0 1 0 12 5.2"/>', dice: '<path d="M16.5 3.5 21 7l-4.5 3.500V8.300h-1.800l-2 2.8-1.7-2.3 2.2-3.100h3.300zM3 5.700h4.700l7 9.900h1.800v-2.100L21 17l-4.5 3.500v-2.200h-3.300l-7-9.900H3zM3 15.600h3.200l1.5-2.1 1.7 2.3-1.8 2.500H3z"/>',
};
export const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const skip = (d) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><g ${d > 0 ? 'transform="translate(24 0) scale(-1 1)"' : ''}><path d="M12 5.200V1.800L6.8 6.600l5.2 4.800V8a5.2 5.2 0 1 1-5.2 5.200H4A8 8 0 1 0 12 5.2"/></g><text x="12" y="16.3" text-anchor="middle" font-size="8.5" font-weight="700" font-family="Familjen Grotesk">5</text></svg>`;
export const skipIcon = skip;
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// The dog on watch. Two heads: watching the screen (seen from behind) and looking to the side.
const BODY = '<path class="dog-tail" d="M88 134c20 4 32-6 30-22-1-7 1-11 5-14" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M22 148c-8-22-3-42 12-56 8-7 13-14 14-26h28c1 12 6 19 14 26 15 14 20 34 12 56z"/>';
const SIDE = '<path d="M36 38c0-17 10-27 26-27 13 0 21 5 25 15l20 8c5 2 6 6 5 10-2 7-8 11-16 12l-13 2c-5 9-12 15-21 15-17 0-26-15-26-35z"/><path class="ear" d="M50 14c-16 0-26 10-29 27-2 12-1 26 6 29 7 2 13-5 16-15 3-9 4-22 7-41z"/>';
const BACK = '<path d="M62 12c17 0 27 11 27 28 0 20-10 34-27 34S35 60 35 40c0-17 10-28 27-28z"/><path class="ear" d="M56 14c-22-5-35 4-40 24-3 11-5 23 1 29 6 5 14 0 18-9 4-10 5-22 21-44z"/><path class="ear r" d="M68 14c22-5 35 4 40 24 3 11 5 23-1 29-6 5-14 0-18-9-4-10-5-22-21-44z"/>';
export const mark = `<svg class="mark" viewBox="14 6 112 142" aria-hidden="true" fill="currentColor">${BODY}<g transform="rotate(-4 62 60)">${SIDE}</g></svg>`;
export const dog = `<svg class="dog" viewBox="-6 6 136 142" aria-hidden="true" fill="currentColor">${BODY}<g class="head back">${BACK}</g><g class="head side">${SIDE}</g></svg>`;
export const wordmark = `${mark}<span>Dogwatch</span>`;

// A title in its own lettering, every line set to the width it has on the poster.
const m = document.createElement('canvas').getContext('2d');
export async function fitLetters(root = document) {
  await fontsReady;
  for (const el of root.querySelectorAll('[data-letters]:not([data-fit])')) { el.dataset.fit = 1; for (const s of el.children) { const cs = getComputedStyle(s); m.font = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`; s.style.setProperty('--fs', (s.dataset.w / 520) / (m.measureText(s.textContent).width / 100)); } }
}
export const letters = (t, tag = 'h1', attr = '') => `<${tag} class="letters" ${attr} data-letters aria-label="${esc(t.name)}" style="font-family:'${t.font}';font-weight:${t.weight || 400};${t.italic ? 'font-style:italic' : ''}">${t.lock.l.map(([s, w]) => `<span aria-hidden="true" data-w="${t.id === 'crumb' ? 330 : w}">${s}</span>`).join('')}</${tag}>`;
export const paint = (t, el = document.documentElement) => { const c = t ? t.c : { bg: '#11343f', ink: '#fdf3df', acc: '#ffc22e', on: '#1c1503', tone: 'dark' }; el.dataset.tone = c.tone; for (const k of ['bg', 'ink', 'acc', 'on']) el.style.setProperty('--' + k, c[k]); if (el === document.documentElement) document.querySelector('meta[name=theme-color]')?.setAttribute('content', c.bg); };
