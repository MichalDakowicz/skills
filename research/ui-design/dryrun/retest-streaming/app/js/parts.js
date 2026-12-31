// Shared by the app and the landing page.
import { clips, clip, titles, title, fullName } from './films.js';
import { calm, EASE } from './motion.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const P = {
  play: 'M7 4.5v15l12.5-7.5z', pause: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.500z', plus: 'M12 5v14M5 12h14', check: 'M5 12.500l4.5 4.500L19 7.5',
  search: 'M10.5 17a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13zM15.5 15.500L20 20', x: 'M6 6l12 12M18 6L6 18',
  left: 'M14.5 5.500L8 12l6.5 6.5', right: 'M9.5 5.500L16 12l-6.5 6.5', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M2.5 12h2M19.5 12h2M5.3 5.300l1.4 1.400M17.3 17.300l1.4 1.400M18.7 5.300l-1.4 1.400M6.7 17.300l-1.4 1.4', moon: 'M19.5 14.500A8 8 0 0 1 9.5 4.500a8 8 0 1 0 10 10z',
  home: 'M4 11l8-7 8 7v9h-5.500v-5.500h-5V20H4z', grid: 'M4.5 5h6v5.500h-6zM13.5 5h6v5.500h-6zM4.5 13.500h6V19h-6zM13.5 13.500h6V19h-6z', list: 'M4 6.500h11M4 12h11M4 17.500h7M18 14v7M14.5 17.500h7',
  back10: 'M4.5 12a7.5 7.5 0 1 0 2.7-5.800M7.5 2.500v4h4', fwd10: 'M19.5 12a7.5 7.5 0 1 1-2.7-5.800M16.5 2.500v4h-4', vol: 'M4 9.500v5h3.500L12 18.500v-13L7.5 9.500zM15.5 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', mute: 'M4 9.500v5h3.500L12 18.500v-13L7.5 9.500zM16 9.500l5 5M21 9.500l-5 5',
  cc: 'M3.5 5.500h17v13h-17zM10.5 10.200a2.3 2.3 0 1 0 0 3.600M17 10.200a2.3 2.3 0 1 0 0 3.6', full: 'M4.5 9V4.500H9M15 4.500h4.500V9M19.5 15v4.500H15M9 19.500H4.500V15', pip: 'M3.5 5h17v14h-17zM12.5 12.500h5.500v4h-5.500z', next: 'M6 5v14l9.5-7zM18 5v14', link: 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.700l1-1',
};
const SOLID = ['play', 'pause'];
export const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${SOLID.includes(n) ? ' data-solid' : ''}><path d="${P[n]}"/></svg>`;
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/** One message at a time, with undo. The region exists from the start. */
export function toast(text, undo) {
  const box = document.getElementById('toast');
  box.innerHTML = `<p>${esc(text)}</p>${undo ? '<button class="btn quiet">Undo</button>' : ''}`;
  box.dataset.on = '';
  box.animate(calm() ? { opacity: [0, 1] } : { opacity: [0, 1], translate: ['-50% 12px', '-50% 0'] }, { duration: 180, easing: EASE });
  let timer;
  const hide = () => { delete box.dataset.on; };   // the words stay until it has faded
  const start = () => { clearTimeout(timer); timer = setTimeout(hide, 8000); };
  clearTimeout(toast.timer); start(); toast.timer = timer;
  box.onpointerenter = box.onfocusin = () => clearTimeout(timer);
  box.onpointerleave = box.onfocusout = start;
  if (undo) box.querySelector('button').onclick = () => { clearTimeout(timer); hide(); undo(); };
}

export { clips, clip, titles, title, fullName };
