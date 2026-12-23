// Screens and flow. The whole state lives in S (saved after every step), the current screen in S.cur, what comes next in S.q.
import { NIGHTS } from './data/nights.js';
import * as R from './rules.js';
import * as B from './board.js';
import { BONES, SLOTS, TRAITS, SYM } from './data/bones.js';
import { ENEMIES, ETRAITS } from './data/enemies.js';
import { RELICS } from './data/relics.js';
import { CHAPTERS, INTRO, MEMORY, MEM_AFTER, EVENTS, eventBy, BARKS, FALL, FINAL, ENDINGS, CHRONICLE } from './data/story.js';
import { svg, path2d } from './icons.js';
import * as G from './stage.js';
import { st, art, tween, wait, ease, shake, flash, burst, slash, COL } from './stage.js';

const ui = document.getElementById('ui'), over = document.getElementById('over'), wipe = document.getElementById('wipe');
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('kosci.' + k)) ?? d; } catch { return d; } }, store = (k, v) => { try { localStorage.setItem('kosci.' + k, JSON.stringify(v)); } catch {} };
let S = null, C = null, busy = false; const meta = Object.assign({ ends: [], runs: 0, big: false, vib: true }, load('meta', {}));
const save = () => { if (S && !S.tut) { S.fight = C; store('save', S); } };
const vib = p => { if (meta.vib && navigator.vibrate) try { navigator.vibrate(p); } catch {} };
document.body.classList.toggle('big', meta.big);
const setMeta = o => { Object.assign(meta, o); store('meta', meta); document.body.classList.toggle('big', meta.big); };

// ---- small helpers
const h = (tag, cls, html, on) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (on) e.onclick = on; if (tag === 'button') e.type = 'button'; return e; };
const add = (p, ...c) => { p.append(...c.filter(Boolean)); return p; };
const pl = (n, a, b, c) => n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c;
const obole = n => `${n} ${pl(Math.abs(n), 'obol', 'obole', 'oboli')}`;
const paras = t => t.split('\n\n').map((x, i) => `<p class="rise" style="--i:${i + 1}">${x}</p>`).join('');
const pic = id => { const i = art(id); return `<div class="pic" style="background-image:url(assets/art/${id}.webp)"></div>`; };
const lastBark = {}; const bark = k => { const l = BARKS[k]; let i = Math.floor(Math.random() * l.length); if (l.length > 1 && i === lastBark[k]) i = (i + 1) % l.length; lastBark[k] = i; return l[i]; };
const face = ([s, v], tag = 'span', cls = '') => `<${tag} class="face ${s === '-' ? 'n' : s} ${cls}">${svg(s)}${v ? `<b>${v}</b>` : ''}</${tag}>`;
const facesOf = b => `<div class="faces ${R.isOwn(b) ? 'own' : ''}">${b.f.map(f => face(f)).join('')}</div>`;
const dom = b => { const t = {}; for (const [s, v] of b.f) if (s !== '-') t[s] = (t[s] || 0) + v; const k = Object.keys(t).sort((a, c) => t[c] - t[a])[0]; return k ? [k, t[k]] : ['bone', 0]; };
const where = b => { const i = S.body.indexOf(b.uid); return i >= 0 ? SLOTS[i].n : ''; };
const boneHTML = (b, extra = '') => `<div class="hd"><b>${BONES[b.id].n}</b>${where(b) ? `<span class="where">${where(b)}</span>` : ''}${extra}</div>${facesOf(b)}${b.t ? `<div class="tr"><b>${TRAITS[b.t].n}.</b> ${TRAITS[b.t].d}</div>` : ''}`;
const slotTxt = k => ({ czaszka: 'mór', prawa: 'ostrze', lewa: 'garda', zebra: 'krew' }[k] ? `${{ czaszka: 'mór', prawa: 'ostrze', lewa: 'garda', zebra: 'krew' }[k]} +${R.plus(S)}` : { nogi: `+${R.plus(S)} po przerzucie`, kregoslup: `każdy znak +${R.plus(S)}`, serce: 'kość liczy się za dwie' }[k]);

// ---- router
const SCR = {}; let going = false;
async function go(scr, data = {}, soft) {
  if (going) return; going = true; if (S) { S.cur = { scr, data }; save(); }
  if (!soft) { wipe.className = 'in'; await new Promise(r => setTimeout(r, G.calm ? 10 : 210)); }
  ui.replaceChildren(); over.replaceChildren(); st.under = st.over = st.onresize = null; tap = null; st.dice = []; st.en = []; G.setMode('none');
  going = busy = false; SCR[scr](data); if (!soft) { void wipe.offsetWidth; wipe.className = 'out'; }
}
const push = (scr, data = {}) => S.q.push({ scr, data });
const pushFront = (scr, data = {}) => S.q.unshift({ scr, data });
function next() { if (S.dlug >= 7 && !S.over) { S.q = []; return go('ending', { id: 'pionek' }); } const n = S.q.shift(); n ? go(n.scr, n.data) : go('board'); }
const node = () => S.board.N[S.board.pos];

function page({ a, kick, title, text, cls = '', opts = [], body, foot }) {
  const p = h('div', 'page ' + cls, (a ? pic(a) : '') + '<div class="in"></div>'), q = p.lastChild;
  if (kick) q.append(h('div', 'kick rise', kick)); if (title) q.append(h('h1', 'rise', title)); if (text) q.insertAdjacentHTML('beforeend', paras(text));
  if (body) add(q, ...[].concat(body)); q.append(h('div', 'grow'));
  const box = h('div', 'rise'); box.style.setProperty('--i', (text || '').split('\n\n').length + 1); let used = false;
  for (const o of opts.filter(Boolean)) { const b = h('button', 'opt', `${svg(o.ic || 'bone')}<span class="b">${o.t}${o.s ? `<span class="s">${o.s}</span>` : ''}</span>${o.p ? `<span class="p">${o.p}</span>` : ''}`, () => { if (used && !o.stay) return; used = true; vib(8); o.on(); }); b.disabled = !!o.off; box.append(b); }
  if (opts.length) q.append(box); if (foot) add(q, ...[].concat(foot)); ui.append(p); if (S && !cls.includes('nomenu')) ui.append(menuBtn()); return p;
}
const go1 = (t, on, cls = '') => h('button', 'go rise ' + cls, t, once(on));
const once = f => { let u = false; return () => { if (u) return; u = true; vib(8); f(); }; };

// ---- title
let offline = false; const OFF = ['Zapisuję grę w telefonie…', 'Zapisana. Działa bez internetu.'];
SCR.title = () => {
  const sv = load('save', null), ok = sv && sv.cur && !sv.over; S = null; C = null;
  const p = page({ a: 'kostucha', cls: 'title nomenu' }), q = p.querySelector('.in'); q.append(h('h1', 'rise', 'Kości'), h('p', 'sub rise', 'Grasz z Kostuchą o życie. Zamiast kostek masz własne kości.'));
  const start = () => fresh(1); if (ok) q.append(go1(`Graj dalej: ${CHAPTERS[sv.ch].n}`, () => resume(sv), 'red'));
  const more = nightsOpen() > 1, first = more ? () => go('nights') : start; // with a harder night open, a new game starts from the choice of the night
  q.append(ok ? h('button', 'lnk rise', 'Nowa gra', more ? first : () => askNew(start)) : go1('Usiądź do stołu', first, 'red')); if (!more) q.append(h('button', 'lnk rise', 'Trudniejsze noce', () => go('nights')));
  q.append(h('button', 'lnk rise', 'Samouczek', () => startTut({ title: true })));
  q.append(h('button', 'lnk rise', `Zasady${meta.ends.length ? `, zakończenia ${meta.ends.length} z 5` : ''}`, rules)); if ('serviceWorker' in navigator && !/[?&]nosw/.test(location.search)) { const e = h('div', 'off rise', OFF[+offline]); e.id = 'off'; q.append(e); }
};
const askNew = on => ask('Nowa gra?', 'Zapisana kampania zniknie na zawsze.', 'Zacznij od nowa', on);
const nightsOpen = () => Math.max(meta.night || 1, meta.ends.some(x => x !== 'pionek') ? 2 : 1); // one more than the hardest night won, so 7 means all six
SCR.nights = () => {
  const sv = load('save', null), ok = sv && sv.cur && !sv.over, open = nightsOpen(), box = h('div', 'nights rise'); box.style.setProperty('--i', 2);
  NIGHTS.forEach((x, i) => { if (!i) return; const b = h('button', 'opt' + (i > open ? ' shut' : ''), `${svg(i < open ? 'start' : i === open ? 'candle' : 'l')}<span class="b">${x.n}<span class="s">${x.d}</span></span>${i < open ? '<span class="p">wygrana</span>' : ''}`, () => { if (i > open) return sheet(x.n, `<p>„${x.k}”</p><p>Otworzy się, gdy wygrasz całą grę w ${NIGHTS[i - 1].n.toLowerCase().replace('a noc', 'ą noc')}.</p>`); vib(8); ok ? askNew(() => fresh(i)) : fresh(i); }); box.append(b); });
  page({ a: 'kostucha_smile', title: 'Noce', text: 'Każda noc to cała gra od nowa. Dokłada jedną zasadę do wszystkich poprzednich.', cls: 'short nomenu', body: box, foot: h('button', 'lnk rise', 'Wróć', once(() => go('title'))) });
};
const nightNote = () => { const n = R.night(S); return n < 2 ? '' : `<p><b>${NIGHTS[n].n}.</b> ${NIGHTS.slice(2, n + 1).map(x => x.d).join(' ')}</p>`; };
function fresh(nr) { S = R.newGame(undefined, nr || 1); S.q = []; C = null; go('intro', { i: 0 }); }
function resume(sv) { S = sv; S.q ||= []; C = sv.fight || null; go(S.cur.scr, S.cur.data); }
SCR.intro = ({ i }) => { const x = INTRO[i]; page({ a: x.a, text: x.t, cls: 'nomenu', foot: go1(i < INTRO.length - 1 ? 'Dalej' : 'Zagrajmy', () => i < INTRO.length - 1 ? go('intro', { i: i + 1 }) : meta.tut ? chapter(1) : startTut({ night: R.night(S) }), i === INTRO.length - 1 ? 'red' : '') }); };

function chapter(ch) {
  S.ch = ch; R.fillBody(S); delete S.flags.zabUsed; B.makeBoard(S, EVENTS); node().done = true; S.q = []; S.q.push({ scr: 'event', data: { id: 'start' + ch } }); S.cur = { scr: 'chapter', data: {} }; C = null; save(); store('snap', S); go('chapter');
}
SCR.chapter = () => { const c = CHAPTERS[S.ch], extra = S.ch === 3 ? 'Od teraz możesz nosić szóstą kość, w kręgosłupie.' : S.ch === 5 ? 'Od teraz możesz nosić siódmą kość, w sercu. Ta kość liczy się za dwie.' : ''; page({ a: 'bg' + S.ch, kick: c.s + (R.night(S) > 1 ? `, ${NIGHTS[R.night(S)].n.toLowerCase()}` : ''), title: c.n, text: `„${c.k}”` + (extra ? `\n\n${extra}` : ''), foot: go1('Połóż pionek', next) }); };

