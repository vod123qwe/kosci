# Lokalne rendery przez ComfyUI (Qwen-Image-Edit-2511 GGUF + Lightning 4 kroki).
# Uzycie: python tools/art/gen.py id[,id...] [--seed N] [--variant A] [--ref plik] [--suffix _x] [--extra "text"]
import argparse, json, os, re, sys, time, urllib.request, urllib.parse, zlib

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
API = os.environ.get('COMFY_URL', 'http://127.0.0.1:8188')
RAW = os.path.join(ROOT, '_src', 'raw')
ITEMS = json.load(open(os.path.join(ROOT, 'tools', 'art', 'list.json'), encoding='utf-8'))

STYLES = {
 'A': 'Antique black-ground woodcut engraving, hand carved relief print, folk horror, grim and menacing. The picture is drawn with bone ivory white lines cut out of solid black ink: dense bold parallel hatching that follows the forms, crisp gouge strokes, large areas of flat solid black, hard chiaroscuro from one side. Much more black than ivory: only about a third of the figure is lit, the rest sinks into shadow, yet the silhouette stays clear and readable at thumbnail size. No human eyes: eye sockets are empty black hollows or small glowing points. Dead withered skin. Every figure is fully clothed or wrapped in rags or shroud, no nudity. Faces of people are hidden in shadow and resemble no real person. Limited three colour print: black, bone ivory, and one flat blood red used in one small spot only. No text, no letters, no signature, no frame, no border, no white margin.',
 'B': 'Scratchboard illustration: white lines scratched with a knife into a pure black board. Thick confident strokes, clear silhouette, deep black shadows, rim light from one side, no grey gradients, no soft shading, no fine noise. Only black, ivory white and a touch of flat crimson red. Looks like a folk horror book illustration from 1900. No text, no frame.',
 'C': 'Old Slavic folk woodcut print, linocut, carved by hand: coarse bold gouge marks, simple strong shapes, ivory ink on black paper, spot colour vermilion red. Naive yet menacing medieval broadsheet style, thick lines, few details, high contrast. No text, no frame.',
}
FORMS = {
 'creature': 'The single subject stands isolated on a completely pure black empty background. The whole figure is inside the picture, centred, with a black margin on all four sides. No ground, no floor, no scenery, no frame.',
 'scene': 'Full illustrated scene as a vignette: the composition is lit in the middle and every edge of the picture fades into solid black darkness. Night, mostly black.',
}

FIX = json.load(open(os.path.join(ROOT, 'tools', 'art', 'poprawki.json'), encoding='utf-8'))

