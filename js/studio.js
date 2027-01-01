// The studio's page: ash and a cape on the logo, how the story starts, a shot you can play, the rooms, and a few things under a lamp.
import { still, $, $$, rand, seen, once, fit, resized, picture } from './common.js';
import { ballPainter } from './balls.js';
import { TABLE, R, POCKETS, feel, aim, shoot, turnBy } from './physics.js';
import { place, click } from './sound.js';
import { race } from './race.js';

const FRONT = [1, 0, 0, 0, 1, 0, 0, 0, 1];


// ---------- the logo: ash coming off its red end, and wind in the man's cape ----------

if (!still) {
  const canvas = $('#ash');
  let { c, w, h } = fit(canvas), running = false, last = 0;
  addEventListener('resize', () => ({ c, w, h } = fit(canvas)));

  // The brush stroke's burnt tail runs along this arc of the drawing (fractions of its width and height).
  const born = (f = {}) => {
    const t = Math.random() ** .7, a = 1.05 - t * .82;
    return Object.assign(f, {
      x: .5 + Math.cos(a) * .425, y: .5 + Math.sin(a) * .455,
      vx: rand(.006, .034), vy: rand(-.05, -.014), size: rand(.5, 2.1),
      life: 0, span: rand(3.5, 9), sway: rand(0, 6.3), hot: Math.random() < .55
    });
  };
  const flecks = Array.from({ length: 46 }, () => { const f = born(); f.life = rand(0, f.span); f.x += f.vx * f.life; f.y += f.vy * f.life; return f; });

  // The cape is its own outline, in the drawing's pixels. Where it joins him it holds still; the further out, the more
  // the wind has of it. A patch of clear sun goes underneath to cover the one that's in the picture.
  const CAPE = Float32Array.of(855.8,641,853.2,643.2,852,645.8,851,648.2,850,650.8,849.8,653.2,849,655.8,848,658.2,847,660.8,846.2,663.2,845.5,665.8,844.2,668.2,844,670.8,843,673.2,842,675.8,841,678.2,839.5,680.8,838,683.2,836,685.8,834.2,688.2,832.5,690.8,830.2,693,828.2,695,826.2,697,824.2,699,822.2,701,820.2,703,818,705.2,815.5,707,813,708.5,810.5,710.2,808,711.5,805.5,712.8,803,713.5,800.5,714.8,798,716.5,795.5,718.8,793,720,790.5,720.2,788,721,785.5,721.2,783,722,780.5,722.8,778,723.5,775.5,724.8,773,726,770.5,728,768.5,730,766.5,732,764.2,734.2,762.8,736.8,763.8,737.2,766.2,736.8,768.8,736.8,771.2,737.8,773.8,738.8,776.2,740,778.8,741.2,781.2,742,783.8,743.2,786.2,744.5,788.8,745.8,791.2,747,793.8,746.8,796.2,745.8,798.8,744.8,801,745.2,799.5,747.8,797,749.5,794.5,750.8,792,752.5,790,754.5,788,757,787.2,759.5,788,762,790.5,763.5,793,763.2,795.5,762.8,798,762.2,800.5,761.8,803,761.8,805.5,761.8,808,761.8,810.5,761.8,812.8,763.5,814,766,815.2,768.5,817.8,770.2,820.2,770.8,822.8,770.8,825.2,770,827.8,771.2,830.2,772,832.8,772.8,835.2,772.8,837.8,773.8,840.2,773.8,842.8,774.8,845.2,774.8,846.8,773,846.8,770.5,846.8,768,847,765.5,849.5,764.8,852,764.8,854.5,764.8,857,764.8,859.5,764.8,862,764.8,864.5,764.8,867,764.8,869,763.2,870.2,760.8,871.5,758.2,872.8,755.8,873.5,753.2,874.2,750.8,876,748.2,878,749.2,878.5,751.5,879.8,749,880.5,746.5,881.2,744,881.8,741.5,881.8,739,881.8,736.5,881.8,734,881.8,731.5,881.8,729,881.8,726.5,881.8,724,881.8,721.5,881.8,719,881.8,716.5,881.8,714,881.8,711.5,881.8,709,881.8,706.5,881.8,704,881.8,701.5,881.8,699,881,696.5,880.8,694,879.8,691.5,879.2,689,878.8,686.5,877.8,684,877.5,681.5,876.8,679,876,676.5,875.8,674,874.8,671.5,874.2,669,873.8,666.5,872.8,664,872.5,661.5,871.2,659,870,656.5,868.8,654,867.5,651.5,866.2,649,865,646.5,863.8,644,862.5,641.5,860,641,857.5,641);
  let sun = null; picture('img/cape-sun.webp').then(i => sun = i, () => {});
  const cape = t => {
    const k = w / 1400, gust = .62 + .26 * Math.sin(t * .43) + .16 * Math.sin(t * 1.07 + 2), n = CAPE.length, q = [];
    for (let i = 0; i < n; i += 2) {
      const x = CAPE[i], y = CAPE[i + 1], out = Math.max(0, Math.min(1, (856 - x) / 94)), pull = 11 * out ** 1.45 * gust, ph = out * 4.6 - t * 2.7 + (y - 700) * .022;
      const lift = Math.sin(ph) + .34 * Math.sin(ph * 1.9 - t * 1.3), reach = Math.cos(ph * .8) * .35;
      q.push((x - pull * (.45 * lift + .8 * reach)) * k, (y - pull * (.86 * lift - .5 * reach)) * k);
    }
    c.globalAlpha = 1; c.drawImage(sun, 748 * k, 640 * k, 122 * k, 146 * k);
    c.fillStyle = '#020202'; c.beginPath(); c.moveTo((q[0] + q[n - 2]) / 2, (q[1] + q[n - 1]) / 2);
    for (let i = 0; i < n; i += 2) { const j = (i + 2) % n; c.quadraticCurveTo(q[i], q[i + 1], (q[i] + q[j]) / 2, (q[i + 1] + q[j + 1]) / 2); }
    c.fill();
  };

  const tick = now => {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    c.clearRect(0, 0, w, h);
    if (sun) cape(now / 1000);
    for (const f of flecks) {
      f.life += dt;
      if (f.life > f.span) born(f);
      f.sway += dt * 1.3;
      f.x += (f.vx + Math.sin(f.sway) * .012) * dt; f.y += f.vy * dt;
      const p = f.life / f.span, cool = Math.min(1, p * 1.9);
      c.globalAlpha = Math.min(1, p * 8) * (1 - p) * .95;
      c.fillStyle = f.hot ? `rgb(${236 - cool * 96},${92 + cool * 34},${44 + cool * 72})` : '#a59c90';
      c.beginPath(); c.ellipse(f.x * w, f.y * h, f.size, f.size * .62, f.sway * .6, 0, 7); c.fill();
    }
    requestAnimationFrame(tick);
  };
  seen(canvas, on => { if (on && !running) { running = true; last = performance.now(); requestAnimationFrame(tick); } else if (!on) running = false; });
}


