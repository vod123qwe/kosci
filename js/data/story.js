// Story and events. Present tense, second person, no forms that reveal the hero's gender. No long dashes.
// eff: hp (share of max), hpn (flat), max, ob, dlug, bone ('random'|'random+'|id), relic ('random'|id), flag/unflag, carve (n), skull (n faces turn into skulls),
//      lose ('bone'), fight ('n'|'e'|[ids]), candle, reveal, away (Death's pawn goes back to the start), hanka (0|1)
// opt: { t, need:{ob,flag,noflag,mem}, eff, out } or with a dice test: test:{s,n}, win:{eff,out}, lose:{eff,out}
export const CHAPTERS = [null,
  { n: 'Rozstaje', s: 'Plansza pierwsza', k: 'Zaczniemy od czegoś prostego. Śnieg, szubienica, kilka szczurów. Klasyka.' },
  { n: 'Czarna Woda', s: 'Plansza druga', k: 'Teraz mokro. Nie patrz w wodę dłużej, niż ona patrzy na ciebie.' },
  { n: 'Bór', s: 'Plansza trzecia', k: 'Drzewa grają ze mną od dawna. Oszukują gorzej niż ja, za to są cierpliwe.' },
  { n: 'Zimna Woda', s: 'Plansza czwarta', k: 'Twoja wieś. Mówię, bo mogłoby ci umknąć. Trochę się zmieniła.' },
  { n: 'Kostnica', s: 'Plansza piąta', k: 'Kościół. Tu wszyscy mówią prawdę, bo nikt już nie słucha.' },
  { n: 'Stół', s: 'Plansza szósta', k: 'No i jesteśmy. Zostało nam trochę świecy i jedno krzesło za mało.' },
];
export const INTRO = [
  { a: 'ev_row', t: 'Najdłuższa noc w roku. Rów za wsią. Leżysz w śniegu z otwartymi oczami. Śnieg na nie pada, a ty nie mrugasz.' },
  { a: 'kostucha', t: '„Zimno? Nie. Już nie. To akurat dobra wiadomość.” Naprzeciwko ciebie stoi stół, a za stołem siedzi ona. Zsuwa okruszki chleba na bok.' },
  { a: 'kostucha', t: '„Zwykle po prostu zabieram. Ale noc jest długa, a ja mam dosyć pasjansa. Zagrajmy. Sześć plansz leży między tobą a twoim ciałem. Dojdziesz do końca przed świtem, to wstaniesz.”' },
  { a: 'ev_stol', t: '„Kostek nie mam. Ktoś je dawno temu ukradł. Zagramy tym, co masz przy sobie.” Patrzy na twoje ręce. Zaczynasz rozumieć, o jakie kości chodzi.' },
];
// Memory after each chapter: two versions. b is always the harder truth.
export const MEMORY = [null,
  { a: 'ev_reka', n: 'Klucz', p: 'Oddaję ci coś. Leżało pod językiem.', t: 'Żelazny klucz w twojej dłoni. Dom przy brodzie, drzwi, mróz. Przekręcasz.',
    v: [['Zamykasz, bo tak każe wieś. Dwunastu podnosi ręce, ty stoisz pod ścianą.', 'Wieś kazała'], ['Zamykasz, zanim ktokolwiek zdąży zapytać. Ręka nawet nie drży.', 'Nikt nie kazał']] },
  { a: 'ev_drzwi', n: 'Stukanie', p: 'To też twoje. Wyłowione.', t: 'Trzecia noc. Zza desek ktoś stuka. Cicho, równo, jakby liczył.',
    v: [['Zawracasz. Podchodzisz pod same drzwi i mówisz: słyszę. Tylko tyle.', 'Słyszę'], ['Przyspieszasz kroku i zaczynasz nucić, żeby zagłuszyć.', 'Nucisz']] },
  { a: 'ev_krzyz', n: 'Zapłata', p: 'Drzewa tego pilnowały. Nie wiem po co.', t: 'Sakiewka. Dwadzieścia monet za klucz i za milczenie. Są jeszcze ciepłe od czyjejś kieszeni.',
    v: [['Zakopujesz je pod krzyżem. Na groby, których jeszcze nie ma.', 'Zakopane'], ['Liczysz dwa razy. Zgadza się. Śpisz tej nocy dobrze.', 'Policzone']] },
  { a: 'ev_pozar', n: 'Ogień', p: 'To znalazłam w popiele.', t: 'Dom przy brodzie płonie. Ludzie stoją rzędem, odwróceni plecami. Ktoś trzyma pochodnię.',
    v: [['Ktoś inny. Biegniesz z wiadrem, ale lód na studni jest gruby.', 'Wiadro'], ['Ty. I nie odwracasz się plecami jak inni.', 'Pochodnia']] },
  { a: 'ev_hanka', n: 'Imię', p: 'Ostatnie. Tego sama nie chciałam nosić.', t: 'Dziewczynka z domu przy brodzie. Latarnia, za duży kożuch. Podnosi na ciebie oczy i woła cię po imieniu.',
    v: [['Zna cię, jak wszystkich we wsi. Nosiła ci chleb.', 'Sąsiadka'], ['Nie po imieniu. Woła tak, jak dzieci wołają tylko jedną osobę.', 'Krew']] },
];
export const MEM_AFTER = ['„Wygodna. Będzie ci w niej ciepło.”', '„Ciężka. Za to da się na niej oprzeć.”'];

