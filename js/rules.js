// Pure game rules: no DOM, seeded randomness kept in the save, so node can simulate it.
import { BONES, SLOTS, GENERIC_TRAITS } from './data/bones.js';
import { ENEMIES, BASE, FIGHTS } from './data/enemies.js';
import { RELICS } from './data/relics.js';

export const rnd = S => { S.rng = (S.rng + 0x6D2B79F5) | 0; let t = S.rng; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const ri = (S, n) => Math.floor(rnd(S) * n);
export const pick = (S, a) => a[ri(S, a.length)];
export const shuffle = (S, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ri(S, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const has = (S, r) => S.relics.includes(r);
export const night = S => S.night || (S.hard ? 2 : 1); // S.hard: a save from before the six nights
export const plus = S => Math.ceil(S.ch / 2);
export const boneBy = (S, uid) => S.bones.find(b => b.uid === uid);
export const boneDef = b => BONES[b.id];
export const isOwn = b => BONES[b.id].tier === 0;
export const slotsOpen = S => 5 + (S.ch >= 3) + (S.ch >= 5);
export const ownLeft = S => S.bones.filter(isOwn).length;

export function makeBone(S, id, trait) {
  const d = BONES[id];
  const t = trait !== undefined ? trait : d.t || (d.gen && rnd(S) < .3 ? pick(S, GENERIC_TRAITS) : null);
  return { uid: S.uid++, id, t, f: d.f.map(x => x === '-' ? ['-', 0] : [x[0], +x.slice(1)]) };
}
export function newGame(seed = (Math.random() * 2 ** 31) | 0, nr = 1) {
  const S = { v: 1, rng: seed, uid: 1, ch: 1, hp: 44, max: 44, ob: 12, dlug: nr >= 5 ? 1 : 0, bones: [], body: [], relics: [], flags: {}, mem: [], caught: 0, night: nr, usedEv: [], stats: { wins: 0, broken: 0, best: 0, steps: 0, falls: 0, zaklad: 0 }, tips: {} };
  for (const id of ['wcz', 'wpr', 'wle', 'wze', 'wno']) { const b = makeBone(S, id); S.bones.push(b); S.body.push(b.uid); }
  return S;
}
// a bone left behind in the last game: the same signs and trait, but the pips have worn down to what this board can bear, plus one
const PIPS = [2, 2, 3, 4, 5, 7, 8];
export function unearth(S, l) {
  const v = l.f.filter(([s]) => s !== '-' && s !== 'c').map(f => f[1]), k = Math.min(1, PIPS[S.ch] / (v.reduce((a, x) => a + x, 0) / v.length || 1)), b = makeBone(S, l.id, l.t);
  b.f = l.f.map(([s, x]) => s === '-' ? ['-', 0] : [s, Math.max(1, Math.round(x * k)) + (s === 'c' ? 0 : 1)]); return b;
}
export const addBone = (S, b) => { S.bones.push(b); const n = slotsOpen(S); for (let i = 0; i < n; i++) if (S.body[i] == null) { S.body[i] = b.uid; break; } return b; };
export const dropBone = (S, uid) => { S.bones = S.bones.filter(b => b.uid !== uid); S.body = S.body.map(u => u === uid ? null : u); };
export const randomBone = (S, tier = S.ch) => { const t = Math.max(1, Math.min(6, tier)); return makeBone(S, pick(S, Object.keys(BONES).filter(k => BONES[k].gen && BONES[k].tier === t))); };
export const randomRelic = (S, kind = 'fant') => { const l = Object.keys(RELICS).filter(k => RELICS[k].k === kind && !has(S, k)); return l.length ? pick(S, l) : null; };
export const heal = (S, n) => { const b = S.hp; S.hp = Math.max(0, Math.min(S.max, Math.round(S.hp + n))); return S.hp - b; };

// ---- carving
export const carveAmt = S => plus(S) + (has(S, 'igla') ? 1 : 0);
export function carve(S, uid, i, sym) { const f = boneBy(S, uid).f[i]; if (sym) { f[1] = f[0] === '-' ? carveAmt(S) + 1 : f[1]; f[0] = sym; } else f[1] += carveAmt(S); }

// ---- fight
// an empty place in the skeleton takes the best bone from the bag on its own
const worth = b => b.f.reduce((a, [s, v]) => a + (s === 'c' ? -v : v), 0);
export function fillBody(S) { for (let i = 0; i < slotsOpen(S); i++) if (S.body[i] == null) { const b = S.bones.filter(b => !S.body.includes(b.uid)).sort((a, b) => worth(b) - worth(a))[0]; if (b) S.body[i] = b.uid; } }
const eBase = (S, kind) => BASE[kind][S.ch] * (S.night >= 2 ? 1.12 : S.hard ? 1.25 : 1);
export function startFight(S, ids, o = {}) {
  fillBody(S);
  const C = { en: [], dice: [], turn: 0, rr: 0, rrMax: 0, pguard: 0, pmor: 0, target: 0, wildTo: null, breakUid: null, skull: {}, next: { steal: 0, lock: 0, rr: 0 }, last: 0, over: null, loot: 0, kind: o.kind || 'n', stake: o.stake || 1 };
  for (const id of ids) {
    const d = ENEMIES[id], hp = Math.round(eBase(S, 'hp') * d.hp * (o.stake > 1 ? 1.3 : 1));
    C.en.push({ id, hp, max: hp, guard: 0, mor: has(S, 'lzy') ? Math.round(eBase(S, 'atk') * .8) : 0, str: 1, pi: d.boss ? 0 : ri(S, d.pat.length), life2: d.tr === 'dwaserca', cups: d.tr === 'kubki' ? (S.flags.kubki ? 2 : 3) : 0, mirror: 0, soft: false, sin: null, kd: [] });
  }
  for (const e of C.en) if (e.cups) e.guard = cupGuard(S, e);
  if (has(S, 'kreda')) C.kreda = plus(S) * 7;
  for (let i = 0; i < slotsOpen(S); i++) if (S.body[i] != null && boneBy(S, S.body[i])) C.dice.push({ uid: S.body[i], slot: SLOTS[i].k, face: 0, held: false, rerolled: 0, gone: false, locked: false, tie: false });
  beginTurn(S, C);
  return C;
}
const cupGuard = (S, e) => Math.round(e.cups * eBase(S, 'atk') * .5);
export const trait = e => ENEMIES[e.id].tr;
const alive = C => C.en.filter(e => e.hp > 0);
export const anyTrait = (C, t) => alive(C).some(e => trait(e) === t);

export function beginTurn(S, C) {
  C.turn++; C.pguard = C.turn === 1 && C.kreda ? C.kreda : 0; C.breakUid = null; C.wildTo = null; C.playing = false;
  for (const d of C.dice) {
    const b = boneBy(S, d.uid), keep = b.t === 'pamiec' && d.held && !d.gone && C.turn > 1;
    d.gone = d.locked = d.tie = false; d.rerolled = 0; d.held = keep; if (!keep) d.face = ri(S, 6);
  }
  const free = shuffle(S, C.dice.map((_, i) => i));
  for (let n = Math.min(C.next.steal, C.dice.length - 3); n > 0; n--) { const d = C.dice[free.pop()]; d.gone = true; d.held = false; }
  for (let n = Math.min(C.next.lock, free.length); n > 0; n--) C.dice[free.pop()].locked = true;
  if (anyTrait(C, 'nic') && free.length > 2) { const a = C.dice[free.pop()], b = C.dice[free.pop()]; a.tie = b.tie = true; a.held = b.held = false; }
  C.rrMax = Math.max(0, 2 + (has(S, 'b_rzut') ? 1 : 0) + (S.flags.przerzut ? 1 : 0) + (C.turn === 1 && has(S, 'sznur') ? 2 : 0) + (C.turn % 3 === 0 && has(S, 'zegarek') ? 2 : 0) - (anyTrait(C, 'zmora') ? 1 : 0) - C.next.rr);
  C.rr = C.rrMax; C.next = { steal: 0, lock: 0, rr: 0 };
  for (const e of alive(C)) {
    e.soft = trait(e) === 'miekki';
    if (trait(e) === 'grzech') e.sin = pick(S, ['o', 't', 'm', 'o', 'k'].filter(x => x !== e.sin));
    if (trait(e) === 'kostucha') { const p = e.hp / e.max, n = p > .66 ? 4 : p > .33 ? 5 : 6; e.kd = Array.from({ length: n }, () => pick(S, ['o', 'o', 'o', 't', 'k', 'c'])); e.cheat = -1; if (p <= .66 && C.turn % 2 === 0) { const i = e.kd.findIndex(x => x !== 'o'); if (i >= 0) { e.kd[i] = 'o'; e.cheat = i; } } }
  }
  for (const e of alive(C)) { e.plan = null; e.plan = intent(S, C, e); }
  if (!C.en[C.target] || C.en[C.target].hp <= 0) C.target = C.en.findIndex(e => e.hp > 0);
}
export const canRoll = (S, C, d) => !d.gone && !d.locked && !(boneBy(S, d.uid).t === 'uparta');
export function toggleHold(S, C, i) {
  const d = C.dice[i]; if (d.gone) return false; if (!canRoll(S, C, d)) return false;
  const v = !d.held; if (d.tie) C.dice.forEach(x => { if (x.tie) x.held = v; }); else d.held = v; return true;
}
export function reroll(S, C) {
  if (C.rr <= 0) return []; const out = [];
  C.dice.forEach((d, i) => { if (!d.held && canRoll(S, C, d)) { d.face = ri(S, 6); d.rerolled++; out.push(i); } });
  if (out.length) C.rr--; return out;
}
export function rawFace(S, C, i) {
  const d = C.dice[i]; if (!d || d.gone) return ['-', 0];
  const b = boneBy(S, d.uid); if (!b) return ['-', 0];
  if (C.skull[d.uid] === d.face) return ['c', plus(S) + 1];
  if (b.t === 'echo') { let j = i - 1; while (j >= 0 && C.dice[j].gone) j--; return j < 0 ? ['-', 0] : rawFace(S, C, j); }
  return b.f[d.face];
}
const GR = ['o', 't', 'k', 'm', 'c'];
// The dice of a list grouped by sign: pips, multiplier, bonuses, result.
function sums(S, L) {
  const G = {}; for (const s of GR) { const l = L.filter(x => x.s === s && !x.void); const n = l.reduce((a, x) => a + x.w, 0), sum = l.reduce((a, x) => a + x.v * x.w, 0); G[s] = { n, sum, mul: n, bon: [], pow: 0, ids: l.map(x => x.i) }; }
  const kinds = GR.filter(s => G[s].n > 0).length, rain = has(S, 'paciorki') && kinds >= 4 ? 1.5 : 1;
  for (const s of GR) { const g = G[s]; if (g.n === 2 && has(S, 'karta')) g.mul = 3; g.pow = g.sum * g.mul * rain; if (rain > 1) g.bon.push(rain); }
  if (G.o.n >= 4 && has(S, 'gwozdz')) { G.o.pow *= 1.25; G.o.bon.push(1.25); }
  G.dance = G.c.n >= (has(S, 'dzwonek') ? 2 : 3); if (G.dance && has(S, 'b_czaszka')) { G.c.pow *= 1.5; G.c.bon.push(1.5); }
  G.pain = G.dance ? 0 : Math.ceil(G.c.sum * (has(S, 'rozaniec') ? .5 : 1) * (has(S, 'b_czaszka') ? .5 : 1));
  for (const s of GR) G[s].pow = Math.round(G[s].pow); return G;
}
function tally(S, C, wild) {
  const p = plus(S), L = C.dice.map((d, i) => {
    const b = boneBy(S, d.uid); if (d.gone || !b) return null; let [s, v] = rawFace(S, C, i); const w0 = s === 'd' || (s === 'c' && b.t === 'cien');
    return { i, d, b, s: w0 ? wild : s, v, wild: w0, w: 1 + (b.t === 'blizniak') + (d.slot === 'serce') + (C.breakUid === d.uid ? 2 : 0) };
  }).filter(Boolean);
  const cnt = {}; for (const x of L) cnt[x.s] = (cnt[x.s] || 0) + 1;
  for (const x of L) {
    if (x.s === '-') continue; const { s, d, b } = x; let a = 0;
    if (s !== 'c') {
      if ((d.slot === 'prawa' && s === 'o') || (d.slot === 'lewa' && s === 't') || (d.slot === 'zebra' && s === 'k') || (d.slot === 'czaszka' && s === 'm') || (d.slot === 'nogi' && d.rerolled) || d.slot === 'kregoslup') a += p;
      if ((s === 'o' && has(S, 'b_ostrze')) || (s === 't' && has(S, 'b_garda')) || (s === 'k' && has(S, 'b_krew')) || (s === 'm' && has(S, 'b_mor'))) a += p;
      if (has(S, 'warkocz') && isOwn(b)) a += p;
      if ((b.t === 'przekorna' && d.rerolled) || (b.t === 'cierpliwa' && !d.rerolled)) a += 1 + p;
      if (b.t === 'stadna') a += Math.ceil((cnt[s] - 1) / 2);
    }
    x.v += a; if (b.t === 'samotna' && cnt[s] === 1 && s !== 'c') x.v *= 3;
  }
  if (anyTrait(C, 'pech')) { const b = L.filter(x => x.s !== '-' && x.s !== 'c' && x.d.uid !== C.breakUid).sort((a, b) => b.v - a.v)[0]; if (b) { b.void = true; b.v = 0; b.w = 0; } }
  const G = sums(S, L);
  G.extra = (has(S, 'ziemia') ? L.filter(x => x.s === '-').length * p * 3 : 0) + (has(S, 'klebek') ? C.rr * p * 3 : 0);
  G.drain = L.filter(x => x.b.t === 'krwiopijca' && x.s !== '-' && x.s !== 'c' && !x.void).length * 2;
  G.list = L; G.wild = wild; G.hasWild = L.some(x => x.wild); return G;
}
export function calc(S, C) {
  if (C.wildTo) return tally(S, C, C.wildTo);
  let best = null; for (const s of ['o', 'm', 't', 'k']) { const g = tally(S, C, s), val = g.o.pow + g.m.pow * .95 + g.t.pow * .8 + g.k.pow * (S.hp < S.max * .5 ? .9 : .3); if (!best || val > best.val + .01) best = { g, val }; if (!g.hasWild) break; }
  return best.g;
}
// The part of the play that is already held. The dice on the table still count when you play.
export const heldPart = (S, T) => sums(S, T.list.filter(x => x.d.held));

// ---- enemy intents
const atkOf = (S, e, m) => Math.max(1, Math.round(eBase(S, 'atk') * m * e.str * (trait(e) === 'furia' && e.hp < e.max / 2 ? 1.5 : 1)));
// What the enemy announces at the start of the turn is what it does, whatever you play in between. (Kostucha: her dice are on the table, so it is read live.)
export function intent(S, C, e) {
  if (e.plan && trait(e) !== 'kostucha') return e.plan;
  const d = ENEMIES[e.id]; let mv = d.pat[e.pi % d.pat.length]; mv = Array.isArray(mv) ? mv : [mv];
  return mv.map(m => {
    if (m === 'w') return { k: 'w' };
    if (m === 'lustro') return { k: 'a', v: Math.max(atkOf(S, e, .6), Math.min(atkOf(S, e, 2), Math.round(e.mirror * .4))), n: 1 };
    if (m === 'gra') {
      const c = s => e.kd.filter(x => x === s).length, v = 4 + (night(S) >= 2 ? 1 : 0), o = [];
      if (c('o')) o.push({ k: 'a', v: c('o') * c('o') * v, n: 1 }); if (c('t')) o.push({ k: 'b', v: c('t') * c('t') * v * 3 }); if (c('k')) o.push({ k: 'h', v: c('k') * c('k') * v * 2 });
      if (c('c') >= 3) o.push({ k: 'm', v: Math.round(c('c') * v * (has(S, 'b_mor') ? 1 : 2)) }); return o.length ? o : [{ k: 'w' }];
    }
    const [, k, a, n] = m.match(/^([a-z])([\d.]+)(?:x(\d))?$/), v = +a;
    if (k === 'a') return { k, v: atkOf(S, e, v), n: +(n || 1) };
    if (k === 'b') return { k, v: Math.round(eBase(S, 'atk') * v * 1.5) };
    if (k === 'm') return { k, v: Math.max(1, Math.round(eBase(S, 'atk') * v * (has(S, 'b_mor') ? .5 : 1))) };
    if (k === 'h') return { k, v: Math.round(e.max * v) };
    return { k, v };
  }).flat();
}
export const incoming = (S, C) => alive(C).reduce((a, e) => a + intent(S, C, e).filter(m => m.k === 'a').reduce((x, m) => x + m.v * m.n, 0), 0);

// Resolves a play. Returns the list of things that happened, in order, for the screen to animate.
export function play(S, C) {
  const G = calc(S, C), ev = [], push = (e, o = {}) => ev.push({ e, hp: S.hp, ...o });
  const hurt = (v, why) => { S.hp -= v; if (S.hp <= 0 && has(S, 'zab') && !S.flags.zabUsed) { S.hp = 1; S.flags.zabUsed = true; push('zab'); } if (S.hp < 0) S.hp = 0; push('hurt', { v, why }); return S.hp <= 0; };
  const kill = (e, i) => {
    e.hp = 0; e.mor = 0; e.guard = 0;
    if (e.life2) { e.life2 = false; e.hp = Math.round(e.max * .5); push('rise', { i, ehp: e.hp }); return; }
    const ob = Math.max(1, Math.round([0, 6, 8, 10, 13, 16, 20][S.ch] * Math.pow(ENEMIES[e.id].hp, .8) * (has(S, 'moneta') ? 1.5 : 1) * C.stake)); C.loot += ob; push('die', { i, ob });
    if (has(S, 'sierp')) { const h = heal(S, S.max * .06); if (h) push('heal', { v: h }); }
  };
  const strike = (e, i, dmg, kind) => {
    if (e.hp <= 0) return dmg; let d = dmg;
    if (kind === 'o') { if (e.soft) { d = Math.round(d / 2); e.soft = false; } if (trait(e) === 'zbroja' && d < e.max * .1) { push('ehit', { i, v: 0, ehp: e.hp, eg: e.guard, block: d, kind }); return 0; } }
    const bl = kind === 'o' ? Math.min(e.guard, d) : 0; e.guard -= bl; d -= bl; const real = Math.min(e.hp, d); e.hp -= real; if (kind === 'o') e.mirror = real;
    push('ehit', { i, v: real, ehp: e.hp, eg: e.guard, block: bl, kind, em: e.mor });
    if (e.hp <= 0 || (kind === 'o' && real > 0 && has(S, 'kaptur') && e.hp < e.max / 7)) kill(e, i);
    return d - real;
  };
  C.playing = true; C.last = G.o.pow; S.stats.best = Math.max(S.stats.best, G.o.pow, G.dance ? G.c.pow : 0, G.m.pow);
  push('play', { G });
  if (G.pain && hurt(G.pain, 'c')) return fin();
  if (G.drain) { const v = Math.min(G.drain, S.hp - 1); if (v > 0) hurt(v, 'krew'); }
  if (G.k.pow) { const h = heal(S, G.k.pow); push('heal', { v: h }); for (const [i, e] of C.en.entries()) if (e.hp > 0 && trait(e) === 'chusta') { e.hp = Math.min(e.max, e.hp + h); if (h) push('eheal', { i, v: h, ehp: e.hp }); } }
  if (G.t.pow + G.extra) { C.pguard += G.t.pow + G.extra; push('guard', { v: G.t.pow + G.extra, g: C.pguard }); }
  if (Math.max(G.o.n, G.t.n, G.k.n, G.m.n) >= 4) C.en.forEach((e, i) => { if (e.cups > 0) { e.cups--; push('cup', { i, v: e.cups }); } });
  if (G.dance) { push('dance', { v: G.c.pow }); C.en.forEach((e, i) => { if (e.hp > 0) strike(e, i, G.c.pow, 'c'); }); }
  if (G.m.pow) { let i = C.en[C.target]?.hp > 0 ? C.target : C.en.findIndex(e => e.hp > 0); if (i >= 0) { const e = C.en[i]; e.mor += G.m.pow; push('mor', { i, v: G.m.pow, em: e.mor }); } }
  if (G.o.pow) {
    let left = G.o.pow, order = [C.target, ...C.en.keys()].filter((x, k, a) => a.indexOf(x) === k); const spikes = anyTrait(C, 'kolce');
    for (const i of order) { const e = C.en[i]; if (left > 0 && e && e.hp > 0) left = strike(e, i, left, 'o'); }
    for (const x of G.list) if (x.b.t === 'zlodziej' && x.s === 'o' && !x.void) { const v = Math.min(x.v, 8 + S.ch * 6 - (C.stolen || 0)); if (v > 0) { C.stolen = (C.stolen || 0) + v; S.ob += v; push('coin', { v }); } }
    if (spikes && hurt(Math.max(1, Math.round(eBase(S, 'atk') * .09)) * G.o.ids.length, 'kolce')) return fin();
  }
  for (const e of C.en) if (e.hp > 0 && trait(e) === 'grzech') { const n = G.list.filter(x => x.s === e.sin).length; if (n) { e.str += n * .05; push('sin', { i: C.en.indexOf(e), v: n }); } }
  if (C.breakUid != null) { const uid = C.breakUid, own = isOwn(boneBy(S, uid)); dropBone(S, uid); C.dice = C.dice.filter(d => d.uid !== uid); S.stats.broken++; C.breakUid = null; push('broke', { uid, own }); }
  if (!alive(C).length) return fin();
  // enemy phase
  push('etur');
  for (const [i, e] of C.en.entries()) {
    if (e.hp <= 0) continue;
    if (e.mor > 0) { const m = e.mor; strike(e, i, m, 'm'); if (e.hp > 0 && e.mor) e.mor = has(S, 'piolun') ? Math.floor(m * 2 / 3) : Math.floor(m / 2); push('etick', { i, em: e.mor }); if (e.hp <= 0) continue; }
    const mv = intent(S, C, e); if (trait(e) !== 'kora') e.guard = 0;
    for (const m of mv) {
      if (m.k === 'a') for (let h = 0; h < m.n; h++) {
        const bl = Math.min(C.pguard, m.v), d = m.v - bl; C.pguard -= bl; push('eatk', { i, v: d, block: bl, g: C.pguard });
        if (d > 0) {
          if (trait(e) === 'obol') { const o = Math.min(S.ob, 2); if (o) { S.ob -= o; push('coin', { v: -o }); } }
          if (hurt(d, 'atk')) return fin();
          if (trait(e) === 'pije') { e.hp = Math.min(e.max, e.hp + d); push('eheal', { i, v: d, ehp: e.hp }); }
        }
      }
      else if (m.k === 'b') { e.guard += m.v; push('eguard', { i, v: m.v, eg: e.guard }); }
      else if (m.k === 'm') { C.pmor += m.v; push('pmor', { i, v: m.v, pm: C.pmor }); }
      else if (m.k === 'h') { const h = Math.min(e.max - e.hp, m.v); e.hp += h; push('eheal', { i, v: h, ehp: e.hp }); }
      else if (m.k === 's') { C.next.steal += m.v; push('esteal', { i, v: m.v }); }
      else if (m.k === 'l') { C.next.lock += m.v; push('elock', { i, v: m.v }); }
      else if (m.k === 'r') { C.next.rr += m.v; push('err', { i, v: m.v }); }
      else if (m.k === 'u') { e.str += m.v; push('eup', { i }); }
      else if (m.k === 'c') { const l = C.dice.filter(d => C.skull[d.uid] == null); if (l.length) { const d = pick(S, l), b = boneBy(S, d.uid), fs = b.f.map((f, k) => [f[0], k]).filter(f => f[0] !== 'c'); if (fs.length) C.skull[d.uid] = pick(S, fs)[1]; } push('eskull', { i }); }
      else push('ewait', { i });
    }
    if (trait(e) === 'kora') { e.guard += Math.round(eBase(S, 'atk') * .8); push('eguard', { i, v: 0, eg: e.guard }); }
    if (e.cups > 0) { e.guard += cupGuard(S, e); push('eguard', { i, v: 0, eg: e.guard }); }
    e.pi++;
  }
  if (C.pmor > 0) { const m = C.pmor; C.pmor = Math.floor(m / 2); push('ptick', { pm: C.pmor }); if (hurt(m, 'mor')) return fin(); }
  if (!alive(C).length) return fin();
  return ev;
  function fin() {
    C.over = S.hp <= 0 ? 'lose' : alive(C).length ? null : 'win';
    if (C.over === 'win') { S.ob += C.loot; S.stats.wins++; for (const b of S.bones) if (b.t === 'rosnaca') { const l = b.f.filter(f => f[0] !== '-' && f[0] !== 'c'); if (l.length) pick(S, l)[1]++; } }
    push(C.over || 'none'); return ev;
  }
}

// Plays the turn on a copy: exactly how much life everyone has after it.
export function peek(S0, C0) {
  const { S, C } = JSON.parse(JSON.stringify({ S: { ...S0, board: null, fight: null, q: null }, C: C0 })), ev = play(S, C), en = C0.en.map(e => e.hp);
  for (const x of ev) if (x.e === 'ehit') en[x.i] = Math.min(en[x.i], x.ehp); else if (x.e === 'die' || x.e === 'rise') en[x.i] = 0;
  return { hp: S.hp, over: C.over, en };
}

// ---- rewards, defeat, shop
export function rewards(S, C) {
  const o = [], last = C.en[ri(S, C.en.length)].id; const own = BONES[last] && !(S.flags['got_' + last] >= 2) ? makeBone(S, last) : randomBone(S, S.ch);
  o.push({ bone: own }); o.push({ bone: randomBone(S, C.kind === 'n' ? S.ch : S.ch + 1) });
  if (C.kind === 'n') o.push({ ob: Math.round((8 + S.ch * 4) * C.stake) });
  else { const r = randomRelic(S), q = randomRelic(S); if (r) o.push({ relic: r }); if (C.kind === 'b' && q && q !== r) o.push({ relic: q }); }
  return o;
}
const dear = (S, v) => night(S) >= 4 ? Math.round(v * 4 / 3) : v;
export const priceBone = (S, b) => dear(S, 10 + BONES[b.id].tier * 11 + (b.t ? 6 : 0));
export const sellBone = (S, b) => isOwn(b) ? 18 + S.ch * 12 : 3 + BONES[b.id].tier * 4;
export const priceRelic = S => dear(S, 28 + S.ch * 11);
export const priceHeal = S => dear(S, 8 + S.ch * 4);
export const priceCarve = S => dear(S, 10 + S.ch * 6);
export function makeShop(S) { const r = shuffle(S, Object.keys(RELICS).filter(k => RELICS[k].k === 'fant' && !has(S, k))).slice(0, 2); return { bones: [randomBone(S), randomBone(S), randomBone(S, S.ch + 1)], relics: r, heal: 1, carve: 2 }; }
export const fightFor = (S, kind) => { const F = FIGHTS[S.ch]; if (kind === 'b') return F.b; if (kind === 'e') return F.e; let l = F.n; if (!S.flags['f' + S.ch]) l = l.filter(x => x.length === 1 || S.ch > 1 && x.length < 3); let s = pick(S, l); for (let i = 0; i < 4 && s.join() === S.flags.lastF; i++) s = pick(S, F.n); S.flags.lastF = s.join(); S.flags['f' + S.ch] = 1; return s; };
