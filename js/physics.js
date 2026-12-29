// Pool Noir's ball physics, carried over from the game's own code (Physics/Motion.swift, Collisions.swift).
// Same equations, same numbers, metres and seconds. The game solves for the next collision exactly;
// this page walks there in steps of half a millisecond, which looks the same with two balls.
//
//   ball motion     Leckie & Greenspan 2006
//   ball to ball    Alciatore's friction fit (TP A-14), with throw and spin passed on
//   cushions        Han 2005
//   squirt          Alciatore TP A-31

export const TABLE = { L: 1.9812, W: .9906 };        // a seven-foot table's playing surface
export const R = .028575;                            // a 2¼ inch ball

const FEEL = { m: .170097, slide: .16, roll: .016, turn: .444 * R, balls: .97, cushion: .90, grip: .14, nose: .037, tip: .75, cue: .54, end: .010, g: 9.81, rub: 1, spin: 1.5 };

// How each room's table plays (the game's venue_feel.json) and the balls racked on it (Gear.swift).
const ROOMS = {
  breakroom:   { roll: 1.20 * 1.08, slide: 1.10, cushion: -.04, grip: 1.15, spin: .90, balls: .92, rub: 1.40 },
  redroom:     { roll: 1.04, balls: .94, rub: 1.15 },
  meridian:    { roll: .85, slide: .95, cushion: .03, grip: .85, balls: .95 },
  observatory: { roll: .88 * 1.02, cushion: .02, grip: .90, balls: .93, rub: .92 }
};
export function feel(room) {
  const f = ROOMS[room] || {}, p = { ...FEEL };
  p.roll *= f.roll ?? 1; p.slide *= f.slide ?? 1; p.grip *= f.grip ?? 1; p.spin *= f.spin ?? 1; p.rub *= f.rub ?? 1;
  p.cushion = Math.min(.98, Math.max(.5, p.cushion + (f.cushion ?? 0))); p.balls = f.balls ?? p.balls;
  return p;
}
export const runs = (speed, p) => speed * speed / (2 * p.roll * p.g);   // how far a rolling ball goes

const len = (x, y) => Math.hypot(x, y);
const settle = b => {
  const u = slip(b);
  if (len(b.vx, b.vy) < 1e-5 && len(b.wx, b.wy) * R < 1e-5) { b.vx = b.vy = b.wx = b.wy = 0; b.state = Math.abs(b.wz) > 1e-3 ? 'spin' : 'rest'; if (b.state === 'rest') b.wz = 0; }
  else if (u.l < 1e-5) { b.state = 'roll'; b.wx = -b.vy / R; b.wy = b.vx / R; }
  else b.state = 'slide';
};
// Velocity of the point of the ball that touches the cloth.
const slip = b => { const x = b.vx - R * b.wy, y = b.vy + R * b.wx; return { x, y, l: len(x, y) }; };

function move(b, t, p) {
  while (t > 0 && b.state !== 'rest' && b.state !== 'gone') {
    const turnDown = 5 * p.turn * p.g / (2 * R), fade = s => { const m = Math.max(0, Math.abs(b.wz) - turnDown * s); b.wz = b.wz < 0 ? -m : m; };
    if (b.state === 'slide') {
      const u = slip(b), mu = p.slide * p.g, s = Math.min(t, 2 * u.l / (7 * mu)), ux = u.x / u.l, uy = u.y / u.l, k = 5 * mu / (2 * R) * s;
      b.x += b.vx * s - .5 * mu * s * s * ux; b.y += b.vy * s - .5 * mu * s * s * uy;
      b.vx -= mu * s * ux; b.vy -= mu * s * uy;
      b.wx -= k * uy; b.wy += k * ux; fade(s);
      if (s < t) { b.wx = -b.vy / R; b.wy = b.vx / R; b.state = 'roll'; if (len(b.vx, b.vy) < 1e-5) settle(b); }
      t -= s;
    } else if (b.state === 'roll') {
      const v = len(b.vx, b.vy), a = p.roll * p.g, s = Math.min(t, v / a), dx = b.vx / v, dy = b.vy / v, q = Math.max(0, v - a * s);
      b.x += dx * (v * s - .5 * a * s * s); b.y += dy * (v * s - .5 * a * s * s);
      b.vx = dx * q; b.vy = dy * q; b.wx = -b.vy / R; b.wy = b.vx / R; fade(s);
      if (s < t) settle(b);
      t -= s;
    } else { fade(t); if (Math.abs(b.wz) < 1e-3) settle(b); t = 0; }
  }
}

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function knock(a, b, p) {
  let nx = b.x - a.x, ny = b.y - a.y; const d = len(nx, ny); nx /= d; ny /= d;
  const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (closing <= 0) return 0;
  const jn = (closing + Math.max(p.balls * closing, .001)) / 2, I = .4 * R * R;     // per unit mass
  a.vx -= jn * nx; a.vy -= jn * ny; b.vx += jn * nx; b.vy += jn * ny;
  const rA = [R * nx, R * ny, 0], rB = [-R * nx, -R * ny, 0];
  const sa = cross([a.wx, a.wy, a.wz], rA), sb = cross([b.wx, b.wy, b.wz], rB);
  const s = [a.vx + sa[0] - b.vx - sb[0], a.vy + sa[1] - b.vy - sb[1], sa[2] - sb[2]], sn = s[0] * nx + s[1] * ny;
  const t = [s[0] - sn * nx, s[1] - sn * ny, s[2]], l = Math.hypot(...t);
  if (l > 1e-9) {
    const j = Math.min((.009951 + .108 * Math.exp(-1.088 * l)) * p.rub * jn, l / 7), i = t.map(v => -v / l * j);
    a.vx += i[0]; a.vy += i[1]; b.vx -= i[0]; b.vy -= i[1];
    const wa = cross(rA, i), wb = cross(rB, i.map(v => -v));
    a.wx += wa[0] / I; a.wy += wa[1] / I; a.wz += wa[2] / I; b.wx += wb[0] / I; b.wy += wb[1] / I; b.wz += wb[2] / I;
  }
  settle(a); settle(b);
  return closing;
}