// ---- effects
function fx(e = {}) {
  const out = [], g = (ic, t, bad, b) => out.push({ ic, t, bad, b });
  if (e.mine) { const b = R.addBone(S, R.unearth(S, meta.bone)); S.flags.dug = 1; g('bone', BONES[b.id].n, false, b.uid); }
  if (e.max) { S.max = Math.max(10, S.max + e.max); if (e.max > 0) S.hp += e.max; S.hp = Math.min(S.hp, S.max); g('heart', `${e.max > 0 ? '+' : ''}${e.max} do największego życia`, e.max < 0); }
  const hp = (e.hp ? Math.round(e.hp * S.max) : 0) + (e.hpn || 0); if (hp) { const b = S.hp; S.hp = Math.max(1, Math.min(S.max, S.hp + hp)); const d = S.hp - b; if (d) g('heart', `${d > 0 ? '+' : '−'}${Math.abs(d)} życia`, d < 0); }
  if (e.ob) { const b = S.ob; S.ob = Math.max(0, S.ob + e.ob); if (S.ob - b) g('coin', `${S.ob > b ? '+' : '−'}${obole(Math.abs(S.ob - b))}`, S.ob < b); }
  if (e.dlug) { const b = S.dlug; S.dlug = Math.max(0, S.dlug + e.dlug); if (S.dlug !== b) g('dlug', S.dlug > b ? 'Dług rośnie' : 'Dług maleje', S.dlug > b); }
  if (e.bone) { const b = R.addBone(S, e.bone === 'random' ? R.randomBone(S) : e.bone === 'random+' ? R.randomBone(S, S.ch + 1) : R.makeBone(S, e.bone)); g('bone', BONES[b.id].n, false, b.uid); }
  if (e.relic) { const r = e.relic === 'random' ? R.randomRelic(S) : R.has(S, e.relic) ? R.randomRelic(S) : e.relic; if (r) { S.relics.push(r); g('dice', `${RELICS[r].n}: ${RELICS[r].d}`); } }
  if (e.skull > 0) for (let n = e.skull; n--;) { const l = S.bones.filter(b => S.body.includes(b.uid) && b.f.some(f => f[0] !== 'c' && f[0] !== '-')); if (l.length) { const b = R.pick(S, l), f = R.pick(S, b.f.filter(f => f[0] !== 'c' && f[0] !== '-')); f[0] = 'c'; g('c', `Czaszka na: ${BONES[b.id].n}`, true, b.uid); } }
  if (e.skull < 0) for (let n = -e.skull; n--;) { const l = S.bones.filter(b => b.f.some(f => f[0] === 'c')); if (l.length) { const b = R.pick(S, l), f = b.f.find(f => f[0] === 'c'); f[0] = '-'; f[1] = 0; g('bone', `Czaszka zeszła z: ${BONES[b.id].n}`, false, b.uid); } }
  if (e.flag) S.flags[e.flag] = true; if (e.hanka != null) { S.flags.hanka = !!e.hanka; B.look(S); }
  if (e.candle) { S.board.candle = Math.max(1, S.board.candle + e.candle); S.board.max = Math.max(S.board.max, S.board.candle); g('candle', e.candle > 0 ? 'Świeca rośnie' : 'Świeca maleje', e.candle < 0); }
  if (e.reveal) { S.board.N.forEach(n => n.seen = true); g('q', 'Widzisz całą planszę'); } if (e.away) { S.board.k = null; g('boss', 'Kostucha gubi twój ślad'); }
  if (e.fight) pushFront('fight', { ids: e.fight === 'n' ? R.fightFor(S, 'n') : e.fight, kind: 'n' });
  if (e.carve) pushFront('carve', { n: e.carve }); if (e.lose) pushFront('give', { why: 'ev' }); return out;
}
const gains = l => { if (!l.length) return null; const d = h('div', 'gain rise'); d.style.setProperty('--i', 3); for (const x of l) d.append(x.b ? h('button', x.bad ? 'bad' : '', svg(x.ic) + x.t, () => { const b = R.boneBy(S, x.b); if (b) boneSheet(b); }) : h('span', x.bad ? 'bad' : '', svg(x.ic) + `<span>${x.t}</span>`)); return d; };

// ---- events
const GRAVE = () => mine() ? { n: 'Znajomy grób', a: 'ev_grob', t: 'Krzyż z dwóch patyków, związany twoim węzłem. To tu leży kość, którą zostawiasz sobie na później.', o: [{ t: 'Wykop swoją kość', s: BONES[meta.bone.id].n, eff: { mine: 1 }, out: 'Jest. Ziemia trochę ją zjadła, ale to dalej ta sama kość. Poznaje cię pierwsza.' }, ...DIG().o.filter(x => !x.eff.bone)] } : DIG();
const mine = () => meta.bone && BONES[meta.bone.id] && !S.flags.dug;
const DIG = () => ({ n: 'Grób', a: 'ev_grob', t: ['Świeża ziemia i stara łopata. Ktoś zaczął kopać i nie skończył.', 'Krzyż bez nazwiska. Ziemia pod nim lekko się rusza.', 'Dół jest już wykopany. Leży w nim trochę czyichś rzeczy.'][S.ch % 3], o: [{ t: 'Kop głęboko', eff: { relic: 'random', hp: -.12 }, out: 'Kopiesz aż do wieka i zdzierasz sobie ręce. W trumnie leży coś cennego.' }, { t: 'Kop płytko', eff: { bone: 'random+' }, out: 'Kość leży tuż pod ziemią. Prawie nie trzeba kopać.' }, { t: 'Połóż obole i idź', need: { ob: 6 }, eff: { ob: -6, hp: .3, dlug: S.dlug > 3 ? -1 : 0 }, out: 'Ziemia się uspokaja. Ty też odpoczywasz.' }] });
SCR.event = ({ id, done }) => {
  const e = id === 'grob' ? GRAVE() : eventBy(id); if (!e) return next(); if (!S.usedEv.includes(id) && id !== 'grob') S.usedEv.push(id);
  const alt = e.alt && !S.flags[e.alt.flag];
  page({ a: e.a, title: e.n, text: alt ? e.alt.t : e.t, opts: e.o.filter(o => !(o.need?.flag && !S.flags[o.need.flag]) && !(o.need?.noflag && S.flags[o.need.noflag])).map(o => ({
    t: o.t, ic: o.test ? 'dice' : o.need?.ob ? 'coin' : o.eff?.lose || o.eff?.mine ? 'bone' : 'start', off: o.need?.ob > S.ob || (o.eff?.lose && S.bones.length <= 3), s: o.test ? `Próba: ${o.test.n} × ${SYM[o.test.s].n}` : o.need?.ob ? obole(o.need.ob) : o.eff?.lose ? 'Oddasz wybraną kość' : o.s || '',
    on: () => { const i = e.o.indexOf(o); if (o.test) return go('test', { id, i }); const l = fx(o.eff); go('out', { a: e.a, t: o.out, l }); } })) });
};
SCR.out = ({ a, t, l }) => page({ a, text: t, body: gains(l), foot: go1('Dalej', next) });

