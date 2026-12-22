# Cala seria w kolejnosci z gry; pomija gotowe. Przerywa, gdy na karcie pojawi sie blender.exe.
import os, subprocess, sys
import gen, post as postproc
ids = list(gen.ITEMS)
def pos(i): return ids.index(i)
first = [i for i in ids if i.startswith('kostucha') and i != 'kostucha_boss'] + ['szkielet'] + ids[pos('szczury'):pos('wodnik') + 1] + ['bg1', 'bg2'] + [i for i in ids if i.startswith('ev_')]
order = first
order += [i for i in ids if i not in order and not i.startswith(('bg', 'end_'))]
order += [i for i in ids if i not in order and i.startswith('bg')]
order += [i for i in ids if i not in order]
art = os.path.join(gen.ROOT, 'assets', 'art')
for n, i in enumerate(order):
    if os.path.exists(os.path.join(art, i + '.webp')):
        continue
    if 'blender.exe' in subprocess.run(['tasklist', '/FI', 'IMAGENAME eq blender.exe'], capture_output=True, text=True, errors='ignore').stdout.lower():
        print('STOP: blender.exe na karcie', flush=True)
        sys.exit(3)
    try:
        postproc.process(i, gen.render(i), art)
    except Exception as e:
        print('BLAD', i, e, flush=True)
print('KONIEC', flush=True)
