// Cineris Studio. Everything that moves on the page: the ash on the logo, the title film,
// the comic, the city map, and DewDrift's window. No libraries.

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const seen = (el, fn, opts) => new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), opts).observe(el);

// Fits a canvas to its box at the screen's own resolution. Returns the size in CSS pixels.
function fit(canvas) {
  const r = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = Math.round(w * r); canvas.height = Math.round(h * r);
  const c = canvas.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0);
  return { c, w, h, r };
}


// ---------- ash coming off the red end of the logo ----------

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

  const tick = now => {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    c.clearRect(0, 0, w, h);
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


// ---------- the title film: plays once, then holds on the title ----------

{
  const box = $('.title-film'), film = $('video', box);
  if (still) film.remove();
  else {
    box.classList.add('armed');
    const giveUp = () => box.classList.remove('armed', 'playing');
    film.addEventListener('error', giveUp);
    let done = false;
    seen(box, on => {
      if (!on || done) return;
      done = true;
      film.play().then(() => box.classList.add('playing'), giveUp);
    }, { threshold: .45 });
  }
}

seen($('.page'), on => on && $('.page').classList.add('read'), { threshold: .3 });


// ---------- Port Aurora: go in through a light, come back out ----------

{
  const city = $('#city'), map = $('.city-map', city), line = $('#city-line'), leave = $('.leave', city), pins = $$('.pin', city);
  const lines = {
    breakroom: 'The Breakroom. A neighborhood billiards hall in the old market. The regulars come at nine.',
    red: 'The Red Room. An invitation-only club under the docks.',
    meridian: 'The Meridian. Hotel and casino, on the waterfront.',
    observatory: 'The Observatory. The inner circle’s private club, up on the hill.'
  };
  const load = r => { if (r.dataset.src) { r.src = r.dataset.src; delete r.dataset.src; } };
  const rooms = $$('.room', city);
  seen(city, on => on && rooms.forEach(load), { rootMargin: '300px' });

  let from;
  const goIn = pin => {
    from = pin;
    map.style.transformOrigin = `${pin.style.getPropertyValue('--x')} ${pin.style.getPropertyValue('--y')}`;
    const room = $('#room-' + pin.dataset.room); load(room);
    room.classList.add('open'); city.classList.add('inside');
    line.textContent = lines[pin.dataset.room];
    leave.hidden = false; leave.focus({ preventScroll: true });
  };
  const goOut = () => {
    if (!from) return;
    rooms.forEach(r => r.classList.remove('open')); city.classList.remove('inside');
    line.textContent = ''; leave.hidden = true;
    from.focus({ preventScroll: true }); from = null;
  };
  pins.forEach(p => p.addEventListener('click', () => goIn(p)));
  leave.addEventListener('click', goOut);
  addEventListener('keydown', e => e.key === 'Escape' && goOut());
}


// ---------- DewDrift ----------

// Each window: its line in the game, its sill, and the color its light gives the wall and the type.
const WINDOWS = {
  'front':       ['The front of the house, and the road past it.', 'sill-3', '#c3c9c8', '#1f2627'],
  'front-dusk':  ['The front, late on.', 'sill-4', '#473f4c', '#f3ebe6'],
  'garden':      ['The back garden, mid afternoon.', 'sill-3', '#c4cdb9', '#20271d'],
  'garden-dusk': ['The same garden once the light has gone off it.', 'sill-4', '#403c4b', '#f0ebee'],
  'train':       ['A night train, and the country going past in the dark.', 'sill-1', '#1c222d', '#dfe5ee'],
  'coast':       ['Grey water, and the weather coming in off it.', 'sill-5', '#aeb6b9', '#1a2023'],
  'kitchen':     ['Somebody else’s kitchen, long after supper.', 'sill-4', '#211a12', '#f1e4c8'],
  'street':      ['A street under sodium light, once the shops have shut.', 'sill-4', '#2a231d', '#f5e3c9'],
  'harbour':     ['Boats knocking against each other, and the tide going out.', 'sill-5', '#dcb58c', '#2c1c12'],
  'neon':        ['Drenched city streets, and the neon coming off the wet.', 'sill-7', '#1d1330', '#efe3fb']
};

{
  const section = $('.drift'), pane = $('#pane'), canvas = $('#glass'), view = $('.view', pane), sill = $('#sill');
  const ask = $('#ask'), askWords = $('#ask-words'), clock = $('#clock'), said = $('#race-said');
  const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const sheet = () => document.createElement('canvas');

  let c, w, h, r, sharp, soft, floor;
  let beads = sheet(), run = sheet(), bc, rc;       // still water on the glass; the clear tracks running water leaves
  let water = [], racers = [], loose = [], marks = [], strokes = 0;
  let phase = 'wait', mine = 0, t0 = 0, first = null, visible = false, looping = false, last = 0, slip;

  const layer = s => { s.width = canvas.width; s.height = canvas.height; const x = s.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); return x; };
  const small = s => { s.width = Math.ceil(w / 3); s.height = Math.ceil(h / 3); const x = s.getContext('2d'); x.setTransform(1 / 3, 0, 0, 1 / 3, 0, 0); return x; };   // drawn small, so its edges come up soft

  // A drop is a lens: it shows the view upside down, darker round its edge, with one catch of light.
  function lens(x, cx, cy, rad, tall) {
    const span = Math.max(60, rad * 13), k = sharp.width / w;
    const sx = Math.min(Math.max(0, (cx - span / 2) * k), sharp.width - span * k), sy = Math.min(Math.max(0, (cy - span * .7) * k), sharp.height - span * 1.4 * k);
    x.save();
    x.beginPath();
    if (tall > 1.25) {
      const top = cy - rad * (tall * 2 - 1);
      x.moveTo(cx, top);
      x.bezierCurveTo(cx + rad * .55, top + rad * .4, cx + rad, cy - rad * .9, cx + rad, cy);
      x.arc(cx, cy, rad, 0, Math.PI);
      x.bezierCurveTo(cx - rad, cy - rad * .9, cx - rad * .55, top + rad * .4, cx, top);
    } else x.ellipse(cx, cy, rad, rad * tall, 0, 0, 7);
    x.clip();
    const H = rad * (tall * 2 + .4);
    x.translate(cx, cy + rad - H / 2); x.scale(1, -1);
    x.drawImage(sharp, sx, sy, span * k, span * 1.4 * k, -rad * 1.1, -H / 2 - rad * .1, rad * 2.2, H + rad * .2);
    x.scale(1, -1);
    const g = x.createRadialGradient(0, H / 2 - rad * 1.05, rad * .35, 0, H / 2 - rad, rad * 1.12);
    g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(.62, 'rgba(0,0,0,.04)'); g.addColorStop(1, 'rgba(0,0,0,.62)');
    x.fillStyle = g; x.fillRect(-rad * 1.2, H / 2 - rad * 2.2, rad * 2.4, rad * 2.4);
    if (tall > 1.25) { const s = x.createLinearGradient(-rad, 0, rad, 0); s.addColorStop(0, 'rgba(0,0,0,.42)'); s.addColorStop(.3, 'rgba(0,0,0,0)'); s.addColorStop(.75, 'rgba(255,255,255,.08)'); s.addColorStop(1, 'rgba(0,0,0,.4)'); x.fillStyle = s; x.fillRect(-rad, -H / 2, rad * 2, H - rad * 1.2); }
    x.restore();
    if (rad > 1.6) { x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(cx - rad * .34, cy - rad * .38, rad * .2, rad * .13, -.7, 0, 7); x.fill(); }
  }

  function bead(x = rand(0, w), y = rand(0, floor), rad = .8 + Math.random() ** 6 * 6) {
    const b = { x, y, rad }; water.push(b); lens(bc, x, y, rad, rand(.95, 1.2));
  }

  // Wipes the still water and the mist off a short length of glass.
  function wipe(x0, y0, x1, y1, wide) {
    bc.save(); bc.globalCompositeOperation = 'destination-out'; bc.lineCap = 'round'; bc.lineWidth = wide;
    bc.beginPath(); bc.moveTo(x0, y0); bc.lineTo(x1, y1); bc.stroke(); bc.restore();
    rc.lineCap = 'round'; rc.lineWidth = wide * .8; rc.strokeStyle = '#fff';
    rc.beginPath(); rc.moveTo(x0, y0); rc.lineTo(x1, y1); rc.stroke();
    water = water.filter(b => Math.abs(b.x - x1) > wide * .6 + b.rad * .4 || b.y < Math.min(y0, y1) - wide || b.y > Math.max(y0, y1) + wide * .5);
  }

  function drop(x, y, rad) { return { x, y, rad, v: 0, mass: rand(.75, 1), stuck: rand(.1, .5), lean: rand(-1, 1), turn: rand(.2, .8), home: x }; }

  // One step of a drop. It gathers weight while it is stuck, sheds it while it runs, and picks up whatever it meets.
  function fall(d, dt, racing) {
    const x0 = d.x, y0 = d.y;
    if (d.stuck > 0) { d.stuck -= dt; d.mass += dt * .55; d.v *= Math.max(0, 1 - dt * 9); }
    else {
      const pull = h * (racing ? .082 : .22) * d.mass;
      d.v += (pull - d.v) * Math.min(1, dt * 2.6);
      d.mass -= dt * .2;
      if ((d.turn -= dt) < 0) { d.turn = rand(.25, .9); d.lean = rand(-1, 1); }
      let side = d.lean * d.v * .16 - (d.x - d.home) * .12;
      if (racing) for (const m of marks) if (m.y > d.y - 4 && m.y < d.y + 26 && Math.abs(m.x - d.x) < 24) { side = (m.x - d.x) * 7; d.mass = Math.min(1.35, d.mass + dt * .5); break; }
      d.x = Math.min(Math.max(d.rad + 3, d.x + side * dt), w - d.rad - 3);
      if (Math.random() < dt * (d.mass < .72 ? 2.4 : .5)) d.stuck = rand(.2, racing ? 1.1 : .9);
    }
    d.y += d.v * dt;
    for (const b of water) if (b.y > d.y - d.rad && b.y < d.y + d.rad + 3 && Math.abs(b.x - d.x) < d.rad + b.rad) { d.mass = Math.min(1.4, d.mass + b.rad * .018); d.x += (b.x - d.x) * .1; }
    if (d.y - y0 > .05) {
      wipe(x0, y0, d.x, d.y, d.rad * 1.75);
      if (Math.random() < dt * 7) bead(d.x + rand(-2, 2), d.y - d.rad * rand(3, 6), rand(.8, 2.1));
    }
  }

  function draw() {
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, w, h);
    c.drawImage(run, 0, 0, w, h);                           // where the glass is clear
    c.globalCompositeOperation = 'source-in';
    c.drawImage(sharp, 0, 0, w, h);                         // the view shows sharp
    c.globalCompositeOperation = 'destination-over';
    c.drawImage(soft, 0, 0, w, h);                          // and out of focus everywhere else
    c.globalCompositeOperation = 'source-over';
    c.drawImage(beads, 0, 0, w, h);
    for (const d of loose) lens(c, d.x, d.y, d.rad, 1.3 + Math.min(1.1, d.v / h * 7));
    for (const d of racers) lens(c, d.x, d.y, d.rad, 1.35 + Math.min(1.7, d.v / h * 20));
    if (phase !== 'wait' && racers[mine]) {
      const d = racers[mine]; c.font = 'italic 16px ui-serif, "New York", Georgia, serif'; c.textAlign = 'center';
      c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 6;
      const left = d.x > w - 60; c.fillText('yours', d.x + (left ? -40 : 40), d.y + (d.home_dry ? -8 : 5)); c.shadowBlur = 0;
    }
  }

  const time = s => `0:${s < 10 ? '0' : ''}${s.toFixed(1)}`;

  function line_up() {
    racers = [drop(w * .3, h * .05, 12), drop(w * .7, h * .05, 12)];
    marks = []; strokes = 0; first = null; phase = 'wait';
    pane.classList.remove('racing'); ask.hidden = false;
  }

  function go(side) {
    if (phase === 'done') line_up();
    mine = side; phase = 'race'; t0 = performance.now(); ask.hidden = true; pane.classList.add('racing');
    said.textContent = `The ${side ? 'right' : 'left'} one is yours. They’re running.`;
    if (!looping) { looping = true; last = performance.now(); requestAnimationFrame(tick); }
  }

  function finish(i, now) {
    first = i;
    const t = (now - t0) / 1000;
    clock.textContent = time(t);
    phase = 'over';
    setTimeout(() => {
      if (phase !== 'over') return;
      const words = (i === mine ? 'yours got there first' : 'the other one got there first') + (strokes || i === mine ? '' : ', and you never touched the glass');
      askWords.textContent = words + '. again?';
      said.textContent = words + '.';
      phase = 'done'; pane.classList.remove('racing'); ask.hidden = false;
    }, 1500);
  }

  function tick(now) {
    if (!visible || (still && phase === 'wait')) { looping = false; return; }
    const dt = Math.min(.04, (now - last) / 1000); last = now;
    if (phase === 'race' || phase === 'over') {
      if (phase === 'race') clock.textContent = time((now - t0) / 1000);
      racers.forEach((d, i) => {
        if (d.home_dry) return;
        fall(d, dt, true);
        if (d.y >= floor) { d.y = floor; d.v = 0; d.home_dry = true; if (first === null) finish(i, now); }
      });
    }
    if (!still) {
      if (Math.random() < dt * 5 && water.length < 520) bead();
      if (loose.length < 2 && Math.random() < dt * .22) loose.push(drop(rand(w * .06, w * .94), -8, rand(4.5, 7)));
      loose.forEach(d => fall(d, dt, false)); loose = loose.filter(d => d.y < floor + 20);
    }
    // the mist comes back slowly over the tracks
    if ((slip = (slip || 0) + dt) > .25) { slip = 0; rc.save(); rc.globalCompositeOperation = 'destination-out'; rc.fillStyle = 'rgba(0,0,0,.035)'; rc.fillRect(0, 0, w, h); rc.restore(); }
    draw();
    requestAnimationFrame(tick);
  }
  const wake = () => { if (visible && sharp && !looping) { looping = true; last = performance.now(); requestAnimationFrame(tick); } };

  function wet() {
    ({ c, w, h, r } = fit(canvas));
    floor = h - w * (250 / 1200) * .5 - 6;
    bc = layer(beads); rc = small(run); water = []; loose = [];
    for (let i = 0, n = w * h / 700; i < n; i++) bead();
    line_up(); clock.textContent = ''; askWords.textContent = 'which one is yours'; draw();
  }

  let asked = 0;
  async function open(name) {
    const turn = ++asked, [words, ledge, wall, ink] = WINDOWS[name];
    section.style.setProperty('--wall', wall); section.style.setProperty('--ink', ink);
    $('#window-line').textContent = words;
    const got = await Promise.all([picture(`img/win-${name}.webp`), picture(`img/win-${name}-soft.webp`)]);
    if (turn !== asked) return;
    [sharp, soft] = got; view.src = sharp.src; sill.src = `img/${ledge}.webp`;
    wet(); wake();
  }

  $('#windows').addEventListener('change', e => open(e.target.value));
  $$('button', ask).forEach(b => b.addEventListener('click', () => go(+b.dataset.side)));

  // Five strokes of a finger while they run.
  let pen = null;
  const at = e => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  canvas.addEventListener('pointerdown', e => { if (phase !== 'race' || strokes >= 5) return; strokes++; pen = at(e); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!pen) return;
    const p = at(e), far = Math.hypot(p.x - pen.x, p.y - pen.y);
    if (far < 4) return;
    for (let i = 0; i <= far; i += 6) marks.push({ x: pen.x + (p.x - pen.x) * i / far, y: pen.y + (p.y - pen.y) * i / far });
    wipe(pen.x, pen.y, p.x, p.y, 13); pen = p;
  });
  for (const up of ['pointerup', 'pointercancel']) canvas.addEventListener(up, () => pen = null);

  let begun = false;
  seen(pane, on => { if (on && !begun) { begun = true; open($('input:checked', section).value); } }, { rootMargin: '500px' });
  seen(pane, on => { visible = on; wake(); });
  let width = 0, wait;
  addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { if (sharp && pane.clientWidth !== width) { width = pane.clientWidth; wet(); wake(); } }, 200); });
}