// ---------- how it starts: the page holds still while the pictures change ----------

{
  const box = $('#case'), beats = $$('.beat', box); let asked = false;
  const look = () => {
    asked = false;
    const b = box.getBoundingClientRect(), way = Math.max(0, Math.min(.9999, -b.top / (b.height - innerHeight))) * beats.length, n = Math.floor(way);
    beats.forEach((el, i) => { el.classList.toggle('on', i === n); el.classList.toggle('told', i === n && way - n > .36); });
    beats[n].style.setProperty('--p', (way - n).toFixed(3));
  };
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(look); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); look();
  once(box, () => $$('img', box).forEach(i => i.loading = 'eager'), { rootMargin: '800px' });      // all four ready before they're needed
}


// ---------- the title film: plays once, then holds on the title ----------

{
  const box = $('.title-film'), film = $('video', box);
  if (still) film.remove();
  else {
    box.classList.add('armed');
    const giveUp = () => box.classList.remove('armed', 'playing');
    film.addEventListener('error', giveUp);
    once(box, () => film.play().then(() => box.classList.add('playing'), giveUp), { threshold: .45 });
  }
}



// ---------- the trailer: the picture and one button until somebody presses it, then the browser's own player ----------

{
  const box = $('.trailer'), film = $('video', box), button = $('button', box);
  film.controls = false;
  button.hidden = false;
  button.addEventListener('click', () => {
    button.hidden = true;
    film.controls = true;
    film.play().catch(() => {});
  });
  film.addEventListener('play', () => button.hidden = true);
}


