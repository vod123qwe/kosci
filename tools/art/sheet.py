# Arkusze zbiorcze gotowych rycin: python tools/art/sheet.py [id,id...] nazwa
import json, os, sys
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ITEMS = json.load(open(os.path.join(ROOT, 'tools', 'art', 'list.json'), encoding='utf-8'))

def sheet(ids, name, cols=4, w=390, h=488):
    rows = (len(ids) + cols - 1) // cols
    s = Image.new('RGB', (cols * (w + 8), rows * (h + 26)), (70, 70, 90))
    d = ImageDraw.Draw(s)
    for k, i in enumerate(ids):
        x, y = k % cols * (w + 8), k // cols * (h + 26)
        p = os.path.join(ROOT, 'assets', 'art', i + '.webp')
        if os.path.exists(p):
            im = Image.open(p).convert('RGB'); im.thumbnail((w, h))
            s.paste(im, (x + (w - im.width) // 2, y + 18))
        d.text((x + 4, y + 4), i, fill=(255, 255, 0))
    out = os.path.join(ROOT, '_src', 'sheets'); os.makedirs(out, exist_ok=True)
    s.save(os.path.join(out, name + '.jpg'), quality=88)

if __name__ == '__main__':
    if len(sys.argv) > 1:
        sheet(sys.argv[1].split(','), sys.argv[2])
    else:
        ids = list(ITEMS)
        for n in range(0, len(ids), 12):
            sheet(ids[n:n + 12], f'arkusz_{n // 12 + 1}')
