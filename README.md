# Kości

Mroczna gra planszowa RPG na telefon. Siadasz do stołu z Kostuchą i rzucasz własnym szkieletem.

**Graj:** https://vod123qwe.github.io/kosci/

- Jedna kampania: sześć plansz, 34 przeciwników, 50 zdarzeń, pięć zakończeń.
- Sześć nocy, każda trudniejsza o jedną zasadę. Na koniec możesz zakopać kość i wykopać ją w następnej grze.
- Takie same znaki mnożą się. Kości, którymi rzucasz, wyrywasz pokonanym potworom i wkładasz w swój szkielet.
- Działa bez internetu po pierwszym otwarciu. Zapisuje się po każdym kroku. Bez dźwięku, bez reklam, bez konta.

**Na iPhonie:** otwórz link w Safari, Udostępnij, „Do ekranu początkowego” i graj już z ikony (zapis z przeglądarki i z ikony to dwie osobne gry).
**Na Androidzie:** otwórz w Chrome, menu, „Zainstaluj aplikację”.

## Dla ciekawych

Czysty JavaScript bez bibliotek i bez budowania. `node server.js` i http://localhost:8970.

- `js/rules.js` zasady walki, `js/board.js` plansza, `js/data/` kości, potwory, fanty i fabuła
- `js/stage.js` rysowanie: kości 3D na zwykłym płótnie 2D
- `tools/sim.mjs` symulator, który sprawdza trudność: `node tools/sim.mjs 100`, a dla trudniejszej nocy `node tools/sim.mjs 100 6`
- `tools/build-sw.mjs` lista plików do gry offline, uruchom po każdej zmianie

Fonty: Grenze Gotisch i IM Fell English, licencja SIL OFL 1.1. Ryciny powstały w modelu graficznym uruchomionym lokalnie, a 13 rycin do nowszych zdarzeń w generatorze obrazów Figmy. Wszystkie zostały przerobione na trzy kolory.
