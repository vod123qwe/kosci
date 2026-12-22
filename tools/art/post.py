# Obrobka rycin: trzy kolory (czern, kosc sloniowa, czerwien), przyciecie jasnej ramki, webp 720 px.
# Uzycie: python tools/art/post.py id[,id...] | all        (z _src/raw/<id>.png do assets/art/<id>.webp)
#         python tools/art/post.py id --src _src/raw/x.png --out _src/test
import argparse, io, json, os
import numpy as np, cv2
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ITEMS = json.load(open(os.path.join(ROOT, 'tools', 'art', 'list.json'), encoding='utf-8'))
BLACK = np.array([0x0B, 0x09, 0x08], np.float32)
IVORY = np.array([0xE9, 0xDF, 0xC8], np.float32)
RED = np.array([0xB3, 0x26, 0x1E], np.float32)
LEVELS = 4          # 5 stopni jasnosci: czern, 3 posrednie, kosc
MAX_KB = 64
FIX = json.load(open(os.path.join(ROOT, 'tools', 'art', 'poprawki.json'), encoding='utf-8'))

def frame_width(g, limit=0.09):
    """Ile pikseli z kazdej strony zajmuje jasny margines albo ramka (t, b, l, r)."""
    out = []
    for side in (g, g[::-1], g.T, g.T[::-1]):
        n = int(side.shape[0] * limit)
        lit = [(row > 150).mean() > 0.6 for row in side[:n]]
        out.append(max((k + 1 for k, v in enumerate(lit) if v), default=0))
    return out

def drop_frame_lines(rgb):
    """Czarne kreski w miejsce cienkich prostych linii ramki (prawie cala szerokosc, blisko brzegu)."""
    g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    for img, gray in ((rgb, g), (rgb.transpose(1, 0, 2), g.T)):
        n = gray.shape[0]
        lit = (gray > 140).mean(axis=1) > 0.82
        k = 0
        while k < n:
            if not lit[k]:
                k += 1
                continue
            e = k
            while e < n and lit[e]:
                e += 1
            if e - k <= 16 and (k < n * 0.25 or e > n * 0.75):
                img[max(k - 3, 0):e + 3] = (0, 0, 0)
            k = e
    return rgb

def clean(mask, min_area):
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    keep = st[:, cv2.CC_STAT_AREA] >= min_area
    keep[0] = False
    return keep[lab]

def process(i, src, out_dir):
    kind = ITEMS[i][0]
    rgb = np.array(Image.open(src).convert('RGB'))
    g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    t, b, l, r = frame_width(g)
    if max(t, b, l, r):
        pad = 4
        t, b, l, r = [v + pad if v else pad for v in (t, b, l, r)]
        rgb = rgb[t:rgb.shape[0] - b, l:rgb.shape[1] - r]
    rgb = drop_frame_lines(np.ascontiguousarray(rgb).copy())
    # docelowe proporcje: brakujace miejsce dopelniamy czernia
    W, H = 720, 1080 if i.startswith('bg') else 900
    if kind == 'creature':  # kadr na sama postac, zeby wszystkie mialy w grze podobna wielkosc
        lit = clean(cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY) > 90, 30)
        ys, xs = np.where(lit)
        if len(ys):
            rgb = rgb[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    m = 24 if kind == 'creature' else 0
    k = min((W - 2 * m) / rgb.shape[1], (H - 2 * m) / rgb.shape[0])
    nw, nh = round(rgb.shape[1] * k), round(rgb.shape[0] * k)
    canvas = np.zeros((H, W, 3), np.uint8)
    x, y = (W - nw) // 2, (H - nh) // 2
    canvas[y:y + nh, x:x + nw] = cv2.resize(rgb, (nw, nh), interpolation=cv2.INTER_LANCZOS4)

    hsv = cv2.cvtColor(canvas, cv2.COLOR_RGB2HSV)
    h, s, v = hsv[..., 0].astype(int), hsv[..., 1], hsv[..., 2]
    red = ((h <= 9) | (h >= 168)) & (s > 150) & (v > 70)
    red = clean(red, 40)
    if FIX.get(i, {}).get('nored'):
        red[:] = False

    lum = cv2.cvtColor(canvas, cv2.COLOR_RGB2GRAY)
    lum = cv2.bilateralFilter(lum, 5, 40, 3).astype(np.float32)
    tone = np.clip((lum - 45) / (195 - 45), 0, 1)
    tone *= clean(tone > 0.2, 12) | (cv2.dilate((tone > 0.6).astype(np.uint8), np.ones((3, 3))) > 0)
    # brzegi rozpadaja sie na kreski (jak w rycinie), liczone od faktycznej tresci, nie od plotna
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    lit = tone > 0.3
    rows = np.where(lit.sum(axis=1) > 6)[0]
    cols = np.where(lit.sum(axis=0) > 6)[0]
    y0, y1 = (rows[0], rows[-1]) if len(rows) else (0, H - 1)
    x0, x1 = (cols[0], cols[-1]) if len(cols) else (0, W - 1)
    if kind == 'scene':
        side, top = 80.0, 60.0
        bottom = 240.0 if i.startswith('bg') else 110.0
    else:
        side = top = bottom = 8.0
    fade = np.minimum(np.minimum((xx - x0) / side, (x1 - xx) / side),
                      np.minimum((yy - y0) / top, (y1 - yy) / bottom))
    wobble = cv2.resize(np.random.default_rng(7).random((H // 40, W // 40)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
    fade = np.clip(fade + (wobble - 0.5) * 0.5 * (fade < 1), 0, 1)
    wave = np.abs(((yy + 0.35 * xx + wobble * 14) / 9.0) % 1.0 - 0.5) * 2
    tone *= np.clip((fade * 1.15 - wave) * 4 + 0.5, 0, 1)
    tone = np.round(tone * LEVELS) / LEVELS

    img = BLACK + (IVORY - BLACK) * tone[..., None]
    ra = cv2.GaussianBlur((red & (fade > 0.3)).astype(np.float32), (3, 3), 0)
    ra = np.round(ra * LEVELS) / LEVELS
    img = img * (1 - ra[..., None]) + RED * ra[..., None]
    pil = Image.fromarray(np.clip(img + 0.5, 0, 255).astype(np.uint8))

    for q, soft in [(q, 0) for q in (86, 80, 74, 68, 60, 52, 45, 38, 32)] + [(32, 0.6), (30, 0.8), (28, 1.0)]:
        out = pil.filter(ImageFilter.GaussianBlur(soft)) if soft else pil
        buf = io.BytesIO()
        out.save(buf, 'WEBP', quality=q, method=6, use_sharp_yuv=True)
        if buf.tell() <= MAX_KB * 1024:
            break
    os.makedirs(out_dir, exist_ok=True)
    dst = os.path.join(out_dir, i + '.webp')
    open(dst, 'wb').write(buf.getvalue())
    print(f'{i}: {buf.tell() // 1024} KB q{q}, jasne {tone.mean():.0%}, czerwien {ra.mean():.1%}')
    return dst

if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('ids'); a.add_argument('--src'); a.add_argument('--out', default=os.path.join(ROOT, 'assets', 'art'))
    o = a.parse_args()
    ids = [i for i in ITEMS if os.path.exists(os.path.join(ROOT, '_src', 'raw', i + '.png'))] if o.ids == 'all' else o.ids.split(',')
    for i in ids:
        process(i, o.src or os.path.join(ROOT, '_src', 'raw', i + '.png'), o.out)
