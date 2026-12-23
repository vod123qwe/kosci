// The canvas: woodcut scene, bone dice in 3D, monsters, board. Idle runs at 8 frames a second (stop motion, easy on the battery),
// 60 only while something moves.
import { path2d } from './icons.js';
export const COL = { ink: '#0B0908', bone: '#E9DFC8', red: '#B3261E', hot: '#DB4A3D', ash: '#8E8675', dim: '#3A342B' };
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = document.getElementById('c'), g = cv.getContext('2d');
export const st = { W: 390, H: 844, dpr: 2, mode: 'none', t: 0, tick: 0, shake: 0, flash: 0, flashCol: COL.bone, bg: null, bgA: 0, dice: [], en: [], board: null, parts: [], slash: [], glow: 1 };
let active = 0, last = 0, raf = 0, timer = 0, dead = false;

// ---- time
export const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 120) : ms));
export const ease = { out: t => 1 - (1 - t) ** 3, in: t => t * t * t, io: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, back: t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, lin: t => t };
const tweens = new Set();
export function tween(ms, fn, e = ease.out) { return new Promise(res => { tweens.add({ s: performance.now(), ms: calm ? Math.min(ms, 90) : ms, fn, e, res }); kick(); }); }
export const kick = () => { if (!raf && !dead) { clearTimeout(timer); timer = 0; raf = requestAnimationFrame(frame); } };
function frame(now) {
  raf = 0; const dt = Math.min(50, now - last); last = now; st.t = now; st.tick = Math.floor(now / 125);
  for (const w of [...tweens]) { const k = Math.min(1, (now - w.s) / w.ms); w.fn(w.e(Math.max(0, k)), k); if (k >= 1) { tweens.delete(w); w.res(); } }
  parts(dt); st.shake *= .86; if (st.shake < .3) st.shake = 0; st.flash *= .8; if (st.flash < .03) st.flash = 0;
  draw();
  if (document.hidden) return;
  if (tweens.size || st.parts.length || st.slash.length || st.shake || st.flash || active) kick(); else if (st.mode !== 'none' && !calm) timer = setTimeout(kick, 125);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

// ---- art
const imgs = {};
export function art(id) { if (!id) return null; let i = imgs[id]; if (!i) { i = imgs[id] = new Image(); i.ok = false; i.onload = () => { i.ok = true; kick(); }; i.src = `assets/art/${id}.webp`; } return i; }
const seedR = s => { let x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const jit = (s, a) => calm ? 0 : (seedR(s + st.tick) - .5) * 2 * a;

export function resize() {
  const r = cv.parentElement.getBoundingClientRect(); st.W = r.width; st.H = r.height; st.dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(st.W * st.dpr); cv.height = Math.round(st.H * st.dpr); tableTex = null; if (st.onresize) st.onresize(); kick();
}
addEventListener('resize', resize);

// ---- dice: old bone, chipped and cracked. Only the face that came up carries a sign, the sides show bare spongy bone
const T = 192, faces = {};
const sign = (x, k, cx, cy, s, fill) => { x.save(); x.translate(cx, cy); x.scale(s / 32, s / 32); x.translate(-16, -16); x.fillStyle = fill; x.fill(path2d(k), 'evenodd'); x.restore(); };
function chipped(x, seed) { // a rounded square with a few bites taken out of the edge
  const m = 5, r = 30, L = T - 2 * m, c = T / 2; x.beginPath();
  for (let i = 0; i < 52; i++) {
    const t = i / 13, e = Math.floor(t), u = (t - e) * L; let [px, py] = [[m + u, m], [T - m, m + u], [T - m - u, T - m], [m, T - m - u]][e];
    const cx = Math.max(m + r, Math.min(T - m - r, px)), cy = Math.max(m + r, Math.min(T - m - r, py)), l = Math.hypot(px - cx, py - cy); if (l > r) { px = cx + (px - cx) / l * r; py = cy + (py - cy) / l * r; }
    const j = seedR(i * 2.3 + seed) < .13 ? 8 : seedR(i * 1.7 + seed) * 3; px += (c - px) / c * j; py += (c - py) / c * j; i ? x.lineTo(px, py) : x.moveTo(px, py);
  } x.closePath();
}
function faceTex(s, v, own, twin, side) {
  const key = side ? 'side' + v + own : s + v + own + twin; if (faces[key]) return faces[key];
  const c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d'), inv = s === 'c' && !side, a = inv ? '#1B1613' : own ? '#F3EBD8' : '#DCD0B4', b = inv ? COL.bone : COL.ink, sd = side ? v * 11 : s.charCodeAt(0) + v * 7;
  chipped(x, sd); x.fillStyle = a; x.fill(); x.save(); chipped(x, sd); x.clip(); x.fillStyle = x.strokeStyle = b;
  if (side) { x.globalAlpha = .6; for (let i = 0; i < 46; i++) { x.beginPath(); x.ellipse(seedR(i * 3.3 + sd) * T, seedR(i * 7.7 + sd) * T, 3 + seedR(i) * 9, 3 + seedR(i * 2) * 6, seedR(i * 4) * 3, 0, 7); x.fill(); } x.restore(); return faces[key] = c; }
  // wear: hatching along two edges, two cracks, pores
  x.globalAlpha = .6; x.lineWidth = 2.6; x.beginPath(); for (let i = 0; i < 40; i++) { const u = 8 + i * 4.5, l = 9 + seedR(i * 3.1 + sd) * 20; x.moveTo(u, T); x.lineTo(u + 5, T - l); x.moveTo(T, u); x.lineTo(T - l * .8, u + 3); } x.stroke();
  const q = seedR(sd) * 50, w = q * .4; x.globalAlpha = .8; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 96 + w); x.lineTo(16, 104 + w); x.lineTo(24, 122 + w); x.lineTo(40, 128 + w); x.moveTo(24, 122 + w); x.lineTo(18, 138 + w); x.moveTo(120 + q, 0); x.lineTo(126 + q, 14); x.lineTo(142 + q * .8, 22); x.stroke();
  x.globalAlpha = .5; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(seedR(i * 5.3 + sd) * T, seedR(i * 9.1 + sd) * T, 1.4 + seedR(i) * 2, 0, 7); x.fill(); } x.restore();
  if (s === '-') { x.strokeStyle = b; x.globalAlpha = .5; x.lineWidth = 5; x.beginPath(); x.moveTo(70, 50); x.lineTo(96, 84); x.lineTo(84, 108); x.lineTo(118, 146); x.stroke(); x.globalAlpha = 1; }
  else {
    const px = v > 0 ? 76 : 96, py = v > 0 ? 74 : 96; sign(x, s, px + 2.5, py + 3, 100, inv ? '#000' : '#FFF9EA'); sign(x, s, px, py, 100, s === 'k' ? COL.red : b);
    if (v > 0) { x.font = `800 ${v > 9 ? 88 : 106}px Grenze`; x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.lineWidth = 20; x.strokeStyle = a; x.strokeText(v, T - 22, T - 25); x.fillStyle = b; x.fillText(v, T - 22, T - 25); }
  }
  if (twin) { x.fillStyle = COL.red; x.beginPath(); x.arc(T - 30, 32, 13, 0, 7); x.fill(); x.strokeStyle = b; x.lineWidth = 3; x.stroke(); }
  return faces[key] = c;
}
export const clearFaces = () => { for (const k in faces) delete faces[k]; };
const FR = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]]];
const mul = (A, B) => A.map((r, i) => [0, 1, 2].map(j => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j]));
const ap = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]];
const axis = (x, y, z, a) => { const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; const c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; };
// d: {x,y,z,s,face,faces:[[s,v]..],own,twin,spin,ax,roll,tilt,held,dim,sel,lock,shards}
export function drawDie(x, d) {
  const s = d.s, y = d.y - d.z, tl = (d.tilt ?? 1) * .72, spin = Math.abs(d.spin || 0) > .4;
  let R = mul(axis(1, 0, 0, -.36 * tl), axis(0, 1, 0, (.26 + (d.lean || 0)) * tl)); R = mul(axis(0, 0, 1, (d.rot || 0) * .6), R); if (d.spin) R = mul(axis(...d.ax, d.spin), R); R = mul(R, FR[d.face]);
  // shadow
  if (!d.noShadow) { x.save(); x.globalAlpha = .7 * (d.a ?? 1) / (1 + d.z / 60); x.fillStyle = '#000'; x.beginPath(); x.ellipse(d.x + 5, d.y + s * .52, s * (.62 + d.z / 300), s * .17, 0, 0, 7); x.fill(); x.restore(); }
  x.save(); x.globalAlpha = d.a ?? 1; const L = []; for (let f = 0; f < 6; f++) { const N = ap(R, FR[f][2]); if (N[2] > .02) L.push([f, ap(R, FR[f][0]), ap(R, FR[f][1]), N]); }
  // first the dark body, so that the chipped edges have something behind them, then the faces
  for (const skin of [0, 1]) for (const [f, U, V, N] of L) {
    const k = s / T, up = f === d.face; x.save(); x.transform(U[0] * k, U[1] * k, V[0] * k, V[1] * k, d.x + N[0] * s / 2, y + N[1] * s / 2);
    if (!skin) { x.fillStyle = '#4A4234'; x.beginPath(); x.roundRect(-T / 2, -T / 2, T, T, 16); x.fill(); x.restore(); continue; }
    const F = up && d.show ? d.show : d.faces[f]; x.drawImage(up || spin ? faceTex(F[0], F[1], !!d.own, up && !!d.twin) : faceTex('', f, !!d.own, false, true), -T / 2, -T / 2);
    const sh = spin ? Math.min(.62, (1 - N[2]) * .62) : up ? 0 : Math.abs(N[1]) > Math.abs(N[0]) ? .22 : .5; if (sh > .07) { x.fillStyle = `rgba(11,9,8,${sh})`; x.beginPath(); x.roundRect(-T / 2 + 4, -T / 2 + 4, T - 8, T - 8, 28); x.fill(); }
    if (d.dim) { x.fillStyle = `rgba(11,9,8,${d.dim})`; x.fillRect(-T / 2, -T / 2, T, T); }
    x.restore();
  }
  x.restore();
}
// throw: arc from the hand, three bounces, spin that dies into the final face
export function throwDie(d, to, face, i = 0) {
  const fx = d.x, fy = d.y, fz = d.z, ax = [Math.random() - .5, Math.random() - .5, (Math.random() - .5) * .6], turns = (Math.PI * 2) * (1.4 + Math.random() * .9) * (Math.random() < .5 ? -1 : 1), rot = (Math.random() - .5) * .5, r0 = d.rot || 0;
  d.ax = ax; d.fly = true; const dur = 620 + Math.random() * 180; let set = false, hits = 0;
  return tween(dur + i * 45, (k0, raw) => {
    const t = Math.max(0, Math.min(1, (raw * (dur + i * 45) - i * 45) / dur)), k = ease.out(t); if (t > 0 && !set) { set = true; d.face = face; d.show = null; }
    d.x = fx + (to.x - fx) * ease.out(Math.min(1, t * 1.15)); d.y = fy + (to.y - fy) * ease.out(Math.min(1, t * 1.15));
    const b = t < .42 ? Math.sin(t / .42 * Math.PI) * 74 + fz * (1 - t / .42) : t < .72 ? Math.sin((t - .42) / .3 * Math.PI) * 24 : t < .9 ? Math.sin((t - .72) / .18 * Math.PI) * 7 : 0; d.z = b;
    const h = t > .9 ? 3 : t > .72 ? 2 : t > .42 ? 1 : 0; if (h > hits) { hits = h; if (h < 3) dust(d.x, d.y + d.s * .5, 5 - h * 2); }
    d.spin = turns * (1 - k); d.rot = r0 + (rot - r0) * k;
  }, ease.lin).then(() => { d.fly = false; d.spin = 0; d.z = 0; });
}
export const moveDie = (d, to, ms = 240) => { const a = { x: d.x, y: d.y, rot: d.rot || 0, s: d.s, tilt: d.tilt ?? 1 }; return tween(ms, k => { d.x = a.x + (to.x - a.x) * k; d.y = a.y + (to.y - a.y) * k; d.rot = a.rot + ((to.rot || 0) - a.rot) * k; d.s = a.s + ((to.s || a.s) - a.s) * k; d.z = Math.sin(Math.PI * Math.min(1, k)) * 16; if (to.tilt != null) d.tilt = a.tilt + (to.tilt - a.tilt) * k; }); };