// ---------- the gift: the line plays once as you reach it, then stays ----------

{
  const box = $('.gift-film'), film = $('video', box), button = $('button', box), poster = film.poster;
  const say = () => button.textContent = film.ended ? 'Again' : film.paused ? 'Play' : 'Pause';
  for (const e of ['play', 'pause', 'ended']) film.addEventListener(e, say);
  button.hidden = false;
  button.addEventListener('click', () => film.paused ? film.play().catch(() => {}) : film.pause());
  if (!still) {
    const giveUp = () => film.poster = poster;
    film.removeAttribute('poster');                 // it shows the finished line, which is the end of the film
    film.addEventListener('error', giveUp);
    once(box, () => film.preload = 'auto', { rootMargin: '600px' });
    once(box, () => film.play().catch(giveUp), { threshold: .45 });
  }
}


// ---------- the rooms: what you'd hear standing in them, kept low ----------

{
  const HEAR = { breakroom: ['fan', 'jeepney', 'bottle'], redroom: ['cards', 'ice', 'lighter'], meridian: ['shaker', 'glasses', 'chips'], observatory: ['clock', 'fire', 'page'] };
  let on = null, room = null;
  const off = () => { on?.stop(); on = null; room?.setAttribute('aria-pressed', 'false'); if (room) room.textContent = 'Hear the room'; room = null; };
  for (const b of $$('.hear')) {
    const id = b.dataset.room; b.hidden = false;
    b.addEventListener('click', () => {
      const same = room === b; off(); if (same) return;
      room = b; b.setAttribute('aria-pressed', 'true'); b.textContent = 'That’s enough';
      on = place({
        loops: [{ src: `sound/rooms/${id}.m4a`, gain: .3 }],
        sometimes: HEAR[id].map((s, i) => ({ files: [`sound/rooms/${id}_${s}_1.m4a`], gain: .15, first: [1.5 + i * 3, 4 + i * 4], gap: [9, 22], pan: [-.7, .7] }))
      });
    });
    seen(b.closest('article'), here => { if (!here && room === b) off(); });
  }
}


// ---------- have a shot ----------