// ---- board
let tap = null; G.canvas.addEventListener('pointerdown', e => tap?.down?.(pt(e), e)); G.canvas.addEventListener('pointerup', e => tap?.up?.(pt(e), e)); G.canvas.addEventListener('pointercancel', () => tap?.cancel?.());
const pt = e => { const r = G.canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
const inset = () => { const s = getComputedStyle(document.documentElement); const p = h('div'); p.style.cssText = 'position:absolute;visibility:hidden;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)'; document.body.append(p); const c = getComputedStyle(p), r = { t: parseFloat(c.paddingTop) || 0, b: parseFloat(c.paddingBottom) || 0 }; p.remove(); return r; };
function boardView() {
  const b = S.board, I = inset(), low = st.H < 720, top = I.t + (low ? 88 : 104), bot = st.H - (low ? 142 : 158) - I.b, dy = (bot - top) / (B.ROWS.length - 1), old = st.board;
  st.board = { z: Math.max(.68, Math.min(1, dy / 62)), bg: 'bg' + S.ch, pos: b.pos, trail: b.trail || [], light: b.candle / b.max, can: b.N[b.pos].l.filter(i => B.canStep(S, i)), n: b.N.map(n => ({ ...n, x: 20 + n.x * (st.W - 40), y: bot - n.y * dy, label: (n.seen && (!n.done || n.t === 'kram') && n.t !== 'start') ? B.FIELD[n.t] : '' })) };
  const p = st.board.n[b.pos]; st.board.pawn = { x: p.x, y: p.y, z: 0 }; if (b.k != null) { const k = st.board.n[b.k]; st.board.kp = { x: k.x + (b.k === b.pos ? 16 : 0), y: k.y, z: 0 }; }
}
const candleSVG = (v, m) => { const H = 14 + 50 * Math.max(0, v) / 10, y = 88 - H; return `<svg viewBox="0 0 62 92" aria-hidden="true"><ellipse cx="31" cy="88" rx="25" ry="4" fill="#3A342B"/><path d="M20 ${y + 3}q5 -5 11 -2t11 1V88H20z" fill="#E9DFC8"/><path d="M36 ${y + 2}V88M39 ${y + 6}V88M33 ${y + 12}V86" stroke="#0B0908" stroke-width="1.300" fill="none"/><path d="M20 ${y + 6}q-4 8 -1 ${Math.min(16, H * .4)}" stroke="#E9DFC8" stroke-width="4" fill="none" stroke-linecap="round"/>${v > 0 ? `<path class="fl" d="M31 ${y - 24}c1 7 7 9 7 16a7 7 0 0 1-14 0c0-6 6-8 7-16z" fill="#DB4A3D"/><path d="M31 ${y - 13}c.500 3 3 4 3 7a3 3 0 0 1-6 0c0-3 2.500-4 3-7z" fill="#E9DFC8"/>` : ''}<path d="M31 ${y}v-5" stroke="#0B0908" stroke-width="1.500"/></svg>`; };
const debtHTML = () => `<div class="debt" role="img" aria-label="Dług ${S.dlug} z 7">${Array.from({ length: 7 }, (_, i) => `<i class="${i < S.dlug ? 'on' : ''}" style="--r:${(i * 37 % 13) - 6}deg"></i>`).join('')}</div>`;
let hudTop, hudBot;
function boardHud() {
  const b = S.board, cs = B.plan(S).map(k => B.CARDS[k]);
  hudTop.innerHTML = `<b>${CHAPTERS[S.ch].n}</b>${debtHTML()}`;
  hudBot.replaceChildren(h('button', 'cand', candleSVG(b.candle, b.max), () => sheet('Świeca', `<p>Każdy krok skraca świecę. Zostało: <b>${b.candle}</b>.</p><p>Gdy zgaśnie, Kostucha wykona swój ruch i pójdzie za tobą. Jeśli cię dogoni, gracie w Trzynaście.</p><p>${cs.length > 1 ? 'Jej następne ruchy' : 'Jej następny ruch'}: ${cs.map(c => `<b>${c.n}</b>. ${c.d}`).join(' ')}</p>`)), h('div', 'say', !S.tips.board ? '<b>Dotknij pola obok</b>Każdy krok skraca świecę. Pan planszy czeka na górze.' : !S.tips.body && S.bones.length > R.slotsOpen(S) ? '<b>Masz nową kość</b>Dotknij szkieletu obok i wybierz jej miejsce.' : `<b>${b.candle} ${pl(b.candle, 'krok', 'kroki', 'kroków')}</b>potem Kostucha: ${cs.map(c => c.n.toLowerCase()).join(' i ')}`),
    add(h('div', 'me'), h('div', 'stat hp', `${svg('heart')}${S.hp}<small>/${S.max}</small>`), h('div', 'stat', `${svg('coin')}${S.ob}`), h('button', 'skel', svg('body'), () => bodySheet())));
  hudBot.lastChild.lastChild.setAttribute('aria-label', 'Twój szkielet');
}
SCR.board = () => {
  G.setMode('board'); boardView(); st.onresize = boardView; hudTop = h('div', 'hud btop'); hudBot = h('div', 'hud bbot'); ui.append(hudTop, hudBot, menuBtn()); boardHud(); G.kick();
  if (S.board.candle <= 0) { busy = true; deathTurn().then(c => { if (c) S.board.k = null; save(); c ? go('zaklad') : resolve(); }); return; } // closed in the middle of her move
  if (S.board.k != null && S.board.k === S.board.pos) { S.board.k = null; return go('zaklad'); }
  const n = node(); if (!n.done) return resolve(); // came back to an unfinished field
  busy = false; tap = { down(p) { if (busy) return; let best = null, bd = 40; for (const i of st.board.can) { const n = st.board.n[i], d = Math.hypot(n.x - p.x, n.y - p.y); if (d < bd) { bd = d; best = i; } } if (best != null) walk(best); else { const f = st.board.n.find(n => Math.hypot(n.x - p.x, n.y - p.y) < 26); if (f && f.id !== S.board.pos) float(f.x, f.y - 26, f.t === 'popiol' ? 'zasypane' : 'za daleko', '', 20); } } };
};
async function walk(id) {
  busy = true; S.tips.board = 1; document.querySelectorAll('.tip').forEach(t => t.remove()); const v = st.board, a = { ...v.pawn }, t = v.n[id], met = S.board.k === id; vib(10); v.can = []; v.n.forEach(n => n.label = '');
  await tween(330, k => { v.pawn.x = a.x + (t.x - a.x) * k; v.pawn.y = a.y + (t.y - a.y) * k; v.pawn.z = Math.sin(k * Math.PI) * 26; }, ease.io); G.dust(t.x, t.y + 8, 6); shake(2);
  const e = Math.min(S.board.pos, id) + '-' + Math.max(S.board.pos, id); if (!(S.board.trail ||= []).includes(e)) S.board.trail.push(e); v.trail = S.board.trail;
  const r = B.step(S, id); v.pos = id; v.light = S.board.candle / S.board.max; for (const f of r.fresh) { const n = v.n[f]; tween(320, k => { n.flip = k; if (k >= .5) n.seen = true; }, ease.io).then(() => n.flip = 0); }
  boardHud(); if (r.fresh.length) await wait(280);
  let caught = met; if (r.burn) caught = await deathTurn() || caught; save();
  if (caught) { S.board.k = null; return go('zaklad'); } resolve();
}
async function deathTurn() {
  const v = st.board; vib([20, 60, 20]); flash(.5, '#000'); v.light = .05; hudBot.querySelector('.cand').innerHTML = candleSVG(0, 1); const box = h('div', 'count'); box.style.top = '34%'; box.innerHTML = `${B.plan(S).map(k => B.CARDS[k].n).join('<br>')}<small>${bark('burn')}</small>`; box.style.fontSize = '46px'; box.classList.add('rise'); ui.append(box);
  await wait(900); const r = B.deathMove(S), old = v.kp ? { ...v.kp } : null; const w = B.walkDeath(S, r.steps);
  for (const id of r.nodes) { const n = v.n[id]; Object.assign(n, { t: S.board.N[id].t, done: S.board.N[id].done, seen: true }); shake(5); burst(n.x, n.y, 14, COL.ash, { v: 3 }); tween(300, k => { n.k = 1 + Math.sin(k * Math.PI) * .5; }); await wait(400); }
  if (r.ob) { float(st.W / 2, st.H * .5, `+${obole(r.ob)}`); await wait(500); }
  if (!v.kp && w.path.length) { const s = v.n[w.path[0]]; v.kp = { x: s.x, y: s.y, z: 60 }; await tween(400, k => { v.kp.z = 60 * (1 - k); }, ease.in); shake(5); }
  for (const id of old ? w.path : w.path.slice(1)) { const a = { ...v.kp }, t = v.n[id]; await tween(270, k => { v.kp.x = a.x + (t.x - a.x) * k; v.kp.y = a.y + (t.y - a.y) * k; v.kp.z = Math.sin(k * Math.PI) * 16; }, ease.io); shake(3); vib(12); }
  if (w.caught) { float(v.pawn.x, v.pawn.y - 40, 'Mam cię', 'red', 34); vib([40, 40, 80]); await wait(700); }
  v.light = 1; box.style.transition = 'opacity .3s'; box.style.opacity = 0; await wait(260); box.remove(); boardHud(); return w.caught;
}
function resolve() {
  const n = node(); if (n.done && n.t !== 'kram') { boardView(); boardHud(); save(); busy = false; return go('board', {}, true); }
  const t = n.t; if (t === 'zdarzenie' || t === 'klucz' || t === 'grob') { n.done = true; return go('event', { id: t === 'grob' ? 'grob' : n.ev }); }
  if (t === 'ogien') { n.done = true; return go('fire'); } if (t === 'kram') { n.done = true; n.shop ||= R.makeShop(S); return go('shop'); }
  if (t === 'walka' || t === 'elita' || t === 'boss') { const kind = t === 'walka' ? 'n' : t === 'elita' ? 'e' : 'b', stake = S.board.stake; n.ids ||= R.fightFor(S, kind); return go('fight', { ids: n.ids, kind, stake, node: n.id }); }
  n.done = true; go('board', {}, true);
}

// ---- fight
let V = null; const bgOf = () => 'bg' + S.ch;
SCR.fight = d => {
  if (C?.over && C.key === JSON.stringify(d)) { V = { d }; busy = false; return C.over === 'win' ? won() : lost(); } // closed the game in the last second
  if (C?.playing && C.key === JSON.stringify(d)) { R.beginTurn(S, C); save(); } // closed while the last turn was still on the screen
  if (!C || C.key !== JSON.stringify(d)) { C = R.startFight(S, d.ids, { kind: d.kind, stake: d.stake }); C.key = JSON.stringify(d); if (d.tut) tutRig(); save(); }
  fightStage(d); if (C.turn === 1) { say(d.kind === 'b' ? 'boss' : 'start'); } newTurn(true);
};
function fightStage(d) {
  G.setMode('fight'); st.bg = bgOf(); st.bgA = .2; st.fade = 62; V = { d, root: h('div', 'fight'), bark: h('div', 'bark', '<i></i><span></span>'), rule: h('div', 'rule'), sum: h('div', 'sum'), combo: h('div', 'combo'), ctl: h('div', 'ctl'), plates: [], spd: 1 };
  V.bark.firstChild.style.backgroundImage = 'url(assets/art/kostucha_face.webp)'; V.roll = h('button', 'rnd', '', reroll); V.play = h('button', 'rnd play', '', () => d.test ? endTest() : playTurn()); V.life = h('div', 'life');
  add(V.ctl, V.life, V.roll, V.play); add(V.root, V.bark, V.rule, V.sum, V.combo, V.ctl); ui.append(V.root, menuBtn());
  st.en = C.en.map((e, i) => ({ art: e.id === 'kostucha' ? 'kostucha_boss' : e.id, gone: e.hp <= 0, flip: i % 2 === 1 }));
  C.en.forEach((e, i) => { const p = h('button', 'en', '', () => { if (busy) return; if (C.target === i || C.en.length === 1) return enemySheet(e); C.target = i; vib(8); refresh(); }); p.setAttribute('aria-label', ENEMIES[e.id].n); V.plates.push(p); V.root.append(p); });
  st.onresize = layout; st.under = under; st.over = overDice; layout(); tap = { down: diceDown, up: diceUp, cancel: () => clearTimeout(press?.t) };
}
function layout() {
  const I = inset(), H = st.H, W = st.W, small = H < 700; V.I = I; st.tableY = Math.round(I.t + (H - I.t - I.b) * (small ? .405 : H - I.t - I.b < 800 ? .43 : .458)); const ctlH = (small ? 100 : 122) + I.b, sumY = H - ctlH - 58; V.sum.style.top = sumY + 'px'; V.holdY = sumY - (small ? 25 : 33); const n = C.dice.length;
  V.ruleH = C.en.some(e => e.id === 'kostucha') ? 50 : 34; V.size = Math.min(small ? 46 : 57, Math.max(32, (V.holdY - 44 - st.tableY - V.ruleH) / 2.69), (W - 40) / Math.max(4, Math.ceil(n / 2)) - 18); V.hsize = Math.min(V.size * .82, (W - 24) / n - 8); V.combo.style.top = V.holdY - V.hsize * .5 - 6 + 'px';
  const top = I.t + 56, eh = st.tableY - top; const k = C.en.length, w = k === 1 ? Math.min(W * .84, eh * .9) : Math.min((W - 12) / k, 190), gap = k > 1 ? (W - w * k) / (k + 1) : (W - w) / 2;
  C.en.forEach((e, i) => { const x = k === 1 ? gap : gap + i * (w + gap), eh2 = k === 1 ? eh : eh * (k === 2 ? .86 : .78), b = { x, y: st.tableY - eh2 - 4, w, h: eh2 }; st.en[i].b = b; Object.assign(V.plates[i].style, { left: x + 'px', width: w + 'px', top: (k === 1 ? top - 8 : b.y - 26) + 'px', height: (st.tableY - 7 - (k === 1 ? top - 8 : b.y - 26)) + 'px' }); });
  V.rule.style.top = (st.tableY + 7) + 'px'; syncDice(true);
}
const spot = i => { const n = C.dice.length, r1 = Math.ceil(n / 2), top = i < r1, k = top ? r1 : n - r1, j = top ? i : i - r1, W = st.W, gap = Math.min(V.size + 30, (W - 30) / k), y0 = st.tableY + V.ruleH + V.size * .64; return { x: W / 2 + (j - (k - 1) / 2) * gap + ((i * 7) % 5 - 2) * 2, y: y0 + (top ? 0 : V.size * 1.28) + ((i * 11) % 5 - 2) * 1.5, s: V.size, tilt: 1 }; };
const holdSpot = i => { const n = C.dice.length, w = (st.W - 24) / n; return { x: 12 + w * (i + .5), y: V.holdY, s: V.hsize, tilt: .35, rot: 0 }; };
function syncDice(snap) {
  const old = st.dice; st.dice = C.dice.map((d, i) => { const b = R.boneBy(S, d.uid), v = old.find(o => o.uid === d.uid) || { uid: d.uid, z: 0, rot: 0, ...(d.held || d.gone ? holdSpot(i) : spot(i)) }; v.faces = b.f; v.own = R.isOwn(b); v.twin = !!b.t; v.face = d.face; if (snap && !v.fly) Object.assign(v, d.held || d.gone ? holdSpot(i) : spot(i)); look1(v, i); return v; });
}
function look1(v, i) { const d = C.dice[i], f = R.rawFace(S, C, i), b = R.boneBy(S, d.uid); v.show = f[0] !== b.f[d.face][0] || f[1] !== b.f[d.face][1] ? f : null; v.a = d.gone ? .28 : 1; v.dim = d.gone ? .5 : 0; }
function under(g) {
  if (!C) return; // the wipe still draws a frame or two after the fight is over
  const y = V.holdY, n = C.dice.length, w = (st.W - 24) / n; g.save(); for (let i = 0; i < n; i++) { const on = V.lit?.has(i); g.strokeStyle = on ? COL.bone : COL.dim; g.lineWidth = on ? 2.4 : 1.5; const x = 12 + w * (i + .5), r = Math.min(V.hsize * .5 + 4, w * .5 - 2.5); g.beginPath(); g.moveTo(x - r, y + r - 8); g.lineTo(x - r, y + r); g.lineTo(x - r + 8, y + r); g.moveTo(x + r - 8, y + r); g.lineTo(x + r, y + r); g.lineTo(x + r, y + r - 8); g.moveTo(x - r, y - r + 8); g.lineTo(x - r, y - r); g.lineTo(x - r + 8, y - r); g.moveTo(x + r - 8, y - r); g.lineTo(x + r, y - r); g.lineTo(x + r, y - r + 8); g.stroke(); } g.restore();
  const t = C.dice.map((d, i) => d.tie ? st.dice[i] : null).filter(Boolean); if (t.length === 2) { const [a, b] = t; g.save(); g.strokeStyle = COL.hot; g.lineWidth = 2.4; g.beginPath(); g.moveTo(a.x, a.y - a.z); g.bezierCurveTo(a.x, a.y + 40, b.x, b.y + 50, b.x, b.y - b.z); g.stroke(); g.restore(); }
}
function overDice(g) {
  if (V.anim || !C) return; const T = V.calc; C.dice.forEach((d, i) => {
    const v = st.dice[i]; if (!v || v.fly) return; g.save(); g.textAlign = 'center'; g.lineJoin = 'round';
    if (d.gone) { icon(g, 's', v.x, v.y, 24, COL.bone); }
    else if (d.locked || R.boneBy(S, d.uid)?.t === 'uparta') icon(g, 'l', v.x - v.s * .5, v.y + v.s * .42, 16, COL.hot);
    const x = T?.list.find(q => q.i === i); if (x && !d.gone) {
      const base = R.rawFace(S, C, i)[1]; let t = x.void ? 'pech' : x.s !== '-' && x.v !== base ? `${x.v > base ? '+' : ''}${x.v - base}` : ''; if (x.w > 1) t += (t ? '  ' : '') + `×${x.w}`; if (x.wild && !x.void && !d.held) t = (t ? t + ' ' : '') + '→' + SYM[x.s].n;
      if (t) { g.font = '700 15px Grenze'; g.lineWidth = 4; g.strokeStyle = COL.ink; g.fillStyle = x.void ? COL.hot : COL.bone; const y = v.y + v.s * .5 + 14; g.strokeText(t, v.x, y); g.fillText(t, v.x, y); }
    }
    if (C.breakUid === d.uid) { g.strokeStyle = COL.hot; g.lineWidth = 3.500; g.beginPath(); const s = v.s; g.moveTo(v.x - s * .1, v.y - s * .6); g.lineTo(v.x + s * .12, v.y - s * .2); g.lineTo(v.x - s * .12, v.y + s * .08); g.lineTo(v.x + s * .1, v.y + s * .6); g.stroke(); }
    g.restore();
  });
}
const icon = (g, k, x, y, s, c) => { g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 32, s / 32); g.lineWidth = 7; g.strokeStyle = COL.ink; g.stroke(path2d(k)); g.fillStyle = c; g.fill(path2d(k), 'evenodd'); g.restore(); };
let press = null;
const dieAt = p => { let b = -1, bd = V.size * .8; st.dice.forEach((d, i) => { const q = Math.hypot(d.x - p.x, d.y - d.z - p.y); if (q < bd) { bd = q; b = i; } }); return b; };
function diceDown(p) { if (busy) { V.spd = .3; return; } const i = dieAt(p); press = { i, p, at: performance.now(), t: i >= 0 ? setTimeout(() => { if (press) { press.long = true; vib(18); fightBone(i); } }, 430) : 0 }; }
function diceUp(p) {
  const q = press; press = null; if (!q) return; clearTimeout(q.t); if (q.long || busy) return;
  if (q.p.y - p.y > 60 && performance.now() - q.at < 500) return reroll(); if (q.i < 0) return;
  const d = C.dice[q.i]; if (!R.toggleHold(S, C, q.i)) { const why = d.gone ? 'zabrana na tę turę' : d.locked ? 'zablokowana, zagra tak, jak leży' : 'uparta, nie da się przerzucić'; float(st.dice[q.i].x, st.dice[q.i].y - 40, why, '', 19); return; }
  vib(7); S.tips.hold = 1; if (V.d.tut) coach(); C.dice.forEach((x, i) => { const v = st.dice[i], t = x.held ? holdSpot(i) : spot(i); if (Math.hypot(v.x - t.x, v.y - t.y) > 2) G.moveDie(v, t); }); refresh();
}
const intentHTML = (e, l) => ENEMIES[e.id].tr === 'mgla' ? `<span>${svg('q')}</span>` : l.map(m => m.k === 'a' ? `<span class="a">${svg('a')}${m.v}${m.n > 1 ? `<small>×${m.n}</small>` : ''}</span>` : m.k === 'b' || m.k === 'm' || m.k === 'h' ? `<span>${svg(m.k)}${m.v}</span>` : m.k === 'w' ? `<span>${svg('w')}</span>` : `<span>${svg(m.k === 'c' ? 'c' : m.k)}${m.k === 'u' || m.k === 'c' ? '' : m.v}</span>`).join('');
const INT = { a: m => `Uderzy za ${m.v}${m.n > 1 ? `, ${m.n} razy` : ''}.`, b: m => `Zasłoni się: garda ${m.v}.`, m: m => `Zarazi cię: mór ${m.v}.`, h: m => `Wyleczy się o ${m.v}.`, s: m => `Zabierze ci na turę ${m.v} ${pl(m.v, 'kość', 'kości', 'kości')}.`, l: m => `Zablokuje ${m.v} ${pl(m.v, 'kość', 'kości', 'kości')} na następną turę.`, c: () => 'Zamieni jedną ścianę twojej kości w czaszkę do końca walki.', r: m => `Zabierze ci ${m.v} przerzut w następnej turze.`, u: () => 'Zbierze siły. Od następnej tury bije mocniej.', w: () => 'W tej turze nic nie robi. Szykuje duży cios.' };
function plate(i) {
  const e = C.en[i], p = V.plates[i]; if (e.hp <= 0) { p.style.display = 'none'; return; } const l = R.intent(S, C, e), left = V.peek && !busy ? V.peek.en[i] : e.hp;
  p.classList.toggle('tg', i === C.target && C.en.filter(x => x.hp > 0).length > 1);
  p.innerHTML = `<span class="int">${busy ? '' : intentHTML(e, l)}</span><span class="low"><span class="nm">${ENEMIES[e.id].n}<em>${e.hp}</em></span><span class="bar" style="display:block"><i class="pre" style="width:${e.hp / e.max * 100}%"></i><i style="width:${left / e.max * 100}%"></i></span><span class="st">${e.guard ? `<span>${svg('t')}${e.guard}</span>` : ''}${e.mor ? `<span>${svg('m')}${e.mor}</span>` : ''}${e.cups ? `<span>kubki: ${e.cups}</span>` : ''}${e.str > 1.01 ? `<span>${svg('u')}${Math.round((e.str - 1) * 100)}%</span>` : ''}${e.sin ? `<span style="color:var(--hot)">grzech ${svg(e.sin)}</span>` : ''}</span></span>`;
}
const ragC = (fill, line, s) => { let d = ''; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 46 + Math.sin(i * s) * 1.8 + Math.cos(i * 2.7 * s) * 1.4; d += `${i ? 'L' : 'M'}${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`; } return `<svg class="bg" viewBox="0 0 100 100" aria-hidden="true"><path d="${d}Z" fill="${fill}" stroke="${line}" stroke-width="2.500"/></svg>`; };
// The combination grows over the held dice, one die at a time. The row below it still counts every die.
function comboHTML(T) {
  const was = V.held, now = {}, G = R.heldPart(S, T); V.held = now; V.lit = new Set(); V.combo.replaceChildren(); if (V.anim) return;
  for (const s of ['o', 't', 'k', 'm', 'c']) {
    const q = G[s], pain = s === 'c' && !T.dance; if (!q.n) continue; now[s] = q.n; const up = was && !busy && q.n > (was[s] || 0), p = Math.min(q.n, 5);
    const b = h('b', (pain ? 'bad' : '') + (up ? ' up' : ''), svg(s) + (pain ? '−' + G.pain : times(q))); b.style.setProperty('--p', pain ? 0 : p); V.combo.append(b); if (pain) continue;
    if (q.n > 1) q.ids.forEach(i => V.lit.add(i));
    if (up && q.n > 1) { const at = V; vib([7, 180, 10 + p * 9]); setTimeout(() => { if (V !== at || V.anim || !C) return; if (p > 2) shake(p); for (const i of q.ids) { const v = st.dice[i]; if (!v || !C.dice[i]?.held) continue; tween(240, k => { v.z = Math.sin(k * Math.PI) * (5 + p * 3); }, ease.lin); burst(v.x, v.y - v.s * .4, 2 + p * 2, COL.bone, { up: 1 }); } }, 250); }
  }
  const l = [...V.combo.children], on = C.dice.map((d, i) => d.held ? holdSpot(i).x : 0).filter(Boolean); if (!l.length) return; // it hangs over the held dice, but never off the screen
  const room = Math.max(0, (st.W - (l.at(-1).offsetLeft + l.at(-1).offsetWidth - l[0].offsetLeft)) / 2 - 8), x = on.reduce((a, v) => a + v, 0) / on.length - st.W / 2; V.combo.style.transform = `translateX(${Math.round(Math.max(-room, Math.min(room, x)))}px)`;
}
function refresh() {
  const T = V.calc = R.calc(S, C); comboHTML(T); V.peek = V.d.test || busy ? null : R.peek(S, C); C.en.forEach((_, i) => plate(i));
  const seen = V.sumKey || '', key = []; V.sum.replaceChildren(); if (!busy) for (const s of ['o', 't', 'k', 'm', 'c']) {
    const q = T[s], ex = s === 't' ? T.extra : 0, pain = s === 'c' && !T.dance; if (!q.n && !ex) continue; const bon = pain ? '' : q.bon.map(x => ` × ${dec(x)}`).join(''), val = pain ? '−' + T.pain : s === 't' ? q.pow + ex : times(q), more = s === 't' ? [q.n && `${q.sum} × ${q.mul}${bon}`, ex].filter(Boolean).join(' + ') : bon;
    const b = h('button', '', `<span class="${pain ? 'bad' : ''}">${svg(s)}<span class="${T.hasWild && T.wild === s ? 'w' : ''}">${val}</span></span><small class="${more && s !== 't' ? 'more' : ''}">${s === 'c' && T.dance ? 'taniec' + more : more || SYM[s].n}</small>`, () => { if (T.hasWild && s !== 'c' && !busy) { C.wildTo = s; vib(8); refresh(); } else symSheet(); });
    key.push(s + val + more); if (seen.includes(s + val + more)) b.style.animation = 'none'; V.sum.append(b);
  } V.sumKey = key.join();
  if (T.hasWild && !busy) for (const s of ['o', 't', 'k', 'm']) if (!T[s].n) { const b = h('button', '', `<span style="opacity:.42">${svg(s)}</span><small>duch tu</small>`, () => { if (busy) return; C.wildTo = s; vib(8); refresh(); }); b.style.animation = 'none'; b.style.flexBasis = '46px'; V.sum.append(b); }
  lifeHTML(true); const can = !busy && C.rr > 0 && C.dice.some(d => !d.held && R.canRoll(S, C, d));
  V.roll.innerHTML = ragC('#14100D', can ? '#E9DFC8' : '#3A342B', 1.7) + `<span>Przerzuć</span><span class="dots">${Array.from({ length: C.rrMax }, (_, i) => `<i class="${i < C.rr ? '' : 'off'}"></i>`).join('')}</span>`; V.roll.disabled = !can;
  V.play.innerHTML = ragC('#B3261E', '#B3261E', 2.3) + `<span>${V.d.test ? 'Dość' : 'Zagraj'}</span>`; V.play.disabled = busy; V.play.classList.toggle('pulse', !busy && !can);
  if (V.d.test) testHead(T); G.kick();
}
// The player does the sums: a sign shows its pips times its dice and the life shows every blow on its own. Only the guard comes counted, and the hatched part of a bar is the life the turn will take, with no number.
const dec = x => String(x).replace('.', ','), times = q => `${q.sum}<i>×</i>${q.mul}`;
function lifeHTML(plan) {
  const on = plan && !busy && V.peek, fog = C.en.some(e => e.hp > 0 && ENEMIES[e.id].tr === 'mgla'), left = on && !fog ? Math.min(S.hp, V.peek.hp) : S.hp, g = C.pguard + (on ? V.calc.t.pow + V.calc.extra : 0), hits = !on ? [] : C.en.filter(e => e.hp > 0).flatMap(e => ENEMIES[e.id].tr === 'mgla' ? ['?'] : R.intent(S, C, e).filter(m => m.k === 'a').map(m => m.v + (m.n > 1 ? `<i>×</i>${m.n}` : '')));
  V.life.innerHTML = `<div class="hpn">${S.hp}<small>/${S.max}</small></div><div class="bar"><u class="pre" style="left:${left / S.max * 100}%;width:${(S.hp - left) / S.max * 100}%"></u><u style="width:${left / S.max * 100}%"></u></div><div class="fx${hits.length > 2 ? ' many' : ''}">${hits.length ? `<span class="hit">${svg('a')}${hits.map(x => `<b>${x}</b>`).join('')}</span>` : ''}</div><div class="fx">${g ? `<span>${svg('t')}<b>${g}</b></span>` : ''}${C.pmor ? `<span>${svg('m')}<b>${C.pmor}</b></span>` : ''}</div>`;
}
function say(k, txt) { const s = V?.bark; if (!s || V.d.test || V.d.tut) return; s.lastChild.textContent = txt || bark(k); s.firstChild.style.backgroundImage = `url(assets/art/kostucha_${k === 'dance' || k === 'win' || k === 'brk' ? 'smile' : k === 'big' ? 'angry' : 'face'}.webp)`; s.classList.add('on'); clearTimeout(s.t); s.t = setTimeout(() => s.classList.remove('on'), 3400); }
function float(x, y, html, cls = '', size) { const f = h('div', 'float ' + cls, html); f.style.left = Math.max(50, Math.min(st.W - 50, x)) + 'px'; f.style.top = y + 'px'; if (size) f.style.fontSize = size + 'px'; ui.append(f); setTimeout(() => f.remove(), 1000); }
const hand = () => ({ x: st.W * .5 + (Math.random() - .5) * 60, y: st.H - 70, z: 0 });
async function newTurn(first) {
  busy = true; V.anim = false; V.spd = 1; syncDice(); refresh(); const fresh = first && C.dice.every(d => !d.rerolled) && C.rr === C.rrMax;
  const l = []; if (!first || fresh) C.dice.forEach((d, i) => { const v = st.dice[i]; if (d.gone) { Object.assign(v, holdSpot(i)); return; } if (d.held && !first) { Object.assign(v, holdSpot(i)); return; } Object.assign(v, hand(), { s: V.size, tilt: 1 }); v.show = null; const f = d.face; l.push(G.throwDie(v, d.held ? holdSpot(i) : spot(i), f, i).then(() => { look1(v, i); if (d.held) Object.assign(v, holdSpot(i)); })); });
  if (l.length) { setTimeout(() => { shake(4); vib([12, 40, 8, 30, 8]); }, 260); await Promise.all(l); }
  busy = false; const tr = [...new Set(C.en.filter(e => e.hp > 0).map(e => ENEMIES[e.id].tr).filter(Boolean))]; V.rule.textContent = tr.length ? ETRAITS[tr[0]] : ''; if (tr[0] === 'kostucha') herDice(); refresh(); save(); tips();
}
// Death plays with open dice. A seven is a cheat: touch it and she has to take it back.
function herDice() {
  const e = C.en.find(x => x.id === 'kostucha' && x.hp > 0); if (!e) return; const f = h('div', 'faces her');
  e.kd.forEach((s, i) => { const b = h('div', '', face([s, s === '-' ? 0 : i === e.cheat ? 7 : 4], 'button')).firstChild; b.onclick = () => { if (busy) return; if (i !== e.cheat) return enemySheet(e); e.kd[i] = '-'; e.cheat = -1; S.caught++; flash(.7); shake(10); vib([30, 30, 90]); say('cheat'); float(st.W / 2, st.tableY - 40, 'Przyłapana!', 'red', 40); herDice(); refresh(); save(); }; f.append(b); }); V.rule.replaceChildren(f);
}
function tips() {
  V.tip?.remove(); if (V.d.tut) return coach(); if (V.d.test) return; const t = !S.tips.hold ? 'Dotknij kości, żeby ją zatrzymać.' : !S.tips.roll && C.rr > 0 ? 'Zbieraj takie same znaki. Resztę przerzuć.' : !S.tips.play ? 'Gdy wynik ci pasuje, naciśnij Zagraj.' : !S.tips.int ? 'Nad wrogiem widać, co zaraz zrobi.' : !S.tips.brk && S.stats.wins >= 1 ? 'Przytrzymaj kość, żeby ją złamać.' : '';
  if (!t) return; if (S.tips.play) { if (S.tips.int) S.tips.brk = 1; S.tips.int = 1; } V.tip = h('div', 'tip line', t); V.tip.style.top = (st.tableY + 9) + 'px'; V.rule.textContent = ''; V.root.append(V.tip);
}
async function reroll() {
  if (busy || C.rr <= 0 || V.end) return; const l = R.reroll(S, C); if (!l.length) return; busy = true; S.tips.roll = 1; V.tip?.remove(); refresh(); vib([10, 30, 10]);
  await Promise.all(l.map((i, k) => { const v = st.dice[i], d = C.dice[i]; Object.assign(v, { x: v.x * .5 + st.W * .25, y: v.y + 30, z: 0 }); v.show = null; return G.throwDie(v, spot(i), d.face, k); })); C.dice.forEach((_, i) => look1(st.dice[i], i)); shake(2); busy = false; refresh(); save(); tips();
}
const tick = ms => wait(ms * V.spd);
async function group(s, T) { // the dice of one sign jump up one by one while the sum counts
  const q = T[s]; if (!q || !q.ids.length) return; const box = h('div', 'count' + (s === 'c' ? ' red' : '')); box.style.top = (st.tableY + 26) + 'px'; ui.append(box); let sum = 0;
  for (const i of q.ids) { const v = st.dice.find(d => d.uid === C0[i]); const x = T.list.find(l => l.i === i); sum += x.v * x.w; if (v) { v.z = 0; tween(230, k => { v.z = Math.sin(k * Math.PI) * 30; }, ease.lin); } box.innerHTML = `${sum}<small>${SYM[s].n}</small>`; vib(6); await tick(105); }
  if (q.mul > 1) { box.innerHTML = `${sum} × ${q.mul}<small>${SYM[s].n}</small>`; await tick(230); box.innerHTML = `${q.pow}<small>${SYM[s].n}</small>`; tween(200, k => { box.style.transform = `scale(${1.35 - .35 * k})`; }); shake(Math.min(9, 2 + q.pow / S.max * 6)); await tick(230); } box.remove();
}
let C0 = [];
async function playTurn() {
  if (busy) return; busy = true; V.spd = 1; S.tips.hold = S.tips.roll = 1; if (C.turn > 1 || S.stats.wins) S.tips.play = 1; V.tip?.remove(); C0 = C.dice.map(d => d.uid); V.anim = true; refresh(); V.rule.replaceChildren();
  // the rules resolve at once; plates follow the events through this shadow copy
  const sh = C.en.map(e => ({ hp: e.hp, g: e.guard, m: e.mor })), hpB = S.hp, ev = R.play(S, C), T = ev[0].G, did = {}; let pg = 0; drawLife(hpB);
  const eb = i => st.en[i].b, ex = i => eb(i).x + eb(i).w / 2, ey = i => eb(i).y + eb(i).h * .5, pow = v => Math.min(1, v / (C.en[0].max * .6));
  const setBar = (i, o) => { const q = Object.assign(sh[i], o), p = V.plates[i], b = p.querySelectorAll('.bar i'); if (!b.length) return; b.forEach(x => { x.style.width = q.hp / C.en[i].max * 100 + '%'; }); p.querySelector('.nm em').textContent = q.hp; p.querySelector('.st').innerHTML = `${q.g ? `<span>${svg('t')}${q.g}</span>` : ''}${q.m ? `<span>${svg('m')}${q.m}</span>` : ''}`; };
  const lunge = i => { const v = st.en[i]; tween(260, k => { const s = Math.sin(k * Math.PI); v.k = 1 + s * .12; v.dy = s * 20; }, ease.lin); };
  if (T.pain >= S.max * .2) say('low');
  for (const x of ev) switch (x.e) {
    case 'play': break;
    case 'hurt': { drawLife(x.hp, pg); if (x.why === 'c') { await group('c', T); } if (x.v > 0) { float(70, st.H - 150, '−' + x.v, 'red'); flash(Math.min(.55, .15 + x.v / S.max), COL.red); shake(Math.min(16, 4 + x.v / S.max * 40)); vib(x.v > S.max * .2 ? [50, 30, 60] : 25); } await tick(x.why === 'atk' ? 200 : 330); if (x.hp > 0 && x.hp < S.max * .25 && !did.low) { did.low = 1; say('low'); } break; }
    case 'zab': flash(.9); float(st.W / 2, st.tableY, 'Mleczny ząb pęka', '', 30); await tick(700); break;
    case 'heal': if (!did.k && T.k.pow) { did.k = 1; await group('k', T); } drawLife(x.hp, pg); if (x.v) float(70, st.H - 150, '+' + x.v); await tick(260); break;
    case 'guard': did.t = 1; await group('t', T); pg = x.g; drawLife(x.hp, pg); float(70, st.H - 160, svg('t') + x.v); await tick(200); break;
    case 'cup': float(ex(x.i), ey(x.i), 'kubek pęka', '', 26); burst(ex(x.i), ey(x.i), 16); shake(6); await tick(300); break;
    case 'dance': say('dance'); await group('c', T); flash(.6); for (let k = 0; k < 14; k++) burst(Math.random() * st.W, st.tableY - 20, 1, k % 3 ? COL.bone : COL.red, { up: 1, v: 9, k: 'c', s: 22, l: 900, g: .16 }); shake(12); vib([30, 30, 30, 30, 60]); await tick(260); break;
    case 'mor': await group('m', T); for (let k = 0; k < 12; k++) burst(ex(x.i) + (Math.random() - .5) * 80, ey(x.i), 1, COL.bone, { v: 2, k: 'm', s: 12, l: 800, g: -.03 }); st.en[x.i].hit = .5; tween(300, k => { st.en[x.i].hit = .5 * (1 - k); }); setBar(x.i, { m: x.em }); await tick(300); break;
    case 'ehit': {
      if (x.kind === 'o' && !did.o) { did.o = 1; await group('o', T); } const v = st.en[x.i], p = pow(x.v);
      if (x.kind === 'o') { slash(ex(x.i), ey(x.i), eb(x.i).w * 1.1, p); if (p > .5) { await wait(40); slash(ex(x.i), ey(x.i), eb(x.i).w * 1.3, p); } }
      if (x.v) { v.hit = 1; tween(340, k => { v.hit = 1 - k; v.dx = Math.sin(k * 20) * 12 * (1 - k) * (.4 + p); v.rot = Math.sin(k * 14) * .05 * (1 - k); }, ease.lin); shake(4 + p * 13); if (p > .7) flash(.5); burst(ex(x.i), ey(x.i), 6 + p * 22, x.kind === 'm' ? COL.ash : COL.red, { v: 5 + p * 5 }); vib(15 + p * 40); }
      float(ex(x.i), ey(x.i) - 10, x.v ? '−' + x.v : svg('t'), '', 34 + p * 34); setBar(x.i, { hp: x.ehp, g: x.eg }); if (x.kind === 'o' && x.v > C.en[x.i].max * .55 && !did.big) { did.big = 1; say('big'); } await tick(330); break;
    }
    case 'rise': await tick(300); say('boss', 'Jedno serce z głowy. Zostało drugie.'); { const v = st.en[x.i]; await tween(500, k => { v.a = k; v.k = .7 + .3 * k; }); setBar(x.i, { hp: x.ehp, g: 0, m: 0 }); } shake(8); await tick(300); break;
    case 'die': { const v = st.en[x.i]; V.plates[x.i].style.opacity = 0; burst(ex(x.i), ey(x.i), 26, COL.ash, { up: 1, v: 6, w: eb(x.i).w * .6, h: eb(x.i).h * .6, g: -.02, l: 1000 }); tween(620, k => { v.melt = k; }, ease.lin).then(() => { v.gone = true; }); float(ex(x.i), ey(x.i) + 40, `+${x.ob} ${svg('coin')}`, '', 26); vib([30, 20, 50]); await tick(420); break; }
    case 'coin': float(st.W - 60, st.H - 190, `${x.v > 0 ? '+' : '−'}${Math.abs(x.v)} ${svg('coin')}`, x.v < 0 ? 'red' : '', 24); await tick(90); break;
    case 'sin': float(ex(x.i), ey(x.i) - 50, 'grzech go karmi', 'red', 24); await tick(300); break;
    case 'broke': { const v = st.dice.find(d => d.uid === x.uid); if (v) { flash(1); shake(18); vib([80, 30, 120]); burst(v.x, v.y, 34, COL.bone, { v: 9, s: 5, l: 900 }); v.gone = true; } say(x.own ? 'brkown' : 'brk'); await wait(560); break; }
    case 'etur': await tick(140); break;
    case 'etick': setBar(x.i, { m: x.em }); break;
    case 'eatk': lunge(x.i); await tick(130); pg = x.g; if (x.block) { float(110, st.H - 176, svg('t') + '−' + x.block, '', 24); if (!x.v) { shake(3); vib(12); } } drawLife(x.hp, pg); await tick(x.v ? 40 : 230); break;
    case 'eguard': setBar(x.i, { g: x.eg }); if (x.v) float(ex(x.i), ey(x.i), svg('t') + x.v, '', 30); await tick(x.v ? 280 : 60); break;
    case 'eheal': setBar(x.i, { hp: x.ehp }); if (x.v) float(ex(x.i), ey(x.i), '+' + x.v, '', 30); await tick(260); break;
    case 'pmor': lunge(x.i); for (let k = 0; k < 9; k++) burst(60 + Math.random() * 80, st.H - 120, 1, COL.bone, { v: 2, k: 'm', s: 11, l: 700, g: -.03 }); float(90, st.H - 160, svg('m') + x.v, 'red', 30); await tick(380); break;
    case 'esteal': case 'elock': case 'err': case 'eup': case 'eskull': lunge(x.i); float(ex(x.i), ey(x.i), { esteal: 'kradnie kość', elock: 'blokuje kości', err: 'zabiera przerzut', eup: 'rośnie w siłę', eskull: 'znaczy kość czaszką' }[x.e], '', 25); await tick(480); break;
    case 'ewait': float(ex(x.i), ey(x.i), 'czeka', '', 25); await tick(300); break;
  }
  if (!did.o && !did.big && T.o.pow + T.m.pow + T.t.pow + T.k.pow < S.max * .06 && !C.over) say('weak');
  await tick(200); save();
  if (C.over === 'win') { say('win'); await wait(900); return won(); }
  if (C.over === 'lose') { V.life.style.opacity = .4; flash(1, '#000'); await wait(700); return lost(); }
  R.beginTurn(S, C); save(); st.dice = st.dice.filter(d => !d.gone && C.dice.some(q => q.uid === d.uid)); if (C.dice.length !== C0.length) layout(); newTurn();
}
function drawLife(hp, g = C.turn === 1 && C.kreda ? C.kreda : 0) { const k = S.hp, q = C.pguard; S.hp = hp; C.pguard = g; lifeHTML(); S.hp = k; C.pguard = q; }
function won() {
  if (V.d.tut) return endTut(true);
  const d = V.d, r = R.rewards(S, C); C.en.forEach(e => S.flags['got_' + e.id] = (S.flags['got_' + e.id] || 0)); const loot = C.loot; if (d.node != null) { S.board.N[d.node].done = true; S.board.stake = 1; } C = null;
  if (d.kind === 'b') { if (S.ch === 6) push('final'); else { push('memory'); push('scar'); push('nextch'); } } go('reward', { r, loot, kind: d.kind });
}
function lost() {
  if (V.d.tut) return endTut(false);
  const d = V.d; S.stats.falls++; S.dlug++; C = null; S.hp = Math.max(1, Math.round(S.max * .7)); S.q = []; if (d.node != null) { S.board.pos = S.board.prev; } else if (!node().done) node().done = true; const l = R.shuffle(S, S.bones).sort((a, b) => S.body.includes(b.uid) - S.body.includes(a.uid)); go('fall', { l: S.bones.length > 4 ? [l[0].uid, l[l.length - 1].uid] : [] });
}
SCR.fall = ({ l }) => { const bs = [...new Set(l)].map(u => R.boneBy(S, u)).filter(Boolean); if (!bs.length) S.fallMax = true; page({ a: 'kostucha_smile', title: 'Porażka', text: S.dlug >= 7 ? 'Tym razem Kostucha cię nie podnosi. Kuca obok i liczy kreski palcem.' : `${FALL}\n\n„${bark('fall')}”`, cls: 'short', body: S.dlug >= 7 ? h('p', '', 'To była siódma kreska.') : h('p', '', `Dług: ${S.dlug} z 7. ${bs.length ? 'Którą kość oddajesz?' : 'Nie masz już czego oddać, więc bierze 5 z twojego największego życia.'}`), foot: S.dlug >= 7 ? go1('Dalej', next) : bs.length ? boneList(bs, b => { R.dropBone(S, b.uid); S.stats.broken++; next(); }) : go1('Wstań', () => { S.max = Math.max(20, S.max - 5); S.hp = Math.min(S.hp, S.max); next(); }) }); };

