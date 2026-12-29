// Small things every page uses.

document.documentElement.classList.add('js');   // only now may a page hide things it means to reveal
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = list => list[Math.floor(Math.random() * list.length)];
export const seen = (el, fn, opts) => new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), opts).observe(el);
export const once = (el, fn, opts) => { const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); fn(); } }, opts); o.observe(el); };
export const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// Fits a canvas to its box at the screen's own resolution. Returns the size in CSS pixels.
export function fit(canvas) {
  const r = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = Math.round(w * r); canvas.height = Math.round(h * r);
  const c = canvas.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0);
  return { c, w, h, r };
}

export function resized(fn) {
  let wait, width = innerWidth;
  addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { if (innerWidth !== width) { width = innerWidth; fn(); } }, 180); });
}
