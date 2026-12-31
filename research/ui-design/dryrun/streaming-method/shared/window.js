// The window: one component for the house, the rooms and the landing page.
import { paint, ceiling } from './scenes.js';
import { clock } from './catalog.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const face = t => `font-weight:${t.wght};font-stretch:${t.wdth}%`;
export const PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 2.2v15.6L18 10z"/></svg>';
export const kindOf = t => (t.kind === 'film' ? `Film, ${clock(t.dur)}` : `${t.eps.length} episodes, ${clock(t.eps[0].dur)} each`);

/** state: { state: 'new' | 'lit' | 'done', ep, t } as given by store.next() */
export function windowHTML(t, { href, st = { state: 'new', ep: t.eps[0], t: 0 }, meta, shape = t.shape, name = true, tag = 'a', cls = '' } = {}) {
  const lit = st.state === 'lit' && !st.off, shut = st.state === 'done', at = st.state === 'lit' && st.t > 3 ? st.t : t.still;
  const text = meta ?? (lit ? `<b class="num">${clock(st.ep.dur - st.t)} left</b>${t.kind === 'series' ? ` in ${st.ep.n}. ${esc(st.ep.name)}` : ''}` : kindOf(t));
  return `<${tag} class="win ${lit ? 'lit' : ''} ${shut ? 'shut' : ''} ${cls}" ${href ? `href="${href}"` : ''} data-shape="${shape}" data-id="${t.id}" data-ep="${st.ep.n}" data-at="${at}" style="--hue:${t.hue};--done:${shut ? 1 : lit ? (st.t / st.ep.dur).toFixed(4) : 0}">
    <span class="win-frame"><span class="win-pane"><canvas aria-hidden="true"></canvas><span class="win-bars"></span>${shut ? '<span class="win-blind">Watched</span>' : ''}</span></span><span class="win-sill"><i></i></span>
    ${name ? `<span class="win-name" style="${face(t)}">${esc(t.name)}</span><span class="win-meta">${text}</span>` : ''}</${tag}>`;
}

// stills are painted when they come near the screen, and again when their size changes
const jobs = new WeakMap();
const draw = el => { const j = jobs.get(el), k = Math.min(devicePixelRatio || 1, 2), w = Math.round(el.clientWidth * k), h = Math.round(el.clientHeight * k); if (!w || !h) return; if (el.width !== w || el.height !== h) { el.width = w; el.height = h; } paint(el, j.t, j.ep, j.at, { text: false }); j.box?.style.setProperty('--glow', ceiling(el).join(' ')); };
const near = new IntersectionObserver(es => es.forEach(e => { const j = jobs.get(e.target); if (e.isIntersecting && j && !j.seen) { j.seen = true; size.observe(e.target); } }), { rootMargin: '400px' });
const size = new ResizeObserver(es => es.forEach(e => draw(e.target)));
export function hang(canvas, t, ep, at, box) { jobs.set(canvas, { t, ep, at, box }); near.observe(canvas); }
export const hangAll = (root, byId) => root.querySelectorAll('.win').forEach(w => { const t = byId(w.dataset.id); hang(w.querySelector('canvas'), t, t.eps[w.dataset.ep - 1], +w.dataset.at, w); });
export const fonts = Promise.race([Promise.all([document.fonts.load('700 40px Truculenta'), document.fonts.load('400 17px "Hanken Grotesk"')]), new Promise(r => setTimeout(r, 1500))]);

const dark = matchMedia('(prefers-color-scheme: dark)');
export const lightNow = pref => (pref === 'day' || pref === 'night' ? pref : dark.matches ? 'night' : 'day');
export function applyLight(pref) { const l = lightNow(pref); document.documentElement.dataset.light = l; document.querySelector('meta[name=theme-color]')?.setAttribute('content', l === 'day' ? '#a5dcc0' : '#151c38'); return l; }
export const onSystemLight = f => dark.addEventListener('change', f);