// Off a cushion. (nx, ny) points into it. Its nose sits above the middle of the ball, so it pushes down as well as back.
function bounce(b, nx, ny, p) {
  const tx = -ny, ty = nx, vx = b.vx * nx + b.vy * ny, vy = b.vx * tx + b.vy * ty;
  if (vx <= .001) { b.vx += (-.001 - vx) * nx; b.vy += (-.001 - vx) * ny; settle(b); return 0; }
  const wx = b.wx * nx + b.wy * ny, wy = b.wx * tx + b.wy * ty, I = .4 * R * R, e = p.cushion, mu = p.grip;
  const th = Math.asin(Math.min(1, p.nose / R - 1)), S = Math.sin(th), C = Math.cos(th);
  const sx = vx * S + R * wy, sy = -vy - R * b.wz * C + R * wx * S, c = vx * C, A = 3.5, N = (1 + e) * c;
  let px, py, pz;
  if (Math.hypot(sx, sy) / A <= N) { px = -sx / A * S - N * C; py = sy / A; pz = sx / A * C - N * S; }
  else { const f = Math.atan2(vy, vx); px = -mu * N * Math.cos(f) * S - N * C; py = mu * N * Math.sin(f); pz = mu * N * Math.cos(f) * C - N * S; }
  const qx = vx + px, qy = vy + py, ox = wx - R / I * py * S, oy = wy + R / I * (px * S - pz * C);
  b.vx = qx * nx + qy * tx; b.vy = qx * ny + qy * ty; b.wx = ox * nx + oy * tx; b.wy = ox * ny + oy * ty; b.wz += R / I * py * C;
  settle(b);
  return vx;
}

// side and height: where the tip lands, as a fraction of the ball's radius. Past .5 a real tip slips off.
function squirt(side, p) { const k = 1 - side * side; return Math.atan(2.5 * side * Math.sqrt(k) / (1 + p.m / p.end + 2.5 * k)); }
function strike(b, { heading, speed, side, height }, p) {
  const a = side * R, h = height * R, c = Math.sqrt(Math.max(0, R * R - a * a - h * h)), el = .03;
  const ch = Math.cos(heading), sh = Math.sin(heading), D = [ch * Math.cos(el), sh * Math.cos(el), -Math.sin(el)], sd = [sh, -ch, 0], up = cross(sd, D);
  const q = [0, 1, 2].map(i => a * sd[i] + h * up[i] - c * D[i]);
  const j = (1 + p.tip) * speed / (1 + p.m / p.cue + 5 * (a * a + h * h) / (2 * R * R));
  const w = cross(q, D.map(v => v * j)).map(v => v / (.4 * R * R) * p.spin), k = squirt(side, p);
  const vx = j * D[0], vy = j * D[1];
  b.vx = vx * Math.cos(k) - vy * Math.sin(k); b.vy = vx * Math.sin(k) + vy * Math.cos(k);
  [b.wx, b.wy, b.wz] = w; settle(b);
}

const { L, W } = TABLE, CORNER = .118 / Math.SQRT2, SIDE = .137 / 2;
const JAWS = [];
for (const x of [0, L]) for (const y of [0, W]) JAWS.push([Math.abs(x - CORNER), y], [x, Math.abs(y - CORNER)]);
for (const y of [0, W]) JAWS.push([L / 2 - SIDE, y], [L / 2 + SIDE, y]);
export const POCKETS = [[0, 0], [L, 0], [0, W], [L, W], [L / 2, -.022], [L / 2, W + .022]];

