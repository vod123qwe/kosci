// The board: a small graph of face-down fields, a candle and Death's own pawn. Pure logic.
import { rnd, ri, pick, shuffle, has, night } from './rules.js';
export const ROWS = [1, 3, 4, 3, 1, 3, 4, 3, 1];
export const FIELD = {
  start: 'Początek', walka: 'Walka', elita: 'Groźny wróg', zdarzenie: 'Zdarzenie', klucz: 'Przesmyk', ogien: 'Ognisko', kram: 'Baba z kośćmi', grob: 'Grób', boss: 'Pan planszy', popiol: 'Popiół',
};
export const CARDS = {
  trup: { n: 'Dokłada trupa', d: 'Na jedno puste pole wraca wróg.' },
  zasyp: { n: 'Zasypuje drogę', d: 'Jedno pole, na którym cię jeszcze nie było, znika pod popiołem.' },
  stawka: { n: 'Podbija stawkę', d: 'Następna walka będzie trudniejsza, ale dostaniesz za nią dwa razy więcej oboli.' },
  dmucha: { n: 'Dmucha na świecę', d: 'Następna świeca będzie krótsza o 3 kroki.' },
  krok: { n: 'Nie czeka', d: 'Jej pionek idzie 2 pola dalej.' },
  nuda: { n: 'Nudzi się', d: 'Rzuca ci parę oboli ze stołu.' },
};
export function makeBoard(S, events) {
  const N = [], rows = []; let id = 0;
  ROWS.forEach((n, r) => { const row = []; for (let i = 0; i < n; i++) { const step = n === 1 ? 0 : .78 / (n - 1); row.push(id); N.push({ id: id++, r, x: n === 1 ? .5 : .11 + i * step + (rnd(S) - .5) * .06, y: r + (rnd(S) - .5) * (n === 1 ? 0 : .34), t: null, l: [], seen: false, done: false }); } rows.push(row); });
  const link = (a, b) => { if (!N[a].l.includes(b)) { N[a].l.push(b); N[b].l.push(a); } };
  for (let r = 0; r < rows.length - 1; r++) {
    const A = rows[r], B = rows[r + 1];
    if (A.length === 1) B.forEach(b => link(A[0], b)); else if (B.length === 1) A.forEach(a => link(a, B[0]));
    else { const [s, l] = A.length < B.length ? [A, B] : [B, A]; l.forEach((n, i) => { const c = [...s].sort((p, q) => Math.abs(N[p].x - N[n].x) - Math.abs(N[q].x - N[n].x)); link(c[0], n); if (rnd(S) < .35) link(c[1], n); }); }
  }
  for (const row of rows) for (let i = 0; i < row.length - 1; i++) if (rnd(S) < .3) link(row[i], row[i + 1]);
  N[0].t = 'start'; N[rows[4][0]].t = 'klucz'; N[N.length - 1].t = 'boss';
  const low = [...rows[1], ...rows[2], ...rows[3]], high = [...rows[5], ...rows[6], ...rows[7]];
  const d1 = shuffle(S, ['walka', 'walka', 'walka', 'walka', 'zdarzenie', 'zdarzenie', 'zdarzenie', 'grob', 'ogien', pick(S, ['kram', 'walka'])]);
  const d2 = shuffle(S, ['walka', 'walka', 'walka', 'elita', 'zdarzenie', 'zdarzenie', 'grob', 'ogien', 'ogien', 'kram']);
  // the first row never opens with a camp fire or a shop
  for (let i = 0; i < 3; i++) if (d1[i] === 'ogien' || d1[i] === 'kram') { const j = 3 + d1.slice(3).findIndex(x => x === 'walka' || x === 'zdarzenie'); [d1[i], d1[j]] = [d1[j], d1[i]]; }
  low.forEach((n, i) => N[n].t = d1[i]); high.forEach((n, i) => N[n].t = d2[i]);
  N[0].ev = 'start' + S.ch; N[rows[4][0]].ev = 'klucz' + S.ch;
  // three of the chapter's own events first, then the shared ones, then the rest of the chapter's
  const own = shuffle(S, events.filter(e => e.ch === S.ch && !e.fix && !S.usedEv.includes(e.id)));
  const pool = own.slice(0, 3).concat(shuffle(S, events.filter(e => e.ch === 0 && !S.usedEv.includes(e.id))), own.slice(3));
  for (const n of shuffle(S, N.filter(n => n.t === 'zdarzenie'))) { const e = pool.shift(); if (e) n.ev = e.id; else n.t = 'walka'; }
  const max = wax(S);
  S.board = { N, pos: 0, prev: 0, k: null, candle: max, max, card: pick(S, ['trup', 'zasyp', 'nuda']), stake: 1, burns: 0 }; second(S);
  look(S); return S.board;
}
export const wax = S => 7 + (has(S, 'gromnica') ? 3 : 0) - (night(S) >= 3 ? 1 : 0);
// from the sixth night she makes two moves, and the second one is never a kind one
function second(S) { const B = S.board; if (night(S) >= 6) B.card2 = pick(S, Object.keys(CARDS).filter(k => k !== B.card && k !== 'nuda')); }
export const plan = S => [S.board.card, S.board.card2].filter(Boolean);
export const sight = S => 1 + (has(S, 'pioro') ? 1 : 0) + (S.flags.hanka ? 1 : 0);
export function dist(B, from) { const D = { [from]: 0 }, q = [from]; while (q.length) { const a = q.shift(); for (const b of B.N[a].l) if (D[b] == null && B.N[b].t !== 'popiol') { D[b] = D[a] + 1; q.push(b); } } return D; }
export function look(S) { const B = S.board, D = dist(B, B.pos), s = sight(S), fresh = []; for (const n of B.N) if (D[n.id] <= s && !n.seen) { n.seen = true; fresh.push(n.id); } return fresh; }
export const canStep = (S, id) => S.board.N[S.board.pos].l.includes(id) && S.board.N[id].t !== 'popiol';
export function step(S, id) { const B = S.board; B.prev = B.pos; B.pos = id; B.candle--; S.stats.steps++; return { fresh: look(S), burn: B.candle <= 0, met: B.k === id }; }
export function walkDeath(S, n) { const B = S.board, path = []; if (B.k == null) { B.k = 0; path.push(0); n--; if (B.pos === 0) return { path, caught: true }; } const D = dist(B, B.pos); while (n-- > 0 && B.k !== B.pos) { const nx = B.N[B.k].l.filter(x => D[x] != null).sort((a, b) => D[a] - D[b])[0]; if (nx == null) break; B.k = nx; path.push(nx); } return { path, caught: B.k === B.pos }; }
// Death's announced move. Returns what changed.
export function deathMove(S) {
  const B = S.board, c = B.card, out = { cards: plan(S), nodes: [], steps: 2 + (S.ch >= 4 ? 1 : 0) }; let cut = 0; B.burns++;
  for (const c of out.cards) {
    if (c === 'trup') { const l = B.N.filter(n => n.done && n.id !== B.pos && !['start', 'klucz', 'boss'].includes(n.t) && n.t !== 'popiol'); if (l.length) { const n = pick(S, l); n.t = 'walka'; n.done = false; n.seen = true; delete n.ids; out.nodes.push(n.id); } }
    if (c === 'zasyp') { const l = shuffle(S, B.N.filter(n => !n.done && n.id !== B.pos && !['start', 'klucz', 'boss'].includes(n.t) && n.t !== 'popiol' && !out.nodes.includes(n.id))); for (const n of l) { const was = n.t; n.t = 'popiol'; const D = dist(B, B.pos), ok = B.N.every(m => m.t === 'popiol' || D[m.id] != null); if (ok) { n.seen = true; out.nodes.push(n.id); break; } n.t = was; } }
    if (c === 'stawka') B.stake = 2; if (c === 'dmucha') cut = 3; if (c === 'krok') out.steps += 2;
    if (c === 'nuda') { out.ob = 6 + S.ch * 5; S.ob += out.ob; }
  }
  B.max = wax(S) - cut; B.candle = B.max;
  B.card = pick(S, Object.keys(CARDS).filter(k => k !== c && (k !== 'nuda' || rnd(S) < .5))); second(S);
  return out;
}