{
  const form = $('#stroke'), wood = $('#table'), over = $('#table-balls'), tip = $('#tip'), said = $('#try-said'), pace = $('#pace');
  const RAIL = .14, FULL = [TABLE.L + 2 * RAIL, TABLE.W + 2 * RAIL], POCKET = [TABLE.L - .02, TABLE.W - .02];
  const CUE = { x: .72, y: .50 }, NINE = { x: 1.42, y: .68 };
  const ROOM = 'redroom', SHADE = 'rgba(38,20,13,.76)', WOOD = '#1c0d07', LEATHER = '#0b0807', CLOTH = [.2, .08, .05];       // the Red Room's table
  const paint = ballPainter(over), cueArt = picture('img/kit/cue-house.webp').catch(() => null);
  const tilt = (x, y, z, a) => turnBy(FRONT, x, y, z, a);
  const cueRot = tilt(1, .5, .2, .8), nineRot = tilt(-.6, .5, .35, .55);
  let side = 0, height = -.12, c, w, h, px, tall, balls, past = [], play = null, art, ground;

  // Most of the cue is off the table, so it fades out before the picture's edge.
  const faded = pic => { if (!pic) return null; const s = document.createElement('canvas'); s.width = pic.width; s.height = pic.height; const g = s.getContext('2d'); g.drawImage(pic, 0, 0); const l = g.createLinearGradient(pic.width * .44, 0, pic.width * .62, 0); l.addColorStop(0, '#000'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = l; g.fillRect(0, 0, pic.width, pic.height); return s; };
  const rack = () => { balls = [{ ...CUE, rot: cueRot }, { ...NINE, rot: nineRot }]; };
  const xy = (x, y) => tall ? [(RAIL + TABLE.W - y) * px, (RAIL + TABLE.L - x) * px] : [(RAIL + x) * px, (RAIL + TABLE.W - y) * px];
  const quarter = m => tall ? turnBy(m, 0, 0, 1, Math.PI / 2) : m;
  const stroke = () => { const p = feel(ROOM), s = { speed: +pace.value, side, height }; s.heading = aim(CUE, NINE, POCKET, s, p); return [s, p]; };

  // The table itself: wood, cloth, cushions, pockets. Drawn once and kept.
  async function build() {
    const [cloth] = await Promise.all([picture('img/kit/cloth-red.webp'), paint?.load('img/kit/cueballs.webp'), paint?.load('img/kit/balls-classic.webp')]);
    ground = document.createElement('canvas'); ground.width = wood.width; ground.height = wood.height;
    const g = ground.getContext('2d'), k = wood.width / w; g.scale(k, k);
    const S = px;                                                          // one meter
    if (tall) { g.translate(w, 0); g.rotate(Math.PI / 2); }
    // from here on x runs along the table and y down the page
    const fw = FULL[0] * S, fh = FULL[1] * S, rr = RAIL * S;
    g.fillStyle = WOOD; g.beginPath(); g.roundRect(0, 0, fw, fh, rr * .5); g.fill();
    let l = g.createLinearGradient(0, 0, 0, fh); l.addColorStop(0, 'rgba(255,220,170,.18)'); l.addColorStop(.12, 'rgba(255,220,170,.03)'); l.addColorStop(.9, 'rgba(0,0,0,.1)'); l.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = l; g.fill();
    g.save(); g.globalAlpha = .1; g.strokeStyle = '#000'; for (let i = 0; i < 46; i++) { const y = (i * 37 % 100) / 100 * fh; g.lineWidth = .6 + i % 3 * .5; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(fw * .3, y + 5, fw * .6, y - 5, fw, y + 3); g.stroke(); } g.restore();
    const n = .048 * S, x0 = rr, y0 = rr, x1 = fw - rr, y1 = fh - rr;       // the cushion's width; the playing surface
    const pat = g.createPattern(cloth, 'repeat'); pat.setTransform(new DOMMatrix().scale(.5));
    g.fillStyle = pat; g.fillRect(x0 - n, y0 - n, x1 - x0 + 2 * n, y1 - y0 + 2 * n); g.fillStyle = SHADE; g.fillRect(x0 - n, y0 - n, x1 - x0 + 2 * n, y1 - y0 + 2 * n);
    for (const [r0, r1, ...stops] of [[.02, .42, 'rgba(255,214,160,.17)', 'rgba(255,214,160,0)'], [.2, .62, 'rgba(0,0,0,0)', 'rgba(0,0,0,.72)']]) { l = g.createRadialGradient(fw / 2, fh / 2, fw * r0, fw / 2, fh / 2, fw * r1); stops.forEach((q, i) => l.addColorStop(i, q)); g.fillStyle = l; g.fillRect(x0 - n, y0 - n, x1 - x0 + 2 * n, y1 - y0 + 2 * n); }
    // cushions, with their mouths cut at the pockets
    const cm = .118 / Math.SQRT2 * S, sm = .0685 * S, mid = fw / 2, b = n * .95, sb = n * .3;
    const rail = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
    const rails = [
      [[x0 + cm, y0], [mid - sm, y0], [mid - sm + sb, y0 - n], [x0 + cm - b, y0 - n]], [[mid + sm, y0], [x1 - cm, y0], [x1 - cm + b, y0 - n], [mid + sm - sb, y0 - n]],
      [[x0 + cm, y1], [mid - sm, y1], [mid - sm + sb, y1 + n], [x0 + cm - b, y1 + n]], [[mid + sm, y1], [x1 - cm, y1], [x1 - cm + b, y1 + n], [mid + sm - sb, y1 + n]],
      [[x0, y0 + cm], [x0, y1 - cm], [x0 - n, y1 - cm + b], [x0 - n, y0 + cm - b]], [[x1, y0 + cm], [x1, y1 - cm], [x1 + n, y1 - cm + b], [x1 + n, y0 + cm - b]]];
    g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 9 * k; g.shadowOffsetY = 4 * k;
    for (const q of rails) { rail(q); g.fillStyle = '#111'; g.fill(); } g.restore();
    rails.forEach((q, i) => { rail(q); g.fillStyle = pat; g.fill(); g.fillStyle = SHADE; g.fill(); g.fillStyle = ['rgba(0,0,0,.32)', 'rgba(0,0,0,.32)', 'rgba(255,236,190,.12)', 'rgba(255,236,190,.12)', 'rgba(0,0,0,.12)', 'rgba(0,0,0,.18)'][i]; g.fill(); g.strokeStyle = 'rgba(255,240,200,.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[1]); g.stroke(); });
    // pockets
    for (const [i, [x, y]] of POCKETS.entries()) {
      const corner = i < 4, sx = x < TABLE.L / 2 ? -1 : 1, sy = y < TABLE.W / 2 ? 1 : -1, X = x0 + x * S + (corner ? sx * .021 * S : 0), Y = y1 - y * S + (corner ? sy * .021 * S : sy * .014 * S), q = (corner ? .064 : .058) * S;
      g.fillStyle = LEATHER; g.beginPath(); g.arc(X, Y, q * 1.2, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(X, Y + q * .06, q * 1.13, 0, 7); g.fill();
      const v = g.createRadialGradient(X, Y - q * .2, q * .1, X, Y, q); v.addColorStop(0, '#000'); v.addColorStop(.8, '#050403'); v.addColorStop(1, '#17110c'); g.fillStyle = v; g.beginPath(); g.arc(X, Y, q, 0, 7); g.fill();
    }
    // sights along the rails
    g.fillStyle = '#d8ccb0'; for (let i = 1; i < 8; i++) if (i !== 4) for (const y of [rr * .4, fh - rr * .4]) { g.beginPath(); g.arc(x0 + TABLE.L * S * i / 8, y, .0055 * S, 0, 7); g.fill(); }
    for (let i = 1; i < 4; i++) for (const x of [rr * .4, fw - rr * .4]) { g.beginPath(); g.arc(x, y0 + TABLE.W * S * i / 4, .0055 * S, 0, 7); g.fill(); }
    draw();
  }

  function measure() {
    ({ c, w, h } = fit(wood)); tall = h > w; px = w / (tall ? FULL[1] : FULL[0]); paint?.fit(); return build();
  }

  const line = (pts, style, width, dash = []) => { if (pts.length < 2) return; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = style; c.lineWidth = width; c.setLineDash(dash); c.lineJoin = 'round'; c.stroke(); c.setLineDash([]); };

  function draw(pull = .045, cueOn = true) {
    if (!ground) return;
    c.clearRect(0, 0, w, h); c.drawImage(ground, 0, 0, w, h);
    past.forEach((p, i) => line(p.map(q => xy(...q)), `rgba(240,232,210,${.13 + .1 * i / past.length})`, 1.5));
    if (play) line(play.trail.map(q => xy(...q)), 'rgba(246,238,216,.8)', 2);
    const r = R * px;
    for (const b of balls) if (!b.gone) { const [x, y] = xy(b.x, b.y), g = c.createRadialGradient(x + r * .2, y + r * .35, r * .3, x + r * .2, y + r * .35, r * 1.5); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); }
    if (cueOn) {
      const [s] = stroke(), [gx, gy] = [NINE.x - 2 * R * Math.cos(Math.atan2(POCKET[1] - NINE.y, POCKET[0] - NINE.x)), NINE.y - 2 * R * Math.sin(Math.atan2(POCKET[1] - NINE.y, POCKET[0] - NINE.x))];
      line([xy(CUE.x, CUE.y), xy(gx, gy)], 'rgba(255,255,255,.4)', 1.2, [5, 6]); line([xy(NINE.x, NINE.y), xy(...POCKET)], 'rgba(255,255,255,.28)', 1.2, [5, 6]);
      const [x, y] = xy(gx, gy); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
      if (art) {
        const [bx, by] = xy(CUE.x, CUE.y), L = 1.47 * px, H = L * art.height / art.width, dir = s.heading;
        c.save(); c.translate(bx, by); c.rotate(tall ? -Math.PI / 2 - dir : -dir); c.translate(0, side * R * px * .9);
        c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 8; c.shadowOffsetY = 7; c.drawImage(art, -L - r - pull * px, -H / 2, L, H); c.restore();
      }
    }
    if (paint) {
      paint.clear();
      balls.forEach((b, i) => { if (b.gone) return; const [x, y] = xy(b.x, b.y); paint.draw({ sheet: i ? 'img/kit/balls-classic.webp' : 'img/kit/cueballs.webp', cell: i ? 9 : 1, x, y, r, rot: quarter(b.rot), cloth: CLOTH }); });
    } else balls.forEach((b, i) => { if (b.gone) return; const [x, y] = xy(b.x, b.y); c.fillStyle = i ? '#e8b51d' : '#f3ead6'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
  }

  // The tip on the ball. Half the radius out is as far as a chalked tip holds.
  function face() {
    const { c: g, w: s } = fit(tip), m = s / 2, r = s * .47;
    let f = g.createRadialGradient(m - r * .3, m - r * .4, r * .1, m, m, r); f.addColorStop(0, '#fffaf0'); f.addColorStop(.6, '#efe2c8'); f.addColorStop(1, '#8d7a58');
    g.fillStyle = f; g.beginPath(); g.arc(m, m, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(80,40,10,.35)'; g.setLineDash([3, 4]); g.beginPath(); g.arc(m, m, r * .5, 0, 7); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(80,40,10,.18)'; g.beginPath(); g.moveTo(m, m - r * .5); g.lineTo(m, m + r * .5); g.moveTo(m - r * .5, m); g.lineTo(m + r * .5, m); g.stroke();
    f = g.createRadialGradient(m + side * r, m - height * r, 1, m + side * r, m - height * r, r * .17); f.addColorStop(0, '#2f6fc4'); f.addColorStop(.75, '#3d7dcf'); f.addColorStop(1, 'rgba(61,125,207,0)');
    g.fillStyle = f; g.beginPath(); g.arc(m + side * r, m - height * r, r * .17, 0, 7); g.fill();
  }

  function setTip(a, b) { const l = Math.hypot(a, b), k = l > .48 ? .48 / l : 1; side = a * k; height = b * k; face(); if (!play) { if (balls[1].gone || balls[0].x !== CUE.x) rack(); draw(); } }
  const poke = e => { const b = tip.getBoundingClientRect(), r = b.width * .47; setTip((e.clientX - b.left - b.width / 2) / r, -(e.clientY - b.top - b.height / 2) / r); };
  let down = false;
  tip.addEventListener('pointerdown', e => { down = true; tip.setPointerCapture(e.pointerId); poke(e); });
  tip.addEventListener('pointermove', e => down && poke(e));
  for (const up of ['pointerup', 'pointercancel']) tip.addEventListener(up, () => down = false);

  const count = n => ['', 'one cushion', 'two cushions', 'three cushions', 'four cushions', 'five cushions'][n] || `${n} cushions`;
  function tell(shot) {
    const [cue, nine] = shot.frames.at(-1), rails = shot.events.filter(e => e.what === 'cushion' && e.ball === 0).length;
    const hit = shot.frames.findIndex(f => Math.hypot(f[1].x - NINE.x, f[1].y - NINE.y) > .001), after = shot.frames.slice(Math.max(0, hit)); let gone = 0;
    for (let i = 1; i < after.length; i++) gone += Math.hypot(after[i][0].x - after[i - 1][0].x, after[i][0].y - after[i - 1][0].y);
    const inches = Math.round(gone / .0254), back = cue.x < NINE.x - .12 && rails === 0 && inches > 4;
    if (cue.gone) return nine.gone ? 'The nine dropped, and then so did the cue ball. That’s a foul, and somebody in the room is smiling.' : 'The cue ball went in and the nine didn’t. We’ve all done it.';
    if (!nine.gone) return 'Not enough on it. The nine pulled up short. Hit it a little harder.';
    if (inches < 5) return `In. The cue ball moved ${inches === 1 ? 'an inch' : inches + ' inches'} and stopped to watch.`;
    if (back) return `In, and the cue ball came back ${inches} inches. That’s draw.`;
    return `In. The cue ball ran on ${inches} inches${rails ? ` and touched ${count(rails)}` : ' and stopped short of the cushion'}.`;
  }

  function run(shot) {
    const { frames, events } = shot; let next = 0;
    const noise = e => {
      const v = Math.min(1, .12 + e.hard / 3) * .5, hard = e.hard > 1.6;
      click(`sound/table/${{ cue: hard ? 'cue-hard' : 'cue-soft', ball: hard ? 'ball-hard' : 'ball-soft', cushion: 'cushion', pocket: 'pocket' }[e.what]}.m4a`, v * (e.what === 'cushion' ? .7 : .9));
    };
    const done = () => { const f = frames.at(-1); balls = f; draw(0, false); past.push(play.trail); past = past.slice(-5); play = null; said.textContent = tell(shot); };
    play = { trail: [], t0: performance.now(), back: still ? 0 : 420 };
    if (still) { play.trail = frames.filter((f, i) => i % 6 === 0 && !f[0].gone).map(f => [f[0].x, f[0].y]); events.slice(0, 3).forEach(noise); done(); return; }
    let seenTo = -1;
    const tick = now => {
      const ms = now - play.t0;
      if (ms < play.back) { const q = ms / play.back; draw(q < .7 ? .045 + Math.sin(q / .7 * Math.PI / 2) * .13 : .175 * (1 - (q - .7) / .3), true); requestAnimationFrame(tick); return; }
      const t = (ms - play.back) / 1000 * 1.35, i = Math.min(frames.length - 1, Math.floor(t * 120));     // the game runs its tables a third faster than life
      while (next < events.length && events[next].t <= t) noise(events[next++]);
      for (let k = seenTo + 1; k <= i; k++) if (k % 3 === 0 && !frames[k][0].gone) play.trail.push([frames[k][0].x, frames[k][0].y]);
      seenTo = i; balls = frames[i];
      if (i === frames.length - 1) { done(); return; }
      draw(0, false); requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  form.addEventListener('submit', e => { e.preventDefault(); if (play || !ground) return; rack(); const b = $('#try').getBoundingClientRect(); if (b.top < -30) $('#try').scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' }); const [s, p] = stroke(); run(shoot(balls, s, p)); });
  form.addEventListener('change', e => {
    if (e.target.name === 'tip') setTip(...e.target.value.split(',').map(Number));
  });
  $$('input[name=tip]', form).forEach(i => i.addEventListener('click', () => setTip(...i.value.split(',').map(Number))));
  pace.addEventListener('input', () => { if (!play) { rack(); draw(); } });

  once($('#try'), async () => {
    rack(); face(); art = faded(await cueArt); await measure();
    resized(() => { face(); measure(); });
  }, { rootMargin: '600px' });
}


// ---------- a few things under a lamp: run a finger over the balls and they roll ----------

function rollable(canvas, paint, list, extra, shadow) {
  let queued = false;
  const draw = () => { queued = false; paint.clear(); for (const b of list()) paint.draw({ ...b, ...extra() }); };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  let from = null, spin = new Map(), going = false;
  const turn = (b, dx, dy) => { const l = Math.hypot(dx, dy); if (l > .01) b.rot = turnBy(b.rot, dy / l, dx / l, 0, l / b.r); };
  canvas.addEventListener('pointermove', e => {
    const box = canvas.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
    if (from) for (const b of list()) if (Math.hypot(b.x - x, b.y - y) < b.r * 1.05) { const dx = x - from.x, dy = y - from.y; turn(b, dx, dy); if (!still) spin.set(b, [dx, dy]); }
    from = { x, y }; ask(); if (spin.size && !going) { going = true; requestAnimationFrame(coast); }
  });
  canvas.addEventListener('pointerleave', () => from = null);
  const coast = () => { for (const [b, v] of spin) { v[0] *= .95; v[1] *= .95; turn(b, v[0], v[1]); if (Math.hypot(...v) < .06) spin.delete(b); } draw(); if (spin.size) requestAnimationFrame(coast); else going = false; };
  return { draw: ask };
}
{
  const canvas = $('#lay .balls'), shade = $('#lay .shade'), chalk = $('#lay .chalk'), paint = ballPainter(canvas);
  // set, which ball of it, where (of the box), and how it lies. These four sheets have their numbers a quarter turn round.
  const LAID = [['marble', 8, .57, .30, -.4], ['gilded', 9, .665, .53, .5], ['pearl', 3, .5, .62, .2], ['neon', 13, .79, .36, -.6]].map(([set, cell, x, y, a]) => ({ sheet: `img/kit/balls-${set}.webp`, cell, at: [x, y], shift: -.25, rot: turnBy(turnBy(FRONT, 0, 0, 1, a), 1, 0, 0, .3), cloth: [.22, .05, .05], dim: .9 }));
  if (paint) {
    const hand = rollable(canvas, paint, () => LAID, () => ({}));
    // Shadows, over the cues and under the rest: a dark one where a thing touches the cloth, and a wide soft one leaning away from the lamp.
    const shadows = () => {
      const { c, r: k } = fit(shade), AWAY = 5000;      // the shape itself is drawn far off to the left, so only its blur shows
      const soft = (blur, dark, dx, dy, path) => { c.shadowColor = `rgba(0,0,0,${dark})`; c.shadowBlur = blur * k; c.shadowOffsetX = (AWAY + dx) * k; c.shadowOffsetY = dy * k; c.beginPath(); path(); c.fill(); };
      for (const { x, y, r } of LAID) {
        soft(r * 1.1, .85, r * .34, r * .62, () => c.arc(x - AWAY, y, r * 1.02, 0, 7));
        soft(r * .4, .95, r * .1, r * .2, () => c.arc(x - AWAY, y, r * .96, 0, 7));
      }
      // the chalk's base, as it stands in its picture: left, near, right and far corners
      const w = chalk.offsetWidth, h = chalk.offsetHeight, base = [[.02, .74], [.44, .975], [.96, .79], [.54, .56]].map(([x, y]) => [chalk.offsetLeft + x * w - AWAY, chalk.offsetTop + y * h]);
      const foot = () => { base.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
      for (let i = 1; i <= 6; i++) soft(w * (.08 + i * .03), .62, w * .075 * i, h * .04 * i, foot);
      soft(w * .1, 1, w * .03, h * .025, foot);
    };
    const layout = () => { const w = canvas.clientWidth, h = canvas.clientHeight, r = Math.min(h * .105, w * .085); for (const b of LAID) { b.r = r; b.x = w * (w < 640 ? (b.at[0] - .5) * 1.75 + .42 : b.at[0]); b.y = h * b.at[1]; } };
    once(canvas, async () => { await Promise.all(LAID.map(b => paint.load(b.sheet))); new ResizeObserver(() => { layout(); shadows(); paint.fit(); hand.draw(); }).observe(canvas); }, { rootMargin: '500px' });
  }
}


// ---------- the other game ----------

race($('[data-race]'), '');