const turnBy = (m, wx, wy, wz, t) => {                     // m: column-major 3x3, object to table
  const a = Math.hypot(wx, wy, wz) * t; if (a < 1e-9) return m;
  const k = t / a, x = wx * k, y = wy * k, z = wz * k, s = Math.sin(a), c = Math.cos(a), v = 1 - c;
  const r = [c + x * x * v, y * x * v + z * s, z * x * v - y * s, x * y * v - z * s, c + y * y * v, z * y * v + x * s, x * z * v + y * s, y * z * v - x * s, c + z * z * v];
  return times(r, m);
};
export const times = (a, b) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[j] * b[i * 3] + a[3 + j] * b[i * 3 + 1] + a[6 + j] * b[i * 3 + 2]; return o; };
export { turnBy };

// The heading that sends ball b at the target for this tip and speed: side pushes the cue ball off line and spin
// throws the other ball, so a good player aims a little away from where the balls say to. Halves the error 16 times.
export function aim(cue, b, target, stroke, p) {
  const want = Math.atan2(target[1] - b.y, target[0] - b.x), gx = b.x - 2 * R * Math.cos(want), gy = b.y - 2 * R * Math.sin(want);
  const mid = Math.atan2(gy - cue.y, gx - cue.x);
  let lo = mid - .09, hi = mid + .09;
  for (let i = 0; i < 16; i++) {
    const h = (lo + hi) / 2, a = { vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, state: 'rest', x: cue.x, y: cue.y }, o = { ...a, x: b.x, y: b.y };
    strike(a, { ...stroke, heading: h }, p);
    let off = null;
    for (let n = 0; n < 9000 && a.state !== 'rest'; n++) { move(a, 1 / 1920, p); if (len(a.x - o.x, a.y - o.y) < 2 * R) { knock(a, o, p); off = Math.atan2(o.vy, o.vx) - want; break; } if (a.x > b.x + R) break; }
    if (off === null) off = a.y > b.y ? -1 : 1;
    if (off > 0) lo = h; else hi = h;             // aimed too low sends it too high
  }
  return (lo + hi) / 2;
}

// Works the whole shot out before the cue moves, as the game does. Returns a frame every 1/120 second.
export function shoot(balls, stroke, p) {
  const bs = balls.map(b => ({ vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, state: 'rest', rot: b.rot, x: b.x, y: b.y }));
  const frames = [], events = [], dt = 1 / 1920;
  strike(bs[0], stroke, p); events.push({ t: 0, what: 'cue', hard: len(bs[0].vx, bs[0].vy) });
  for (let n = 0; n < 1920 * 25; n++) {
    const over = bs.every(b => b.state !== 'slide' && b.state !== 'roll');
    if (over || n % 16 === 0) frames.push(bs.map(b => ({ x: b.x, y: b.y, rot: b.rot, gone: b.state === 'gone' })));
    if (over) break;
    const t = n * dt;
    for (const b of bs) {
      if (b.state === 'rest' || b.state === 'gone') continue;
      move(b, dt, p);
      if (n % 16 === 0) b.rot = turnBy(b.rot, b.wx, b.wy, b.wz, dt * 16);
      const hole = POCKETS.findIndex(([x, y], i) => len(b.x - x, b.y - y) < (i < 4 ? .050 : .046));
      if (hole >= 0 || b.x < -.05 || b.y < -.05 || b.x > L + .05 || b.y > W + .05) { events.push({ t, what: 'pocket', hard: len(b.vx, b.vy), ball: bs.indexOf(b) }); b.state = 'gone'; continue; }
      const nearX = b.x < CORNER || b.x > L - CORNER || Math.abs(b.x - L / 2) < SIDE, nearY = b.y < CORNER || b.y > W - CORNER;
      let hit = 0;
      if (!nearY) { if (b.x < R && b.vx < 0) hit = bounce(b, -1, 0, p); else if (b.x > L - R && b.vx > 0) hit = bounce(b, 1, 0, p); }
      if (!nearX) { if (b.y < R && b.vy < 0) hit = bounce(b, 0, -1, p); else if (b.y > W - R && b.vy > 0) hit = bounce(b, 0, 1, p); }
      for (const [x, y] of JAWS) { const d = len(x - b.x, y - b.y); if (d < R && (b.vx * (x - b.x) + b.vy * (y - b.y)) > 0) hit = bounce(b, (x - b.x) / d, (y - b.y) / d, p); }
      if (hit > .02) events.push({ t, what: 'cushion', hard: hit, ball: bs.indexOf(b) });
    }
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const a = bs[i], b = bs[j];
      if (a.state !== 'gone' && b.state !== 'gone' && len(a.x - b.x, a.y - b.y) < 2 * R) { const hard = knock(a, b, p); if (hard > .01) events.push({ t, what: 'ball', hard }); }
    }
  }
  return { frames, events };
}
