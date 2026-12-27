# The printed art: playfield, plastics, apron, blades, cabinet, backbox, backglass, backdrop, tower, target faces.
# Illustrations come from cache/hedra/art_*.png (made with Hedra, no lettering except the backglass title);
# every insert, label and outline is drawn here from tools/layout.py, so prints line up with the parts.
#   .venv/bin/python tools/art.py [../vpinball]
import os, sys, math
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops
import layout as L

VP = ([a for a in sys.argv[1:] if a != 'tex'] + ['../vpinball'])[0]
BLANK = VP + '/src/assets/blankTable.vpz/images/'
SRC, OUT = 'cache/hedra/', 'build/images/'
os.makedirs(OUT, exist_ok=True)
FONTS = {'dinc': ('/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf', 0), 'din': ('/System/Library/Fonts/Supplemental/DIN Alternate Bold.ttf', 0),
         'impact': ('/System/Library/Fonts/Supplemental/Impact.ttf', 0), 'futura': ('/System/Library/Fonts/Supplemental/Futura.ttc', 4), 'menlo': ('/System/Library/Fonts/Menlo.ttc', 1)}
_f = {}
def font(n, size):
    k = (n, int(size))
    if k not in _f: p, i = FONTS[n]; _f[k] = ImageFont.truetype(p, int(size), index=i)
    return _f[k]
def rgb(h, k=1.0): h = h.lstrip('#'); return tuple(min(255, int(int(h[i:i + 2], 16) * k)) for i in (0, 2, 4))
def src(n): return Image.open(SRC + 'art_%s.png' % n).convert('RGB')
def cover(im, w, h, cx=.5, cy=.5):
    k = max(w / im.width, h / im.height); im = im.resize((math.ceil(im.width * k), math.ceil(im.height * k)), Image.LANCZOS)
    x = int((im.width - w) * cx); y = int((im.height - h) * cy); return im.crop((x, y, x + w, y + h))
def comp(im, tile, cx, cy):
    x, y = int(round(cx - tile.width / 2)), int(round(cy - tile.height / 2)); x0, y0 = max(0, -x), max(0, -y); x1, y1 = min(tile.width, im.width - x), min(tile.height, im.height - y)
    if x1 > x0 and y1 > y0: im.alpha_composite(tile.crop((x0, y0, x1, y1)), (x + x0, y + y0))
def T(im, s, x, y, size, fill=(255, 255, 255), f='dinc', rot=0, stroke=0, sfill=(4, 6, 14), glow=None, shadow=0, grad=None, space=0):
    """centred text; rot in degrees clockwise; glow = (colour, radius); grad = [top colour, bottom colour]"""
    fo = font(f, size); lines = s.split('\n'); lh = size * 1.04 + space
    w = max(fo.getlength(l) for l in lines); pad = int(stroke + (glow[1] * 3 if glow else 0) + shadow * 3 + 8)
    W, H = int(w + 2 * pad), int(lh * len(lines) + 2 * pad); m = Image.new('L', (W, H), 0); ms = Image.new('L', (W, H), 0)
    d, ds = ImageDraw.Draw(m), ImageDraw.Draw(ms)
    for i, l in enumerate(lines):
        yy = pad + lh * (i + .5); d.text((W / 2, yy), l, 255, fo, 'mm'); ds.text((W / 2, yy), l, 255, fo, 'mm', stroke_width=int(stroke))
    t = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    if shadow: t.paste((0, 0, 0, 255), mask=ms.filter(ImageFilter.GaussianBlur(shadow)).point(lambda v: min(255, int(v * 1.6))))
    if glow: g = ms.filter(ImageFilter.GaussianBlur(glow[1])).point(lambda v: min(255, int(v * 1.5))); t.alpha_composite(Image.merge('RGBA', [Image.new('L', (W, H), c) for c in glow[0]] + [g]))
    if stroke: t.paste(tuple(sfill) + (255,), mask=ms)
    if grad:
        a = np.linspace(0, 1, H)[:, None, None]; c = (np.array(grad[0]) * (1 - a) + np.array(grad[1]) * a) * np.ones((1, W, 1)); t.paste(Image.fromarray(c.astype(np.uint8), 'RGB'), mask=m)
    else: t.paste(tuple(fill) + (255,), mask=m)
    if rot: t = t.rotate(-rot, Image.BICUBIC, expand=True)
    comp(im, t, x, y)
def logo(im, x, y, size, two=False, rot=0):
    s = 'LAST\nINVENTION' if two else 'LAST INVENTION'
    T(im, s, x, y + size * .05, size, f='impact', rot=rot, stroke=max(3, size * .09), sfill=(10, 14, 40), glow=((40, 200, 255), max(3, size * .07)), shadow=size * .05, grad=[(255, 252, 235), (255, 150, 20)], space=size * .02)
def save(im, n, q=92):
    im.convert('RGB').save(OUT + n + '.webp', quality=q, method=4); print(n, im.size)

