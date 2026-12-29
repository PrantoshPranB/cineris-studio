// Sound only ever starts because somebody pressed something.
import { rand, pick } from './common.js';

let ctx; const kept = new Map();
const ready = () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
const load = src => { if (!kept.has(src)) kept.set(src, fetch(src).then(r => { if (!r.ok) throw new Error(src); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).catch(() => null)); return kept.get(src); };
addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });

async function shot(src, out, gain, pan) {
  const b = await load(src); if (!b) return 0;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = gain;
  if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; s.connect(g).connect(p).connect(out); } else s.connect(g).connect(out);
  s.start(); return b.duration;
}

export const warm = list => { ready(); list.forEach(load); };
export const click = (src, gain, pan = 0) => { ready(); shot(src, ctx.destination, gain, pan); };

// A place you can listen to: loops that never stop, and things that happen now and then.
export function place({ loops, sometimes = [] }) {
  ready();
  const out = ctx.createGain(), timers = new Set(); let on = true;
  out.gain.value = 0; out.connect(ctx.destination); out.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.4);
  const later = (fn, s) => { const t = setTimeout(() => { timers.delete(t); if (on) fn(); }, s * 1000); timers.add(t); };

  for (const { src, gain } of loops) load(src).then(b => {
    if (!b || !on) return;
    const lap = Math.min(2.5, b.duration / 4);                // each pass fades into the next, so no seam is heard
    const pass = first => {
      if (ctx.state !== 'running') return later(() => pass(first), .5);
      const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = b;
      g.gain.setValueAtTime(first ? gain : 0, t); g.gain.linearRampToValueAtTime(gain, t + lap);
      g.gain.setValueAtTime(gain, t + b.duration - lap); g.gain.linearRampToValueAtTime(0, t + b.duration);
      s.connect(g).connect(out); s.start(); later(() => pass(false), b.duration - lap);
    };
    pass(true);
  });
  for (const it of sometimes) {
    const go = async () => {
      const pan = rand(...(it.pan || [-.4, .4]));
      if (ctx.state === 'running') { it.with?.(pan); await shot(pick(it.files), out, it.gain, pan); }
      if (on) later(go, rand(...it.gap));
    };
    later(go, rand(...it.first));
  }
  return { stop() { on = false; timers.forEach(clearTimeout); out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0, ctx.currentTime, .25); setTimeout(() => out.disconnect(), 1500); } };
}