// ---- a test: the same dice, no enemy
SCR.test = ({ id, i }) => { const o = eventBy(id).o[i]; const k = id + i; if (C?.tk !== k) { C = R.startFight(S, [], {}); C.tk = k; } C.wildTo = o.test.s; fightStage({ test: o.test, id, i, a: eventBy(id).a }); V.head = h('div', 'tip'); V.root.append(V.head); st.bg = eventBy(id).a; st.bgA = .6; st.fade = 190; V.bark.remove(); newTurn(true); };
const testCount = T => T.list.filter(x => x.s === V.d.test.s && !x.void).reduce((a, x) => a + x.w, 0);
function testHead(T) { const q = V.d.test, n = testCount(T), I = V.I.t; C.wildTo = q.s; V.head.style.top = (st.tableY - 104) + 'px'; V.head.innerHTML = `<h1 style="font-size:36px;margin-bottom:8px">Próba</h1><span class="gain" style="justify-content:center">${Array.from({ length: Math.max(q.n, n) }, (_, i) => `<span style="opacity:${i < n ? 1 : .28};color:${i < n ? 'var(--hot)' : 'inherit'};font-size:30px">${svg(q.s).replace('class="ic', 'style="width:30px;height:30px" class="ic')}</span>`).join('')}</span>`; V.sum.replaceChildren(h('div', 'tip', n >= q.n ? 'Wystarczy.' : `Potrzeba: ${q.n} × ${SYM[q.s].n}. Oczka się nie liczą.`)); if (n >= q.n && !busy && !V.end) { V.end = true; setTimeout(endTest, 650); } }
async function endTest() { if (busy || !V || !C || V.done) return; busy = V.done = true; /* the auto finish and a tap on the button can meet */ const q = V.d, ok = testCount(R.calc(S, C)) >= q.test.n, e = eventBy(q.id), o = e.o[q.i], r = ok ? o.win : o.lose; flash(.5, ok ? COL.bone : COL.red); shake(ok ? 6 : 12); vib(ok ? [20, 30, 40] : 80); await wait(300); C = null; const l = fx(r.eff); busy = false; go('out', { a: e.a, t: r.out, l }); }