const HANKA = { flag: 'hanka' };
export const EVENTS = [
  // ---- chapter openings and narrows
  { id: 'start1', ch: 1, fix: 1, n: 'Rozstaje', a: 'ev_krzyz', t: 'Cztery drogi, jeden krzyż, żadnych śladów poza twoimi. Na krzyżu czerwona wstążka. Obok, wciśnięte w śnieg, leży coś małego i białego.',
    o: [{ t: 'Podnieś kość', eff: { bone: 'ostra1' }, out: 'Pasuje do dłoni, jakby na nią czekała. „Szybko się uczysz” mówi ktoś za twoimi plecami.' }, { t: 'Zawiąż wstążkę mocniej', eff: { max: 6, hp: 1 }, out: 'Supeł trzyma. Przez chwilę ty też.' }] },
  { id: 'klucz1', ch: 1, fix: 1, n: 'Dziewczynka z latarnią', a: 'ev_hanka', t: 'Na drodze stoi dziewczynka w za dużym kożuchu. Trzyma latarnię. Płomień pali się równo, chociaż wieje. „Szukam domu przy brodzie” mówi. „Wszyscy mówią, że nie ma takiego domu.”\n\nW śniegu za nią nie ma śladów.',
    o: [{ t: 'Weź ją ze sobą', eff: { hanka: 1 }, out: 'Podaje ci rękę. Zimną, ale trzyma mocno. „Jestem Hanka” mówi. „A ty jesteś kimś, kogo znam.” W świetle latarni widzisz dalej.' },
      { t: 'Powiedz jej prawdę: nie żyjesz', eff: { hanka: 1, hpn: -6, flag: 'prawda' }, out: 'Długo patrzy na latarnię. „Mam na imię Hanka” mówi w końcu. „To czemu mi zimno?” Nie masz odpowiedzi. I tak idzie z tobą.' },
      { t: 'Zabierz latarnię i idź', eff: { relic: 'gromnica', flag: 'latarnia' }, out: 'Nie krzyczy. Zostaje na drodze i macha ci, dopóki widać światło. To najgorsza część.' }] },
  { id: 'start2', ch: 2, fix: 1, n: 'Przewóz', a: 'ev_lodz', t: 'Łódź przy brzegu, w łodzi latarnia i nikogo. Na dnie leżą obole, dokładnie tyle, ile kładzie się na oczy.',
    o: [{ t: 'Zabierz obole', eff: { ob: 24, skull: 1 }, out: 'Woda pod łodzią robi się cicha. Coś zapamiętało twoją twarz.' }, { t: 'Dołóż swoje', need: { ob: 8 }, eff: { ob: -8, relic: 'random' }, out: 'Łódź odbija sama. Po drugiej stronie na ławce leży coś, czego wcześniej nie było.' }, { t: 'Idź brzegiem', eff: { hp: .15 }, out: 'Dłużej, ale oddech wraca. Dziwne, że w ogóle go potrzebujesz.' }] },
  { id: 'klucz2', ch: 2, fix: 1, n: 'Kubki', a: 'ev_studnia', t: 'Pod studzienną cembrowiną stoją odwrócone gliniane kubki. Dwanaście. Pod każdym coś cicho puka.\n\n„Dusze topielców” mówi Kostucha. „Wodnik je zbiera. Ja się nie wtrącam, ale rachunki mi się przez niego nie zgadzają.”',
    o: [{ t: 'Podnieś wszystkie kubki', eff: { flag: 'kubki', hpn: -8 }, out: 'Dwanaście oddechów ucieka w górę. Jeden zatrzymuje się przy twoim uchu: „Zapamiętamy”. Woda cofa się ze wstydem.' },
      { t: 'Podnieś jeden, dla siebie', eff: { max: 10, hp: .3, flag: 'dusza' }, out: 'Połykasz, zanim zdążysz się rozmyślić. Smakuje chlebem i czyimś imieniem.' },
      { t: 'Zostaw. Nie twoja sprawa', eff: { ob: 15 }, out: 'Pukanie milknie, gdy odchodzisz. Znajdujesz w kieszeni obole. Ktoś płaci za milczenie. Znowu.' }] },
  { id: 'start3', ch: 3, fix: 1, n: 'Skraj', a: 'bg3', t: 'Las zaczyna się nagle, jak ściana. Na pierwszym drzewie ktoś wyciął nożem nacięcia. Tyle samo, ile masz długów. Pod spodem jest dużo miejsca.',
    o: [{ t: 'Zetnij jedno nacięcie', test: { s: 'o', n: 3 }, win: { eff: { dlug: -1 }, out: 'Żywica zalewa ranę. Kostucha chrząka: „Tego nie widziałam”.' }, lose: { eff: { hp: -.15 }, out: 'Nóż ześlizguje się i trafia w ciebie. Nacięcie zostaje.' } }, { t: 'Ukłoń się i wejdź', eff: { hp: .2, flag: 'uklon' }, out: 'Gałęzie rozsuwają się o dłoń. Tyle wystarczy.' }] },
  { id: 'klucz3', ch: 3, fix: 1, n: 'Oferta', a: 'kostucha', t: 'Na środku ścieżki stoi stół. Kostucha rozłożyła na nim chustę, jakby handlowała na targu.\n\n„Dziecko cię spowalnia” mówi. „Oddaj mi je, a skreślę dwa długi. Zrobiłabym to łagodnie. Robię to łagodnie od zawsze, tylko nikt nie pyta.”', alt: { flag: 'hanka', t: 'Na środku ścieżki stoi stół. Kostucha siedzi przy nim sama. „Dziewczynka z rozstajów pytała o ciebie” mówi. „Powiedziałam, że nie masz czasu. Zagrasz o to, żebym zapomniała, jak wyglądała?”' },
    o: [{ t: 'Oddaj Hankę', need: { flag: 'hanka' }, eff: { hanka: 0, dlug: -2, flag: 'oddana' }, out: 'Hanka sama puszcza twoją rękę. „Ona mówi, że wie, gdzie jest dom.” Latarnia gaśnie. W lesie robi się o wiele ciemniej, niż powinno.' },
      { t: 'Odmów', need: { flag: 'hanka' }, eff: { max: 8, hp: .25, flag: 'odmowa' }, out: '„Głupio” mówi Kostucha, ale zwija chustę powoli, jakby coś ją rozbawiło. Hanka ściska ci palce.' },
      { t: 'Zagraj o pamięć', need: { noflag: 'hanka' }, test: { s: 'd', n: 2 }, win: { eff: { dlug: -1, bone: 'random+' }, out: '„Już nie pamiętam” mówi Kostucha. Ty też już nie. To chyba gorzej.' }, lose: { eff: { skull: 2 }, out: '„A ja pamiętam wszystkich” mówi i dotyka twoich kości. Czernieją od środka.' } },
      { t: 'Przejdź obok bez słowa', eff: { candle: 3 }, out: 'Nie odprowadza cię wzrokiem. Nie musi, nie ma czym.' }] },
  { id: 'start4', ch: 4, fix: 1, n: 'Zimna Woda', a: 'bg4', t: 'Znasz tę studnię. Znasz ten płot. Na drzwiach krzyże z wapna, na progach miski, których nikt nie zabrał. W jednym oknie pali się czerwone światło.\n\nPsy nie szczekają. Patrzą.',
    o: [{ t: 'Napij się ze studni', test: { s: 'k', n: 1 }, win: { eff: { hp: .5 }, out: 'Woda jest czysta. Lód trzymał ją z dala od wszystkiego.' }, lose: { eff: { hp: -.12, skull: 1 }, out: 'Coś w wiadrze miało włosy.' } }, { t: 'Zbierz miski z progów', eff: { ob: 30 }, out: 'Pod każdą obol. Wieś płaciła, żeby ktoś w końcu przyszedł.' }] },
  { id: 'klucz4', ch: 4, fix: 1, n: 'Dom przy brodzie', a: 'ev_drzwi', t: 'Deski na krzyż, gwoździe wbite krzywo, w pośpiechu. Na dole, przy samym progu, odcisk małej dłoni.\n\nHanka zatrzymuje się. „To tu” mówi. „Czemu ktoś zabił drzwi?”\n\nKlucz w twojej kieszeni robi się ciepły.', alt: { flag: 'hanka', t: 'Deski na krzyż, gwoździe wbite krzywo, w pośpiechu. Na dole, przy samym progu, odcisk małej dłoni. Zza drzwi słychać stukanie. Ciche, równe, jakby ktoś liczył.\n\nKlucz w twojej kieszeni robi się ciepły.' },
    o: [{ t: 'Oderwij deski gołymi rękami', eff: { hp: -.2, flag: 'otwarte', max: 12 }, out: 'Paznokcie, drzazgi, gwoździe. Za drzwiami jest tylko popiół i małe krzesło. Stukanie ustaje. Ktoś w końcu odpowiedział.' },
      { t: 'Powiedz: to moja ręka je zabiła', eff: { flag: 'wyznanie', dlug: -1 }, out: 'Cisza jest długa. Potem coś lekkiego dotyka twojego rękawa. „Wiem” mówi cicho dziecięcy głos. „Szukałam domu. Nie winnego.”' },
      { t: 'Skłam: to nie ten dom', eff: { ob: 20, flag: 'klamstwo' }, out: 'Idziesz dalej. Klucz stygnie. Czujesz w kieszeni monety, których nikt tam nie wkładał.', }] },
  { id: 'start5', ch: 5, fix: 1, n: 'Kruchta', a: 'ev_kosciol', t: 'Drzwi kościoła są otwarte. W kruchcie stoi misa, a w misie zamiast wody drobne kości, jak ziarno. Każdy, kto wchodzi, coś zostawia. Każdy, kto wychodzi, coś bierze.',
    o: [{ t: 'Zostaw kość, weź kość', eff: { lose: 'bone', bone: 'random+' }, out: 'Wymiana jest uczciwa. Pierwsza tej nocy.' }, { t: 'Zanurz ręce', eff: { carve: 2 }, out: 'Kości w misie szepczą, gdzie ciąć.' }, { t: 'Przeżegnaj się i przejdź', eff: { hp: .25 }, out: 'Stary gest. Ciało pamięta, że kiedyś pomagał.' }] },
  { id: 'klucz5', ch: 5, fix: 1, n: 'Konfesjonał', a: 'ev_konfesjonal', t: 'Za kratką ktoś siedzi. Paznokcie stukają o drewno.\n\n„No, słucham” mówi głos, uprzejmy i trochę znudzony. „Dom przy brodzie. Kto zamknął drzwi? Powiedz głośno. Jedno zdanie i będzie ci lżej.”',
    o: [{ t: 'Powiedz: ja', eff: { hp: -.25, flag: 'spowiedz', relic: 'random' }, out: 'Za kratką zapada cisza. „To nudne” mówi głos, wyraźnie urażony. „Większość się wykręca.” Coś spada na podłogę po twojej stronie.' },
      { t: 'Powiedz: wieś kazała', eff: { bone: 'czarna5', skull: 1 }, out: '„Oczywiście, że kazała” mruczy głos z czułością. Przez kratkę wysuwa się kość, jeszcze ciepła.' },
      { t: 'Włóż rękę przez kratkę', test: { s: 'o', n: 4 }, win: { eff: { bone: 'random+', ob: 40 }, out: 'Trzymasz go za kołnierz, zanim zdąży zniknąć. Zostaje ci w garści kość i sakiewka.' }, lose: { eff: { hp: -.3 }, out: 'Zęby. Bardzo dużo zębów.' } }] },
  { id: 'start6', ch: 6, fix: 1, n: 'Blat', a: 'bg6', t: 'Pole pod twoimi stopami jest z drewna. Wokół stoją pionki. Mają twarze. Niektóre jeszcze ruszają ustami.\n\n„Mówiłam ci, że czasem gram?” Głos dochodzi z góry, zewsząd. „Z tobą też już grałam. Trzy razy. Nie pamiętasz, bo umarli nie mają pamięci. Mają tylko wersje.”',
    o: [{ t: 'Zapytaj, co było ostatnim razem', eff: { hp: .3, flag: 'pytanie' }, out: '„Doszło do tego stołu i wstało od niego. A potem samo położyło się w rowie. Nie umiało z tym żyć, więc przyszło grać od nowa.”' }, { t: 'Nie wierz jej', eff: { max: 15, hp: .3 }, out: '„I bardzo dobrze” mówi. „Oszukuję przecież.”' }] },
  { id: 'klucz6', ch: 6, fix: 1, n: 'Krzesło', a: 'end_miejsce', t: 'Na środku stołu stoi puste krzesło, a na nim chusta. Kostucha siada na podłodze obok i rozciera kolana.\n\n„Wiesz, czemu z tobą gram? Bo szukam kogoś na swoje miejsce. Kogoś, kto wie, jak ciężkie są drzwi. Pomyśl o tym. A teraz wstań i mnie pokonaj, bo za darmo nie oddam.”',
    o: [{ t: 'Przymierz chustę', eff: { bone: 'random+', flag: 'chusta' }, out: 'Jest cieplejsza, niż wygląda. Pasuje. To cię martwi najbardziej.' }, { t: 'Podaj jej rękę, żeby wstała', eff: { dlug: -1, hp: .4, flag: 'reka' }, out: 'Waży tyle co nic. „Nikt tego nie robi” mówi i szybko odwraca głowę.' }] },

  // ---- crossroads
  { id: 'szubienica', ch: 1, n: 'Stara szubienica', a: 'bg1', t: 'Szubienica stoi pusta. Został kawałek sznura i pieniek obok. Tabliczka mówi: ZAJĘTE.',
    o: [{ t: 'Odetnij sznur', test: { s: 'o', n: 2 }, win: { eff: { relic: 'sznur' }, out: 'Sznur zwija ci się w dłoni jak kot.' }, lose: { eff: { fight: ['wisielec'] }, out: '„Przecież jest napisane” mówi ktoś nad tobą.' } }, { t: 'Usiądź na pieńku i odpocznij', eff: { hp: .25, candle: -2 }, out: 'Wygodne. Podejrzanie wygodne. Świeca w tym czasie trochę schodzi.' }] },
  { id: 'wrozka', ch: 1, n: 'Karty na śniegu', a: 'ev_krzyz', t: 'Ktoś rozłożył na śniegu karty i odszedł. Wiatr ich nie rusza. Trzy leżą zakryte.',
    o: [{ t: 'Odkryj pierwszą', eff: { ob: 18 }, out: 'Dziewiątka dzwonkowa. Spod karty wysypują się obole.' }, { t: 'Odkryj środkową', eff: { reveal: 1 }, out: 'To nie karta, tylko mapa. Plansza odsłania się aż po horyzont.' }, { t: 'Odkryj ostatnią', eff: { bone: 'random+', dlug: 1 }, out: 'Dama pik mruga do ciebie. Pod nią leży kość, a na odwrocie rachunek.' }] },
  { id: 'jama', ch: 1, n: 'Szczurza jama', a: 'ev_grob', t: 'W skarpie jest dziura. Ze środka bije ciepło i pisk. Na dnie coś błyszczy.',
    o: [{ t: 'Sięgnij głęboko', test: { s: 't', n: 2 }, win: { eff: { bone: 'szczury', ob: 12 }, out: 'Gryzą, ale rękaw wytrzymuje. Wyciągasz pełną garść.' }, lose: { eff: { hp: -.18, ob: 12 }, out: 'Masz obole. One mają kawałek ciebie.' } }, { t: 'Zatkaj jamę kamieniem', eff: { max: 4, hp: .1 }, out: 'Pisk cichnie. Mała rzecz, a jednak.' }] },

  // ---- black water
  { id: 'siec', ch: 2, n: 'Sieć', a: 'bg2', t: 'Między palami rozpięta jest sieć, a w sieci kości, ryby i jedna ręka, która nadal próbuje rozwiązać węzeł.',
    o: [{ t: 'Pomóż ręce', eff: { bone: 'topielec' }, out: 'Ręka ściska twoją, krótko i mocno, a potem zostaje. Cała. To chyba prezent.' }, { t: 'Przetnij sieć i zbierz resztę', test: { s: 'o', n: 3 }, win: { eff: { bone: 'random', ob: 20 }, out: 'Jedno cięcie i wszystko spada ci pod nogi.' }, lose: { eff: { hp: -.15 }, out: 'Sieć ciągnie w dół. Wyrywasz się bez łupu.' } }] },
  { id: 'odbicie', ch: 2, n: 'Odbicie', a: 'ev_lodz', t: 'Woda jest tak spokojna, że widzisz w niej swoją twarz. Oddycha. Ty nie.',
    o: [{ t: 'Zanurz twarz', eff: { max: 8, skull: 1 }, out: 'Przez chwilę oddychacie razem. Potem ono zostaje pod wodą i patrzy z żalem.' }, { t: 'Wrzuć kość', eff: { lose: 'bone', hp: 1 }, out: 'Kręgi rozchodzą się bardzo długo. Czujesz się, jakby ktoś ci coś darował.' }, { t: 'Odwróć wzrok', eff: {}, out: 'Słusznie. Kątem oka widzisz, że ono nie odwróciło.' }] },
  { id: 'flet', ch: 2, n: 'Flet z trzciny', a: 'bg2', t: 'Na kładce siedzi chłopak bez cienia i struga flet. „Zagram ci” mówi. „Ale każda melodia kosztuje.”',
    o: [{ t: 'Zapłać za kołysankę', need: { ob: 15 }, eff: { ob: -15, hp: .6 }, out: 'Znasz ją. Ktoś śpiewał ci ją, zanim zamknął drzwi.' }, { t: 'Zapłać za marsz', need: { ob: 15 }, eff: { ob: -15, carve: 1 }, out: 'Kości układają się w rytm. Jedna wyraźnie prosi o nóż.' }, { t: 'Zabierz flet', eff: { bone: 'rusalka', dlug: 1 }, out: 'Nie broni się. Patrzy tylko na twoje palce i liczy, ile ci ich zostało.' }] },

  // ---- forest
  { id: 'jaga', ch: 3, n: 'Chatka', a: 'ev_chata', t: 'Chatka kuca na kurzej łapie i odwraca się do ciebie drzwiami. W środku ktoś gotuje.\n\n„Masz dobre kości” mówi staruszka, nie podnosząc wzroku znad garnka. „Szkoda, żeby się zmarnowały na nią. Zjesz coś?”',
    o: [{ t: 'Zjedz', eff: { hp: 1, skull: 1 }, out: 'Najlepsza zupa w twoim życiu i zaraz po nim. Nie pytasz, na czym.' }, { t: 'Oddaj kość do garnka', eff: { lose: 'bone', carve: 3 }, out: 'Miesza trzy razy w lewo. „Teraz tnij” mówi i podaje ci nóż.' }, { t: 'Zajrzyj do pieca', test: { s: 'm', n: 2 }, win: { eff: { relic: 'random' }, out: 'W popiele leży coś, co nie chciało się spalić.' }, lose: { eff: { hp: -.25 }, out: '„Ciekawscy są najchudsi” wzdycha i zatrzaskuje drzwiczki na twojej ręce.' } }] },
  { id: 'ule', ch: 3, n: 'Barcie', a: 'ev_ule', t: 'Pnie z wyrzeźbionymi twarzami. W ustach każdej brzęczą pszczoły. W grudniu. Jedna twarz jest trochę podobna do twojej.',
    o: [{ t: 'Podbierz miód', test: { s: 't', n: 3 }, win: { eff: { hp: .5, max: 6 }, out: 'Ciemny, gorzki, ciepły. Wraca czucie w palcach.' }, lose: { eff: { hp: -.2, max: 6 }, out: 'Miód jest wart żądeł. Prawie.' } }, { t: 'Szepnij pszczołom, kto umarł', eff: { dlug: -1, hpn: -5 }, out: 'Tak się robi w domu, żeby nie odleciały. Wymieniasz imiona. Trwa to bardzo długo.' }] },
  { id: 'dol', ch: 3, n: 'Wilczy dół', a: 'ev_grob', t: 'Dół z zaostrzonymi palami. Na dnie wilk, żywy, i człowiek, już nie. Wilk patrzy na ciebie bez złości.',
    o: [{ t: 'Wyciągnij wilka', test: { s: 'k', n: 2 }, win: { eff: { bone: 'wilki', hp: .2, flag: 'wilk' }, out: 'Kuleje do lasu i ogląda się raz. Na śniegu zostawia ci kieł.' }, lose: { eff: { hp: -.2 }, out: 'Strach gryzie pierwszy. Wilk ucieka i nie ma ci tego za złe.' } }, { t: 'Przeszukaj człowieka', eff: { ob: 26, fight: ['wilki', 'wilki'] }, out: 'Sakiewka jest ciężka. Wilk woła resztę.' }] },

  // ---- the village
  { id: 'wesele', ch: 4, n: 'Wesele', a: 'ev_karczma', t: 'W karczmie trwa wesele. Goście siedzą równo, nikt się nie rusza, muchy łażą po torcie. Panna młoda ma wolne miejsce obok siebie.',
    o: [{ t: 'Usiądź i wznieś toast', eff: { hp: .4, ob: -10 }, out: '„Gorzko” mówi ktoś bez ust. Wódka parzy prawdziwie.' }, { t: 'Zdejmij pannie pierścionek', eff: { relic: 'random', fight: ['strzyga'] }, out: 'Palec schodzi razem z pierścionkiem. Panna młoda wstaje.' }, { t: 'Zamknij jej oczy', eff: { max: 8, hp: .1 }, out: 'Ktoś powinien był to zrobić tydzień temu.' }] },
  { id: 'kolyska', ch: 4, n: 'Kołyska', a: 'ev_drzwi', t: 'W pustej izbie kołysze się kołyska. Sama. Pod kocykiem leży kawałek drewna z namalowaną buzią.',
    o: [{ t: 'Kołysz dalej', eff: { hp: .35 }, out: 'Drewno zasypia. Ty prawie też.' }, { t: 'Zabierz drewno', eff: { bone: 'mamuna' }, out: 'W świetle okazuje się kością. Bardzo lekką.' }, { t: 'Spal kołyskę', eff: { flag: 'ogien', skull: -2 }, out: 'Płomień jest czysty. Coś ciemnego wychodzi z twoich kości razem z dymem.' }] },
  { id: 'soltys', ch: 4, n: 'Sołtys', a: 'bg4', t: 'Sołtys siedzi za stołem w izbie gromadzkiej. Przed nim lista nazwisk, przy każdym krzyżyk. Zostało jedno puste miejsce i pióro w kałamarzu.\n\n„Podpisz” mówi, chociaż nie ma żuchwy. „Brakuje nam tylko ciebie.”',
    o: [{ t: 'Podpisz', eff: { dlug: 1, ob: 60 }, out: 'Sołtys odsuwa szufladę. Dla wspólników zawsze coś było.' }, { t: 'Podrzyj listę', test: { s: 'o', n: 4 }, win: { eff: { dlug: -1, bone: 'random' }, out: 'Papier krzyczy dwunastoma głosami i cichnie. Sołtys rozsypuje się z ulgą.' }, lose: { eff: { hp: -.25 }, out: 'Papier jest z czyjejś skóry i nie daje się rozerwać. Za to ty tak.' } }] },

  // ---- ossuary
  { id: 'sciana', ch: 5, n: 'Ściana czaszek', a: 'bg5', t: 'Trzy tysiące czaszek, ułożonych równo. W jednym rzędzie jest wolne miejsce. Ktoś włożył tam karteczkę z twoim imieniem.',
    o: [{ t: 'Zabierz karteczkę', eff: { dlug: -1, hpn: -10 }, out: 'Atrament schodzi razem ze skórą palców. Trudno. Miejsce znów jest niczyje.' }, { t: 'Zabierz sąsiada', eff: { bone: 'mnich' }, out: '„Nareszcie” mówi czaszka. „Straszne tu przeciągi.”' }, { t: 'Policz je', eff: { reveal: 1, candle: -3 }, out: 'Trwa to długo, ale teraz wiesz dokładnie, kto gdzie leży.' }] },
  { id: 'organy', ch: 5, n: 'Organy', a: 'bg5', t: 'Organy mają piszczałki z kości udowych. Miech oddycha. Na pulpicie leżą nuty na jedną rękę.',
    o: [{ t: 'Zagraj', test: { s: 'd', n: 2 }, win: { eff: { carve: 2, hp: .2 }, out: 'Dwieście lat ciszy, a potem jeden czysty akord. Kości stroją się do niego.' }, lose: { eff: { skull: 2 }, out: 'Fałsz odbija się od sklepienia i wraca do ciebie, głęboko.' } }, { t: 'Wyrwij piszczałkę', eff: { bone: 'random+', fight: ['chor', 'chor'] }, out: 'Chór przestaje śpiewać. Chór patrzy.' }] },
  { id: 'swieca', ch: 5, n: 'Świeca z imieniem', a: 'ev_kosciol', t: 'W bocznej nawie płoną świece, każda z czyimś imieniem. Twoja jest krótka. Obok pali się inna, prawie cała: HANKA. Dziwne, bo przecież powinna być zgaszona.',
    o: [{ t: 'Przelej wosk na swoją', eff: { max: 20, hp: .5, flag: 'wosk' }, out: 'Jej płomień maleje, twój rośnie. Tak to właśnie działa. Tak to działało od początku.' }, { t: 'Osłoń jej płomień', eff: { flag: 'oslona', dlug: -1 }, out: 'Stoisz tak, aż przestaje drżeć. Kostucha chyba przestała liczyć.' }] },

  // ---- the table
  { id: 'pionki', ch: 6, n: 'Rozmowa z pionkiem', a: 'end_pionek', t: 'Pionek z twarzą kobiety rusza ustami. Pochylasz się. „Patrz jej na ręce” szepcze. „Na siódemki. Kość nie ma siódemki.”',
    o: [{ t: 'Zdejmij pionek z planszy', eff: { bone: 'pionek' }, out: 'W dłoni robi się ciepły, a potem lekki. „Dziękuję” mówi i już jej nie ma.' }, { t: 'Obiecaj, że wrócisz', eff: { hp: .4 }, out: '„Wszyscy obiecują” mówi pionek bez wyrzutu.' }] },
  { id: 'pasjans', ch: 6, n: 'Jej pasjans', a: 'ev_stol', t: 'Na brzegu stołu leży niedokończony pasjans. Brakuje jednego ruchu. Widzisz go od razu.',
    o: [{ t: 'Dokończ', eff: { dlug: -2 }, out: '„Trzysta lat” mówi Kostucha bardzo cicho. „Trzysta lat nad tym siedzę.”' }, { t: 'Zabierz jedną kartę', eff: { relic: 'karta', dlug: 1 }, out: 'Dama pik. Uśmiecha się, jakby od dawna chciała wyjść.' }] },

  // ---- anywhere
  { id: 'waga', ch: 0, n: 'Waga', a: 'ev_kram', t: 'Na pniu stoi waga. Na jednej szalce leży pióro, druga jest pusta. Z boku szpara na obole.',
    o: [{ t: 'Połóż kość', eff: { lose: 'bone', relic: 'random' }, out: 'Szalki drgają i wyrównują się. Pod spodem otwiera się szufladka.' }, { t: 'Połóż 20 oboli', need: { ob: 20 }, eff: { ob: -20, max: 10, hp: .2 }, out: 'Waga uznaje, że to uczciwe. Oddychasz głębiej.' }, { t: 'Zabierz pióro', eff: { reveal: 1, hpn: -4 }, out: 'Kłuje. Ale z góry wszystko widać lepiej.' }] },
  { id: 'obcy', ch: 0, n: 'Drugi gracz', a: 'ev_row', t: 'W śniegu siedzi ktoś, kto też gra. Ma już tylko cztery kości. „Zagrajmy o jedną” prosi. „Nie mam z kim ćwiczyć.”',
    o: [{ t: 'Zagraj uczciwie', test: { s: 'o', n: 3 }, win: { eff: { bone: 'random' }, out: 'Oddaje kość i uśmiecha się krzywo. „Dobre rzuty. Uważaj na nią.”' }, lose: { eff: { ob: -10 }, out: 'Bierze obole i dziękuje trzy razy.' } }, { t: 'Oddaj mu kość za darmo', eff: { lose: 'bone', dlug: -1 }, out: 'Nie wie, co powiedzieć. Gdzieś daleko ktoś skreśla kreskę.' }, { t: 'Zabierz mu wszystko', eff: { bone: 'random+', ob: 15, skull: 1 }, out: 'Nie broni się. Gdy się odwracasz, siedzi tak samo, tylko niżej.' }] },
  { id: 'zegar', ch: 0, n: 'Stojący zegar', a: 'bg6', t: 'Na pustkowiu stoi zegar szafkowy. Wahadło wisi nieruchomo. Drzwiczki są uchylone.',
    o: [{ t: 'Pchnij wahadło', eff: { candle: 4, away: 1 }, out: 'Rusza w tył. Świeca rośnie o palec, a kroki za tobą cofają się.' }, { t: 'Schowaj się w środku', eff: { hp: .45, candle: -3 }, out: 'Ciemno, sucho, tyka ci w plecach. Prawie jak sen.' }, { t: 'Wyrwij sprężynę', eff: { bone: 'random' }, out: 'Sprężyna okazuje się czyimś żebrem. Już cię to nie dziwi.' }] },
  { id: 'list', ch: 0, n: 'List', a: 'ev_reka', t: 'W dziupli tkwi koperta. Zaadresowana do ciebie, twoim pismem. W środku jedno zdanie: „Tym razem nie bierz jej za rękę”.',
    o: [{ t: 'Spal list', eff: { hp: .25 }, out: 'Grzeje dłużej, niż powinien.' }, { t: 'Zachowaj', eff: { max: 6, flag: 'list' }, out: 'Składasz go wzdłuż starych zagięć. Ktoś już go tak składał.' }, { t: 'Dopisz coś i odłóż', eff: { dlug: -1, hpn: -4 }, out: 'Pióra nie masz. Masz palec. Następnym razem będzie wiadomo więcej.' }] },
  { id: 'kowal', ch: 0, n: 'Kowal kości', a: 'ev_grob', t: 'Kowal bez twarzy pracuje przy zimnym kowadle. Wskazuje na ciebie, potem na młot, potem unosi dwa palce.',
    o: [{ t: 'Daj mu pracować', eff: { carve: 2, hpn: -6 }, out: 'Boli dokładnie tak, jak myślisz.' }, { t: 'Zapłać, żeby nie bolało', need: { ob: 18 }, eff: { ob: -18, carve: 2 }, out: 'Kiwa głową. Młot staje się lekki jak łyżka.' }, { t: 'Podziękuj i odejdź', eff: { ob: 8 }, out: 'Rzuca ci coś na odchodne. Reszta z cudzej zapłaty.' }] },
  { id: 'pogrzeb', ch: 0, n: 'Pogrzeb', a: 'ev_kosciol', t: 'Czterech niesie trumnę. Trumna jest otwarta i pusta. Zatrzymują się przy tobie i czekają.',
    o: [{ t: 'Zapłać, żeby poszli dalej', need: { ob: 12 }, eff: { ob: -12, max: 6 }, out: 'Biorą, liczą, idą. Gdzieś dalej ktoś krzyczy.' }, { t: 'Połóż się na chwilę', eff: { hp: .7, dlug: 1 }, out: 'Miękko. Kołyszą. Wysiadasz w ostatniej chwili, ale ktoś to zapisał.' }, { t: 'Walcz', eff: { fight: 'n', bone: 'random' }, out: 'Odkładają trumnę powoli. Zakasują rękawy.' }] },
  { id: 'lustro', ch: 0, n: 'Rama', a: 'ev_stol', t: 'Pusta rama po lustrze. Gdy przez nią patrzysz, widzisz stół, świecę i jej plecy. Karty ma rozłożone na kolanach. Wszystkie widać.',
    o: [{ t: 'Podejrzyj karty', eff: { reveal: 1, candle: 2 }, out: 'Teraz wiesz, co ma w ręku. Ona udaje, że nie wie, że wiesz.' }, { t: 'Zdmuchnij jej świecę', test: { s: 'd', n: 1 }, win: { eff: { away: 1, dlug: -1 }, out: 'Długo szuka krzesiwa. Klnie jak flisak.' }, lose: { eff: { candle: -3 }, out: 'Odwraca głowę. „Kto tu dmucha?” I dmucha sama.' } }] },
  { id: 'dziadek', ch: 0, n: 'Bajarz', a: 'ev_ogien', t: 'Przy ognisku starzec opowiada nikomu. „I wtedy” mówi „oni wszyscy wiedzieli, że w domu przy brodzie są jeszcze żywi. Każdy myślał, że powie ktoś inny.”',
    o: [{ t: 'Posłuchaj do końca', eff: { hp: .3, skull: 1 }, out: 'Koniec jest taki, jak pamiętasz. To najgorsze w tej historii.' }, { t: 'Popraw go', eff: { bone: 'random', hpn: -5 }, out: '„A, czyli tam też stoisz” mówi starzec i oddaje ci coś, co nosił za długo.' }, { t: 'Zasyp ognisko', eff: { ob: 14 }, out: 'W popiele zostają monety. Bajarzom też ktoś płaci.' }] },
];
export const eventBy = id => EVENTS.find(e => e.id === id);

