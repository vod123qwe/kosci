# Ryciny do „Kości”

- `list.json`: id, rodzaj (creature / scene), opis po angielsku.
- `gen.py id[,id...]`: render w lokalnym ComfyUI (Qwen-Image-Edit-2511 Q4_K_M + Lightning 4 kroki), surowe PNG w `_src/raw/`, od razu robi webp. `--seed N`, `--extra "..."`, `--suffix _x` (próba bez nadpisywania).
- `post.py id | all`: trzy kolory (#0B0908, #E9DFC8, #B3261E), 5 stopni jasności, ucina jasny margines, wygasza brzegi, webp 720 px do ok. 64 KB.

## Przepis
- Wariant stylu **A** (gęste kreskowanie, prawdziwy drzeworyt, folk horror). B i C odrzucone: B daje płaskie plakatowe plamy i czerwony obrys.
- Pusty latent, bez obrazu wejściowego.
- 672x840 (bg 672x1008). Większe nie mieści się na zajętej karcie.
- Serwer: `venv\Scripts\python.exe main.py --listen 127.0.0.1 --port 8188 --reserve-vram 1.5`.
- Czas: ok. 50 s na obraz, gdy nikt inny nie liczy na karcie. Przy równoległym renderze w Blenderze oba programy stają.

## Seria i poprawki
- `seria.py`: cała lista, pomija gotowe webp, staje, gdy działa blender.exe.
- `poprawki.json`: opis, dopisek i ziarno dla pozycji, które wymagały powtórki (`plain` = bez grozy w oczach i twarzach, `nored` = bez czerwieni). `gen.py` bierze je sam.
- `popraw.py ziarno id,id`: powtórka do `_src/test/s<ziarno>`, bez nadpisywania `assets/art`.
- `ikona.py`: ikony gry. `sheet.py`: arkusze w `_src/sheets/arkusz_1..6.jpg`.
- `post.py` przycina postacie (creature) do samej sylwetki, żeby w grze miały podobną wielkość.
- `alfa.py all`: po `post.py` wycina przezroczyste tło wokół postaci (creature), żeby za wrogiem było widać planszę.