// ---- after the fight
const boneList = (l, on, extra) => { const d = h('div', 'rise'); let used = false; for (const b of l) { const x = h('button', 'bone', boneHTML(b, extra ? extra(b) : ''), () => { if (used) return; used = on(b, x) !== false; vib(8); }); d.append(x); } return d; };
SCR.reward = ({ r, loot, kind }) => {
  const d = h('div', 'rise'); let used = false; const take = f => () => { if (used) return; used = true; vib(12); f(); next(); };
  for (const x of r) { if (x.bone) d.append(h('button', 'bone', boneHTML(x.bone), take(() => { R.addBone(S, x.bone); const k = 'got_' + x.bone.id; S.flags[k] = (S.flags[k] || 0) + 1; }))); else if (x.relic) d.append(h('button', 'bone', `<div class="hd"><b>${RELICS[x.relic].n}</b><span class="where">fant</span></div><div class="tr" style="color:var(--bone)">${RELICS[x.relic].d}</div>`, take(() => S.relics.push(x.relic)))); else d.append(h('button', 'bone', `<div class="hd"><b>${obole(x.ob)}</b><span class="where">bez kości</span></div>`, take(() => { S.ob += x.ob; }))); }
  page({ kick: loot ? `+${obole(loot)} przy zwłokach` : '', title: kind === 'b' ? 'Pan planszy leży' : 'Weź jedno', cls: 'short', body: [d], foot: h('button', 'lnk', 'Zobacz swój szkielet', () => bodySheet()) }).querySelector('.in').style.paddingTop = 'calc(var(--st) + 60px)';
};
SCR.memory = () => { const m = MEMORY[S.ch]; page({ a: m.a, kick: `„${m.p}”`, title: m.n, text: m.t + '\n\nPamiętasz to na dwa sposoby. „Prawdziwy jest jeden” mówi Kostucha. „Ale bierz ten, z którym umiesz iść dalej.”', opts: m.v.map((v, i) => ({ ic: i ? 'c' : 'candle', t: v[0], s: i ? 'Ciężka: dwa rycia na kościach' : 'Lekka: +8 życia i pełne leczenie', on: () => { S.mem[S.ch - 1] = i ? 'b' : 'a'; const l = fx(i ? { carve: 2 } : { max: 8, hp: 1 }); go('out', { a: m.a, t: MEM_AFTER[i], l }); } })) }); };
SCR.scar = d => { let l = d.l; if (!l) { l = R.shuffle(S, Object.keys(RELICS).filter(k => RELICS[k].k === 'blizna' && !R.has(S, k) && !(k === 'b_dlug' && S.dlug < 2))).slice(0, 3); S.cur.data.l = l; save(); } page({ a: 'szkielet', title: 'Blizna', text: 'Po tej planszy zostaje ci blizna. Działa do końca gry. Wybierz jedną.', cls: 'short', opts: l.map(k => ({ ic: 'bone', t: RELICS[k].n, s: RELICS[k].d, on: () => { if (k === 'b_dlug') { S.dlug = Math.max(0, S.dlug - 2); S.hp = S.max; } else S.relics.push(k); if (k === 'b_zycie') { S.max += 20; S.hp += 20; } next(); } })) }); };
SCR.nextch = () => { S.max += 8 + S.ch * 2; S.hp = Math.min(S.max, S.hp + Math.round(S.max * .5)); chapter(S.ch + 1); };