// What Death says. Picked by situation, never twice in a row.
export const BARKS = {
  start: ['Twój ruch.', 'No, pokaż, co masz w środku.', 'Ładnie ci w tym świetle. Prawie jak żywa skóra.', 'Rzucaj. Nie młodniejemy. To znaczy, ty nie.', 'Stawiam na nich. Bez urazy.'],
  big: ['Uważaj, bo się przyzwyczaję.', 'No proszę. Boli mnie od samego patrzenia.', 'Kto cię tego nauczył? A, prawda. Ja.', 'To było prawie ładne.'],
  weak: ['I to wszystko?', 'Mrugnęłam. Było coś?', 'Śnieg pada mocniej.'],
  brk: ['Słyszysz? Tego się nie da skleić.', 'Trochę ciebie mniej. Trochę więcej mnie.', 'Drogo. Szanuję.'],
  brkown: ['To było twoje. Od urodzenia.', 'Matka się na to nagłowiła, wiesz?', 'Pamiętaj, że do tego ciała chcesz wrócić.'],
  low: ['Już nakrywam do stołu.', 'Słyszę cię coraz wyraźniej.', 'Jeszcze jeden taki i siadasz po mojej stronie.'],
  win: ['Zbieraj, co zostało.', 'Następny.', 'Dobrze. Bierz kość i nie rozczulaj się.', 'Mieli rodziny. Żartuję. Nie wiem.'],
  dance: ['O! Moja melodia.', 'Tańczą. Zawsze w końcu tańczą.'],
  burn: ['Zgasło. Moja kolej.', 'Fuuu. I ciemno.', 'Świece ostatnio robią byle jakie.'],
  caught: ['Mam cię. Siadaj, zagramy.', 'Kuku.', 'Wolno chodzisz jak na kogoś, kto ucieka.'],
  cheat: ['Co? Zawsze tak wyglądała.', 'Stare oczy. Zdarza się.', 'Dobrze, dobrze. Bierz i nie mów nikomu.'],
  fall: ['Wstawaj. Jeszcze nie koniec.', 'Uuu. Zapiszę.', 'Leż, leż. A nie, czekaj, jednak wstań.'],
  boss: ['Tego akurat lubię.', 'Uprzedzałam, że nie będzie miło.', 'Nie patrz na mnie, ja tu tylko liczę.'],
};
export const FALL = 'Kostucha podnosi cię za kołnierz i otrzepuje ze śniegu. „Jedna kość dla mnie, jedna kreska dla ciebie. Taka jest cena.”';

