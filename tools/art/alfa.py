# Przezroczyste tlo wokol postaci: sylwetka z czarnym marginesem, reszta przezroczysta.
# Uzycie: python tools/art/alfa.py all | id[,id...]   (czyta i nadpisuje assets/art/<id>.webp; po post.py)
import io, json, os, sys
import numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ITEMS = json.load(open(os.path.join(ROOT, 'tools', 'art', 'list.json'), encoding='utf-8'))
def alfa(i):
    p = os.path.join(ROOT, 'assets', 'art', i + '.webp'); rgb = np.array(Image.open(p).convert('RGB')); H, W = rgb.shape[:2]
    m = (rgb.max(axis=2) > 60).astype(np.uint8); P = 60; m = cv2.copyMakeBorder(m, P, P, P, P, cv2.BORDER_CONSTANT)
    el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, el(20))                      # kreski sklejaja sie w bryle
    inv = (1 - m).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(inv, 4)
    for k in range(1, n):                                                 # male dziury to srodek postaci
        if st[k, cv2.CC_STAT_AREA] < W * H * (.12 if i in ('cien', 'mnich') else .012) and lab[0, 0] != k: m[lab == k] = 1
    m = cv2.dilate(m, el(4)).astype(np.float32); a = cv2.GaussianBlur(m, (0, 0), 3)[P:P + H, P:P + W]
    out = Image.fromarray(np.dstack([rgb, np.round(a * 255).astype(np.uint8)]), 'RGBA')
    for q in (84, 78, 72, 66, 60, 54, 48):
        b = io.BytesIO(); out.save(b, 'WEBP', quality=q, method=6, alpha_quality=60, use_sharp_yuv=True)
        if b.tell() <= 72 * 1024: break
    open(p, 'wb').write(b.getvalue()); print(f'{i}: {b.tell() // 1024} KB q{q}, sylwetka {(a > .5).mean():.0%}')
if __name__ == '__main__':
    ids = [i for i, v in ITEMS.items() if v[0] == 'creature'] if sys.argv[1] == 'all' else sys.argv[1].split(',')
    for i in ids: alfa(i)