# ------------------------------------------------------------------ playfield
S = 1906 / L.W; PW, PH = 1906, 4330
def shape(x, y, s, r, t, n=48):
    if s == 'round': p = [(r * math.cos(a * 2 * math.pi / n), r * math.sin(a * 2 * math.pi / n)) for a in range(n)]
    else: p = [(0, -1.25), (1, .05), (.5, .05), (.5, 1.15), (-.5, 1.15), (-.5, .05), (-1, .05)]; p = [(a * r, b * r) for a, b in p]
    c, q = math.cos(math.radians(t)), math.sin(math.radians(t)); return [(x + a * c - b * q, y + a * q + b * c) for a, b in p]
def playfield():
    art = src('playfield'); ah = 3703; aw = round(ah * art.width / art.height); art = art.resize((aw, ah), Image.LANCZOS); ox, oy = (PW - aw) // 2, 777
    base = Image.new('RGB', (PW, PH), (4, 6, 18)); base.paste(art, (ox, oy))
    top = art.crop((0, 0, aw, oy)).transpose(Image.FLIP_TOP_BOTTOM); top = ImageEnhance.Brightness(top).enhance(.55); base.paste(top, (ox, 0))
    base = ImageEnhance.Color(ImageEnhance.Brightness(base).enhance(.74)).enhance(1.12).convert('RGBA')
    px = lambda v: v * S
    # dark beds: under each lamp, the loop lane, the shooter lane
    bed = Image.new('L', (PW, PH), 0); d = ImageDraw.Draw(bed)
    for n, (x, y, s, r, t, c) in L.L.items(): k = 1.75 if s == 'round' else 1.5; d.ellipse([px(x - r * k), px(y - r * k), px(x + r * k), px(y + r * k)], 175)
    cx, cy = L.RING
    d.ellipse([px(cx - L.RO), px(cy - L.RO), px(cx + L.RO), px(cy + L.RO)], 200)
    d.rectangle([px(872), px(600), px(930), px(1830)], 190); d.rectangle([px(385), px(1005), px(489), px(1395)], 110)
    bed = bed.filter(ImageFilter.GaussianBlur(14)); base.paste((3, 4, 12, 255), mask=bed)
    # the loop lane: an accelerator ring
    ov = Image.new('RGBA', (PW * 2, PH * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(ov); q = lambda v: v * S * 2
    for rr, w, col in ((L.RC, 5, (150, 90, 255, 230)), (L.RC - 22, 1.2, (90, 60, 190, 200)), (L.RC + 22, 1.2, (90, 60, 190, 200))):
        d.ellipse([q(cx - rr), q(cy - rr), q(cx + rr), q(cy + rr)], outline=col, width=int(q(w) / 2))
    for i in range(36):
        a = math.radians(i * 10 + 5); c_, s_ = math.cos(a), math.sin(a); tx, ty = -s_, c_
        P = lambda rad, along: (q(cx + c_ * rad + tx * along), q(cy + s_ * rad + ty * along))
        d.line([P(L.RC - 15, -5), P(L.RC, 5), P(L.RC + 15, -5)], fill=(200, 160, 255, 255) if i % 3 == 0 else (120, 80, 220, 200), width=int(q(1.6)))
    # bumper rings and the boost coil
    for x, y in L.BUMPERS:
        for rr, col in ((44, (255, 176, 32, 150)), (36, (176, 112, 255, 220))): d.ellipse([q(x - rr), q(y - rr), q(x + rr), q(y + rr)], outline=col, width=int(q(1.5)))
    bx, by = L.BOOST
    for i in range(3): d.line([(q(bx - 14), q(by - 6 + i * 9)), (q(bx), q(by - 14 + i * 9)), (q(bx + 14), q(by - 6 + i * 9))], fill=(255, 255, 255, 200 - i * 50), width=int(q(1.8)))
    # shooter lane chevrons
    for i, y in enumerate(range(720, 1800, 54)):
        d.line([(q(889), q(y + 10)), (q(901), q(y - 4)), (q(913), q(y + 10))], fill=(255, 176, 32, 110 + (i % 4) * 40), width=int(q(2.2)))
    # the chip in the middle with its pins, the magnet
    X, Y = L.DIE
    for i in range(7):
        o = -27 + i * 9
        for a, b, c2, e in ((X + o, Y - 46, X + o, Y - 36), (X + o, Y + 36, X + o, Y + 46), (X - 46, Y + o, X - 36, Y + o), (X + 36, Y + o, X + 46, Y + o)): d.line([(q(a), q(b)), (q(c2), q(e))], fill=(230, 190, 90, 255), width=int(q(2.4)))
    d.rounded_rectangle([q(X - 37), q(Y - 37), q(X + 37), q(Y + 37)], int(q(5)), fill=(16, 18, 30, 255), outline=(230, 190, 90, 255), width=int(q(1.5)))
    X, Y = L.MAGNET; d.ellipse([q(X - 17), q(Y - 17), q(X + 17), q(Y + 17)], outline=(200, 210, 235, 230), width=int(q(1.2)))
    for i in range(12): a = i * math.pi / 6; d.line([(q(X + 19 * math.cos(a)), q(Y + 19 * math.sin(a))), (q(X + 23 * math.cos(a)), q(Y + 23 * math.sin(a)))], fill=(200, 210, 235, 200), width=int(q(1.2)))
    # the seat of the turning board: a dark groove and a steel ring
    X, Y, Rd = L.DISC; d.ellipse([q(X - Rd - 5), q(Y - Rd - 5), q(X + Rd + 5), q(Y + Rd + 5)], fill=(150, 160, 185, 255)); d.ellipse([q(X - Rd - 2.5), q(Y - Rd - 2.5), q(X + Rd + 2.5), q(Y + Rd + 2.5)], fill=(3, 4, 8, 255))
    # saucer rings
    for (k, (x, y)), col in zip(L.SAUCERS.items(), ((64, 255, 112, 255), (48, 224, 255, 255))):
        d.ellipse([q(x - 27), q(y - 27), q(x + 27), q(y + 27)], outline=col, width=int(q(2))); d.ellipse([q(x - 31), q(y - 31), q(x + 31), q(y + 31)], outline=col[:3] + (110,), width=int(q(.8)))
    # the stage fan: a thin arc that ties the eight together, and the two meter spines
    fx, fy, fr = L.FAN; d.arc([q(fx - fr - 27), q(fy - fr - 27), q(fx + fr + 27), q(fy + fr + 27)], 180 + 5, 360 - 5, fill=(176, 112, 255, 170), width=int(q(1)))
    for sx, col in ((-56, (255, 176, 32, 200)), (56, (48, 224, 255, 200))): d.line([(q(L.C + sx), q(1335 + 22)), (q(L.C + sx), q(1335 - 37 * 5 - 22))], fill=col, width=int(q(1.2)))
    # inserts
    for n, (x, y, s, r, t, c) in L.L.items():
        col = rgb(c); p = [(q(a), q(b)) for a, b in shape(x, y, s, r, t)]; po = [(q(a), q(b)) for a, b in shape(x, y, s, r + 1.6, t)]
        d.polygon(po, fill=(2, 3, 8, 255)); d.polygon(p, fill=tuple(int(v * .5) for v in col) + (255,))
        pi = [(q(a), q(b)) for a, b in shape(x, y - (r * .1 if s == 'round' else 0), s, r * .72, t)]; d.polygon(pi, fill=tuple(int(v * .66) for v in col) + (255,))
        if s == 'round':   # a star cut like a real insert
            for i in range(8): a = i * math.pi / 4 + .39; d.line([(q(x), q(y)), (q(x + r * .93 * math.cos(a)), q(y + r * .93 * math.sin(a)))], fill=tuple(int(v * .56) for v in col) + (255,), width=max(2, int(q(.5))))
    base.alpha_composite(ov.resize((PW, PH), Image.LANCZOS))
    # lettering
    ink, wh = (6, 8, 16), (244, 248, 255)
    lab = lambda s, x, y, size, col=wh, **k: T(base, s, px(x), px(y), px(size), col, **{'shadow': 3, 'stroke': 2, **k})
    inl = lambda s, x, y, size, **k: T(base, s, px(x), px(y), px(size), ink, **k)
    for k, s in (('aOrbL', 'ORBIT'), ('aRampL', 'SCALE'), ('aLoopL', 'LOOP'), ('aLoopR', 'LOOP'), ('aRampR', 'ALIGN'), ('aOrbR', 'ORBIT')):
        x, y, _, r, _, c = L.L[k]; lab(s, x, y + r * 1.15 + 16, 15, rgb(c))
    x, y = L.L['aRampC'][:2]; lab('TAKEOFF', x, y + 48, 16)
    two = ['DARTMOUTH\n1956', 'THE WINTER\n1974', 'TORONTO\n2012', 'SEOUL\n2016', 'THE FAB\nEUV', 'GIGAWATT\nCAMPUS', 'THE EVAL\nLAB', 'THE\nBOX']
    for i in range(8):
        x, y = L.L['stage%d' % (i + 1)][:2]; a = (i - 3.5) * 23; inl(str(i + 1), x, y + .8, 22, f='impact')
        rr = fr + 46; lab(two[i], fx + rr * math.sin(math.radians(a)), fy - rr * math.cos(math.radians(a)), 9.4, (214, 190, 255), rot=a, f='din')
    for i in range(6):
        x, y = L.L['cap%d' % (i + 1)][:2]; inl('AGI' if i == 5 else str(i + 1), x, y + .6, 12 if i == 5 else 16, f='impact')
        x, y = L.L['ali%d' % (i + 1)][:2]; inl(str(i + 1), x, y + .6, 16, f='impact')
    lab('CAPABILITY', L.C - 83, 1300, 12, rgb(L.AMBER), rot=-90); lab('ALIGNMENT', L.C + 83, 1300, 12, rgb(L.CYAN), rot=90)
    x, y = L.L['doom'][:2]; inl('P(DOOM)', x, y + .5, 11.5, f='impact')
    x, y = L.L['dbl'][:2]; inl('2X', x, y + .5, 14, f='impact'); lab('DOUBLE SCORES', x, y + 22, 7.5, rgb(L.RED), f='din')
    x, y, r = L.DISC
    x, y = L.L['lock'][:2]; lab('LOCK', x + 34, y, 10, rgb(L.RED)); lab('RED TEAM', x - 44, y, 8, rgb(L.RED), f='din')
    x, y = L.L['box'][:2]; lab('BLACK BOX', x, y + 24, 9.5, rgb(L.CYAN))
    for k, s in (('tStage', 'STAGE'), ('tExtra', 'EXTRA'), ('tPrompt', 'PROMPT'), ('tArcade', 'GAMES')):
        x, y, _, _, _, c = L.L[k]; lab(s, x, y + 19, 7.6, rgb(c), f='din')
    (x, y) = L.SAUCERS['Terminal']; lab('TERMINAL', x - 2, y - 40, 11, (64, 255, 112)); lab('>_', x, y, 17, (64, 255, 112), f='menlo')
    (x, y) = L.SAUCERS['Lab']; lab('THE LAB', x + 2, y - 40, 11, rgb(L.CYAN))
    for k in 'GPU': x, y = L.L['lane' + k][:2]; inl(k, x, y + .6, 19, f='impact')
    for k in 'RED': x, y = L.L['drop' + k][:2]; inl(k, x, y + .6, 17, f='impact')
    for k, *_ in L.DATA: x, y = L.L['data' + k][:2]; inl(k[0], x, y + .6, 21, f='impact')
    for k, *_ in L.AGI: x, y = L.L['agi' + k][:2]; inl(k, x, y + .6, 21, f='impact')
    x, y = L.L['again'][:2]; inl('SHOOT\nAGAIN', x, y + 1, 17, f='impact')
    for i in range(4): x, y = L.L['mult%d' % (i + 2)][:2]; inl('%dX' % (i + 2), x, y + .6, 15, f='impact')
    lab('BONUS', L.C, 1668, 9, f='din')
    x, y = L.L['outL'][:2]; lab('GUARD\nRAIL', x, y + 36, 9, rgb(L.GREEN)); x, y = L.L['outR'][:2]; lab('ROLL\nBACK', x, y + 36, 9, rgb(L.GREEN))
    lab('THE SEED', 190, 1328, 13, rgb(L.VIOLET), rot=50.7)
    lab('GRADIENT DESCENT', L.C, L.BUMPERS[2][1] - 92, 8.5, (214, 190, 255), f='din')
    lab('RECURSIVE LOOP', L.C, L.RING[1] + L.RC + 0, 8, (214, 190, 255), f='din', stroke=3)
    T(base, 'COMPUTE', px(901), px(1240), px(15), rgb(L.AMBER), rot=-90, stroke=2, shadow=3)
    save(base, 'playfield')
    return base

# ------------------------------------------------------------------ plastics
def plastics():
    tex = src('plastics').resize((PW, PW), Image.LANCZOS); im = Image.new('RGB', (PW, PH))
    for i in range(3): im.paste(tex if i % 2 == 0 else tex.transpose(Image.FLIP_TOP_BOTTOM), (0, i * PW))
    im = ImageEnhance.Brightness(im).enhance(1.18).convert('RGBA'); px = lambda v: v * S
    ov = Image.new('RGBA', (PW * 2, PH * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(ov); q = lambda v: v * S * 2
    # the island under the Core: a light with gold rings
    cx, cy = L.RING; R = L.RI; g = Image.new('RGBA', (int(px(R * 2)), int(px(R * 2)))); a = np.hypot(*np.mgrid[-1:1:g.height * 1j, -1:1:g.width * 1j])
    stops = np.array([[255, 255, 255], [214, 170, 255], [110, 60, 220], [30, 16, 90], [8, 6, 30]], float); k = np.clip(a, 0, 1) * 4; i0 = np.minimum(3, k.astype(int)); fr = (k - i0)[..., None]
    col = stops[i0] * (1 - fr) + stops[i0 + 1] * fr; ray = .88 + .12 * np.cos(np.arctan2(*np.mgrid[-1:1:g.height * 1j, -1:1:g.width * 1j]) * 24); col *= ray[..., None]
    g = Image.fromarray(np.dstack([col, (a <= 1) * 255]).astype(np.uint8), 'RGBA'); comp(im, g, px(cx), px(cy))
    for rr, w in ((R - 6, 2.2), (R - 30, 1.4), (R - 56, 1.2)): d.ellipse([q(cx - rr), q(cy - rr), q(cx + rr), q(cy + rr)], outline=(255, 206, 90, 255), width=int(q(w)))
    for i in range(24): a_ = i * math.pi / 12; d.line([(q(cx + (R - 28) * math.cos(a_)), q(cy + (R - 28) * math.sin(a_))), (q(cx + (R - 8) * math.cos(a_)), q(cy + (R - 8) * math.sin(a_)))], fill=(255, 206, 90, 255), width=int(q(1.2)))
    # keylines round every piece
    for pts in (L.ISLE_L, L.ISLE_R, L.WEDGE_L, L.WEDGE_R, L.ISLAND, L.SEEDBOX):
        p = [(q(a), q(b)) for a, b in pts] + [(q(pts[0][0]), q(pts[0][1]))]; d.line(p, fill=(250, 246, 230, 255), width=int(q(4.5)), joint='curve'); d.line(p, fill=(8, 10, 24, 255), width=int(q(1.5)), joint='curve')
    im.alpha_composite(ov.resize((PW, PH), Image.LANCZOS))
    T(im, 'THE CORE', px(cx), px(cy + 62), px(13), (255, 232, 170), f='impact', stroke=3, shadow=3)
    for x, s, c, r in ((205, 'LUMEN', L.AMBER, 72), (669, 'LABS', L.CYAN, -72)): T(im, s, px(x), px(1560), px(22), rgb(c), f='impact', rot=r, stroke=4, shadow=4)
    T(im, 'SCALE', px(150), px(640), px(15), rgb(L.AMBER), f='impact', rot=-90, stroke=3, shadow=3); T(im, 'ALIGN', px(724), px(640), px(15), rgb(L.CYAN), f='impact', rot=90, stroke=3, shadow=3)
    save(im, 'plastics')

# ------------------------------------------------------------------ apron (the art is a 2028 x 950 strip, turned a quarter)
def card(im, x, title, lines, col):
    # 460 wide: the apron ends at the launch lane (1815 of the picture's 2028), and a card must end before it
    d = ImageDraw.Draw(im); d.rounded_rectangle([x - 230, 546, x + 230, 790], 14, fill=(236, 240, 248, 255)); d.rounded_rectangle([x - 220, 556, x + 220, 780], 8, outline=col + (255,), width=5)
    # the lockdown bar hides the apron below y 815 from the player's eye, so the card ends above that
    T(im, title, x, 590, 34, (160, 30, 30), f='impact')
    for i, s in enumerate(lines): T(im, s, x, 633 + i * 32, 27, (10, 14, 30), f='dinc')
def disc():
    """the turning board, seen from above: a round Go board, one stone alight (move 37)"""
    S = 1024; im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = S / 2; rng = np.random.default_rng(37)
    yy, xx = np.mgrid[0:S, 0:S]; rr = np.hypot(xx - c, yy - c) / c
    grain = np.sin((yy + 18 * np.sin(xx / 90)) / 5.5) * .5 + np.sin(yy / 23 + xx / 300) * .5
    wood = np.clip(np.stack([196 + grain * 14 - rr * 30, 142 + grain * 11 - rr * 28, 70 + grain * 7 - rr * 18], -1), 0, 255).astype(np.uint8)
    im.paste(Image.fromarray(wood, 'RGB')); mk = Image.new('L', (S, S), 0); ImageDraw.Draw(mk).ellipse([4, 4, S - 4, S - 4], fill=255); im.putalpha(mk)
    d.ellipse([4, 4, S - 4, S - 4], outline=(206, 214, 232, 255), width=26); d.ellipse([30, 30, S - 30, S - 30], outline=(40, 26, 10, 255), width=5)
    n, g = 9, 76; o = c - g * (n - 1) / 2; inside = lambda x, y: math.hypot(x - c, y - c) < c - 78
    for i in range(n):
        h = math.sqrt(max(0, (c - 70) ** 2 - (o + i * g - c) ** 2))
        d.line([(o + i * g, c - h), (o + i * g, c + h)], fill=(30, 20, 8, 255), width=4); d.line([(c - h, o + i * g), (c + h, o + i * g)], fill=(30, 20, 8, 255), width=4)
    for i, j in ((2, 2), (6, 2), (4, 4), (2, 6), (6, 6)): d.ellipse([o + i * g - 8, o + j * g - 8, o + i * g + 8, o + j * g + 8], fill=(30, 20, 8, 255))
    used = set(); hot = (5, 3)
    def stone(i, j, white, glow=False):
        x, y = o + i * g, o + j * g; r = 31
        if glow:
            gl = Image.new('RGBA', (S, S), (0, 0, 0, 0)); ImageDraw.Draw(gl).ellipse([x - 58, y - 58, x + 58, y + 58], fill=(176, 112, 255, 210)); im.alpha_composite(Image.composite(gl.filter(ImageFilter.GaussianBlur(16)), Image.new('RGBA', (S, S), (0, 0, 0, 0)), mk))
        dd = ImageDraw.Draw(im); dd.ellipse([x - r + 4, y - r + 7, x + r + 4, y + r + 7], fill=(20, 12, 4, 120))
        dd.ellipse([x - r, y - r, x + r, y + r], fill=(236, 238, 244, 255) if white else (14, 15, 20, 255)); dd.ellipse([x - r * .55, y - r * .62, x - r * .05, y - r * .2], fill=(255, 255, 255, 255) if white else (70, 74, 90, 255))
    for k in range(30):
        i, j = int(rng.integers(0, n)), int(rng.integers(0, n))
        if (i, j) in used or (i, j) == hot or not inside(o + i * g, o + j * g): continue
        used.add((i, j)); stone(i, j, k % 2 == 0)
    stone(*hot, False, True); d = ImageDraw.Draw(im)
    im = im.resize((512, 512), Image.LANCZOS); im.save(OUT + 'disc.png'); print('disc', im.size); return im
def apron():
    W, H = 2028, 950; im = Image.new('RGBA', (W, H)); a = np.linspace(0, 1, H)[:, None, None]; im.paste(Image.fromarray((np.array([26, 18, 70]) * (1 - a) + np.array([5, 6, 20]) * a + np.zeros((H, W, 3))).astype(np.uint8), 'RGB'))
    d = ImageDraw.Draw(im)
    for m in (1, -1):
        for i in range(4): # the right edge of the apron is shorter than the left: it stops at the launch lane
            col = [rgb(L.AMBER), (255, 120, 40), rgb(L.VIOLET), (120, 60, 220)][i] if m > 0 else [rgb(L.CYAN), (40, 150, 255), rgb(L.VIOLET), (120, 60, 220)][i]
            p = [(-20, 20 + i * 30), (735, 535 + i * 30), (W / 2 + 20, 535 + i * 30)] if m > 0 else [(1840, 147 + i * 30), (W - 735, 535 + i * 30), (W / 2 - 20, 535 + i * 30)];  d.line(p, fill=col + (255,), width=16, joint='curve')
    orb = src('apron'); orb = orb.crop((262, 262, 762, 762)).resize((400, 400), Image.LANCZOS); mk = Image.new('L', (400, 400), 0); ImageDraw.Draw(mk).ellipse([30, 30, 370, 370], 255); mk = mk.filter(ImageFilter.GaussianBlur(22))
    o = orb.convert('RGBA'); o.putalpha(mk); comp(im, o, W / 2, 700); logo(im, W / 2, 800, 88)
    card(im, 280, 'HOW TO PLAY', ['TWO RAMPS WAKE THE TERMINAL.', 'THE TERMINAL STARTS A STAGE.', 'PLAY ALL EIGHT, FROM 1956 TO THE BOX.', 'RAISE CAPABILITY TO AGI,', 'THEN SHOOT THE TERMINAL.'], rgb(L.AMBER))
    card(im, 1580, 'READ THIS FIRST', ['KEEP ALIGNMENT ABOVE THREE. OR ELSE.', 'R-E-D LIGHTS THE LOCK.', 'D-A-T-A LIGHTS A PROMPT AT THE LAB.', 'CHARGED LOOP: BOTH FLIPPERS BANK IT.', 'LAP TEN IS A MELTDOWN.'], rgb(L.CYAN))
    out = Image.new('RGBA', (2048, 2048), (4, 6, 14, 255)); out.alpha_composite(im.rotate(-90, expand=True), (1948 - H, 31)); save(out, 'apron')
    return im

# ------------------------------------------------------------------ cabinet, backbox, blades, backglass, backdrop
def cabinet():
    base = Image.open(BLANK + 'Cabinet.webp').convert('RGBA'); side = cover(src('side'), 1682, 782, .5, .55).convert('RGBA')
    r = side.copy(); logo(r, 841, 330, 160); r = r.rotate(-90, expand=True); base.alpha_composite(r, (0, 358))
    l = side.transpose(Image.FLIP_LEFT_RIGHT); logo(l, 841, 330, 160); l = l.rotate(90, expand=True); base.alpha_composite(l, (1250, 354))
    bg = src('backglass'); f = cover(bg.crop((0, 0, bg.width, 900)), 860, 630, .5, .2).convert('RGBA'); f = ImageEnhance.Brightness(f).enhance(.85)
    ImageDraw.Draw(f).rectangle([222, 94, 222 + 438, 94 + 405], fill=(0, 0, 0, 0)); base.alpha_composite(f, (588, 18)); save(base, 'cabinet')
def backbox():
    base = Image.open(BLANK + 'Backbox.webp').convert('RGBA'); art = src('playfield')
    for x, flip in ((28, 0), (1408, 1)):
        p = cover(art, 618, 1796, .5, 0).convert('RGBA'); p = p.transpose(Image.FLIP_LEFT_RIGHT) if flip else p; logo(p, 309, 1560, 118, two=True); base.alpha_composite(p, (x, 10))
    save(base, 'backbox')
def others():
    bg = src('backglass'); save(cover(bg, 2048, 1460), 'backglass', 94)
    s = src('side'); b = s.crop((0, 500, s.width, 500 + 338)).resize((4096, 540), Image.LANCZOS); save(ImageEnhance.Brightness(b).enhance(.8), 'blade')
    r = cover(src('room'), 1920, 1080); save(ImageEnhance.Brightness(r).enhance(.62), 'backdrop')
    # the server tower: racks all the way round; u goes round, v from the top down
    W, H = 768, 1024; im = Image.new('RGB', (W, H), (10, 12, 20)); d = ImageDraw.Draw(im); rng = np.random.default_rng(7)
    for c in range(8):
        x0 = c * 96; d.rectangle([x0 + 3, 0, x0 + 92, H], fill=(18, 20, 32), outline=(70, 76, 100))
        for u in range(30):
            y = 14 + u * 33; d.rectangle([x0 + 9, y, x0 + 86, y + 26], fill=(8, 9, 16), outline=(44, 48, 68))
            for i in range(7):
                v = rng.random(); col = (255, 176, 32) if v < .45 else (48, 224, 255) if v < .8 else (255, 48, 48) if v < .86 else (30, 34, 50); d.rectangle([x0 + 14 + i * 7, y + 6, x0 + 18 + i * 7, y + 10], fill=col)
            for i in range(5): d.line([x0 + 64, y + 6 + i * 4, x0 + 82, y + 6 + i * 4], fill=(50, 54, 76))
    glow = im.filter(ImageFilter.GaussianBlur(5)); im = ImageChops.screen(im, glow); im.save(OUT + 'tower.png'); print('tower', im.size)
    for k in 'RED':
        t = Image.new('RGBA', (256, 256), (190, 20, 24, 255)); d = ImageDraw.Draw(t); d.rectangle([10, 10, 245, 245], outline=(255, 235, 220, 255), width=10); T(t, k, 128, 132, 190, (255, 244, 230), f='impact', stroke=6, sfill=(60, 0, 4))
        t.convert('RGB').resize((64, 64), Image.LANCZOS).save(OUT + 'target_%s.png' % k)

# ------------------------------------------------------------------ the same art, as separate sheets for the Blender model
def blender_tex():
    TX = 'blender/tex/'; os.makedirs(TX, exist_ok=True)
    for n in ('playfield', 'plastics', 'backglass', 'blade'): Image.open(OUT + n + '.webp').save(TX + n + '.png')
    Image.open(OUT + 'tower.png').save(TX + 'tower.png')
    apron().convert('RGB').save(TX + 'hi_apron.png')
    side = cover(src('side'), 1682 * 2, 782 * 2, .5, .55).convert('RGBA')
    r = side.copy(); logo(r, 1682, 660, 320); r.convert('RGB').save(TX + 'hi_sideR.png'); l = side.transpose(Image.FLIP_LEFT_RIGHT); logo(l, 1682, 660, 320); l.convert('RGB').save(TX + 'hi_sideL.png')
    bg = src('backglass'); cover(bg.crop((0, 0, bg.width, 900)), 1720, 1260, .5, .2).save(TX + 'hi_front.png')
    for n, flip in (('L', 0), ('R', 1)):
        p = cover(src('playfield'), 618 * 2, 1796 * 2, .5, 0).convert('RGBA'); p = p.transpose(Image.FLIP_LEFT_RIGHT) if flip else p; logo(p, 618, 3120, 236, two=True); p.convert('RGB').save(TX + 'hi_box%s.png' % n)
    sp = ImageEnhance.Brightness(cover(src('plastics'), 2048, 560)).enhance(.38).convert('RGBA'); d = ImageDraw.Draw(sp)
    for y, c in ((14, L.AMBER), (30, L.VIOLET), (530, L.VIOLET), (546, L.CYAN)): d.rectangle([0, y, 2048, y + 7], fill=rgb(c) + (255,))
    sp.convert('RGB').save(TX + 'hi_speaker.png')
    for n, word, c, hh, nn in (('l', 'SCALE', L.AMBER, 1600, 9), ('r', 'ALIGN', L.CYAN, 1600, 9), ('c', 'TAKEOFF', L.WHITE, 700, 4)):   # ramp prints: u across, v up the ramp
        t = Image.new('RGBA', (256, hh), (0, 0, 0, 0)); d = ImageDraw.Draw(t); col = rgb(c); k = hh / 256 / (6.3 if n != 'c' else 2.7)   # how much the picture is stretched along the ramp
        for i in range(nn):
            y = hh - 190 * k - 70 - i * (hh - 190 * k - 120) / nn; a = int(240 - i * 100 / nn); d.line([(52, y + 30 * k), (128, y - 30 * k), (204, y + 30 * k)], fill=col + (a,), width=int(11 * max(1, k * .8)), joint='curve')
        for x in (12, 244): d.line([(x, 0), (x, hh)], fill=col + (210,), width=6)
        w = Image.new('RGBA', (256, 256), (0, 0, 0, 0)); T(w, word, 128, 128, 64 if n != 'c' else 52, (255, 255, 255), f='impact', stroke=5, sfill=tuple(int(v * .25) for v in col)); w = w.resize((256, int(256 * k)), Image.LANCZOS); t.alpha_composite(w, (0, hh - w.height - 8)); t.save(TX + 'hi_ramp_%s.png' % n)
    for k in 'RED':
        t = Image.new('RGBA', (256, 256), (190, 20, 24, 255)); d = ImageDraw.Draw(t); d.rectangle([10, 10, 245, 245], outline=(255, 235, 220, 255), width=10); T(t, k, 128, 132, 190, (255, 244, 230), f='impact', stroke=6, sfill=(60, 0, 4))
        t.convert('RGB').resize((64, 64), Image.LANCZOS).save(OUT + 'target_%s.png' % k)

# ------------------------------------------------------------------ the same art, as separate sheets for the Blender model
def blender_tex():
    TX = 'blender/tex/'; os.makedirs(TX, exist_ok=True)
    for n in ('playfield', 'plastics', 'backglass', 'blade'): Image.open(OUT + n + '.webp').save(TX + n + '.png')
    Image.open(OUT + 'tower.png').save(TX + 'tower.png')
    apron().convert('RGB').save(TX + 'hi_apron.png')
    side = cover(src('side'), 1682 * 2, 782 * 2, .5, .55).convert('RGBA')
    r = side.copy(); logo(r, 1682, 660, 320); r.convert('RGB').save(TX + 'hi_sideR.png'); l = side.transpose(Image.FLIP_LEFT_RIGHT); logo(l, 1682, 660, 320); l.convert('RGB').save(TX + 'hi_sideL.png')
    bg = src('backglass'); cover(bg.crop((0, 0, bg.width, 900)), 1720, 1260, .5, .2).save(TX + 'hi_front.png')
    for n, flip in (('L', 0), ('R', 1)):
        p = cover(src('playfield'), 618 * 2, 1796 * 2, .5, 0).convert('RGBA'); p = p.transpose(Image.FLIP_LEFT_RIGHT) if flip else p; logo(p, 618, 3120, 236, two=True); p.convert('RGB').save(TX + 'hi_box%s.png' % n)
    sp = ImageEnhance.Brightness(cover(src('plastics'), 2048, 560)).enhance(.38).convert('RGBA'); d = ImageDraw.Draw(sp)
    for y, c in ((14, L.AMBER), (30, L.VIOLET), (530, L.VIOLET), (546, L.CYAN)): d.rectangle([0, y, 2048, y + 7], fill=rgb(c) + (255,))
    sp.convert('RGB').save(TX + 'hi_speaker.png')
    for n, word, c in (('l', 'SCALE', L.AMBER), ('r', 'ALIGN', L.CYAN), ('c', 'TAKEOFF', L.WHITE)):   # ramp prints: u across, v up the ramp
        t = Image.new('RGBA', (256, 2048), (0, 0, 0, 0)); d = ImageDraw.Draw(t); col = rgb(c)
        for i in range(22):
            y = 1840 - i * 78; a = int(235 - i * 6); d.line([(46, y + 34), (128, y - 30), (210, y + 34)], fill=col + (a,), width=20, joint='curve')
        for x in (10, 246): d.line([(x, 0), (x, 2048)], fill=col + (200,), width=8)
        T(t, word, 128, 1960, 74, (255, 255, 255), f='impact', stroke=6, sfill=tuple(int(v * .25) for v in col)); t.save(TX + 'hi_ramp_%s.png' % n)
    for k in 'RED':
        t = Image.new('RGBA', (256, 256), (0, 0, 0, 0)); T(t, k, 128, 132, 200, (255, 244, 230), f='impact', stroke=7, sfill=(60, 0, 4)); t.save(TX + 'hi_let%s.png' % k)
    for k in 'DATAGI':
        t = Image.new('RGBA', (128, 128), (0, 0, 0, 0)); T(t, k, 64, 66, 100, (8, 10, 20), f='impact'); t.save(TX + 'hi_tg%s.png' % k)
    t = Image.new('RGBA', (272, 224), (20, 10, 50, 255)); d = ImageDraw.Draw(t); d.rectangle([8, 8, 263, 215], outline=rgb(L.VIOLET) + (255,), width=8); T(t, 'ROLL\nBACK', 136, 112, 78, rgb(L.GREEN), f='impact', stroke=4); t.convert('RGB').save(TX + 'spinner.png')
    lat = ImageEnhance.Brightness(cover(src('plastics'), 1024, 512)).enhance(.9); lat.save(TX + 'latent.png')
    bb = cover(src('side'), 2048, 520, .5, .5); ImageEnhance.Brightness(bb).enhance(.7).save(TX + 'backboard.png')
    print('blender textures')

if __name__ == '__main__':
    if 'tex' in sys.argv: blender_tex()
    else: playfield(); plastics(); disc(); apron(); cabinet(); backbox(); others(); blender_tex()
