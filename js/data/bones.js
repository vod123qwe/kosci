// Bones = dice. Face notation: symbol + pips. o blade, t guard, k blood, m plague, c skull, d ghost (wild), - blank.
export const SYM = {
  o: { n: 'ostrze', d: 'Rani wroga. Gdy ten padnie, reszta ciosu trafia w następnego.' },
  t: { n: 'garda', d: 'Zatrzymuje ciosy wroga w tej turze.' },
  k: { n: 'krew', d: 'Leczy.' },
  m: { n: 'mór', d: 'Trucizna. Omija gardę i rani co turę, za każdym razem o połowę słabiej.' },
  c: { n: 'czaszka', d: 'Rani ciebie. Za to trzy naraz biją wszystkich wrogów. To Taniec śmierci.' },
  d: { n: 'duch', d: 'Zastępuje dowolny znak oprócz czaszki. Ty wybierasz który.' },
  '-': { n: 'puste', d: 'Nic.' },
};
export const SLOTS = [
  { k: 'czaszka', n: 'Czaszka', d: 'mór +1' },
  { k: 'prawa', n: 'Prawa ręka', d: 'ostrze +1' },
  { k: 'lewa', n: 'Lewa ręka', d: 'garda +1' },
  { k: 'zebra', n: 'Żebra', d: 'krew +1' },
  { k: 'nogi', n: 'Nogi', d: '+1 po przerzucie' },
  { k: 'kregoslup', n: 'Kręgosłup', d: 'każdy znak +1' },
  { k: 'serce', n: 'Serce', d: 'kość liczy się za dwie' },
];
export const TRAITS = {
  stadna: { n: 'Stadna', d: 'Lubi towarzystwo. Gdy masz 2 takie same znaki, dostaje +1, przy 4 dostaje +2, przy 6 dostaje +3.' },
  zlodziej: { n: 'Złodziejska', d: 'Zagrana jako ostrze kradnie obole, po jednym za każde oczko.' },
  pamiec: { n: 'Pamiętliwa', d: 'Jeśli ją zatrzymasz, w następnej turze pokaże tę samą ścianę.' },
  przekorna: { n: 'Przekorna', d: 'Ma więcej oczek, jeśli ją w tej turze przerzucisz.' },
  cierpliwa: { n: 'Cierpliwa', d: 'Ma więcej oczek, jeśli jej w tej turze nie przerzucisz.' },
  samotna: { n: 'Samotna', d: 'Jeśli żadna inna kość nie ma tego znaku, liczy się potrójnie.' },
  uparta: { n: 'Uparta', d: 'Nie da się jej przerzucić.' },
  blizniak: { n: 'Bliźniacza', d: 'Liczy się za dwie kości.' },
  cien: { n: 'Dziki czerep', d: 'Jej czaszki działają jak duchy.' },
  krwiopijca: { n: 'Krwiopijca', d: 'Zabiera ci 2 życia za każdym razem, gdy ją zagrasz.' },
  echo: { n: 'Echo', d: 'Kopiuje kość z poprzedniego miejsca w szkielecie. W czaszce nic nie daje.' },
  rosnaca: { n: 'Rosnąca', d: 'Po każdej wygranej walce jedna jej ściana dostaje oczko.' },
};
const B = (n, tier, f, t, l) => ({ n, tier, f: f.split(' '), t: t || null, l });
export const BONES = {
  wcz: B('Twoja czaszka', 0, 'd1 k1 m1 o1 t1 c1', null, 'Twoja głowa. Sporo z niej wyleciało.'),
  wpr: B('Twoja prawa ręka', 0, 'o2 o2 o1 o1 t1 c1', null, 'Trzymała coś małego i zimnego.'),
  wle: B('Twoja lewa ręka', 0, 't2 t2 t1 t1 o1 c1', null, 'Sama zasłania ci twarz przed ciosem.'),
  wze: B('Twoje żebro', 0, 't1 t1 k1 k1 o1 -', null, 'Pod nim już nic nie bije.'),
  wno: B('Twoja piszczel', 0, 'o1 o1 t1 t1 d1 -', null, 'Zna drogę do domu.'),

  szczury: B('Szczurzy ząb', 1, 'o2 o2 o1 m1 m1 c1', 'stadna', 'Szczury nigdy nie gryzą w pojedynkę.'),
  wrony: B('Krucza kostka', 1, 'o2 o2 o1 d1 d1 c1', 'zlodziej', 'Wrona wyjęła ją komuś z ręki.'),
  wisielec: B('Palec wisielca', 1, 'o3 o3 t2 t1 - c1', null, 'Złodzieje noszą taki na szczęście.'),
  dziad: B('Kość dziada', 1, 't2 t2 k1 k1 d1 -', null, 'Wytarta od proszenia o jałmużnę.'),
  strach: B('Słomiana kość', 1, 't3 t3 t2 t2 - c1', null, 'Lekka. W środku jest słoma.'),
  grabarz: B('Łopatka Grabarza', 1, 'o3 o3 t3 t3 d2 c2', 'blizniak', 'Grabarz kopał nią groby.'),

  topielec: B('Palce topielca', 2, 't3 t3 m2 m2 o3 c1', 'pamiec', 'Jak raz złapią, to trzymają.'),
  kikimora: B('Wrzeciono Kikimory', 2, 'd2 d2 o2 o3 m2 c2', 'przekorna', 'Nawinięta jest na nim czerwona nić.'),
  rusalka: B('Grzebień rusałki', 2, 'k2 k2 k1 d2 m2 -', null, 'Został w nim jasny włos.'),
  ognik: B('Iskra z bagna', 2, 'm3 m2 m2 d2 - -', 'samotna', 'Jeszcze trochę świeci.'),
  flisak: B('Wiosło z piszczeli', 2, 'o4 o4 o3 t3 t3 c2', 'uparta', 'Płynie, gdzie chce.'),
  wodnik: B('Rybi kręg Wodnika', 2, 't4 t4 k2 k2 m3 d3', 'blizniak', 'Przyłóż do ucha, a usłyszysz wodę.'),

  wilki: B('Wilczy kieł', 3, 'o4 o3 o3 o3 - c2', 'stadna', 'Należał do najgłodniejszego w stadzie.'),
  licho: B('Palec Licha', 3, 'o5 o4 c3 c3 d3 d3', 'cien', 'Jakkolwiek go położysz, pokazuje na ciebie.'),
  wilkolak: B('Szpon wilkołaka', 3, 'o6 o6 o5 o4 - c3', 'krwiopijca', 'Jest na nim ślad po obrączce.'),
  zmora: B('Kostka Zmory', 3, 'm4 m3 d3 d3 t4 c2', 'cierpliwa', 'W nocy robi się cięższa.'),
  bezkost: B('Cudza kość', 3, '- - - - - -', 'echo', 'Nie wiadomo, czyja była.'),
  leszy: B('Poroże Leszego', 3, 't5 t5 t4 k3 o5 d3', 'rosnaca', 'Dalej rośnie.'),

  strzyga: B('Drugie serce Strzygi', 4, 'o5 o5 k3 k3 d4 c3', 'blizniak', 'Strzyga ma dwa serca. To jest zapasowe.'),
  upior: B('Kieł upiora', 4, 'k5 k4 o7 o7 - c3', 'krwiopijca', 'Dalej ciągnie do krwi.'),
  mamuna: B('Podmieniona kość', 4, 'd5 d4 d4 c4 c4 -', 'cien', 'Ktoś ją podrzucił do kołyski.'),
  psy: B('Ogniwo z budy', 4, 'o5 o5 o4 t5 t5 c3', 'stadna', 'Z łańcucha, którego nikt nie odpiął.'),
  medyk: B('Dziób medyka', 4, 'm5 m4 m4 t6 k3 -', 'cierpliwa', 'Pachnie octem i goździkami.'),
  panna: B('Kostka Morowej Panny', 4, 'm5 m5 m4 d5 k4 c4', 'blizniak', 'Morowa Panna macha chustą i cała wieś choruje.'),

  mnich: B('Czerep mnicha', 5, 'c4 c4 c4 c4 d6 t7', null, 'W środku ktoś się ciągle modli.'),
  pokutnik: B('Cierniowe żebro', 5, 't8 t8 o8 o7 - c4', 'krwiopijca', 'Kłuje przy każdym ruchu.'),
  dzwonnik: B('Serce dzwonu', 5, 'o9 o9 t9 m7 - c5', 'samotna', 'Słychać je w trzech wsiach.'),
  chor: B('Śpiewający ząb', 5, 'c4 c4 m6 m6 d6 d6', 'cien', 'Cicho nuci.'),
  rycerz: B('Palce rycerza', 5, 't8 t8 o7 o7 d5 c4', 'pamiec', 'Dalej ściskają miecz.'),
  bies: B('Kopyto Biesa', 5, 'o9 o8 m7 d7 c6 c6', 'blizniak', 'Podkute złotem. Fałszywym.'),

  pionek: B('Kość pionka', 6, 'o8 t8 d7 d7 d7 c5', null, 'Ktoś przed tobą zaszedł prawie do końca.'),
  sobowtor: B('Kość z lustra', 6, 'o9 o9 t9 k7 m8 d8', 'przekorna', 'Wygląda dokładnie jak twoja.'),
  cien: B('Cień kości', 6, '- - - - - -', 'echo', 'Rzuca cień nawet po ciemku.'),
};
// generic bones: archetype x tier
const ARCH = {
  ostra: ['Ostra', 'o3 o2 o2 - c1 d1'], twarda: ['Twarda', 't3 t2 t2 o2 - -'], swieta: ['Święta', 'k2 k1 k1 t2 d1 -'],
  zgnila: ['Zgniła', 'm2 m2 m1 d1 - c1'], czarna: ['Czarna', 'c2 c2 c2 c1 d2 o3'], pstra: ['Pstra', 'o2 t2 k1 m1 d1 d1'],
};
const PLACE = ['', 'z rozstajów', 'z mokradła', 'z boru', 'z Zimnej Wody', 'z kostnicy', 'spod stołu'];
const LORE = { ostra: 'Ktoś ją długo ostrzył.', twarda: 'Kiedyś pękła i zrosła się grubiej.', swieta: 'Podobno po jakimś świętym.', zgnila: 'Lepiej potem umyć ręce.', czarna: 'Takich lepiej nie podnosić z ziemi.', pstra: 'Zrośnięta z kilku różnych.' };
const ADD = [0, 0, 1, 2, 3, 5, 6];
for (let t = 1; t <= 6; t++) for (const a in ARCH) BONES[a + t] = {
  n: `${ARCH[a][0]} kość ${PLACE[t]}`, tier: t, gen: true, t: null, l: LORE[a],
  f: ARCH[a][1].split(' ').map(x => x === '-' ? x : x[0] + (+x[1] + (x[0] === 'k' || x[0] === 'c' ? Math.round(ADD[t] * (x[0] === 'c' ? .8 : .6)) : ADD[t]))),
};
export const GENERIC_TRAITS = ['stadna', 'pamiec', 'przekorna', 'cierpliwa', 'samotna', 'rosnaca'];