// ---- carving, giving, camp fire, shop
SCR.carve = ({ n, paid }) => { // paid: a knife from the shop, unused goes back for the same money
  let sel = null; const A = R.carveAmt(S), box = h('div', 'rise'), foot = h('div', ''); const draw = () => { box.replaceChildren(...[...S.bones].sort((a, b) => S.body.includes(b.uid) - S.body.includes(a.uid)).filter(b => b.t !== 'echo').map(b => { const d = h('div', 'bone', `<div class="hd"><b>${BONES[b.id].n}</b><span class="where">${where(b)}</span></div>`), f = h('div', 'faces ' + (R.isOwn(b) ? 'own' : '')); f.style.gap = '7px'; b.f.forEach((x, i) => { const t = h('div', '', face(x, 'button', sel && sel.b === b.uid && sel.i === i ? 'sel' : '')).firstChild; Object.assign(t.style, { width: '46px', height: '46px' }); t.onclick = () => { sel = { b: b.uid, i }; vib(6); draw(); }; f.append(t); }); d.append(f); return d; }));
    foot.replaceChildren(); if (sel) { const x = R.boneBy(S, sel.b).f[sel.i], done = once(() => { flash(.4); shake(6); n > 1 ? go('carve', { n: n - 1 }, true) : next(); }), row = h('div', 'gain'); row.style.cssText = 'justify-content:center;gap:12px;margin:12px 0 0'; if (x[0] !== '-') foot.append(h('button', 'go red', `Dodaj ${A} ${pl(A, 'oczko', 'oczka', 'oczek')}`, () => { R.carve(S, sel.b, sel.i); done(); })); for (const s of ['o', 't', 'k', 'm']) if (s !== x[0]) { const b = h('button', '', face([s, x[0] === '-' ? A + 1 : x[1]]), () => { R.carve(S, sel.b, sel.i, s); done(); }); b.firstChild.style.cssText = 'width:50px;height:50px'; b.setAttribute('aria-label', 'Zmień na ' + SYM[s].n); row.append(b); } foot.append(h('p', '', x[0] === '-' ? 'albo wytnij tu znak:' : 'albo zmień znak:')); foot.lastChild.style.cssText = 'text-align:center;margin:10px 0 0;color:var(--ash)'; foot.append(row); } };
  draw(); foot.style.cssText = 'position:sticky;bottom:0;background:linear-gradient(transparent,var(--ink) 18px);padding:18px 0 calc(8px + var(--sb))'; page({ title: 'Rycie', text: `Dotknij ściany kości, którą chcesz poprawić. Zostało cięć: ${n}.`, cls: 'short', body: [box], foot: [foot, h('button', 'lnk', paid ? 'Oddaj nóż' : 'Zostaw kości w spokoju', once(() => { if (paid) { S.ob += paid; if (node().shop) node().shop.carve++; } next(); }))] }).querySelector('.in').style.paddingTop = 'calc(var(--st) + 60px)';
};
SCR.give = () => S.bones.length <= 3 ? next() : page({ title: 'Oddaj kość', text: 'Wybierz, którą oddajesz. Już do ciebie nie wróci.', cls: 'short', body: [boneList([...S.bones].sort((a, b) => S.body.includes(a.uid) - S.body.includes(b.uid)), b => { R.dropBone(S, b.uid); next(); })] }).querySelector('.in').style.paddingTop = 'calc(var(--st) + 60px)';
SCR.fire = () => { const v = Math.round(S.max * .4 * (R.has(S, 'fajka') ? 1.5 : 1)); page({ a: 'ev_ogien', title: 'Ognisko', text: 'Ktoś zostawił rozpalone ognisko i czajnik. Obok w śniegu jest wygnieciony ślad, dokładnie twojej wielkości.', opts: [{ ic: 'heart', t: 'Odpocznij', s: `Leczy ${Math.min(v, S.max - S.hp)} (masz ${S.hp} z ${S.max})`, on: () => go('out', { a: 'ev_ogien', t: 'Zasypiasz przy ogniu. Śnią ci się zamknięte drzwi.', l: fx({ hpn: v }) }) }, { ic: 'bone', t: 'Wyostrz kość', s: 'Jedno rycie na wybranej ścianie', on: () => go('carve', { n: 1 }) }, S.flags.hanka && S.dlug > 0 && !S.flags['h' + S.ch] ? { ic: 'candle', t: 'Porozmawiaj z Hanką', s: 'Raz na planszę', on: () => { S.flags['h' + S.ch] = 1; go('out', { a: 'ev_hanka', t: ['„Jak dojdziemy, to upiekę ci chleb” mówi Hanka. „Umiem już sama.” Potem siedzicie i nic nie mówicie. Jest dobrze.', '„Ona nie jest zła” mówi Hanka o Kostusze. „Tylko nikt jej nie mówi dobranoc.”', '„Czemu tak patrzysz na swoje ręce?” pyta Hanka. Nie wiesz, co odpowiedzieć.'][S.ch % 3], l: fx({ dlug: -1 }) }); } } : null] }); };
const TABS = ['Kości', 'Fanty', 'Usługi', 'Sprzedaj'], WARES = ['Wszystko używane. Ale dobre.', 'Dotykać można. Tylko nie pytaj, czyje to.', 'Bierz szybko. Zaraz przyjdzie ta w chuście i mi klientów wystraszy.'];
SCR.shop = d => { // d.tab lives in the save, so a closed game comes back to the same shelf
  const s = node().shop ||= R.makeShop(S), say = h('p', 'say rise'), tabs = h('div', 'tabs rise'), rows = h('div', 'rows rise'), purse = h('div', 'purse'), up = []; d.tab ??= d.sell ? 3 : 0;
  s.relics = s.relics.filter(r => !R.has(S, r)); const fresh = () => { purse.innerHTML = `${svg('coin')}${S.ob}`; purse.setAttribute('aria-label', `Masz ${obole(S.ob)}`); up.forEach(f => f()); };
  // a row stays after the deal: a quick second tap must not buy the thing below
  const row = (x, on) => {
    const w = h('div', 'rw' + (x.b ? '' : ' txt'), `<b class="nm">${x.n}<span class="where"></span></b>${x.b ? facesOf(x.b) : ''}${x.t ? `<p>${x.t}</p>` : ''}`), sell = d.tab === 3, b = h('button', 'buy', `${sell ? 'Sprzedaj' : 'Kup'}<span>${sell ? '+' : ''}${x.p}${svg('coin')}</span>`, () => { if (b.disabled) return; if (!x.stay) { w.classList.add('gone'); b.textContent = sell ? 'Sprzedana' : 'Kupione'; } S.ob += sell ? x.p : -x.p; vib(14); on(); if (!x.stay) { save(); fresh(); } });
    b.setAttribute('aria-label', `${sell ? 'Sprzedaj' : 'Kup'}: ${x.n}, ${obole(x.p)}`); up.push(() => { const gone = w.classList.contains('gone'); b.disabled = gone || (sell ? S.bones.length <= 3 : S.ob < x.p || !!x.off); w.querySelector('.where').textContent = sell && !gone ? where(x.b) : ''; }); w.append(b); rows.append(w);
  };
  const tr = b => b.t ? `<b>${TRAITS[b.t].n}.</b> ${TRAITS[b.t].d}` : '', empty = t => rows.append(h('p', 'none', t));
  const show = () => {
    up.length = 0; rows.replaceChildren(); rows.scrollTop = 0; [...tabs.children].forEach((t, i) => { t.classList.toggle('on', i === d.tab); t.setAttribute('aria-selected', i === d.tab); }); say.textContent = `„${d.tab === 3 ? 'Za twoje własne płacę najlepiej. Świeże są.' : WARES[S.ch % 3]}”`;
    if (d.tab === 0) { for (const b of [...s.bones]) row({ b, n: BONES[b.id].n, t: tr(b), p: R.priceBone(S, b) }, () => { R.addBone(S, b); s.bones.splice(s.bones.indexOf(b), 1); }); if (!s.bones.length) empty('„Kości już nie mam” mówi baba. „Wszystko wzięte.”'); }
    if (d.tab === 1) { for (const r of [...s.relics]) row({ n: RELICS[r].n, t: RELICS[r].d, p: R.priceRelic(S) }, () => { S.relics.push(r); s.relics.splice(s.relics.indexOf(r), 1); }); if (!s.relics.length) empty('„Fantów już nie mam” mówi baba. „Wszystko wzięte.”'); }
    if (d.tab === 2) {
      const v = Math.round(S.max * .35), full = S.hp >= S.max; if (s.heal) row({ n: 'Rosół', t: full ? 'Leczy, ale masz pełne życie.' : `Leczy ${Math.min(v, S.max - S.hp)} (masz ${S.hp} z ${S.max}). Nie pytaj, z czego.`, p: R.priceHeal(S), off: full }, () => { s.heal = 0; R.heal(S, v); });
      if (s.carve) row({ n: 'Pożycz nóż', t: 'Jedno rycie na wybranej ścianie.', p: R.priceCarve(S), stay: 1 }, () => { s.carve--; pushFront('shop', { tab: 2 }); go('carve', { n: 1, paid: R.priceCarve(S) }); }); if (!s.heal && !s.carve) empty('„Na dziś koniec” mówi baba. „Ręce mnie bolą.”');
    }
    if (d.tab === 3) { if (S.bones.length <= 3) empty('Masz trzy kości. Mniej mieć nie możesz.'); else for (const b of [...S.bones].sort((a, b) => S.body.includes(a.uid) - S.body.includes(b.uid))) row({ b, n: BONES[b.id].n, t: tr(b), p: R.sellBone(S, b) }, () => R.dropBone(S, b.uid)); }
    fresh();
  };
  tabs.setAttribute('role', 'tablist'); TABS.forEach((t, i) => { const b = h('button', '', t, () => { if (d.tab === i) return; d.tab = i; vib(6); save(); show(); }); b.setAttribute('role', 'tab'); tabs.append(b); });
  page({ a: 'ev_kram', title: 'Baba z kośćmi', cls: 'short shop', body: [say, tabs, rows], foot: go1('Idź dalej', next) }); ui.append(purse); show();
};

