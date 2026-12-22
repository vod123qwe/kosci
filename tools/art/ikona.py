# Ikony gry z jednej ryciny: render czaszki, potem trzy kolory i kwadratowe PNG (bez przezroczystosci).
import os, numpy as np, cv2
from PIL import Image
import gen

gen.ITEMS['ikona'] = ['creature', 'A single large human skull seen straight from the front, very simple bold shapes with only a few thick carved lines, huge black eye sockets with one small red glowing point in the left socket']
gen.FIX['ikona'] = {'plain': True, 'extra': 'App icon emblem: thick heavy strokes, almost no fine hatching, readable when tiny. Only the skull, nothing else.', 'seed': 7}
src = gen.render('ikona')
rgb = np.array(Image.open(src).convert('RGB'))
g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
red = ((hsv[..., 0] <= 9) | (hsv[..., 0] >= 168)) & (hsv[..., 1] > 150) & (hsv[..., 2] > 70)
n, lab, st, _ = cv2.connectedComponentsWithStats((g > 90).astype(np.uint8), 8)

ys, xs = np.where(np.isin(lab, np.where(st[:, cv2.CC_STAT_AREA] > 150)[0][1:]))
t = np.clip((cv2.GaussianBlur(g, (0, 0), 1.0).astype(np.float32) - 45) / 150, 0, 1)
B, I, R = (np.array(c, np.float32) for c in ((11, 9, 8), (233, 223, 200), (179, 38, 30)))
img = B + (I - B) * t[..., None]
img[red] = R
crop = img[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
side = int(max(crop.shape[:2]) / 0.72)  # temat w srodkowych ~70% (ikona maskowalna)
sq = np.tile(B, (side, side, 1))
y, x = (side - crop.shape[0]) // 2, (side - crop.shape[1]) // 2
sq[y:y + crop.shape[0], x:x + crop.shape[1]] = crop
pil = Image.fromarray(np.clip(sq + 0.5, 0, 255).astype(np.uint8))
for name, s in (('icon-512', 512), ('icon-192', 192), ('apple-touch-icon', 180)):
    pil.resize((s, s), Image.LANCZOS).save(os.path.join(gen.ROOT, 'assets', name + '.png'), optimize=True)
big_im = pil.resize((512, 512), Image.LANCZOS)
prev = Image.new('RGB', (512 + 192 + 48 + 40, 512), (70, 70, 90))
prev.paste(big_im, (0, 0)); prev.paste(pil.resize((192, 192), Image.LANCZOS), (532, 0)); prev.paste(pil.resize((48, 48), Image.LANCZOS), (532, 212))
prev.save(os.path.join(gen.ROOT, '_src', 'sheets', 'ikona.png'))