// ---- particles
function parts(dt) { const f = dt / 16.7; st.parts = st.parts.filter(p => { p.l -= dt; p.x += p.vx * f; p.y += p.vy * f; p.vy += (p.g || 0) * f; p.r += (p.vr || 0) * f; return p.l > 0; }); st.slash = st.slash.filter(s => (s.l -= dt) > 0); }
export const dust = (x, y, n = 5) => { if (calm) return; for (let i = 0; i < n; i++) st.parts.push({ x, y, vx: (Math.random() - .5) * 3, vy: -Math.random() * 1.2, g: .04, l: 260 + Math.random() * 200, m: 420, r: 0, s: 1 + Math.random() * 2, c: COL.ash }); kick(); };
export function burst(x, y, n, c = COL.bone, o = {}) { if (calm) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const a = o.up ? -Math.PI / 2 + (Math.random() - .5) * 1.8 : Math.random() * 6.28, v = (o.v || 5) * (.3 + Math.random()); st.parts.push({ x: x + (Math.random() - .5) * (o.w || 10), y: y + (Math.random() - .5) * (o.h || 10), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? .22, l: (o.l || 600) * (.5 + Math.random() * .6), m: o.l || 600, r: Math.random() * 6, vr: (Math.random() - .5) * .4, s: (o.s || 3) * (.5 + Math.random()), c, k: o.k }); } kick(); }
export const slash = (x, y, w, pow = .5) => { st.slash.push({ x, y, w, a: -.7 + Math.random() * .5 + (Math.random() < .5 ? Math.PI * .5 : 0), l: 230, m: 230, p: pow }); kick(); };
export const shake = v => { if (!calm) st.shake = Math.max(st.shake, v); kick(); };
export const flash = (v, c = COL.bone) => { st.flash = calm ? v * .3 : v; st.flashCol = c; kick(); };