// ---- the bet: Thirteen
const PIP = [[], [[2, 2]], [[1, 1], [3, 3]], [[1, 1], [2, 2], [3, 3]], [[1, 1], [3, 1], [1, 3], [3, 3]], [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]], [[1, 1], [3, 1], [1, 2], [2, 2], [3, 2], [1, 3], [3, 3]]];
const pip = (n, c = '') => `<svg viewBox="0 0 4 4" aria-label="${n}">${PIP[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".34" fill="#0B0908"/>`).join('')}</svg>`;
SCR.zaklad = d => { // d lives in the save: closing the game does not throw the dice again
  if (!d.me) { S.stats.zaklad++; Object.assign(d, { me: [1 + R.ri(S, 6), 1 + R.ri(S, 6)], her: [], cheat: -1, stop: 0, res: null, first: S.stats.zaklad === 1, say: bark('caught') }); save(); }
  const { me, her } = d, sum = a => a.reduce((x, y) => x + y, 0); let timer = 0;
  const p = page({ title: 'Trzynaście', text: d.first ? '„Mam cię. Siadaj, szybka partyjka.” Kto bliżej 13, wygrywa. Kto przekroczy, przegrywa. Remis jest dla ciebie.' : `„${d.say}”`, cls: 'short', body: [] }), q = p.querySelector('.in'); q.style.paddingTop = 'calc(var(--st) + 56px)'; q.querySelector('.grow').remove();
  const hs = h('div', 'score'), hr = h('div', 'row13'), ms = h('div', 'score'), mr = h('div', 'row13'), foot = h('div', 'two'), line = h('p', ''); line.style.cssText = 'text-align:center;min-height:50px;margin:6px 0'; const box = h('div', 'bet'); box.style.flex = 1; add(box, hs, hr, line, mr, ms); add(q, box, foot);
  const draw = () => { ms.innerHTML = `${sum(me)}<small>ty</small>`; ms.classList.toggle('red', sum(me) > 13); hs.innerHTML = `${her.length ? sum(her) : '·'}<small>Kostucha</small>`; hs.classList.toggle('red', sum(her) > 13); };
  const mine = v => mr.append(h('div', 'pip', pip(v))), hers1 = (v, i) => { const e = h('button', 'pip hers', pip(v), () => { if (d.res) return; if (d.cheat === i) { clearTimeout(timer); d.res = 'caught'; S.caught++; save(); flash(.8); shake(12); vib([30, 30, 30, 30, 90]); e.style.outline = '3px solid var(--hot)'; end(); } else line.textContent = '„Co się gapisz? Sześcian jak sześcian.”'; }); hr.append(e); };
  me.forEach(mine); her.forEach(hers1); draw();
  function end() { // the last button, also after coming back
    if (d.res === 'caught') { line.innerHTML = `„${bark('cheat')}”<br><span style="color:var(--hot)">Przyłapana. Kość nie ma siódemki.</span>`; foot.replaceChildren(h('button', 'go red', 'Bierz nagrodę', once(() => go('zakopt', { win: 1, big: 1 })))); return; }
    line.textContent = d.txt; foot.replaceChildren(d.res === 'win' ? h('button', 'go red', 'Bierz nagrodę', once(() => go('zakopt', { win: 1 }))) : h('button', 'go', 'Zapłać', once(() => go('zakopt', { win: 0 }))));
  }
  function fin(win, t) { if (d.res) return; d.res = win ? 'win' : 'lose'; d.txt = t; save(); vib(win ? [20, 30, 40] : 90); if (!win) flash(.4, COL.red); end(); }
  async function hers() {
    d.stop = 1; save(); foot.replaceChildren(); const goal = sum(me); line.textContent = 'Kostucha dmucha w dłonie.'; await wait(700);
    while (sum(her) < goal && !d.res) { let v = 1 + R.ri(S, 6); const s = sum(her); if (d.cheat < 0 && s + 7 > goal && s + 7 <= 13 && (s + v <= goal || s + v > 13) && R.rnd(S) < .7) { v = 7; d.cheat = her.length; } her.push(v); hers1(v, her.length - 1); save(); vib(12); draw(); await wait(620); if (S?.cur?.data !== d) return; }
    if (d.res) return; const s = sum(her); if (s > 13) return fin(true, 'Kostucha ma za dużo.'); if (s === goal) return fin(true, 'Remis, więc wygrywasz.'); const t = d.first && d.cheat >= 0 ? 'Kostucha zgarnia kości trochę za szybko. Coś się tu nie zgadza.' : '„No i pięknie. Moje.”'; line.textContent = t; timer = setTimeout(() => { if (S?.cur?.data === d) fin(false, t); }, d.cheat >= 0 ? 3600 : 900);
  }
  if (d.res) end(); else if (d.stop) hers(); else foot.replaceChildren(h('button', 'go', 'Dorzuć kość', () => { if (d.stop || d.res) return; const v = 1 + R.ri(S, 6); me.push(v); save(); mine(v); vib(12); draw(); if (sum(me) > 13) fin(false, 'Za dużo.'); else if (sum(me) === 13) hers(); }), h('button', 'go red', 'Wystarczy', () => { if (!d.stop && !d.res) hers(); }));
};
SCR.zakopt = ({ win, big }) => { const back = eff => { const l = fx(eff); go('out', { a: win ? 'kostucha_angry' : 'kostucha_smile', t: win ? '„Idź już, zanim się odegram.” Jej pionek wraca na początek planszy.' : '„Miło się grało. Mnie.” Jej pionek wraca na początek planszy.', l }); }; const c = big ? 2 : 1;
  page({ a: win ? 'kostucha_angry' : 'kostucha_smile', title: win ? 'Twoja wygrana' : 'Jej wygrana', text: win ? '„No dobrze. Co chcesz?”' : '„Co wolisz stracić?”', cls: 'short', opts: win ? [{ ic: 'bone', t: 'Kość spod jej stołu', s: S.ch < 6 ? 'Lepsza niż te z tej planszy' : 'Jedna z jej własnych', on: () => back({ bone: 'random+', ob: big ? 20 : 0 }) }, { ic: 'heart', t: 'Trochę życia', s: `Leczy ${50 * c}%`, on: () => back({ hp: .5 * c }) }, S.dlug > 0 ? { ic: 'dlug', t: 'Skreśl dług', s: c === 1 ? 'Jedną kreskę' : 'Dwie kreski', on: () => back({ dlug: -c }) } : { ic: 'coin', t: 'Obole', on: () => back({ ob: 25 * c + S.ch * 5 }) }] : [{ ic: 'c', t: 'Czystą ścianę', s: 'Na jednej z noszonych kości pojawi się czaszka', on: () => back({ skull: 1 }) }, { ic: 'heart', t: 'Trochę siebie', s: '−5 do największego życia', on: () => back({ max: -5 }) }, { ic: 'coin', t: 'Obole', s: obole(15 + S.ch * 8), off: S.ob < 15 + S.ch * 8, on: () => back({ ob: -(15 + S.ch * 8) }) }] }); };

// ---- the end
SCR.final = () => { S.own = R.ownLeft(S); S.guilt = S.mem.filter(x => x === 'b').length; page({ a: FINAL.a, title: 'Świt', text: FINAL.t, opts: Object.entries(ENDINGS).filter(([, e]) => !e.bad && !(e.need && !S.flags[e.need]) && !(e.secret && S.caught < 3)).map(([k, e]) => ({ ic: { swit: 'heart', miejsce: 'boss', hanka: 'candle', partia: 'dice' }[k], t: e.o, on: () => go('ending', { id: k }) })) }); };
SCR.ending = ({ id }) => {
  const e = ENDINGS[id], n = R.night(S), was = nightsOpen(); S.own = R.ownLeft(S); S.guilt = S.mem.filter(x => x === 'b').length; if (!meta.ends.includes(id)) setMeta({ ends: [...meta.ends, id] }); if (!S.counted) { S.counted = 1; setMeta({ runs: meta.runs + 1 }); } const snap = load('snap', null);
  const chr = Object.keys(CHRONICLE).filter(k => S.flags[k]).map(k => `<p>${CHRONICLE[k]}</p>`).join(''), mem = S.mem.map((m, i) => m ? `<p>${MEMORY[i + 1].n}: ${MEMORY[i + 1].v[m === 'b' ? 1 : 0][1].toLowerCase()}.</p>` : '').join('');
  if (id !== 'pionek' && !S.won) { S.won = 1; S.opened = n + 1 > was; if (S.opened) setMeta({ night: n + 1 }); } save();
  const nx = id === 'pionek' ? '' : S.opened && NIGHTS[n + 1] ? `<div class="newn">${svg('candle')}<p><b>${NIGHTS[n + 1].n}</b> jest otwarta. ${NIGHTS[n + 1].d}</p></div>` : S.opened ? `<div class="newn">${svg('candle')}<p>To była ostatnia noc. Wszystkie sześć za tobą.</p></div>` : '';
  page({ a: e.a, kick: `Zakończenie ${meta.ends.length} z 5`, title: e.n, cls: 'nomenu', text: e.t(S), body: h('div', 'rise', `${nx}<h2 style="font-size:30px;margin:18px 0 10px">Kronika</h2>${chr}${mem}<p>Twoje własne kości: ${S.own} z 5. Złamane i oddane: ${S.stats.broken}. Największy cios: ${S.stats.best}. Kostucha przyłapana na oszustwie: ${S.caught} ${pl(S.caught, 'raz', 'razy', 'razy')}.</p>`), foot: [id === 'pionek' && snap ? go1(`Wróć na początek: ${CHAPTERS[snap.ch].n}`, () => { snap.dlug = Math.min(snap.dlug, 4); snap.hp = snap.max; resume(snap); }, 'red') : null, go1(id === 'pionek' ? 'Wróć do stołu' : 'Odejdź od stołu', () => go('leave'))].filter(Boolean) });
};
// one bone stays in the ground for the next game. Your own ones do not: somebody counts them
SCR.leave = () => {
  const l = S.bones.filter(b => !R.isOwn(b)).sort((a, b) => S.body.includes(b.uid) - S.body.includes(a.uid)), done = o => { if (o !== undefined) setMeta({ bone: o }); S.over = true; save(); go('title'); }; if (!l.length) return done(S.flags.dug ? null : undefined);
  page({ a: 'ev_grob', title: 'Zostaw jedną kość', text: 'Zakop jedną zdobytą kość. W następnej grze znajdziesz ją w grobie, trochę słabszą.\n\n„Tylko zapamiętaj, gdzie” mówi Kostucha. „Ja nie pilnuję.”', cls: 'short nomenu', body: boneList(l, b => done({ id: b.id, t: b.t, f: b.f })), foot: h('button', 'lnk rise', 'Nic nie zostawiaj', once(() => done(S.flags.dug ? null : undefined))) });
};

// ---- sheets
function sheet(title, html, ...els) { const s = h('div', 'sheet'), b = h('div', 'box', `${title ? `<h2>${title}</h2>` : ''}${html || ''}`); add(b, ...els); b.append(h('button', 'lnk', 'Zamknij', () => close())); const close = s.close = () => { s.remove(); }; s.onclick = e => { if (e.target === s) close(); }; s.append(b); over.append(s); return s; }
function ask(t, p, yes, on) { const s = sheet(t, `<p>${p}</p>`, h('button', 'go red', yes, once(() => { s.close(); on(); }))); }
const boneInfo = b => `<p class="lore">${BONES[b.id].l}</p><div class="faces ${R.isOwn(b) ? 'own' : ''}">${b.f.map(f => face(f)).join('')}</div>${b.t ? `<p><b>${TRAITS[b.t].n}.</b> ${TRAITS[b.t].d}</p>` : ''}${where(b) ? `<p>${where(b)}: ${slotTxt(SLOTS[S.body.indexOf(b.uid)].k)}</p>` : ''}`;
const boneSheet = b => sheet(BONES[b.id].n, boneInfo(b));
function fightBone(i) { const d = C.dice[i], b = R.boneBy(S, d.uid); if (!b) return; S.tips.brk = 1; if (V.d.test) return boneSheet(b); const can = S.bones.length > 3 && C.dice.length > 3 && !d.gone, on = C.breakUid === d.uid; const s = sheet(BONES[b.id].n, boneInfo(b), can ? h('p', '', on ? 'Pęknie, gdy naciśniesz Zagraj.' : `Złamana policzy się w tym zagraniu za trzy, a potem zniknie na zawsze.${R.isOwn(b) ? ' <b>To twoja własna kość.</b>' : ''}`) : null, can ? h('button', 'go red', on ? 'Jednak nie łam' : 'Złam kość', () => { C.breakUid = on ? null : d.uid; vib(on ? 8 : [30, 20, 30]); if (!on) shake(5); s.close(); refresh(); }) : null); }
function enemySheet(e) { const d = ENEMIES[e.id], l = R.intent(S, C, e); sheet(d.n, `<p class="lore">${d.l}</p>${d.tr ? `<p><b>Zasada.</b> ${ETRAITS[d.tr]}</p>` : ''}<p><b>Teraz.</b> ${d.tr === 'mgla' ? 'Nie wiadomo.' : l.map(m => INT[m.k](m)).join(' ')}</p>${e.id === 'kostucha' ? `<p><b>Jej kości.</b></p><div class="faces">${e.kd.map((s, i) => face([s, i === e.cheat ? 7 : 4])).join('')}</div>` : ''}`); }
const legend = () => `<div class="legend">${['o', 't', 'k', 'm', 'c', 'd'].map(s => `${svg(s)}<span><b>${SYM[s].n[0].toUpperCase() + SYM[s].n.slice(1)}</b><br>${SYM[s].d}</span>`).join('')}</div>`;
const symSheet = () => sheet('Znaki', `<p>Zbieraj takie same znaki. Dodaj ich oczka i pomnóż przez liczbę kości.</p>${legend()}`);
function rules() { sheet('Zasady', `<p><b>Tura.</b> Rzucasz wszystkimi kośćmi. Dotknij tych, które chcesz zatrzymać, a resztę przerzuć. Masz na to dwa przerzuty. Potem naciśnij Zagraj.</p><p><b>Liczenie.</b> Zbieraj takie same znaki. Dodaj ich oczka i pomnóż przez liczbę kości. Trzy ostrza po 2 to 6 × 3, czyli 18. Liczą się wszystkie kości, te na stole też.</p><p>Nad zatrzymanymi kośćmi widać, co masz do tej pory. Gra pokazuje samo działanie, mnożysz w głowie. Tylko gardę liczy za ciebie.</p>${legend()}<p><b>Wróg.</b> Nad nim widać, co zaraz zrobi. Kreski na paskach pokazują, ile życia ubędzie w tej turze. Gdy wrogów jest kilku, dotknij tego, w którego celujesz. Drugie dotknięcie pokaże jego opis.</p><p><b>Łamanie.</b> Przytrzymaj kość, żeby ją złamać. W tym zagraniu policzy się za trzy, a potem zniknie na zawsze.</p><p><b>Szkielet.</b> Każde miejsce w szkielecie coś dodaje. Prawa ręka na przykład wzmacnia ostrza. Kości wrogów są mocniejsze od twoich, ale swoich pilnuj. Na końcu ktoś je policzy.</p><p><b>Plansza.</b> Każdy krok skraca świecę. Gdy zgaśnie, Kostucha rusza za tobą. Jeśli cię dogoni, gracie w Trzynaście.</p><p><b>Dług.</b> Gdy przegrasz walkę, tracisz kość i dostajesz kreskę. Po siódmej kresce gra się kończy.</p><p><b>Noce.</b> Gdy wygrasz całą grę, otwiera się następna noc, trudniejsza. Na koniec możesz zakopać jedną kość i wykopać ją w następnej grze.</p><p class="lore">„Oszukuję tylko czasem. Patrz mi na ręce.”</p>`); }
function menuBtn() { const b = h('button', 'corner l', svg('menu'), menu); b.setAttribute('aria-label', 'Menu'); return b; }
function menu() {
  const fl = S.relics.map(r => `<p><b>${RELICS[r].n}.</b> ${RELICS[r].d}</p>`).join(''), s = sheet('', `<h2 style="margin-bottom:12px">${CHAPTERS[S.ch].n}</h2>${nightNote()}${fl || '<p class="lore">Nie masz jeszcze żadnych fantów ani blizn.</p>'}`);
  const box = s.querySelector('.box'), row = (t, on) => { const b = h('button', 'opt', `<span class="b">${t}</span>`, on); box.insertBefore(b, box.lastChild); return b; }; row('Zasady', () => { s.close(); rules(); });
  const big = row(`Większy tekst: ${meta.big ? 'tak' : 'nie'}`, () => { setMeta({ big: !meta.big }); big.firstChild.textContent = `Większy tekst: ${meta.big ? 'tak' : 'nie'}`; }); if (navigator.vibrate) { const v = row(`Wibracje: ${meta.vib ? 'tak' : 'nie'}`, () => { setMeta({ vib: !meta.vib }); v.firstChild.textContent = `Wibracje: ${meta.vib ? 'tak' : 'nie'}`; vib(20); }); }
  row('Odejdź od stołu (gra się zapisuje)', () => { s.close(); const leave = () => busy || going ? setTimeout(leave, 120) : go2title(); leave(); });
}
const go2title = async () => { const keep = S; save(); S = null; await go('title'); };

// ---- the skeleton
const POS = { czaszka: [50, 9], prawa: [28, 53], lewa: [72, 53], zebra: [40, 29], nogi: [57, 74], kregoslup: [50, 42], serce: [62, 24] };
function bodySheet() {
  S.tips.body = 1; let sel = 0; const n = R.slotsOpen(S), p = h('div', 'page'), sk = h('div', 'skeleton'), q = h('div', 'in'); art('szkielet'); sk.style.backgroundImage = 'url(assets/art/szkielet.webp)'; add(p, sk, q);
  const draw = () => {
    sk.replaceChildren(); for (let i = 0; i < n; i++) { const b = S.body[i] != null ? R.boneBy(S, S.body[i]) : null, d = b ? dom(b) : null, x = h('button', `slot ${i === sel ? 'on' : ''} ${b && R.isOwn(b) ? 'own' : ''} ${b ? '' : 'empty'}`, b ? svg(d[0]) + (d[1] ? `<b>${d[1]}</b>` : '') : svg('x'), () => { sel = i; vib(6); draw(); }); x.style.left = POS[SLOTS[i].k][0] + '%'; x.style.top = POS[SLOTS[i].k][1] + '%'; x.setAttribute('aria-label', SLOTS[i].n); sk.append(x); }
    const cur = S.body[sel] != null ? R.boneBy(S, S.body[sel]) : null; q.replaceChildren(h('h1', '', SLOTS[sel].n), h('p', '', `W tym miejscu: ${slotTxt(SLOTS[sel].k)}.`)); q.firstChild.style.cssText = 'font-size:34px;margin-bottom:2px';
    if (cur) { const c = h('button', 'bone on', boneHTML(cur), () => boneSheet(cur)); q.append(c); } const bag = S.bones.filter(b => !S.body.includes(b.uid)); q.append(h('h2', '', bag.length ? 'W worku' : 'Worek jest pusty')); q.lastChild.style.cssText = 'font-size:24px;margin:20px 0 8px';
    for (const b of bag.reverse()) q.append(h('button', 'bone', boneHTML(b), () => { S.body[sel] = b.uid; vib(12); save(); p.scrollTo({ top: 0, behavior: 'smooth' }); draw(); const t = sk.children[sel]; t.animate?.([{ transform: 'translate(-50%,-50%) scale(1.6)' }, { transform: 'translate(-50%,-50%) scale(1.14)' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); }));
    const on = S.body.slice(0, n).map((u, i) => [u, i]).filter(([u, i]) => u != null && i !== sel); if (on.length) { q.append(h('h2', '', 'Zamień miejscami')); q.lastChild.style.cssText = 'font-size:24px;margin:20px 0 8px'; for (const [u, i] of on) q.append(h('button', 'bone', boneHTML(R.boneBy(S, u)), () => { S.body[i] = S.body[sel] ?? null; S.body[sel] = u; vib(12); save(); p.scrollTo({ top: 0, behavior: 'smooth' }); draw(); })); }
  }; draw(); const x = h('button', 'corner r', svg('x'), () => { p.remove(); x.remove(); }); x.setAttribute('aria-label', 'Zamknij'); over.append(p, x);
}

// ---- start
addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
if ('serviceWorker' in navigator && location.protocol !== 'file:' && !/[?&]nosw/.test(location.search)) { navigator.serviceWorker.register('sw.js').catch(() => {}); navigator.serviceWorker.ready.then(() => { offline = true; navigator.storage?.persist?.(); const e = document.getElementById('off'); if (e) e.textContent = OFF[1]; }); }
window.__K = { get S() { return S; }, get C() { return C; }, go, R, B, st, fresh, set S(v) { S = v; }, setC: v => { C = v; }, chapter, get busy() { return busy; }, play: playTurn, reroll };
Promise.race([document.fonts.ready.then(() => Promise.all(['700 20px Grenze', '400 18px Fell'].map(f => document.fonts.load(f, 'ął5')))), new Promise(r => setTimeout(r, 2500))]).then(() => { G.clearFaces(); G.resize(); go('title', {}, true); });

// ---- tutorial: one guided fight with a rat on a throwaway save, then the real game starts clean
const TUT = [
  { k: 'Znaki', t: 'Na kościach są znaki. <b>Ostrze</b> rani wroga, <b>garda</b> cię osłania, <b>krew</b> leczy, <b>mór</b> truje. <b>Czaszka</b> rani ciebie.<br>Masz już dwa ostrza. <b>Dotknij ich</b>, żeby je zatrzymać.' },
  { k: 'Przerzut', t: 'Zatrzymane kości zostają. Resztę możesz rzucić jeszcze raz: naciśnij <b>Przerzuć</b>.<br>Masz dwa przerzuty na turę. Pokazują je kropki na przycisku.' },
  { k: 'Mnożenie', t: '<b>Zbieraj takie same znaki.</b> Dodaj ich oczka i pomnóż przez liczbę kości. Trzy ostrza po 2 to 6 × 3, czyli 18.<br>Liczą się też kości na stole. Gotowe? Naciśnij <b>Zagraj</b>.' },
  { k: 'Zamiar wroga', t: 'Nad szczurem widać, co zaraz zrobi. Ostrze z liczbą to cios. Zatrzyma go <b>garda</b>. Jeśli masz jej za mało, resztę stracisz z życia.<br>Kreski na pasku pokazują, ile ubędzie.' },
  { k: 'Łamanie', t: 'Masz kłopoty? <b>Przytrzymaj palec na kości</b>, żeby ją złamać. W tym zagraniu policzy się za trzy, a potem zniknie na zawsze.<br>Tutaj nic nie tracisz, więc spróbuj.' },
  { k: 'Twoja gra', t: 'To wszystko. Dokończ walkę ze szczurem.' },
];
function startTut(o) { S = R.newGame(4242, 0); S.tut = o; S.tutI = 0; S.q = []; C = null; go('fight', { tut: 1, ids: ['szczury'], kind: 'n' }); }
function tutRig() { const e = C.en[0]; e.hp = e.max = 44; [3, 0, 0, 2, 2].forEach((f, i) => { if (C.dice[i]) C.dice[i].face = f; }); }
function coach() {
  const step = () => { const c = S.tutI; if (c === 0 && (C.dice.some(d => d.held) || C.turn > 1)) return 1; if (c === 1 && (C.rr < C.rrMax || C.turn > 1)) return 2; if (c === 2 && C.turn > 1) return 3; if (c === 3 && C.turn > 2) return 4; if (c === 4 && (C.turn > 3 || C.breakUid != null)) return 5; return c; };
  let n; while ((n = step()) !== S.tutI) S.tutI = n;
  V.coach?.remove(); const x = TUT[S.tutI], box = h('div', 'coach rise', `<small>Nauka ${Math.min(S.tutI + 1, TUT.length - 1)} z ${TUT.length - 1}: ${x.k}</small><p>${x.t}</p>`);
  box.append(h('button', 'lnk', 'Pomiń naukę', () => ask('Pominąć naukę?', 'Zasady znajdziesz potem w menu.', 'Pomiń', () => endTut(null))));
  V.coach = box; V.root.append(box); V.rule.textContent = '';
}
function endTut(win) {
  const o = S.tut; V.coach?.remove(); setMeta({ tut: 1 }); const done = () => { if (o.title) { S = null; C = null; return go('title'); } S = R.newGame(undefined, o.night || 1); S.q = []; S.tips = { hold: 1, roll: 1, play: 1, int: 1, brk: 1 }; C = null; chapter(1); };
  if (win === null) return done();
  C = null; page({ a: win ? 'kostucha_smile' : 'kostucha', title: win ? 'Umiesz grać' : 'Szczur wygrał', cls: 'nomenu',
    text: (win ? '„No proszę, szczur. Zobaczymy, jak pójdzie z większymi.”' : '„Przegrana ze szczurem. Dobrze, to była próba, nie zapisuję.”') + '\n\nZapamiętaj trzy rzeczy. Takie same znaki się mnożą. Nad wrogiem widać jego ruch. Złamana kość liczy się za trzy i znika.',
    foot: go1(o.title ? 'Wróć do menu' : 'Zaczynamy naprawdę', done, 'red') });
}
