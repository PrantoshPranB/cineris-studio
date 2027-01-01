// A shot somebody sent from Pool Noir: read out of the link, drawn as it stood, and the way into the game.
// The bytes are written by the game (PoolGame/Game/SavedReel.swift, SentShot): change both together.

import { $, fit, picture, resized } from './common.js';
import { ballPainter } from './balls.js';
import { POCKETS, R, TABLE, turnBy } from './physics.js';

// Once the game is out: its page on the App Store. Until then the page says it's coming.
const STORE = '';
const at = path => new URL('../' + path, import.meta.url).href;

// form, flags (1: 9-ball, 2: whole numbers), room, the balls (number, x, y), the stroke, what went down, a sum of it all.
function read(code) {
  try {
    const raw = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), v = new DataView(raw.buffer), end = raw.length - 2;
    let a = 1, b = 0; for (let i = 0; i < end; i++) { a = (a + raw[i]) % 251; b = (b + a) % 251; }
    if (raw.length < 10 || v.getUint16(end, true) !== (b << 8 | a) || raw[0] !== 1) return null;
    const whole = raw[1] & 2, size = whole ? 8 : 4; let i = 4;
    const number = () => { const n = whole ? v.getFloat64(i, true) : v.getFloat32(i, true); i += size; return n; };
    const balls = Array.from({ length: raw[3] }, () => ({ id: raw[i++], x: number(), y: number() }));
    i += 5 * size;
    const down = Array.from({ length: raw[i++] }, () => ({ ball: raw[i++], pocket: raw[i++] }));
    if (!balls.some(b => b.id === 0) || balls.some(b => b.id > 15 || !(b.x >= 0 && b.x <= TABLE.L && b.y >= 0 && b.y <= TABLE.W)) || !down.length) return null;
    return { nine: !!(raw[1] & 1), balls, down: [...new Set(down.map(d => d.ball))].sort((p, q) => p - q) };
  } catch { return null; }
}

// ---------- the table (the studio page's, in the Red Room's cloth) ----------

const wood = $('#table'), over = $('#balls'), paint = ballPainter(over);
const RAIL = .14, FULL = [TABLE.L + 2 * RAIL, TABLE.W + 2 * RAIL], SHADE = 'rgba(38,20,13,.76)', CLOTH = [.2, .08, .05], FRONT = [1, 0, 0, 0, 1, 0, 0, 0, 1];

