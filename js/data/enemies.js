// hp and attack are multipliers of the chapter base. Moves: a attack (a.5x3 = 3 hits), b guard, m plague on you, s steal dice,
// l lock dice, c skull face, r fewer rerolls, u strength, h heal (part of max), w wait, z summon.
export const BASE = { hp: [0, 42,98,205,360,700,1250], atk: [0, 8,13,21,32,56,86] };
const E = (n, ch, hp, pat, o = {}) => ({ n, ch, hp, pat, ...o });
export const ENEMIES = {
  szczury: E('Szczur moru', 1, .5, ['a.6', 'a.5', 'm.25'], { l: 'Przyszły przed chorobą. Albo z nią.' }),
  wrony: E('Wrona', 1, .55, ['a.5x2', 's1', 'a.7'], { l: 'Kradnie kości. Dosłownie.' }),
  wisielec: E('Wisielec', 1, 1.15, ['a1', 'l2', 'a1.4'], { l: 'Pyta, która godzina. Zawsze jest za późno.' }),
  dziad: E('Dziad proszalny', 1, 1.05, ['b1', 'a1.1', 'a.5x2'], { tr: 'obol', l: 'Daj, ile masz. Resztę sam weźmie.' }),
  strach: E('Strach na wróble', 1, 1.9, ['r1', 'a1.3', 'b1.4', 'a.7x2'], { elite: 1, tr: 'zmora', l: 'Wrony się go nie boją. Ty tak.' }),
  grabarz: E('Grabarz', 1, 3.1, ['a1', ['s1', 'b1'], 'a.6x2', 'w', 'a2.2'], { boss: 1, l: 'Wykopał dół na miarę. Twoją.' }),

  topielec: E('Topielec', 2, 1.1, ['s1', 'a1.1', ['a.7', 's1']], { l: 'Ciągnie na dno wszystko, co unosisz.' }),
  kikimora: E('Kikimora', 2, 1, ['a.8', 'c1', 'a.5x3'], { tr: 'nic', l: 'Wiąże kości nicią. Jedna bez drugiej się nie ruszy.' }),
  rusalka: E('Rusałka', 2, .95, ['r1', 'a1.1', 'h.25'], { l: 'Śpiewa coś, co znasz z dzieciństwa.' }),
  ognik: E('Błędny ognik', 2, .6, ['m.35', 'a.8', 'a.5x2'], { tr: 'mgla', l: 'Nigdy nie wiesz, co zaraz zrobi.' }),
  flisak: E('Flisak bez twarzy', 2, 1.8, ['w', 'a2.1', 'b1.2', 'a.8x2'], { elite: 1, l: 'Przewozi za darmo. W jedną stronę.' }),
  wodnik: E('Wodnik', 2, 2.64, [['b1', 'a.6'], 'a1.3', 's2', ['a.6x2', 'm.2']], { boss: 1, tr: 'kubki', l: 'Pod kubkami trzyma dusze. Lubi, gdy pukają.' }),

  wilki: E('Wilk', 3, .55, ['a.6', 'a.4x2', 'u.15'], { l: 'Najpierw patrzą. Długo.' }),
  licho: E('Licho', 3, 1.15, ['a1', 'c1', 'a.6x2'], { tr: 'pech', l: 'Twoja najlepsza kość zawsze zawiedzie.' }),
  wilkolak: E('Wilkołak', 3, 1.2, ['a.9', 'u.2', 'a.5x3'], { tr: 'furia', l: 'Prosi, żeby się pospieszyć.' }),
  zmora: E('Zmora', 3, 1, ['a.9', 'l2', 'm.3'], { tr: 'zmora', l: 'Siada na piersi i liczy oddechy.' }),
  bezkost: E('Bezkost', 3, 1.9, ['s2', 'a1.3', ['s1', 'h.12'], 'a.7x2'], { elite: 1, tr: 'miekki', l: 'Nie ma kości. Bardzo chce mieć.' }),
  leszy: E('Leszy', 3, 3, ['a1.1', ['b1', 'l2'], 'a.6x2', ['h.05', 'u.15'], 'a1.7'], { boss: 1, tr: 'kora', l: 'Las nie pamięta twoich win. On tak.' }),

  strzyga: E('Strzyga', 4, .85, ['a.6x2', 'a1.1', 'u.2'], { tr: 'dwaserca', l: 'Trzeba ją zabić dwa razy.' }),
  upior: E('Upiór', 4, 1.05, ['a1', 'a.5x2', 'b.8'], { tr: 'pije', l: 'Pije tyle, ile mu dasz.' }),
  mamuna: E('Mamuna', 4, 1, ['c1', 'a1.1', ['a.6', 'r1']], { l: 'Podmienia to, co najcenniejsze.' }),
  psy: E('Wściekły pies', 4, .5, ['a.6', 'a.4x2', 'm.2'], { l: 'Czekał na kogoś, kto odepnie łańcuch.' }),
  medyk: E('Medyk moru', 4, 1.8, ['m.5', 'a1.2', ['h.12', 'b1'], 'm.4'], { elite: 1, l: 'Diagnoza jest zawsze ta sama.' }),
  panna: E('Morowa Panna', 4, 2.9, ['m.5', 'a1.2', ['m.3', 'c1'], 'a.6x2', 'b1.3'], { boss: 1, tr: 'chusta', l: 'Pomachała do ciebie. Pamiętasz?' }),

  mnich: E('Mnich bez głowy', 5, 1.05, ['a1.1', 'b1', 'c1', 'a.7x2'], { l: 'Trzyma głowę wysoko. W ręce.' }),
  pokutnik: E('Pokutnik', 5, 1.1, ['a.9', 'u.15', 'a1.2'], { tr: 'kolce', l: 'Każdy cios wraca do tego, kto bije.' }),
  dzwonnik: E('Dzwonnik', 5, 1.2, ['w', 'a1.9', 'r1'], { l: 'Dzwoni za każdego. Teraz za ciebie.' }),
  chor: E('Chórzysta', 5, .45, ['a.5', 'm.2', 'u.1'], { l: 'Śpiewają w trzech głosach o jednej śmierci.' }),
  rycerz: E('Rycerz z krypty', 5, 1.8, ['b1.4', 'a1.6', 'a.8x2'], { elite: 1, tr: 'zbroja', l: 'Słabe ciosy tylko go irytują.' }),
  bies: E('Bies', 5, 2.9, ['a1.2', ['a.6x2', 'r1'], 'u.12', 'a1.7', ['m.3', 'l2']], { boss: 1, tr: 'grzech', l: 'Zna twój grzech. Chce go usłyszeć.' }),

  pionek: E('Pionek', 6, .5, ['a.6', 'b.6', 'a.4x2'], { l: 'Też mieli wrócić przed świtem.' }),
  sobowtor: E('Twoje odbicie', 6, 1.2, ['lustro', 'a.9', 'b1'], { tr: 'lustro', l: 'Zna wszystkie twoje ruchy.' }),
  cien: E('Cień', 6, 1, ['s2', 'a1.2', ['a.6', 'c1']], { tr: 'mgla', l: 'Odkleił się od ściany i idzie.' }),
  kostucha: E('Kostucha', 6, 3.8, ['gra'], { boss: 1, tr: 'kostucha', l: 'No, siadaj. Teraz naprawdę.' }),
};
export const ETRAITS = {
  obol: 'Każdy cios, który dojdzie, kosztuje cię też obole.',
  zmora: 'Masz o jeden przerzut mniej.',
  nic: 'Dwie kości są związane nicią: przerzucają się razem.',
  mgla: 'Nie widać, co zamierza.',
  kubki: 'Kubki osłaniają go co turę. Cztery kości z tym samym znakiem tłuką kubek.',
  pech: 'Twoja najwyższa kość w każdym zagraniu się nie liczy.',
  furia: 'Poniżej połowy życia zaczyna bić o połowę mocniej.',
  miekki: 'Pierwszy cios w turze zadaje mu tylko połowę.',
  kora: 'Co turę obrasta korą. Kora nie znika.',
  dwaserca: 'Po śmierci wstaje jeszcze raz.',
  pije: 'Leczy się o tyle, ile ci zabierze.',
  chusta: 'Każde twoje leczenie leczy też ją.',
  kolce: 'Każda kość użyta jako ostrze rani cię.',
  zbroja: 'Ciosy słabsze niż jedna dziesiąta jego życia nic nie robią.',
  grzech: 'Co turę nazywa grzech. Każda kość z tym znakiem dodaje mu siły ciosu.',
  lustro: 'Czasem oddaje ci część twojego ostatniego ciosu.',
  kostucha: 'Gra tymi samymi zasadami co ty. Prawie.',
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