// ---- scenery
let tableTex = null;
function table(y0) {
  if (!tableTex || tableTex.y0 !== y0) {
    const c = tableTex = document.createElement('canvas'); c.y0 = y0; c.width = st.W; c.height = Math.max(1, st.H - y0); const x = c.getContext('2d'); x.strokeStyle = COL.bone; const h = c.height;
    for (let i = 0; i < 70; i++) { const u = i / 70, y = u * u * h + 2; x.globalAlpha = .05 + .1 * seedR(i); x.lineWidth = .6 + u * 1.2; x.beginPath(); let px = seedR(i * 2.3) * -40; x.moveTo(px, y); while (px < c.width) { px += 30 + seedR(px + i) * 60; if (seedR(px * 1.7 + i) < .16) { x.moveTo(px += 14, y); } x.lineTo(px, y + (seedR(px + i * 9) - .5) * 2.4); } x.stroke(); }
    x.globalAlpha = 1; const f = x.createLinearGradient(0, 0, 0, h); f.addColorStop(0, 'rgba(11,9,8,.2)'); f.addColorStop(.55, 'rgba(11,9,8,.55)'); f.addColorStop(1, 'rgba(11,9,8,1)'); x.fillStyle = f; x.fillRect(0, 0, c.width, h);
    x.strokeStyle = COL.bone; x.globalAlpha = .5; x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, 1); for (let i = 0; i <= c.width; i += 12) x.lineTo(i, 1.5 + seedR(i) * 1.6); x.stroke();
  }
  g.drawImage(tableTex, 0, y0);
}
function cover(im, a, dy = 0) { if (!im || !im.ok || a <= 0) return; const s = Math.max(st.W / im.width, st.H / im.height); g.globalAlpha = a; g.drawImage(im, (st.W - im.width * s) / 2, (st.H - im.height * s) / 2 + dy, im.width * s, im.height * s); g.globalAlpha = 1; }