def size(i):
    s = int(os.environ.get('ART_W', '672'))
    return (s, s * 3 // 2) if i.startswith('bg') else (s, s * 5 // 4)

def prompt_for(i, variant, ref, extra):
    kind, desc = ITEMS[i]
    fix = FIX.get(i, {})
    desc = fix.get('desc', desc)
    extra = ' '.join(x for x in (fix.get('extra'), extra) if x)
    p = f'{STYLES[variant]}\n\nSubject: {desc}.\n\n{FORMS[kind]}'
    if i.startswith('bg'):
        p += ' Tall background for a board game: the interesting detail is in the upper part, the middle and bottom stay calm, dark and nearly empty.'
    people = re.search(r'girl|\bman\b|woman|Death|person|people|guests|hand|skeleton|body|pawn', desc)
    if kind == 'scene' and not people:
        a = p.index('No human eyes'); b = p.index('Limited three colour')
        p = p[:a] + p[b:] + ' There are no people, no faces and no figures anywhere in this picture.'
    if fix.get('plain') and 'No human eyes' in p:
        a = p.index('No human eyes'); b = p.index('Limited three colour')
        p = p[:a] + 'No nudity. ' + p[b:]
    if i == 'szkielet':
        p = p.replace('Every figure is fully clothed or wrapped in rags or shroud, no nudity. ', 'Bare bones only. ').replace('Dead withered skin. ', '')
    if i.endswith('_hanka'):
        p = p.replace('No human eyes: eye sockets are empty black hollows or small glowing points. Dead withered skin. ', '')
    if ref:
        p = 'Draw a completely new picture. Copy only the engraving technique, line style and colours of picture 1, not its subject.\n' + p
    if extra:
        p += '\n' + extra
    return p

def post(path, data, ctype='application/json'):
    r = urllib.request.Request(API + path, data=data, headers={'content-type': ctype})
    return json.load(urllib.request.urlopen(r, timeout=120))

def upload(file):
    b = '----kosci'
    name = 'kosci-' + os.path.basename(file)
    body = (f'--{b}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n'.encode()
            + open(file, 'rb').read()
            + f'\r\n--{b}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{b}--\r\n'.encode())
    return post('/upload/image', body, f'multipart/form-data; boundary={b}')['name']

def render(i, variant='A', seed=None, ref=None, suffix='', extra=''):
    w, h = size(i)
    if seed is None:
        seed = FIX.get(i, {}).get('seed')
    if seed is None:
        seed = zlib.crc32(i.encode())
    prompt = prompt_for(i, variant, ref, extra)
    enc = {'clip': ['2', 0], 'vae': ['3', 0]}
    if ref:
        enc['image1'] = ['7', 0]
    wf = {
     '1': {'class_type': 'UnetLoaderGGUF', 'inputs': {'unet_name': 'qwen-image-edit-2511-Q4_K_M.gguf'}},
     '2': {'class_type': 'CLIPLoader', 'inputs': {'clip_name': 'qwen_2.5_vl_7b_fp8_scaled.safetensors', 'type': 'qwen_image', 'device': 'default'}},
     '3': {'class_type': 'VAELoader', 'inputs': {'vae_name': 'qwen_image_vae.safetensors'}},
     '4': {'class_type': 'ModelSamplingAuraFlow', 'inputs': {'model': ['1', 0], 'shift': 3.1}},
     '5': {'class_type': 'CFGNorm', 'inputs': {'model': ['4', 0], 'strength': 1}},
     '6': {'class_type': 'LoraLoaderModelOnly', 'inputs': {'model': ['5', 0], 'lora_name': 'Qwen-Image-Edit-2511-Lightning-4steps-V1.0-bf16.safetensors', 'strength_model': 1}},
     '11': {'class_type': 'TextEncodeQwenImageEditPlus', 'inputs': dict(enc, prompt=prompt)},
     '12': {'class_type': 'TextEncodeQwenImageEditPlus', 'inputs': dict(enc, prompt='')},
     '13': {'class_type': 'FluxKontextMultiReferenceLatentMethod', 'inputs': {'conditioning': ['11', 0], 'reference_latents_method': 'index_timestep_zero'}},
     '14': {'class_type': 'FluxKontextMultiReferenceLatentMethod', 'inputs': {'conditioning': ['12', 0], 'reference_latents_method': 'index_timestep_zero'}},
     '15': {'class_type': 'EmptySD3LatentImage', 'inputs': {'width': w, 'height': h, 'batch_size': 1}},
     '16': {'class_type': 'KSampler', 'inputs': {'model': ['6', 0], 'positive': ['13', 0], 'negative': ['14', 0], 'latent_image': ['15', 0], 'seed': seed, 'steps': 4, 'cfg': 1, 'sampler_name': 'euler', 'scheduler': 'simple', 'denoise': 1}},
     '17': {'class_type': 'VAEDecode', 'inputs': {'samples': ['16', 0], 'vae': ['3', 0]}},
     '18': {'class_type': 'SaveImage', 'inputs': {'images': ['17', 0], 'filename_prefix': f'kosci/{i}'}},
    }
    if ref:
        wf['7'] = {'class_type': 'LoadImage', 'inputs': {'image': upload(ref)}}
    t0 = time.time()
    q = post('/prompt', json.dumps({'prompt': wf, 'client_id': 'kosci'}).encode())
    pid = q['prompt_id']
    while True:
        time.sleep(1.5)
        hist = json.load(urllib.request.urlopen(f'{API}/history/{pid}', timeout=120)).get(pid)
        if hist and hist.get('status', {}).get('status_str') == 'error':
            raise RuntimeError(json.dumps(hist['status']['messages'])[:1500])
        out = (hist or {}).get('outputs', {}).get('18', {}).get('images')
        if out:
            break
        if time.time() - t0 > 900:
            raise TimeoutError(i)
    o = out[0]
    data = urllib.request.urlopen(API + '/view?' + urllib.parse.urlencode({k: o[k] for k in ('filename', 'subfolder', 'type')}), timeout=120).read()
    os.makedirs(RAW, exist_ok=True)
    dst = os.path.join(RAW, i + suffix + '.png')
    open(dst, 'wb').write(data)
    print(f'{i}{suffix} seed {seed} {time.time()-t0:.0f}s', flush=True)
    return dst

if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('ids'); a.add_argument('--seed', type=int); a.add_argument('--variant', default='A')
    a.add_argument('--ref'); a.add_argument('--suffix', default=''); a.add_argument('--extra', default='')
    o = a.parse_args()
    import post as postproc
    for i in o.ids.split(','):
        src = render(i, o.variant, o.seed, o.ref, o.suffix, o.extra)
        if not o.suffix:  # gotowy webp od razu po kazdym obrazie
            postproc.process(i, src, os.path.join(ROOT, 'assets', 'art'))