export const FINAL = { a: 'kostucha', t: 'Kostucha odkłada kości. Jest wyraźnie zmęczona i chyba zadowolona.\n\n„Wygrana” mówi. „Świt za chwilę. Jedno miejsce, jedna droga. Wybieraj szybko, bo jeszcze się rozmyślę.”' };
export const ENDINGS = {
  swit: { n: 'Świt', a: 'end_swit', o: 'Wracam do ciała', t: S => 'Otwierasz oczy i mrugasz. Śnieg jest mokry i prawdziwy. ' + (S.own >= 5 ? 'Wszystko boli, więc wszystko jest na miejscu.' : S.own >= 3 ? 'Czegoś ci brakuje. Chodzisz trochę krzywo i już tak zostanie.' : 'Wstaje coś, co prawie jest tobą. Palce nie pasują do dłoni, a w deszcz bolą cudze blizny.') + '\n\n' + (S.flags.hanka ? 'Na drodze za tobą stoi latarnia. Pali się równo. Nie ma przy niej nikogo.' : S.flags.oddana ? 'Na drodze nie ma nikogo. Pamiętasz, że ktoś szedł z tobą i że puścił twoją rękę.' : 'Na rozstajach ktoś macha, dopóki cię widać.') + '\n\n' + (S.guilt >= 3 ? 'Wiesz, co się stało w domu przy brodzie. Idziesz do sąsiedniej wsi powiedzieć to głośno.' : 'Pamiętasz to tak, jak ci wygodniej. Śpisz dobrze. Co roku, w najdłuższą noc, ktoś stuka w drzwi. Cicho i równo.') },
  miejsce: { n: 'Miejsce przy stole', a: 'end_miejsce', o: 'Siadam na jej miejscu', t: S => 'Chusta jest ciepła. Kosa stoi tam, gdzie zawsze stała, i dobrze leży w dłoni.\n\nKostucha wychodzi boso na śnieg i śmieje się, bo jest zimny. Ogląda się w drzwiach. „Tylko łagodnie” mówi. „Nikt nie zapyta, ale rób to łagodnie.”\n\n' + (S.guilt >= 3 ? 'Wiesz, jak ciężkie są drzwi. Odtąd stukasz, zanim wejdziesz.' : 'Pierwsze nazwisko na liście znasz bardzo dobrze. Udajesz, że nie.') },
  hanka: { n: 'Hanka wraca', a: 'end_hanka', o: 'Niech wraca Hanka', need: 'hanka', t: S => '„Tak nie wolno” mówi Kostucha. Potem długo szuka czegoś w rękawie. „Ale kto to sprawdzi.”\n\nHanka idzie w stronę okna, w którym ktoś już rozpala. Nie ogląda się, bo tak się umówiliście. Latarnię zostawia tobie.\n\n' + (S.mem[4] === 'b' ? 'Zanim zamknie drzwi, woła cię jeszcze raz. Tak, jak dzieci wołają tylko jedną osobę.' : 'Zanim zamknie drzwi, kładzie na progu kromkę chleba. Po sąsiedzku.') + '\n\nNoc jest długa. Siadasz do stołu. Ktoś musi z nią grać.' },
  partia: { n: 'Unieważniona partia', a: 'end_partia', o: 'Oszukiwałaś. Partia jest nieważna', secret: 1, t: () => 'Kładziesz na stole trzy kości z siedmioma oczkami. Jedną obok drugiej.\n\nKostucha patrzy na nie, potem na ciebie, a potem robi coś, czego nie robiła od trzystu lat: rumieni się.\n\n„Partia nieważna” mówi. „Wszystko wraca na miejsca. Cała noc. Cały tydzień.”\n\nJest ranek przed naradą. Dwunastu mężczyzn siedzi w izbie i czeka, aż ktoś coś powie. W twojej dłoni leży klucz. Dom przy brodzie jest otwarty.\n\nWstajesz spod ściany i mówisz głośno: nie.' },
  pionek: { n: 'Pionek', a: 'end_pionek', bad: 1, t: () => '„Siedem” mówi Kostucha i odkłada kredę. „Szkoda. Dobrze się grało.”\n\nNajpierw sztywnieją ci stopy, potem reszta. Stoisz na polu, z którego widać całą planszę. Za jakiś czas ktoś nowy przejdzie obok i pochyli się, żeby posłuchać.\n\nPowiedz mu o siódemkach.' },
};
export const CHRONICLE = { hanka: 'Hanka szła obok do końca.', oddana: 'Hanka poszła z Kostuchą.', latarnia: 'Latarnia Hanki poszła dalej bez niej.', kubki: 'Dwanaście dusz wyszło spod kubków.', dusza: 'Jedna dusza smakowała chlebem.', otwarte: 'Dom przy brodzie jest otwarty.', wyznanie: 'Prawda padła pod właściwymi drzwiami.', klamstwo: 'Pod domem przy brodzie padło kłamstwo.', spowiedz: 'Bies usłyszał prawdę i się znudził.', wosk: 'Czyjaś świeca zgasła wcześniej.', oslona: 'Czyjaś świeca pali się dalej.', reka: 'Ktoś podał Kostusze rękę.' };