async function show(shot) {
  const [cloth] = await Promise.all([picture(at('img/kit/cloth-red.webp')), paint?.load(at('img/kit/cueballs.webp')), paint?.load(at('img/kit/balls-classic.webp'))]);
  const draw = () => {
    const { c: g, w, h } = fit(wood), tall = h > w, S = w / (tall ? FULL[1] : FULL[0]); paint?.fit();
    g.save(); if (tall) { g.translate(w, 0); g.rotate(Math.PI / 2); }
    const fw = FULL[0] * S, fh = FULL[1] * S, rr = RAIL * S, n = .048 * S, x0 = rr, y0 = rr, x1 = fw - rr, y1 = fh - rr, bed = [x0 - n, y0 - n, x1 - x0 + 2 * n, y1 - y0 + 2 * n];
    g.fillStyle = '#1c0d07'; g.beginPath(); g.roundRect(0, 0, fw, fh, rr * .5); g.fill();
    let l = g.createLinearGradient(0, 0, 0, fh); for (const [p, q] of [[0, 'rgba(255,220,170,.18)'], [.12, 'rgba(255,220,170,.03)'], [.9, 'rgba(0,0,0,.1)'], [1, 'rgba(0,0,0,.45)']]) l.addColorStop(p, q); g.fillStyle = l; g.fill();
    const pat = g.createPattern(cloth, 'repeat'); pat.setTransform(new DOMMatrix().scale(.5));
    g.fillStyle = pat; g.fillRect(...bed); g.fillStyle = SHADE; g.fillRect(...bed);
    for (const [r0, r1, p, q] of [[.02, .42, 'rgba(255,214,160,.17)', 'rgba(255,214,160,0)'], [.2, .62, 'rgba(0,0,0,0)', 'rgba(0,0,0,.72)']]) { l = g.createRadialGradient(fw / 2, fh / 2, fw * r0, fw / 2, fh / 2, fw * r1); l.addColorStop(0, p); l.addColorStop(1, q); g.fillStyle = l; g.fillRect(...bed); }
    const cm = .118 / Math.SQRT2 * S, sm = .0685 * S, mid = fw / 2, b = n * .95, sb = n * .3;
    const rails = [
      [[x0 + cm, y0], [mid - sm, y0], [mid - sm + sb, y0 - n], [x0 + cm - b, y0 - n]], [[mid + sm, y0], [x1 - cm, y0], [x1 - cm + b, y0 - n], [mid + sm - sb, y0 - n]],
      [[x0 + cm, y1], [mid - sm, y1], [mid - sm + sb, y1 + n], [x0 + cm - b, y1 + n]], [[mid + sm, y1], [x1 - cm, y1], [x1 - cm + b, y1 + n], [mid + sm - sb, y1 + n]],
      [[x0, y0 + cm], [x0, y1 - cm], [x0 - n, y1 - cm + b], [x0 - n, y0 + cm - b]], [[x1, y0 + cm], [x1, y1 - cm], [x1 + n, y1 - cm + b], [x1 + n, y0 + cm - b]]];
    const rail = q => { g.beginPath(); q.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); };
    g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 9; g.shadowOffsetY = 4; g.fillStyle = '#111'; for (const q of rails) { rail(q); g.fill(); } g.restore();
    rails.forEach((q, i) => { rail(q); for (const f of [pat, SHADE, ['rgba(0,0,0,.32)', 'rgba(0,0,0,.32)', 'rgba(255,236,190,.12)', 'rgba(255,236,190,.12)', 'rgba(0,0,0,.12)', 'rgba(0,0,0,.18)'][i]]) { g.fillStyle = f; g.fill(); } });
    POCKETS.forEach(([x, y], i) => {
      const corner = i < 4, sx = x < TABLE.L / 2 ? -1 : 1, sy = y < TABLE.W / 2 ? 1 : -1, X = x0 + x * S + (corner ? sx * .021 * S : 0), Y = y1 - y * S + sy * (corner ? .021 : .014) * S, q = (corner ? .064 : .058) * S;
      g.fillStyle = '#0b0807'; g.beginPath(); g.arc(X, Y, q * 1.2, 0, 7); g.fill();
      const v = g.createRadialGradient(X, Y - q * .2, q * .1, X, Y, q); v.addColorStop(0, '#000'); v.addColorStop(.8, '#050403'); v.addColorStop(1, '#17110c'); g.fillStyle = v; g.beginPath(); g.arc(X, Y, q, 0, 7); g.fill();
    });
    g.fillStyle = '#d8ccb0'; for (let i = 1; i < 8; i++) if (i !== 4) for (const y of [rr * .4, fh - rr * .4]) { g.beginPath(); g.arc(x0 + TABLE.L * S * i / 8, y, .0055 * S, 0, 7); g.fill(); }
    for (let i = 1; i < 4; i++) for (const x of [rr * .4, fw - rr * .4]) { g.beginPath(); g.arc(x, y0 + TABLE.W * S * i / 4, .0055 * S, 0, 7); g.fill(); }
    g.restore();

    const r = R * S, xy = b => tall ? [(RAIL + TABLE.W - b.y) * S, (RAIL + TABLE.L - b.x) * S] : [(RAIL + b.x) * S, (RAIL + TABLE.W - b.y) * S];
    paint?.clear();
    for (const b of shot.balls) {
      const [x, y] = xy(b), d = g.createRadialGradient(x + r * .2, y + r * .35, r * .3, x + r * .2, y + r * .35, r * 1.5); d.addColorStop(0, 'rgba(0,0,0,.75)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
      if (shot.down.includes(b.id)) { g.strokeStyle = 'rgba(237,191,107,.95)'; g.lineWidth = Math.max(1.5, r * .16); g.beginPath(); g.arc(x, y, r * 1.62, 0, 7); g.stroke(); }        // what has to go down
      const turned = turnBy(FRONT, -.5, .6, .3, b.id ? .35 : .9);
      if (paint) paint.draw({ sheet: at(b.id ? 'img/kit/balls-classic.webp' : 'img/kit/cueballs.webp'), cell: b.id || 1, x, y, r, rot: turned, cloth: CLOTH });
      else { g.fillStyle = b.id ? '#e8b51d' : '#f3ead6'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    }
  };
  draw(); resized(draw);
}

// ---------- the words ----------

const code = location.hash.slice(1), shot = code ? read(code) : null, where = $('#where'), ours = /iPhone|iPad|Macintosh/.test(navigator.userAgent);
if (STORE) where.innerHTML = `Don’t have it? <a href="${STORE}">Get Pool Noir on the App Store</a>.`;
if (shot) {
  const n = shot.down.map(b => `the <b>${b}</b>`), all = n.length < 2 ? n[0] : n.slice(0, -1).join(', ') + ' and ' + n.at(-1);
  $('#task').innerHTML = `A friend did. Put down ${all}${n.length > 1 ? ' in one shot' : ''}, and keep the cue ball up.`;
  const felt = $('#felt'); felt.hidden = false; felt.ariaLabel = `A pool table from above, with ${shot.balls.length - 1} balls and the cue ball.`;
  show(shot);
  if (ours) {
    const play = $('#play'); play.hidden = false; play.href = 'poolnoir://shot#' + code;
    play.addEventListener('click', () => setTimeout(() => { if (!document.hidden) where.textContent = STORE ? 'Nothing happened? The game isn’t on this device yet.' : 'Nothing happened? The game isn’t on this device yet. It comes to iPhone, iPad and Mac in 2027.'; }, 1800));
  }
} else {
  $('#title').textContent = code ? 'This link is broken' : 'There’s no shot here';
  $('#task').textContent = 'Ask your friend to send it again.';
}
addEventListener('hashchange', () => location.reload());
