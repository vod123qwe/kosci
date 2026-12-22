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

// ---- dice
const T = 96, faces = {};
function faceTex(s, v, own, twin) {
  const key = s + v + own + twin; if (faces[key]) return faces[key];
  const c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d'), inv = s === 'c', a = inv ? '#1B1613' : own ? '#F0E7D2' : '#D3C6A8', b = inv ? COL.bone : COL.ink;
  x.fillStyle = a; x.fillRect(0, 0, T, T);
  // engraved grain along the edges
  x.strokeStyle = b; x.globalAlpha = inv ? .3 : .42; x.lineWidth = 1.4; const n = own ? 9 : 14;
  for (let i = 0; i < n; i++) { const q = seedR(i * 3.1 + v * 7 + s.charCodeAt(0)), y = i * (T / n) + 3, l = 8 + q * 20; x.beginPath(); x.moveTo(0, y); x.quadraticCurveTo(l * .5, y + 2, l, y + (q - .5) * 7); x.stroke(); const m = 6 + seedR(i * 5.7 + v) * 16; x.beginPath(); x.moveTo(T, y + 3); x.quadraticCurveTo(T - m * .5, y, T - m, y + 4); x.stroke(); }
  x.globalAlpha = 1; x.strokeStyle = b; x.lineWidth = 3; x.strokeRect(1.5, 1.5, T - 3, T - 3);
  if (!own) { x.lineWidth = 1.2; x.strokeRect(6, 6, T - 12, T - 12); }
  const ic = path2d(s), red = s === 'k' || s === 'c';
  if (s === '-') { x.strokeStyle = b; x.globalAlpha = .55; x.lineWidth = 2.4; x.beginPath(); x.moveTo(30, 22); x.lineTo(44, 42); x.lineTo(38, 54); x.lineTo(56, 74); x.stroke(); x.globalAlpha = 1; }
  else {
    x.save(); x.translate(12, 11); x.scale(1.62, 1.62); x.fillStyle = red && !inv ? COL.red : b; x.fill(ic, 'evenodd'); x.restore();
    if (v > 0) { x.font = `700 ${v > 9 ? 40 : 46}px Grenze`; x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.lineWidth = 9; x.strokeStyle = a; x.lineJoin = 'round'; x.strokeText(v, T - 10, T - 11); x.fillStyle = b; x.fillText(v, T - 10, T - 11); }
  }
  if (twin) { x.fillStyle = COL.red; x.beginPath(); x.moveTo(T, 0); x.lineTo(T, 24); x.lineTo(T - 24, 0); x.fill(); }
  return faces[key] = c;
}
export const clearFaces = () => { for (const k in faces) delete faces[k]; };
const FR = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]]];
const mul = (A, B) => A.map((r, i) => [0, 1, 2].map(j => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j]));
const ap = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]];
const axis = (x, y, z, a) => { const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; const c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; };
// d: {x,y,z,s,face,faces:[[s,v]..],own,twin,spin,ax,roll,tilt,held,dim,sel,lock,shards}
export function drawDie(x, d) {
  const s = d.s, y = d.y - d.z; const tl = d.tilt ?? 1;
  let R = mul(axis(1, 0, 0, -.3 * tl), axis(0, 1, 0, (.24 + (d.lean || 0)) * tl)); R = mul(axis(0, 0, 1, d.rot || 0), R); if (d.spin) R = mul(axis(...d.ax, d.spin), R); R = mul(R, FR[d.face]);
  // shadow
  if (!d.noShadow) { x.save(); x.globalAlpha = .65 * (d.a ?? 1) / (1 + d.z / 60); x.fillStyle = '#000'; x.beginPath(); x.ellipse(d.x + 4, d.y + s * .5, s * (.62 + d.z / 300), s * .2, 0, 0, 7); x.fill(); x.restore(); }
  x.save(); x.globalAlpha = d.a ?? 1;
  for (let f = 0; f < 6; f++) {
    const [u, v, n] = FR[f], N = ap(R, n); if (N[2] <= .02) continue; const U = ap(R, u), V = ap(R, v), k = s / T;
    x.save(); x.transform(U[0] * k, U[1] * k, V[0] * k, V[1] * k, d.x + N[0] * s / 2, y + N[1] * s / 2);
    const F = f === d.face && d.show ? d.show : d.faces[f]; x.drawImage(faceTex(F[0], F[1], d.own, d.twin), -T / 2, -T / 2);
    const sh = 1 - N[2]; if (sh > .12) { x.fillStyle = `rgba(11,9,8,${Math.min(.62, sh * .62)})`; x.fillRect(-T / 2, -T / 2, T, T); x.strokeStyle = 'rgba(11,9,8,.8)'; x.lineWidth = 2.2; x.beginPath(); for (let i = -T; i < T; i += 7) { x.moveTo(i, T / 2); x.lineTo(i + T, -T / 2); } x.save(); x.beginPath(); x.rect(-T / 2, -T / 2, T, T); x.clip(); x.beginPath(); for (let i = -T * 1.5; i < T; i += 8) { x.moveTo(i, T / 2); x.lineTo(i + T, -T / 2); } x.globalAlpha *= Math.min(1, sh * 1.3); x.stroke(); x.restore(); }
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

function drawBoard() {
  const B = st.board; if (!B) return; const p = B.pawn, im = art(B.bg);
  cover(im, .13); const R = (120 + 150 * B.light) * (1 + jit(77, .02));
  if (im && im.ok) { g.save(); const gr = g.createRadialGradient(p.x, p.y, 10, p.x, p.y, R); if (!st.tmp) st.tmp = document.createElement('canvas'); const c = st.tmp; if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; } const x = c.getContext('2d'); x.setTransform(st.dpr, 0, 0, st.dpr, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, st.W, st.H); gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(.6, 'rgba(0,0,0,.34)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, st.W, st.H); x.globalCompositeOperation = 'source-in'; const s = Math.max(st.W / im.width, st.H / im.height); x.drawImage(im, (st.W - im.width * s) / 2, (st.H - im.height * s) / 2, im.width * s, im.height * s); g.drawImage(c, 0, 0, st.W, st.H); g.restore(); }
  const z = B.z || 1, labels = []; // z: fields shrink on short screens
  // paths
  for (const n of B.n) for (const m of n.l) if (m > n.id) {
    const a = n, b = B.n[m]; if (a.t === 'popiol' || b.t === 'popiol') continue; const on = a.id === B.pos || b.id === B.pos, vis = a.seen || b.seen; const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), r = 24 * z; if (L < r * 2) continue;
    g.save(); g.strokeStyle = on ? COL.bone : COL.ash; g.globalAlpha = on ? .95 : vis ? .5 : .24; g.lineWidth = on ? 2.4 : 1.6; g.setLineDash(on ? [7, 6] : [3, 7]); g.lineDashOffset = on && !calm ? -st.tick * 1.2 * (a.id === B.pos ? 1 : -1) : 0; g.beginPath(); g.moveTo(a.x + dx / L * r, a.y + dy / L * r); const q = (seedR(a.id * 7 + m) - .5) * 14; g.quadraticCurveTo((a.x + b.x) / 2 - dy / L * q, (a.y + b.y) / 2 + dx / L * q, b.x - dx / L * r, b.y - dy / L * r); g.stroke(); g.restore();
  }
  for (const n of B.n) {
    const can = B.can.includes(n.id), here = n.id === B.pos, r = (n.t === 'boss' || n.t === 'klucz' ? 25 : 21) * z; const fl = n.flip || 0; g.save(); g.translate(n.x, n.y); g.scale(Math.max(.05, Math.abs(Math.cos(fl * Math.PI))) * (n.k || 1), n.k || 1); const up = n.seen && fl < .5 || fl > .5 && n.seen;
    if (n.t === 'popiol' && n.seen) { g.globalAlpha = .5; g.fillStyle = COL.dim; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc((seedR(i + n.id) - .5) * 30, (seedR(i * 3 + n.id) - .5) * 18, 1 + seedR(i * 5) * 2.5, 0, 7); g.fill(); } g.restore(); continue; }
    if (n.done && n.t !== 'kram') { g.globalAlpha = .75; g.strokeStyle = COL.ash; g.lineWidth = 1.4; ring(0, 0, 9, n.id); g.stroke(); if (can) { g.globalAlpha = 1; g.strokeStyle = COL.bone; g.lineWidth = 2; ring(0, 0, 14, n.id); g.stroke(); } g.restore(); continue; }
    ring(0, 0, r, n.id); g.fillStyle = up && n.seen ? (n.t === 'boss' || n.t === 'elita' ? '#2A0D0A' : '#17120E') : '#120F0C'; g.fill(); g.lineWidth = can ? 2.8 : 1.5; g.strokeStyle = can ? COL.bone : up && n.seen ? COL.ash : COL.dim; g.stroke();
    if (n.seen) { g.save(); const s = (n.t === 'boss' ? 1.02 : .82) * z; g.scale(s, s); g.translate(-16, -16); g.fillStyle = n.t === 'elita' || n.t === 'boss' ? COL.hot : can ? COL.bone : '#BDB29A'; g.fill(path2d(n.t), 'evenodd'); g.restore(); }
    else { g.strokeStyle = COL.dim; g.lineWidth = 1.2; g.beginPath(); for (let i = -12; i <= 12; i += 6) { const h = Math.sqrt(Math.max(0, 15 * 15 - i * i)) * z; g.moveTo(i * z - h * .5, -h * .8); g.lineTo(i * z + h * .5, h * .8); } g.stroke(); }
    if (can && !here) { g.globalAlpha = .5 + .3 * Math.sin(st.tick * .6); g.lineWidth = 1.2; g.strokeStyle = COL.bone; ring(0, 0, r + 6, n.id + 5); g.stroke(); }
    g.restore();
    if (can && n.label) labels.push(() => { g.font = `600 14px Grenze`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = COL.ink; g.fillStyle = COL.bone; const ty = Math.abs(n.x - p.x) < 52 && p.y > n.y && p.y - n.y < 106 ? n.y - r - 9 : n.y + r + 19, tx = Math.max(46, Math.min(st.W - 46, n.x)); g.strokeText(n.label, tx, ty); g.fillText(n.label, tx, ty); });
  }
  labels.forEach(f => f());
  if (B.kp) { const k = B.kp; g.save(); g.translate(k.x + jit(4, .6), k.y - 6 - (k.z || 0)); g.fillStyle = '#000'; g.strokeStyle = COL.hot; g.lineWidth = 2; g.beginPath(); g.moveTo(-13, 14); g.quadraticCurveTo(-12, -6, -7, -14); g.quadraticCurveTo(0, -25, 7, -14); g.quadraticCurveTo(12, -6, 13, 14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = COL.hot; g.beginPath(); g.arc(-3, -9, 1.7, 0, 7); g.arc(3, -9, 1.7, 0, 7); g.fill(); g.restore(); }
  g.save(); g.translate(p.x, p.y - 7 - (p.z || 0)); g.fillStyle = COL.bone; g.strokeStyle = COL.ink; g.lineWidth = 3; g.beginPath(); g.arc(0, -13, 6.500, 0, 7); g.moveTo(-10, 14); g.quadraticCurveTo(-8, 8, -4, 5); g.quadraticCurveTo(-2, -2, -5.5, -5); g.lineTo(5.5, -5); g.quadraticCurveTo(2, -2, 4, 5); g.quadraticCurveTo(8, 8, 10, 14); g.closePath(); g.stroke(); g.fill();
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
