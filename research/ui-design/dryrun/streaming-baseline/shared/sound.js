// All sound is made here, live: a small band, some weather, and actors who mumble the vowels of their lines.
const hash = (n) => { const s = Math.sin(n * 91.17 + 3.3) * 43758.5453; return s - Math.floor(s); };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const VOWEL = { a: [780, 1250], e: [520, 1850], i: [320, 2300], o: [470, 880], u: [340, 720], y: [320, 2100] };
const CHORDS = [[0, 2, 4], [3, 5, 7], [4, 6, 8], [0, 2, 4], [5, 7, 9], [3, 5, 7], [1, 3, 5], [4, 6, 8]];

export class Sound {
  constructor() { this.vol = .8; this.muted = false; }
  open() {
    if (this.ctx || this.none) return this.ctx;
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.none = true; return null; } // no audio device: films still play, silently
    const x = this.ctx; this.master = x.createGain(); const comp = x.createDynamicsCompressor(); this.master.connect(comp).connect(x.destination); this.level();
    const b = this.noise = x.createBuffer(1, x.sampleRate * 3, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return x;
  }
  level(v = this.vol, m = this.muted) { this.vol = v; this.muted = m; if (this.master) this.master.gain.setTargetAtTime(m ? 0 : v * v * 1.5, this.ctx.currentTime, .03); }
  start(part, t, rate = 1) {
    this.stop(); const x = this.open(); if (!x) return; x.resume().catch(() => {});
    this.part = part; this.rate = rate; this.bus = x.createGain(); this.bus.gain.setValueAtTime(0, x.currentTime); this.bus.gain.linearRampToValueAtTime(1, x.currentTime + .12); this.bus.connect(this.master);
    this.step = 30 / part.title.music.bpm; this.i = Math.ceil(t / this.step); this.li = part.lines.findIndex((l) => l.end > t); if (this.li < 0) this.li = part.lines.length; this.first = true; this.weather(part.title.music.amb); this.tick(t);
  }
  stop() {
    const b = this.bus; this.bus = null; if (!b) return; const n = this.ctx.currentTime; b.gain.cancelScheduledValues(n); b.gain.setTargetAtTime(0, n, .03);
    const w = this.wx || []; this.wx = []; setTimeout(() => { b.disconnect(); w.forEach((s) => { try { s.stop(); } catch {} }); }, 220);
  }
  tick(t) { // called every frame; plans a third of a second ahead
    if (!this.bus) return; const x = this.ctx, at = (ft) => x.currentTime + Math.max(.01, (ft - t) / this.rate + .03), p = this.part, to = t + .34 * this.rate;
    while (this.i * this.step < to) { const ft = this.i * this.step; if (ft > 0 && ft < p.dur - 1.2) this.band(p.title.music, this.i, at(ft), this.step / this.rate); this.i++; }
    while (this.li < p.lines.length && p.lines[this.li].at < to) { const l = p.lines[this.li++], late = this.first ? Math.max(0, t - l.at) : 0; if (l.who === '~') { if (late < .6) this.effect(l.text, at(l.at)); } else this.mumble(l.text, p.title.voices[l.who], late ? x.currentTime + .05 : at(l.at), (l.end - l.at) / this.rate, late / this.rate); }
    this.first = false;
  }
  tone(f, t, d, g, { w = 'sine', a = .005, lp, out = this.bus, to: slide } = {}) {
    const x = this.ctx, o = x.createOscillator(), e = x.createGain(); o.type = w; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(e);
    if (lp) { const f2 = x.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = lp; e.connect(f2).connect(out); } else e.connect(out);
    o.start(t); o.stop(t + d + .05);
  }
  puff(t, d, g, type = 'lowpass', f = 800, q = .7, a = .005) {
    const x = this.ctx, s = x.createBufferSource(), e = x.createGain(), b = x.createBiquadFilter(); s.buffer = this.noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q;
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(.0004, t + d); s.connect(b).connect(e).connect(this.bus); s.start(t, Math.random() * 2); s.stop(t + d + .05);
  }
  band(m, i, t, st) {
    const bar = Math.floor(i / 8), s = i % 8, ch = CHORDS[Math.floor(hash(bar >> 1) * 8 + (bar % 4 === 0 ? 0 : bar)) % 8], sc = m.scale, n = sc.length, note = (d) => m.root + sc[((d % n) + n) % n] + 12 * Math.floor(d / n), sway = i % 2 ? .02 : 0; t += sway;
    if (s === 0 || (s === 4 && m.bpm > 80) || (s === 6 && m.bpm > 110)) this.tone(hz(note(s === 4 ? ch[2] : ch[0]) - 12), t, st * 3.4, .15, { w: 'triangle', lp: 500 });
    if (s === 0) for (const c of ch) this.tone(hz(note(c) + 12), t, st * 8.4, .02, { w: 'sawtooth', a: st * 1.8, lp: 760 });
    const r = hash(i * 1.7 + m.root); if (r > .44 || s === 0) this.play(m.inst, hz(note(ch[Math.floor(hash(i * 3.1) * 3)] + (hash(i * 5.3) > .7 ? n : 0)) + 12), t, st, .7 + r * .4);
    if (m.bpm > 100 && s % 2) this.puff(t, .05, .016, 'highpass', 6500);
  }
  play(k, f, t, st, v) {
    if (k === 'pluck') { this.tone(f, t, .42, .1 * v, { w: 'triangle' }); this.tone(f * 2, t, .16, .03 * v); }
    if (k === 'piano') { this.tone(f, t, 1.7, .11 * v, { w: 'triangle', lp: 2200 }); this.tone(f * 2, t, .8, .03 * v); this.puff(t, .03, .012, 'bandpass', 1800); }
    if (k === 'bell') { this.tone(f, t, 2.4, .07 * v); this.tone(f * 2.76, t, 1.1, .02 * v); }
    if (k === 'organ') { const d = st * 1.8; this.tone(f, t, d, .055 * v, { a: .02 }); this.tone(f * 2, t, d, .03 * v, { a: .02 }); this.tone(f * 3, t, d * .7, .014 * v, { a: .02 }); }
    if (k === 'squeeze') { const d = st * 1.9; this.tone(f * 1.004, t, d, .035 * v, { w: 'sawtooth', a: .05, lp: 1700 }); this.tone(f * .996, t, d, .035 * v, { w: 'square', a: .05, lp: 1300 }); }
  }
  mumble(text, v, t, len, skip = 0) {
    if (!v || !this.ctx) return; const x = this.ctx, syl = text.toLowerCase().match(/[aeiouy]+|[.,!?:]/g) || [], n = syl.length, d = Math.min(.19, Math.max(.1, (len - .3) / n)), ask = text.trim().endsWith('?'); let at = 0;
    syl.forEach((s, i) => {
      if (/[.,!?:]/.test(s)) { at += d * .9; return; } const T0 = t + at - skip; at += d * (.85 + hash(i + n) * .4); if (T0 < x.currentTime) return;
      const [f1, f2] = VOWEL[s[0]], k = i / n, f = v.f * (1.1 - k * .2 + (hash(i * 7 + n) - .5) * .22 + (ask && k > .7 ? .35 * (k - .6) * 2 : 0));
      const o = x.createOscillator(), e = x.createGain(); o.type = v.w === 'sine' ? 'triangle' : v.w; o.frequency.setValueAtTime(f, T0); o.frequency.linearRampToValueAtTime(f * (hash(i) > .5 ? 1.08 : .93), T0 + d);
      e.gain.setValueAtTime(0, T0); e.gain.linearRampToValueAtTime(1, T0 + .022); e.gain.setValueAtTime(1, T0 + d * .6); e.gain.linearRampToValueAtTime(0, T0 + d * .98);
      for (const [f0, g0, q] of [[f1, .5, 5], [f2, .2, 8], [v.f * 1.6, .22, 1]]) { const b = x.createBiquadFilter(), g = x.createGain(); b.type = 'bandpass'; b.frequency.value = f0; b.Q.value = q; g.gain.value = g0; o.connect(b).connect(g).connect(e); }
      e.connect(this.bus || this.master); o.start(T0); o.stop(T0 + d + .02);
    });
    return at;
  }
  say(text, voice) { const x = this.open(); if (!x) return 0; x.resume().catch(() => {}); return this.mumble(text, voice, x.currentTime + .08, 1.5 + text.length * .062) || 0; }
  effect(s, t) {
    const has = (r) => r.test(s);
    if (has(/horn/i)) { const two = /two/.test(s) ? 2 : 1; for (let i = 0; i < two; i++) this.tone(i ? 87 : 116, t + i * 1.1, 1.3, .3, { w: 'sawtooth', a: .12, lp: 480 }); }
    else if (has(/thunder|rumble|does not/i)) for (let i = 0; i < 3; i++) this.puff(t + i * .5, 1.8, .5 - i * .1, 'lowpass', 190 - i * 30, 1, .06);
    else if (has(/tink/i)) for (let i = 0; i < (has(/several/) ? 6 : has(/tink\. tink/i) ? 2 : 1); i++) { this.tone(2600 + hash(i) * 900, t + i * .3, .5, .12); this.puff(t + i * .3, .03, .1, 'highpass', 4000); }
    else if (has(/pop|clunk|match|pistol|brakes|door/i)) { this.puff(t, .12, .5, 'bandpass', 900); this.puff(t + .16, .7, .12, 'highpass', 2600, .7, .1); }
    else if (has(/bell/i)) for (let i = 0; i < 3; i++) this.tone(1250, t + i * .42, .9, .1);
    else if (has(/cello|low c/i)) [0, 7, 12, 10, 7].forEach((n, i) => this.tone(hz(36 + n), t + i * .7, 1.1, .2, { w: 'sawtooth', a: .16, lp: 700 }));
    else if (has(/trumpet|brass/i)) [0, 4, 7, 6, 7].forEach((n, i) => this.tone(hz(60 + n), t + i * .28, .3, .09, { w: 'square', a: .03, lp: 1500 }));
    else if (has(/crowd|applause|both hands/i)) for (let i = 0; i < 26; i++) this.puff(t + hash(i) * 2.2, .06, .12, 'bandpass', 1100 + hash(i * 3) * 1400);
    else if (has(/whale|large, humming/i)) { this.tone(90, t, 1.6, .3, { a: .3, to: 190 }); this.tone(180, t + 1.5, 1.5, .25, { a: .2, to: 80 }); }
    else if (has(/gulls|cat/i)) for (let i = 0; i < 3; i++) this.tone(1300, t + i * .35, .28, .06, { w: 'triangle', a: .04, to: 800 });
    else if (has(/sheep/i)) for (let i = 0; i < 9; i++) this.tone(330 + (i % 2) * 26, t + i * .08, .09, .1, { w: 'sawtooth', lp: 1200 });
    else if (has(/shoes|feet|steps|oars|gears|wipers|pushing/i)) for (let i = 0; i < 6; i++) this.puff(t + i * .32, .09, .22, 'bandpass', i % 2 ? 500 : 700);
    else if (has(/penalty/i)) this.puff(t + 1, .1, .6, 'lowpass', 300);
  }
  weather(k) {
    const x = this.ctx, out = this.bus; this.wx = this.wx || []; const lfo = (hzv, depth, target) => { const o = x.createOscillator(), g = x.createGain(); o.frequency.value = hzv; g.gain.value = depth; o.connect(g).connect(target); o.start(); this.wx.push(o); };
    const air = (type, f, q, g) => { const s = x.createBufferSource(), b = x.createBiquadFilter(), e = x.createGain(); s.buffer = this.noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; e.gain.value = g; s.connect(b).connect(e).connect(out); s.start(); this.wx.push(s); return [b, e]; };
    if (k === 'sea') { const [, e] = air('lowpass', 620, .6, .07); lfo(.13, .045, e.gain); }
    if (k === 'rain') { air('highpass', 2600, .5, .022); air('bandpass', 900, .6, .02); }
    if (k === 'wind') { const [b, e] = air('bandpass', 480, 3, .1); lfo(.17, 200, b.frequency); lfo(.09, .05, e.gain); }
    if (k === 'deep') { const [, e] = air('lowpass', 170, 1, .28); lfo(.1, .1, e.gain); }
    if (k === 'hum') air('lowpass', 240, 1, .06);
    if (k === 'static') { const [, e] = air('highpass', 3200, .5, .014); lfo(7, .006, e.gain); }
    if (k === 'night' || k === 'birds') { const o = x.createOscillator(), g = x.createGain(); o.frequency.value = k === 'night' ? 4300 : 3100; g.gain.value = 0; o.connect(g).connect(out); o.start(); this.wx.push(o); lfo(k === 'night' ? 17 : 5.3, .005, g.gain); if (k === 'birds') lfo(.7, 700, o.frequency); }
  }
}
