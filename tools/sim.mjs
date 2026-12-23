// Balance check: a middling player goes through the whole campaign many times. Run: node tools/sim.mjs [runs] [night 1-6]
import * as R from '../js/rules.js';
import { BONES } from '../js/data/bones.js';
const RUNS = +(process.argv[2] || 200), NIGHT = +(process.argv[3] || 1), STYLE = process.argv[4] || 'o';
const val = (b, want) => b.f.reduce((a, [s, v]) => a + (s === want ? v + 1.5 : s === 'd' ? v + 1 : s === '-' ? 0 : s === 'c' ? -v * .4 : v * .45), 0) + (b.t ? ({ blizniak: 9, stadna: 5, rosnaca: 5, echo: 8, cien: 5, samotna: 1 }[b.t] ?? 3) : 0);
function dress(S) {
  const n = R.slotsOpen(S), left = [...S.bones], body = Array(n).fill(null), take = (i, w) => { left.sort((a, b) => val(b, w) - val(a, w)); const b = left.shift(); if (b) body[i] = b.uid; };
  if (n > 6) take(6, STYLE); take(2, 't'); take(1, STYLE); if (n > 5) take(5, STYLE); take(4, STYLE); take(0, STYLE); take(3, STYLE === 'o' ? 't' : STYLE); S.body = body;
}
function turn(S, C) {
  const inc = () => R.incoming(S, C), decide = () => {
    const danger = inc(), G = R.calc(S, C), hpAll = C.en.filter(e => e.hp > 0).reduce((a, e) => a + e.hp + e.guard, 0), maxO = Math.max(G.o.pow, 0);
    if (maxO >= hpAll) return 'o'; if (danger > S.hp * .38 || danger >= S.hp) return 't'; if (STYLE === 'm' && C.en[C.target].mor > C.en[C.target].hp) return 't'; return STYLE;
  };
  while (C.rr > 0) {
    const w = decide(); C.wildTo = w === 'c' ? null : w; const G = R.calc(S, C);
    if (w === 't' && G.t.pow >= inc()) break; if (w === 'o' && G.o.pow >= C.en.filter(e => e.hp > 0).reduce((a, e) => a + e.hp + e.guard, 0)) break;
    C.dice.forEach((d, i) => { const [s] = R.rawFace(S, C, i); const keep = s === w || s === 'd'; if (d.held !== keep) R.toggleHold(S, C, i); });
    if (!R.reroll(S, C).length) break;
  }
  const w = decide(); C.wildTo = w === 'c' ? null : w; C.target = C.en.map((e, i) => [e, i]).filter(([e]) => e.hp > 0).sort((a, b) => a[0].hp - b[0].hp)[0][1];
  R.play(S, C); if (!C.over) R.beginTurn(S, C);
}
export function fight(S, ids, o) { dress(S); const C = R.startFight(S, ids, o); let t = 0; while (!C.over && t++ < 60) turn(S, C); if (!C.over) { C.over = 'lose'; S.stall = (S.stall || 0) + 1; } return { C, t }; }
const T = {}; const rec = (ch, k, win, t, lost) => { const x = T[ch + k] ||= { n: 0, w: 0, t: 0, l: 0 }; x.n++; x.w += win; x.t += t; x.l += lost; };
let ends = [], debts = [];
for (let run = 0; run < RUNS; run++) {
  const S = R.newGame(run * 7919 + 13, NIGHT); let dead = false;
  for (S.ch = 1; S.ch <= 6 && !dead; S.ch++) {
    const plan = ['n', 'n', 'n', 'f', 'n', 'n', 'e', 'f', 's', 'b'];
    for (const p of plan) {
      if (p === 'f') { if (S.hp < S.max * .7) R.heal(S, S.max * .4); else { const b = R.boneBy(S, S.body[1] ?? S.body[0]); if (b) { const i = b.f.findIndex(f => f[0] === '-' || f[0] === 'c'); R.carve(S, b.uid, i < 0 ? 0 : i, i < 0 ? null : STYLE); } } continue; }
      if (p === 's') { if (S.hp < S.max * .8 && S.ob >= R.priceHeal(S)) { S.ob -= R.priceHeal(S); R.heal(S, S.max * .3); } const sh = R.makeShop(S); if (sh.relics[0] && S.ob >= R.priceRelic(S)) { S.ob -= R.priceRelic(S); S.relics.push(sh.relics[0]); } for (const b of sh.bones) if (S.ob >= R.priceBone(S, b)) { S.ob -= R.priceBone(S, b); R.addBone(S, b); } continue; }
      for (;;) {
        const hp0 = S.hp, { C, t } = fight(S, R.fightFor(S, p), { kind: p }), win = C.over === 'win'; rec(S.ch, p, win, t, win ? (hp0 - S.hp) / S.max : 1);
        if (win) { const r = R.rewards(S, C), rel = r.find(x => x.relic), bs = r.filter(x => x.bone).sort((a, b) => val(b.bone, STYLE) - val(a.bone, STYLE)); if (rel && R.rnd(S) < .5) S.relics.push(rel.relic); else R.addBone(S, bs[0].bone); break; }
        S.dlug++; S.stats.falls++; if (S.dlug >= 7) { dead = true; break; }
        S.hp = Math.round(S.max * .7); if (S.bones.length > 5) R.dropBone(S, R.pick(S, S.bones).uid); if (p !== 'b') break;
      }
      if (dead) break;
    }
    if (dead) { ends.push(S.ch); break; }
    const bl = R.randomRelic(S, 'blizna'); if (bl === 'b_zycie') S.max += 20; if (bl === 'b_dlug') S.dlug = Math.max(0, S.dlug - 2); if (bl) S.relics.push(bl); S.max += 8 + S.ch * 2; S.hp = Math.min(S.max, S.hp + S.max * .5);
  }
  if (!dead) ends.push(7); debts.push(S.dlug); S.ch = Math.min(6, S.ch); if (S.stall) T.stall = (T.stall || 0) + S.stall;
}
console.log('noc', NIGHT, 'styl', STYLE, 'ukończone', ends.filter(x => x === 7).length / RUNS, 'dług śr.', debts.reduce((a, b) => a + b) / RUNS, 'padło na planszy', [1, 2, 3, 4, 5, 6].map(c => ends.filter(e => e === c).length).join(' '), 'pat', T.stall || 0);
for (const k of Object.keys(T).filter(k => k !== 'stall').sort()) { const x = T[k]; console.log(k, 'wygrane', (x.w / x.n * 100).toFixed(0) + '%', 'tury', (x.t / x.n).toFixed(1), 'strata życia', (x.l / x.n * 100).toFixed(0) + '%'); }