function drawEnemy(e, i) {
  if (e.gone) return; const im = art(e.art), b = e.b, br = calm ? 0 : Math.sin(st.tick * .42 + i * 2) * .008, w = b.w * (e.k || 1) * (1 + br), h = b.h * (e.k || 1) * (1 - br);
  const x = b.x + b.w / 2 + (e.dx || 0) + jit(i * 9 + 1, .5), y = b.y + b.h + (e.dy || 0);
  g.save(); g.translate(x, y); g.rotate((e.rot || 0) + jit(i * 5 + 3, .004)); g.globalAlpha = (e.a ?? 1) * (e.off ? .55 : 1);
  if (im && im.ok) {
    const s = Math.min(w / im.width, h / im.height), iw = im.width * s, ih = im.height * s; if (e.flip) g.scale(-1, 1);
    if (e.melt > 0) { const n = 26, sh = im.height / n; for (let k = 0; k < n; k++) { const q = seedR(k * 3.7), m = Math.max(0, e.melt * 1.7 - q * .7); if (m >= 1) continue; g.globalAlpha = 1 - m; g.drawImage(im, 0, k * sh, im.width, sh, -iw / 2 + (q - .5) * 90 * m, -ih + k * ih / n - m * 40, iw, ih / n + .6); } }
    else { g.drawImage(im, -iw / 2, -ih, iw, ih); if (e.hit > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = e.hit; g.drawImage(im, -iw / 2, -ih, iw, ih); g.globalAlpha = e.hit * .7; g.drawImage(im, -iw / 2, -ih, iw, ih); g.globalCompositeOperation = 'source-over'; } }
  } else { const s = Math.min(w, h) / 46; g.scale(s, s); g.translate(-16, -36); g.fillStyle = e.hit > 0 ? COL.hot : COL.bone; g.fill(path2d('c'), 'evenodd'); }
  g.restore();
}

