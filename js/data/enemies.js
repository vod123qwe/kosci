// hp and attack are multipliers of the chapter base. Moves: a attack (a.5x3 = 3 hits), b guard, m plague on you, s steal dice,
// l lock dice, c skull face, r fewer rerolls, u strength, h heal (part of max), w wait, z summon.
export const BASE = { hp: [0, 42,98,205,360,700,1250], atk: [0, 8,13,21,32,56,86] };
const E = (n, ch, hp, pat, o = {}) => ({ n, ch, hp, pat, ...o });
export const ENEMIES = {
  szczury: E('Szczur moru', 1, .5, ['a.6', 'a.5', 'm.25'], { l: 'Przyszedł razem z chorobą.' }),
  wrony: E('Wrona', 1, .55, ['a.5x2', 's1', 'a.7'], { l: 'Porywa kości ze stołu.' }),
  wisielec: E('Wisielec', 1, 1.15, ['a1', 'l2', 'a1.4'], { l: 'Urwał się ze sznura i jest zły.' }),
  dziad: E('Dziad proszalny', 1, 1.05, ['b1', 'a1.1', 'a.5x2'], { tr: 'obol', l: 'Prosi o jałmużnę. Jak nie dasz, sam weźmie.' }),
  strach: E('Strach na wróble', 1, 1.9, ['r1', 'a1.3', 'b1.4', 'a.7x2'], { elite: 1, tr: 'zmora', l: 'W nocy schodzi z tyczki.' }),
  grabarz: E('Grabarz', 1, 3.1, ['a1', ['s1', 'b1'], 'a.6x2', 'w', 'a2.2'], { boss: 1, l: 'Dół już wykopał. Na twoją miarę.' }),

  topielec: E('Topielec', 2, 1.1, ['s1', 'a1.1', ['a.7', 's1']], { l: 'Ciągnie pod wodę wszystko, co złapie.' }),
  kikimora: E('Kikimora', 2, 1, ['a.8', 'c1', 'a.5x3'], { tr: 'nic', l: 'Wiąże ci kości czerwoną nicią.' }),
  rusalka: E('Rusałka', 2, .95, ['r1', 'a1.1', 'h.25'], { l: 'Śpiewa kołysankę, którą znasz.' }),
  ognik: E('Błędny ognik', 2, .6, ['m.35', 'a.8', 'a.5x2'], { tr: 'mgla', l: 'Mały, szybki i złośliwy.' }),
  flisak: E('Flisak bez twarzy', 2, 1.8, ['w', 'a2.1', 'b1.2', 'a.8x2'], { elite: 1, l: 'Przewozi za darmo, ale tylko w jedną stronę.' }),
  wodnik: E('Wodnik', 2, 2.64, [['b1', 'a.6'], 'a1.3', 's2', ['a.6x2', 'm.2']], { boss: 1, tr: 'kubki', l: 'Pod kubkami trzyma dusze topielców.' }),

  wilki: E('Wilk', 3, .55, ['a.6', 'a.4x2', 'u.15'], { l: 'Najpierw długo patrzy.' }),
  licho: E('Licho', 3, 1.15, ['a1', 'c1', 'a.6x2'], { tr: 'pech', l: 'Przy nim wszystko się psuje.' }),
  wilkolak: E('Wilkołak', 3, 1.2, ['a.9', 'u.2', 'a.5x3'], { tr: 'furia', l: 'Kiedyś mieszkał we wsi.' }),
  zmora: E('Zmora', 3, 1, ['a.9', 'l2', 'm.3'], { tr: 'zmora', l: 'Siada śpiącym na piersi.' }),
  bezkost: E('Bezkost', 3, 1.9, ['s2', 'a1.3', ['s1', 'h.12'], 'a.7x2'], { elite: 1, tr: 'miekki', l: 'Nie ma kości, więc chce twoich.' }),
  leszy: E('Leszy', 3, 3, ['a1.1', ['b1', 'l2'], 'a.6x2', ['h.05', 'u.15'], 'a1.7'], { boss: 1, tr: 'kora', l: 'Pilnuje lasu i pamięta, kto co zrobił.' }),

  strzyga: E('Strzyga', 4, .85, ['a.6x2', 'a1.1', 'u.2'], { tr: 'dwaserca', l: 'Ma dwa serca, więc trzeba ją zabić dwa razy.' }),
  upior: E('Upiór', 4, 1.05, ['a1', 'a.5x2', 'b.8'], { tr: 'pije', l: 'Wstał z grobu, bo chce mu się pić.' }),
  mamuna: E('Mamuna', 4, 1, ['c1', 'a1.1', ['a.6', 'r1']], { l: 'Podmienia dzieci w kołyskach. Kości też.' }),
  psy: E('Wściekły pies', 4, .5, ['a.6', 'a.4x2', 'm.2'], { l: 'Dawno nikt go nie karmił.' }),
  medyk: E('Medyk moru', 4, 1.8, ['m.5', 'a1.2', ['h.12', 'b1'], 'm.4'], { elite: 1, l: 'Na wszystko ma jedno lekarstwo. Nikomu nie pomogło.' }),
  panna: E('Morowa Panna', 4, 2.9, ['m.5', 'a1.2', ['m.3', 'c1'], 'a.6x2', 'b1.3'], { boss: 1, tr: 'chusta', l: 'Macha chustą i ludzie chorują.' }),

  mnich: E('Mnich bez głowy', 5, 1.05, ['a1.1', 'b1', 'c1', 'a.7x2'], { l: 'Głowę nosi pod pachą.' }),
  pokutnik: E('Pokutnik', 5, 1.1, ['a.9', 'u.15', 'a1.2'], { tr: 'kolce', l: 'Cały jest w cierniach. Kto go bije, ten się kłuje.' }),
  dzwonnik: E('Dzwonnik', 5, 1.2, ['w', 'a1.9', 'r1'], { l: 'Dzwoni na pogrzebach. Dziś na twoim.' }),
  chor: E('Chórzysta', 5, .45, ['a.5', 'm.2', 'u.1'], { l: 'Fałszuje, ale głośno.' }),
  rycerz: E('Rycerz z krypty', 5, 1.8, ['b1.4', 'a1.6', 'a.8x2'], { elite: 1, tr: 'zbroja', l: 'Słabych ciosów nawet nie czuje.' }),
  bies: E('Bies', 5, 2.9, ['a1.2', ['a.6x2', 'r1'], 'u.12', 'a1.7', ['m.3', 'l2']], { boss: 1, tr: 'grzech', l: 'Zna twoje grzechy i lubi o nich słuchać.' }),

  pionek: E('Pionek', 6, .5, ['a.6', 'b.6', 'a.4x2'], { l: 'Też miał wrócić przed świtem.' }),
  sobowtor: E('Twoje odbicie', 6, 1.2, ['lustro', 'a.9', 'b1'], { tr: 'lustro', l: 'Wygląda jak ty i gra jak ty.' }),
  cien: E('Cień', 6, 1, ['s2', 'a1.2', ['a.6', 'c1']], { tr: 'mgla', l: 'Odkleił się od ściany i idzie za tobą.' }),
  kostucha: E('Kostucha', 6, 3.8, ['gra'], { boss: 1, tr: 'kostucha', l: '„No, siadaj. Teraz gramy naprawdę.”' }),
};
export const ETRAITS = {
  obol: 'Każdy cios, który przebije gardę, zabiera ci też 2 obole.',
  zmora: 'Masz o jeden przerzut mniej.',
  nic: 'Dwie twoje kości są związane nicią. Przerzucają się razem.',
  mgla: 'Nie widać, co zaraz zrobi.',
  kubki: 'Co turę osłaniają go kubki. Zagraj cztery takie same znaki, żeby stłuc jeden.',
  pech: 'W każdym zagraniu nie liczy ci się najwyższa kość.',
  furia: 'Gdy zostaje mu mniej niż połowa życia, bije o połowę mocniej.',
  miekki: 'Pierwszy cios w każdej turze zadaje mu tylko połowę.',
  kora: 'Co turę obrasta korą. To garda, która nie znika.',
  dwaserca: 'Po śmierci wstaje jeszcze raz.',
  pije: 'Leczy się o tyle, ile ci zabierze.',
  chusta: 'Gdy się leczysz, ona leczy się tak samo.',
  kolce: 'Rani cię każda kość, którą zagrasz jako ostrze.',
  zbroja: 'Nic mu nie robią ciosy słabsze niż jedna dziesiąta jego życia.',
  grzech: 'Co turę wybiera jeden znak. Każda kość z tym znakiem dodaje mu siły.',
  lustro: 'Czasem oddaje ci część twojego ostatniego ciosu.',
  kostucha: 'Gra na tych samych zasadach co ty. Prawie.',
};
// encounters per chapter: [normal sets], elite, boss
export const FIGHTS = {
  1: { n: [['szczury', 'szczury'], ['wrony', 'wrony'], ['wisielec'], ['dziad'], ['szczury', 'wrony'], ['szczury', 'szczury', 'szczury']], e: ['strach'], b: ['grabarz'] },
  2: { n: [['topielec'], ['kikimora'], ['rusalka'], ['ognik', 'ognik'], ['ognik', 'rusalka']], e: ['flisak'], b: ['wodnik'] },
  3: { n: [['wilki', 'wilki'], ['licho'], ['wilkolak'], ['zmora'], ['wilki', 'wilki', 'wilki']], e: ['bezkost'], b: ['leszy'] },
  4: { n: [['strzyga'], ['upior'], ['mamuna'], ['psy', 'psy'], ['psy', 'mamuna']], e: ['medyk'], b: ['panna'] },
  5: { n: [['mnich'], ['pokutnik'], ['dzwonnik'], ['chor', 'chor', 'chor'], ['chor', 'mnich']], e: ['rycerz'], b: ['bies'] },
  6: { n: [['pionek', 'pionek'], ['sobowtor'], ['cien'], ['pionek', 'pionek', 'pionek']], e: ['rycerz', 'pionek'], b: ['kostucha'] },
};
