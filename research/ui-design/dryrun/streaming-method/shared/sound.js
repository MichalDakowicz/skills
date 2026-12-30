// The score. Every note is computed from the second it belongs to, so seeking never drifts.
const rnd = n => { const x = Math.sin(n * 91.7 + 13.3) * 24634.6345; return x - Math.floor(x); };
const hz = n => 440 * 2 ** ((n - 69) / 12);
let ctx, master, bus, timer, noiseBuf, level = .8;

export const unlocked = () => ctx?.state === 'running';

/** Must be called from a click or key. Returns false when the browser has no sound or refuses it. */
export async function unlock() {
  try {
    if (!ctx) { ctx = new AudioContext(); master = ctx.createGain(); const lim = ctx.createDynamicsCompressor(); master.connect(lim).connect(ctx.destination); master.gain.value = level; }
    if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 400))]);
    return ctx.state === 'running';
  } catch { return false; }
}
export function volume(v) { level = v * v * 1.1; master?.gain.setTargetAtTime(level, ctx.currentTime, .03); }
export function stop() { clearInterval(timer); timer = 0; if (bus) { const b = bus; b.gain.setTargetAtTime(0, ctx.currentTime, .04); setTimeout(() => b.disconnect(), 300); bus = null; } }

function note(at, f, len, gain, wave, cut = 2400) {
  const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createBiquadFilter(); at = Math.max(at, ctx.currentTime + .005);
  o.type = wave; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = cut;
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + .02); g.gain.exponentialRampToValueAtTime(.0008, at + len);
  o.connect(l).connect(g).connect(bus); o.start(at); o.stop(at + len + .05);
}
// speech as heard through a wall: a melody of vowels, never words
function murmur(at, text, who) {
  const n = Math.min(26, Math.round(text.length / 2.7)), base = [150, 205, 118, 178][who % 4];
  for (let i = 0; i < n; i++) if (text[Math.floor(i * 2.7)] !== ' ') note(at + i * .105, base * (1 + .22 * Math.sin(i * .9 + who) + (text.endsWith('?') && i > n - 4 ? .3 : 0)), .13, .085, 'sawtooth', 380 + 700 * rnd(text.charCodeAt(i % text.length)));
}

/** Play from media second t. `now()` returns the current media second. */
export function play(title, ep, now) {
  stop(); if (!ctx) return; const s = title.score, step = 30 / s.bpm; bus = ctx.createGain(); bus.gain.value = 0; bus.gain.setTargetAtTime(1, ctx.currentTime, .06); bus.connect(master);
  if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const n = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain(); n.buffer = noiseBuf; n.loop = true; nf.type = s.noise[0] > 1500 ? 'bandpass' : 'lowpass'; nf.frequency.value = s.noise[0]; ng.gain.value = s.noise[1] * 1.5; n.connect(nf).connect(ng).connect(bus); n.start();
  const seed = ep.key.length * 7 + ep.n, S = s.scale; let done = now();
  const tick = () => {
    const t = now(), ahead = document.hidden ? 2.2 : .35, to = Math.min(t + ahead, ep.dur - 1), at = m => ctx.currentTime + (m - t);
    for (let i = Math.ceil(done / step); i * step < to; i++) {
      const m = i * step; if (m < done) continue;
      const bar = Math.floor(i / 16), chord = [0, 0, 3, 4][Math.floor(rnd(bar + seed) * 4)] % S.length;
      if (i % 16 === 0) for (const k of [0, 2, 4]) note(at(m), hz(s.root + S[(chord + k) % S.length] + 12 * Math.floor((chord + k) / S.length)), step * 17, .05, 'sine', 900);
      if (rnd(i * 3 + seed) < s.dens * (i % 2 ? .6 : 1)) { const k = Math.floor(rnd(i * 7 + seed) * S.length * 2); note(at(m), hz(s.root + 12 + S[k % S.length] + 12 * Math.floor(k / S.length)), step * 3.2, s.wave === 'square' || s.wave === 'sawtooth' ? .035 : .08, s.wave, 1800); }
      if (s.beat && i % 4 === 0) note(at(m), hz(s.root - 12 + (i % 16 === 8 ? S[2] : 0)), .3, .16, 'sine', 400);
    }
    for (const [i, [m, text]] of ep.lines.entries()) if (m >= done && m < to && text[0] !== '(') murmur(at(m), text, i);
    done = Math.max(done, to);
  };
  tick(); timer = setInterval(tick, 120);
}
