# Powtorki do _src/test (nie nadpisuje assets): python tools/art/popraw.py seed id,id,...
import os, sys, subprocess
import gen, post as postproc
seed = int(sys.argv[1])
for i in sys.argv[2].split(','):
    if 'blender.exe' in subprocess.run(['tasklist', '/FI', 'IMAGENAME eq blender.exe'], capture_output=True, text=True, errors='ignore').stdout.lower():
        print('STOP: blender.exe'); sys.exit(3)
    src = gen.render(i, seed=seed, suffix=f'_{seed}')
    postproc.process(i, src, os.path.join(gen.ROOT, '_src', 'test', f's{seed}'))
print('KONIEC')