// ---- the board: a night walk. Footprints join the fields, mist hides the ones you have not seen, your own trail is red
const glow = {};
let groundTex = null;
function ground(im) { // the chapter engraving, scaled once and darkened towards the top and the bottom
  if (groundTex && groundTex.im === im && groundTex.width === cv.width && groundTex.height === cv.height) return groundTex; const c = groundTex = document.createElement('canvas'); c.im = im; c.width = cv.width; c.height = cv.height; const x = c.getContext('2d'), s = Math.max(c.width / im.width, c.height / im.height);
  x.drawImage(im, (c.width - im.width * s) / 2, (c.height - im.height * s) / 2, im.width * s, im.height * s); const v = x.createLinearGradient(0, 0, 0, c.height); v.addColorStop(0, 'rgba(11,9,8,.5)'); v.addColorStop(.5, 'rgba(11,9,8,.15)'); v.addColorStop(1, 'rgba(11,9,8,.8)'); x.fillStyle = v; x.fillRect(0, 0, c.width, c.height); return c;
}
function halo(c, x, y, r, a = 1) { let h = glow[c]; if (!h) { h = glow[c] = document.createElement('canvas'); h.width = h.height = 96; const q = h.getContext('2d'), G = q.createRadialGradient(48, 48, 6, 48, 48, 48); G.addColorStop(0, `rgba(${c},1)`); G.addColorStop(1, `rgba(${c},0)`); q.fillStyle = G; q.fillRect(0, 0, 96, 96); } g.globalAlpha = a; g.drawImage(h, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }
function place(k, x, y, s, fill) { g.save(); g.translate(x, y); g.scale(s / 32, s / 32); g.translate(-16, -16); const p = path2d(k); g.strokeStyle = COL.ink; g.lineWidth = 160 / s; g.lineJoin = 'round'; g.stroke(p); g.fillStyle = fill; g.fill(p, 'evenodd'); g.restore(); }
function steps(a, b, z, o) { // o: { here: is the pawn at an end, c: colour, a: opacity, walk: light the prints one by one }
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), r = (o.here ? 25 : 22) * z; if (L < r * 2) return; const q = (seedR(a.id * 7 + b.id) - .5) * 26, ux = dx / L, uy = dy / L;
  const x0 = a.x + ux * r, y0 = a.y + uy * r, x1 = b.x - ux * r, y1 = b.y - uy * r, cx = (a.x + b.x) / 2 - uy * q, cy = (a.y + b.y) / 2 + ux * q, n = Math.max(2, Math.round((L - r * 2) / 10)); g.fillStyle = o.c; g.globalAlpha = o.a; if (!o.walk) g.beginPath();
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t, X = u * u * x0 + 2 * u * t * cx + t * t * x1, Y = u * u * y0 + 2 * u * t * cy + t * t * y1, h = Math.atan2(u * (cy - y0) + t * (y1 - cy), u * (cx - x0) + t * (x1 - cx)), c = Math.cos(h), s = Math.sin(h), w = i % 2 ? 3 : -3, px = X - s * w, py = Y + c * w;
    if (o.walk) { g.globalAlpha = calm ? 1 : .6 + .4 * Math.max(0, Math.sin(st.tick * .5 - (o.walk > 0 ? i : n - i) * .8)); g.beginPath(); }
    g.moveTo(px + c * 1.4 + 2.7 * c, py + s * 1.4 + 2.7 * s); g.ellipse(px + c * 1.4, py + s * 1.4, 2.7, 1.7, h, 0, 7); g.moveTo(px - c * 2.6 + 1.4 * c, py - s * 2.6 + 1.4 * s); g.ellipse(px - c * 2.6, py - s * 2.6, 1.4, 1.3, h, 0, 7); if (o.walk) g.fill();
  }
  if (!o.walk) g.fill(); g.globalAlpha = 1;
}
function mist(n, z, a) { g.strokeStyle = COL.bone; g.lineCap = 'round'; g.lineWidth = 2; g.globalAlpha = a; g.beginPath(); for (let i = -2; i <= 2; i++) { const w = (23 - Math.abs(i) * 5) * (.8 + seedR(n.id * 3 + i) * .5) * z, x = n.x + ((seedR(n.id + i * 7) - .5) * 14 + (calm ? 0 : Math.sin(st.tick * .12 + i + n.id) * 2)) * z, y = n.y + i * 6 * z; g.moveTo(x - w, y); g.quadraticCurveTo(x, y - 5, x + w, y + 1); } g.stroke(); g.globalAlpha = 1; g.lineCap = 'butt'; }
function fieldName(B, n) { // under the field, or above it when something stands below
  const p = B.pawn, r = 21 * B.z, near = k => B.n.some(o => o !== n && Math.abs(o.x - n.x) < 58 && (o.y - n.y) * k > 20 && (o.y - n.y) * k < r + 48), up = near(1) && !near(-1) || Math.abs(n.x - p.x) < 60 && p.y > n.y && p.y - n.y < 106;
  g.font = '600 16px Grenze'; g.textAlign = 'center'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = COL.ink; g.fillStyle = COL.bone; const w = g.measureText(n.label).width / 2 + 6, x = Math.max(w, Math.min(st.W - w, n.x)), y = up ? n.y - r - 7 : n.y + r + 16; g.strokeText(n.label, x, y); g.fillText(n.label, x, y);
}
function drawBoard() {
  const B = st.board; if (!B) return; const p = B.pawn, im = art(B.bg), z = B.z || 1;
  const R = (140 + 230 * B.light) * (1 + jit(77, .02)), bg = im && im.ok ? ground(im) : null;
  if (bg) {
    if (!st.tmp) st.tmp = document.createElement('canvas'); const c = st.tmp, d = st.dpr; if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
    // the candle: only the lit square around the pawn is worth painting twice
    const x0 = Math.max(0, Math.floor(p.x - R)), y0 = Math.max(0, Math.floor(p.y - R)), w = Math.min(st.W, Math.ceil(p.x + R)) - x0, h = Math.min(st.H, Math.ceil(p.y + R)) - y0, gr = x.createRadialGradient(p.x, p.y, 10, p.x, p.y, R); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(.6, 'rgba(0,0,0,.27)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = .24; g.drawImage(bg, 0, 0, st.W, st.H); g.globalAlpha = 1;
    x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip(); x.globalCompositeOperation = 'copy'; x.fillStyle = gr; x.fillRect(x0, y0, w, h); x.globalCompositeOperation = 'source-in'; x.drawImage(bg, 0, 0, st.W, st.H); x.restore(); g.drawImage(c, x0 * d, y0 * d, w * d, h * d, x0, y0, w, h);
  }
  const can = n => B.can.includes(n.id), gone = n => n.t === 'popiol' && n.seen; for (const n of B.n) halo('11,9,8', n.x, n.y, 42 * z, n.seen || can(n) || n.t === 'boss' ? .9 : .55);
  for (const n of B.n) for (const m of n.l) if (m > n.id) {
    const b = B.n[m]; if (n.t === 'popiol' || b.t === 'popiol') continue; const from = n.id === B.pos, here = from || m === B.pos, on = from ? can(b) : here && can(n), been = B.trail.includes(n.id + '-' + m);
    steps(n, b, z, been ? { here, c: COL.hot, a: 1 } : { here, c: COL.bone, a: n.seen || b.seen ? .6 : .36, walk: on ? from ? 1 : -1 : 0 });
  }
  for (const n of B.n) {
    const near = can(n), boss = n.t === 'boss', fl = n.flip || 0, k = (n.k || 1) * (fl > .5 ? .6 + fl * .4 : 1);
    if (gone(n)) { g.globalAlpha = .8; g.fillStyle = COL.ash; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(n.x + (seedR(i + n.id) - .5) * 34 * z * k, n.y + (seedR(i * 3 + n.id) - .5) * 20 * z * k, 1 + seedR(i * 5) * 2.4, 0, 7); g.fill(); } g.globalAlpha = 1; continue; }
    if (n.id === B.pos) continue;
    if (n.done && n.t !== 'kram') { if (near) { g.strokeStyle = COL.bone; g.lineWidth = 2; ring(n.x, n.y, 11 * z, n.id); g.stroke(); } else { g.fillStyle = COL.hot; ring(n.x, n.y, 3.4, n.id); g.fill(); } continue; }
    if (near) halo('233,223,200', n.x, n.y, 40 * z, calm ? .34 : .32 + .08 * Math.sin(st.tick * .5));
    if (n.seen || boss) { g.globalAlpha = fl > .5 ? fl * 2 - 1 : 1; place(n.t, n.x, n.y, (boss ? 48 : near ? 40 : 32) * z * k, boss || n.t === 'elita' ? COL.hot : near ? COL.bone : '#C3B89D'); g.globalAlpha = 1; }
    else mist(n, z, (near ? .95 : .55) * Math.max(0, 1 - fl * 2));
  }
  for (const n of B.n) if (n.label && can(n)) fieldName(B, n);
  if (B.kp) { const k = B.kp; g.save(); g.translate(k.x + jit(4, .6), k.y - 6 - (k.z || 0)); g.scale(1.2, 1.2); g.fillStyle = '#000'; g.strokeStyle = COL.hot; g.lineWidth = 2; g.beginPath(); g.moveTo(-13, 14); g.quadraticCurveTo(-12, -6, -7, -14); g.quadraticCurveTo(0, -25, 7, -14); g.quadraticCurveTo(12, -6, 13, 14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = COL.hot; g.beginPath(); g.arc(-3, -9, 1.7, 0, 7); g.arc(3, -9, 1.7, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.ellipse(p.x + 4, p.y + 12, 21, 7, 0, 0, 7); g.fill();
  g.save(); g.translate(p.x, p.y - 7 - (p.z || 0)); g.scale(1.4, 1.4); g.fillStyle = COL.bone; g.strokeStyle = COL.ink; g.lineWidth = 3; g.beginPath(); g.arc(0, -13, 6.500, 0, 7); g.moveTo(-10, 14); g.quadraticCurveTo(-8, 8, -4, 5); g.quadraticCurveTo(-2, -2, -5.5, -5); g.lineTo(5.5, -5); g.quadraticCurveTo(2, -2, 4, 5); g.quadraticCurveTo(8, 8, 10, 14); g.closePath(); g.stroke(); g.fill();
  g.strokeStyle = COL.ink; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 8); g.lineTo(6, 11); g.moveTo(1, 3); g.lineTo(3, 6); g.moveTo(2, -11); g.lineTo(5, -13); g.stroke(); g.restore();
}
function ring(x, y, r, s) { g.beginPath(); const n = 18; for (let i = 0; i <= n; i++) { const a = i / n * 6.283, q = r * (1 + (seedR(s * 13 + (i % n) * 3.3) - .5) * .11); i ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }

function draw() {
  g.setTransform(st.dpr, 0, 0, st.dpr, 0, 0); g.fillStyle = COL.ink; g.fillRect(0, 0, st.W, st.H);
  if (st.mode === 'none') return;
  g.save(); if (st.shake) g.translate((Math.random() - .5) * st.shake, (Math.random() - .5) * st.shake);
  if (st.mode === 'board') drawBoard();
  if (st.mode === 'fight') {
    if (st.bg) cover(art(st.bg), st.bgA || .1);
    const y = st.tableY; g.fillStyle = COL.ink; g.fillRect(0, y, st.W, st.H - y); st.en.forEach(drawEnemy); { const f = st.fade || 62, q = g.createLinearGradient(0, y - f, 0, y); q.addColorStop(0, 'rgba(11,9,8,0)'); q.addColorStop(.62, 'rgba(11,9,8,.82)'); q.addColorStop(1, 'rgba(11,9,8,.94)'); g.fillStyle = q; g.fillRect(-20, y - f, st.W + 40, f); } table(y);
    if (st.under) st.under(g);
    for (const d of [...st.dice].sort((a, b) => a.y - b.y)) if (!d.gone) drawDie(g, d);
    if (st.over) st.over(g);
  }
  for (const s of st.slash) { const k = 1 - s.l / s.m; g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.fillStyle = COL.bone; const L = s.w * (.5 + ease.out(Math.min(1, k * 1.8)) * .8), h = (5 + s.p * 16) * (1 - k); g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(-L * .1, -h); g.lineTo(L / 2, 0); g.lineTo(-L * .05, h * .6); g.closePath(); g.fill(); g.fillStyle = COL.red; g.beginPath(); g.moveTo(-L / 2.4, h * .7); g.lineTo(L * .1, h * .4); g.lineTo(L / 2.2, h); g.lineTo(0, h * 1.2); g.fill(); g.restore(); }
  for (const p of st.parts) { g.save(); g.globalAlpha = Math.min(1, p.l / p.m * 1.8); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; if (p.k) { g.scale(p.s / 16, p.s / 16); g.translate(-16, -16); g.fill(path2d(p.k), 'evenodd'); } else { g.beginPath(); g.moveTo(-p.s, -p.s * .5); g.lineTo(p.s, -p.s * .2); g.lineTo(p.s * .2, p.s); g.fill(); } g.restore(); }
  g.restore();
  if (st.flash) { g.globalAlpha = st.flash; g.fillStyle = st.flashCol; g.fillRect(0, 0, st.W, st.H); g.globalAlpha = 1; }
}
export const setMode = m => { st.mode = m; kick(); };
export const canvas = cv;
