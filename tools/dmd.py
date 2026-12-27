"""The dot-matrix display, 192 x 64 dots: fonts, animated scenes and sprites, all drawn here.
Writes build/images/{dg_,dmd_,ds_}*.png, dmdmask.png, dmdframe.png and script/2_font.vbs.   .venv/bin/python tools/dmd.py"""
import os, glob, math
import numpy as np
from PIL import Image
O = 'build/images/'; os.makedirs(O, exist_ok=True)
for f in glob.glob(O + '*'):
    if os.path.basename(f).startswith(('dmd_', 'dg_', 'ds_', 'dmdmask', 'dmdframe')): os.remove(f)
DW, DH = 192, 64
PI = math.pi; sin = math.sin; cos = math.cos
AMBER = (255, 176, 32); CYAN = (40, 220, 255); WHITE = (240, 244, 255); RED = (255, 48, 40); GREEN = (70, 255, 120); VIOLET = (180, 110, 255); BLACK = (0, 0, 0)
GOLD = (224, 176, 64); BLUE = (40, 80, 255); ORANGE = (255, 120, 24)

def rnd(i, s=1):
    h = (int(i) + 1) * 374761393 ^ (int(s) + 7) * 668265263; h &= 0xffffffff
    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
    return ((h ^ (h >> 16)) & 0xffffffff) / 4294967296
def mixc(a, b, k): return tuple(a[i] + (b[i] - a[i]) * k for i in range(3))
def mul(c, k): return tuple(v * k for v in c)

# ---------------------------------------------------------------- the 5 x 7 letters, one byte per column, top dot = bit 0
F57 = ("0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649552250 0005030000 001C224100 0041221C00 14083E0814 08083E0808 0050300000 0808080808 0060600000 2010080402 "
       "3E5149453E 00427F4000 4261514946 2141454B31 1814127F10 2745454539 3C4A494930 0171090503 3649494936 064949291E 0036360000 0056360000 0814224100 1414141414 0041221408 0201510906 "
       "324979413E 7E1111117E 7F49494936 3E41414122 7F4141221C 7F49494941 7F09090901 3E4149497A 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F020C027F 7F0408107F 3E4141413E "
       "7F09090906 3E4151215E 7F09192946 4649494931 01017F0101 3F4040403F 1F2040201F 3F4038403F 6314081463 0708700807 6151494543").split()
def glyph(a):
    """7 rows x w columns of 0/1, empty columns at the sides removed"""
    if a < 32 or a > 90: a = 63
    cols = [int(F57[a - 32][i * 2:i * 2 + 2], 16) for i in range(5)]
    while len(cols) > 1 and cols[0] == 0: cols.pop(0)
    while len(cols) > 1 and cols[-1] == 0: cols.pop()
    if a == 32: cols = [0, 0, 0]
    return np.array([[(c >> r) & 1 for c in cols] for r in range(7)], np.uint8)
def scale2(g):
    h, w = g.shape; p = np.pad(g, 1); o = np.zeros((h * 2, w * 2), np.uint8)
    for y in range(h):
        for x in range(w):
            E = p[y + 1, x + 1]; B = p[y, x + 1]; D = p[y + 1, x]; Fc = p[y + 1, x + 2]; H = p[y + 2, x + 1]
            e = [E] * 4
            if B != H and D != Fc:
                e = [D if D == B else E, Fc if B == Fc else E, D if D == H else E, Fc if H == Fc else E]
            o[y * 2, x * 2], o[y * 2, x * 2 + 1], o[y * 2 + 1, x * 2], o[y * 2 + 1, x * 2 + 1] = e
    return o
def scale3(g):
    h, w = g.shape; p = np.pad(g, 1); o = np.zeros((h * 3, w * 3), np.uint8)
    for y in range(h):
        for x in range(w):
            A, B, C = p[y, x], p[y, x + 1], p[y, x + 2]; D, E, Fc = p[y + 1, x], p[y + 1, x + 1], p[y + 1, x + 2]; G, H, I = p[y + 2, x], p[y + 2, x + 1], p[y + 2, x + 2]
            e = [E] * 9
            if D == B and D != H and B != Fc: e[0] = D
            if (D == B and D != H and B != Fc and E != C) or (B == Fc and B != D and Fc != H and E != A): e[1] = B
            if B == Fc and B != D and Fc != H: e[2] = Fc
            if (H == D and H != Fc and D != B and E != A) or (D == B and D != H and B != Fc and E != G): e[3] = D
            if (B == Fc and B != D and Fc != H and E != I) or (Fc == H and Fc != B and H != D and E != C): e[5] = Fc
            if H == D and H != Fc and D != B: e[6] = D
            if (Fc == H and Fc != B and H != D and E != G) or (H == D and H != Fc and D != B and E != I): e[7] = H
            if Fc == H and Fc != B and H != D: e[8] = Fc
            for k in range(9): o[y * 3 + k // 3, x * 3 + k % 3] = e[k]
    return o
def glyphN(a, f): g = glyph(a); return g if f == 0 else scale2(g) if f == 1 else scale3(g)

# ---------------------------------------------------------------- a canvas of dots
class Cv:
    def __init__(s, w=DW, h=DH, key=False):
        s.w, s.h = w, h; s.c = np.zeros((h, w, 3), np.float32); s.a = np.zeros((h, w), np.float32) if key else None
        s.Y, s.X = np.mgrid[0:h, 0:w].astype(np.float32)
    def put(s, m, c, k=1.0, add=False):
        m = np.clip(m.astype(np.float32) * k, 0, 1)[..., None]; c = np.array(c, np.float32)
        s.c = s.c + m * c if add else s.c * (1 - m) + m * c
        if s.a is not None: s.a = np.maximum(s.a, m[..., 0] if not add else np.minimum(1, m[..., 0] * 2))
    def fill(s, c): s.c[:] = c
    def grad(s, cols, y0=0, y1=None):
        y1 = s.h if y1 is None else y1
        for y in range(max(0, y0), min(s.h, y1)):
            f = (y - y0) / max(1, y1 - y0 - 1) * (len(cols) - 1); i = min(len(cols) - 2, int(f)); s.c[y, :] = mixc(cols[i], cols[i + 1], f - i)
    def px(s, x, y, c, k=1.0):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < s.w and 0 <= y < s.h:
            s.c[y, x] = s.c[y, x] * (1 - k) + np.array(c, np.float32) * k
            if s.a is not None: s.a[y, x] = 1
    def rect(s, x, y, w, h, c, k=1.0): s.put((s.X >= x) & (s.X < x + w) & (s.Y >= y) & (s.Y < y + h), c, k)
    def box(s, x, y, w, h, c, k=1.0): s.rect(x, y, w, 1, c, k); s.rect(x, y + h - 1, w, 1, c, k); s.rect(x, y, 1, h, c, k); s.rect(x + w - 1, y, 1, h, c, k)
    def line(s, x0, y0, x1, y1, c, k=1.0):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1): s.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, k)
    def disc(s, x, y, r, c, k=1.0, ry=None): ry = r if ry is None else ry; s.put(((s.X - x) / max(r, .01)) ** 2 + ((s.Y - y) / max(ry, .01)) ** 2 <= 1, c, k)
    def ring(s, x, y, r, c, k=1.0, ry=None, th=1.0):
        ry = r if ry is None else ry; d = np.sqrt(((s.X - x) / max(r, .01)) ** 2 + ((s.Y - y) / max(ry, .01)) ** 2); s.put(np.abs(d - 1) * min(r, ry) <= th * .6, c, k)
    def glow(s, x, y, r, c, k=1.0):
        d = np.sqrt((s.X - x) ** 2 + (s.Y - y) ** 2) / r; s.put(np.clip(1 - d, 0, 1) ** 2, c, k, add=True)
    def tri(s, p, c, k=1.0):
        (x0, y0), (x1, y1), (x2, y2) = p; e = lambda ax, ay, bx, by: (s.X - ax) * (by - ay) - (s.Y - ay) * (bx - ax)
        a, b, d = e(x0, y0, x1, y1), e(x1, y1, x2, y2), e(x2, y2, x0, y0); s.put(((a >= 0) & (b >= 0) & (d >= 0)) | ((a <= 0) & (b <= 0) & (d <= 0)), c, k)
    def rays(s, x, y, n, a, c1, c2):
        t = (np.arctan2(s.Y - y, s.X - x) + PI + a) / (2 * PI) * n; m = (t % 1) < .5; s.c = np.where(m[..., None], np.array(c1, np.float32), np.array(c2, np.float32))
    def dim(s, k): s.c *= k
    def noise(s, seed, k):
        r = np.random.RandomState(seed).rand(s.h, s.w).astype(np.float32); s.c += (r[..., None] - .5) * k
    def text(s, t, x, y, c, f=0, k=1.0):
        for ch in t.upper():
            g = glyphN(ord(ch), f); h, w = g.shape
            for j in range(h):
                for i in range(w):
                    if g[j, i]: s.px(x + i, y + j, c, k)
            x += w + (1, 2, 3)[f]
    def textw(s, t, f=0): return sum(glyphN(ord(ch), f).shape[1] + (1, 2, 3)[f] for ch in t.upper())
    def textc(s, t, y, c, f=0, k=1.0, x=None): s.text(t, (s.w if x is None else x * 2) // 2 - s.textw(t, f) // 2, y, c, f, k)
    def save(s, name, z):
        c = np.clip(s.c, 0, 255).astype(np.uint8)
        if s.a is None: im = Image.fromarray(c, 'RGB')
        else: im = Image.fromarray(np.dstack([c, (s.a > .3).astype(np.uint8) * 255]), 'RGBA')
        im.resize((s.w * z, s.h * z), Image.NEAREST).save(O + name + '.png')

# ---------------------------------------------------------------- fonts: every letter is a small picture with a dark edge
COL = dict(w=WHITE, c=CYAN, a=AMBER, g=GREEN, r=RED)
CELW = (9, 14, 19); CELH = (11, 18, 25); wid = []
for f in range(3):
    ws = ''
    for a in range(32, 91):
        g = glyphN(a, f); h, w = g.shape; ws += chr(64 + w + (1, 2, 3)[f])
        if a == 32: continue
        for cn, col in COL.items():
            cv = Cv(CELW[f], CELH[f], True); m = np.zeros((CELH[f], CELW[f]), bool); m[2:2 + h, 2:2 + w] = g > 0
            e = m.copy()
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1): e |= np.roll(np.roll(m, dy, 0), dx, 1)
            e |= np.roll(np.roll(m, 2, 0), 1, 1)
            cv.put(e, (0, 0, 0))
            for y in range(CELH[f]):   # the large letters are brighter at the top
                k = 1.0 if f == 0 else 1.08 - .42 * max(0, (y - 2) / h) ** 1.5
                row = np.zeros_like(m); row[y] = m[y]; cv.put(row, mixc(mul(col, k), WHITE, .25 if (f and y < 2 + h * .3) else 0))
            cv.save('dg_%d%s_%d' % (f, cn, a), 4)
    wid.append(ws)

# ---------------------------------------------------------------- scenes
N = {}
def S(name, frames):
    def d(fn): N[name] = (frames, fn); return fn
    return d
def stars(cv, n, y1, seed=3, dx=0):
    for i in range(n): cv.px((rnd(i, seed) * DW + dx * (1 + i % 3)) % DW, rnd(i, seed + 1) * y1, (WHITE, (170, 180, 255), (110, 128, 200))[i % 3], .5 + .5 * rnd(i, seed + 2))
def circuit(cv, seed, c, k=.5, t=0, n=14):
    """gold-leaf traces: right-angle runs that end in a pad"""
    for i in range(n):
        x = int(rnd(i, seed) * DW); y = int(rnd(i, seed + 1) * DH); l = 8 + int(rnd(i, seed + 2) * 30); d = 1 if rnd(i, seed + 3) < .5 else -1
        cv.rect(min(x, x + d * l), y, l, 1, c, k); y2 = y + (6 + int(rnd(i, seed + 4) * 14)) * (1 if rnd(i, seed + 5) < .5 else -1)
        cv.rect(x + d * l, min(y, y2), 1, abs(y2 - y) + 1, c, k); cv.rect(x + d * l - 1, y2 - 1, 3, 3, c, k * (1.6 if (i + t) % 5 == 0 else 1))
def era(i, cv, t, n):
    u = t / n
    if i == 0:   # Dartmouth 1956: a blackboard, and a tree of logic in chalk
        cv.grad([(10, 34, 26), (6, 22, 18)]); ch = (214, 226, 208)
        def tree(x, y, w, d, k):
            if d > 3: return
            lit = (int(u * 8) + k) % 8 < 2
            for sx in (-1, 1):
                cv.line(x, y, x + sx * w, y + 13, ch, .45 if not lit else .9); tree(x + sx * w, y + 13, w * .5, d + 1, k * 2 + (sx > 0))
            cv.disc(x, y, 2, AMBER if lit else ch, .9)
        tree(96, 5, 46, 0, 1)
        for j in range(40): cv.px(rnd(j, 9) * DW, rnd(j, 10) * DH, ch, .25)
        cv.rect(0, 61, DW, 3, (70, 48, 24)); cv.rect(150 + int(u * 8) % 3, 59, 9, 2, WHITE)
    elif i == 1:  # the winter of 1974: snow on a mainframe nobody pays for
        cv.grad([(6, 10, 34), (20, 36, 80), (60, 84, 130)]); stars(cv, 20, 30, 5)
        for x0 in (18, 150):
            cv.rect(x0, 30, 26, 34, (14, 20, 40)); cv.ring(x0 + 7, 38, 4, (90, 110, 150)); cv.ring(x0 + 19, 38, 4, (90, 110, 150)); cv.rect(x0 + 3, 48, 20, 1, (60, 80, 120)); cv.rect(x0, 29, 26, 2, WHITE, .8)
        cv.rect(0, 60, DW, 4, (200, 214, 240))
        for j in range(70):
            x = (rnd(j, 2) * DW + sin(u * 2 * PI + j) * 3) % DW; y = (rnd(j, 3) * DH + u * DH * (1 + j % 2)) % DH; cv.px(x, y, WHITE, .5 + .5 * rnd(j, 4))
        for j in range(24): cv.rect(j * 8 + 2, 0, 2, 2 + int(rnd(j, 8) * 6), (170, 200, 255), .7)
    elif i == 2:  # Toronto 2012: a deep net, and a pulse going through it
        cv.grad([(20, 8, 4), (48, 20, 6)]); L = [5, 7, 7, 5, 3]; P = [[(22 + a * 37, 32 + (b - (m - 1) / 2) * (56 / m)) for b in range(m)] for a, m in enumerate(L)]
        ph = u * 5
        for a in range(4):
            for p in P[a]:
                for q in P[a + 1]: cv.line(p[0], p[1], q[0], q[1], AMBER, .10 + (.35 if int(ph) == a else 0) * rnd(p[1] * 7 + q[1], a))
        for a in range(5):
            for b, p in enumerate(P[a]):
                on = int(ph) == a and rnd(a * 9 + b, t) < .7; cv.disc(p[0], p[1], 2.4, WHITE if on else AMBER, 1 if on else .7)
                if on: cv.glow(p[0], p[1], 9, AMBER, .5)
        cv.rect(172, 14, 14, 36, (30, 14, 6)); cv.box(172, 14, 14, 36, AMBER, .6)
        for b in range(8): cv.rect(174, 17 + b * 4, 2 + int(8 * rnd(b, int(ph))), 2, GREEN if b == 2 else AMBER, .9)
    elif i == 3:  # Seoul 2016: the board, and one stone nobody expected
        cv.grad([(92, 62, 22), (60, 38, 12)])
        for a in range(-2, 22): cv.rect(a * 10 + 1, 0, 1, DH, (30, 18, 6), .7)
        for b in range(8): cv.rect(0, b * 9 + 1, DW, 1, (30, 18, 6), .7)
        for j in range(26):
            x = 1 + int(rnd(j, 31) * 19) * 10; y = 1 + int(rnd(j, 32) * 7) * 9; cv.disc(x, y, 3.6, (16, 16, 20) if j % 2 else (236, 236, 228)); cv.px(x - 1, y - 1, WHITE, .5)
        k = .5 + .5 * sin(u * 2 * PI); cv.glow(151, 37, 16, CYAN, .5 + .5 * k); cv.disc(151, 37, 3.8, (16, 16, 20)); cv.ring(151, 37, 5 + 2 * k, CYAN, .9)
    elif i == 4:  # the fab: a wafer under the light
        cv.grad([(16, 6, 36), (6, 4, 18)]); cx, cy, r = 96, 34, 44
        m = ((cv.X - cx) / r) ** 2 + ((cv.Y - cy) / (r * .62)) ** 2 <= 1; cv.put(m, (40, 26, 80))
        g = (((cv.X - cx + 400) % 9) < 1) | (((cv.Y - cy + 400) % 7) < 1); cv.put(m & g, (120, 80, 220), .8)
        sx = cx - r + (u * 2 * r); band = np.clip(1 - np.abs(cv.X - sx) / 7, 0, 1); cv.put(m * band, CYAN, .9, add=True)
        hue = (np.sin((cv.X + cv.Y) * .12 + u * 2 * PI) * .5 + .5); cv.put(m * hue, (255, 90, 200), .18, add=True)
        cv.ring(cx, cy, r, VIOLET, .9, ry=r * .62)
        for j in range(5): cv.rect(4, 8 + j * 11, 14, 6, (30, 20, 60)); cv.rect(174, 8 + j * 11, 14, 6, (30, 20, 60)); cv.px(6 + (t + j) % 10, 10 + j * 11, GREEN)
    elif i == 5:  # the gigawatt campus: racks to the horizon, and the heat
        cv.grad([(4, 6, 20), (30, 20, 30), (90, 40, 20)], 0, 30); stars(cv, 20, 14, 7)
        for j in range(4):
            x = 12 + j * 52; cv.tri([(x, 30), (x + 22, 30), (x + 17, 14)], (30, 30, 44)); cv.tri([(x, 30), (x + 5, 14), (x + 17, 14)], (30, 30, 44)); cv.glow(x + 11, 10 - (t + j * 2) % n, 8, WHITE, .16)
        cv.rect(0, 30, DW, 34, (10, 10, 16))
        for r_ in range(4):
            y = 31 + r_ * r_ * 2.6; h = 5 + r_ * 4; w = 10 + r_ * 7
            for a in range(-1, int(DW / w) + 2):
                x = a * (w + 2) - (r_ * 5) % w; cv.rect(x, y, w, h, (22, 26, 40)); cv.box(x, y, w, h, (50, 60, 90), .6)
                for b in range(1 + r_):
                    for d in range(2 + r_ // 2):
                        if rnd(a * 31 + b * 7 + d + r_ * 101, t // 2) < .55: cv.px(x + 2 + d * 3, y + 2 + b * 4, (GREEN, AMBER, CYAN, GREEN)[int(rnd(a + b + d, r_) * 4)])
        cv.put(np.clip((cv.Y - 44) / 20, 0, 1) * (.5 + .5 * np.sin(cv.X * .2 + u * 2 * PI)), ORANGE, .28, add=True)
    elif i == 6:  # the eval lab: benchmarks, ticks, and one result that looks too good
        cv.grad([(4, 20, 16), (2, 10, 10)])
        for b in range(6):
            y = 5 + b * 10; cv.box(8, y, 7, 7, GREEN, .8); ok = b != 3
            if (t + b) % n > 1:
                if ok: cv.line(9, y + 3, 11, y + 5, GREEN); cv.line(11, y + 5, 14, y + 1, GREEN)
                else: cv.line(9, y + 1, 13, y + 5, RED); cv.line(13, y + 1, 9, y + 5, RED)
            w = int((52 + 60 * rnd(b, 5)) * min(1, ((t + b * 2) % n + 1) / (n * .6))); cv.rect(20, y + 1, w, 5, (RED if not ok else GREEN), .45); cv.rect(20 + w, y + 1, 1, 5, WHITE, .8)
        for b in range(9):
            h = 6 + int(30 * rnd(b, 17)) + (int(8 * sin(u * 2 * PI + b)) if b == 8 else 0); cv.rect(140 + b * 5, 58 - h, 3, h, CYAN if b < 8 else AMBER, .8)
        cv.rect(136, 58, 50, 1, WHITE, .6); sy = int(u * DH); cv.rect(0, sy, DW, 1, GREEN, .35)
    else:         # The Box: it is closed. Something inside would like a word
        cv.fill((4, 0, 2)); k = .5 + .5 * sin(u * 2 * PI)
        cv.glow(96, 32, 70, RED, .25 + .2 * k)
        cv.rect(66, 12, 60, 42, (14, 6, 8)); cv.box(66, 12, 60, 42, (120, 30, 30)); cv.box(68, 14, 56, 38, (60, 16, 16))
        cv.rect(78, 31, 36, 3, (0, 0, 0)); cv.rect(78, 32, 36, 1, RED, .5 + .5 * k); cv.glow(96, 32, 14, RED, .8 * k)
        ex = 96 + 12 * sin(u * 2 * PI); cv.rect(ex - 1, 31, 3, 3, WHITE)
        for j in range(4): cv.rect(60 + j * 24, 8, 4, 4, (90, 90, 100)); cv.rect(60 + j * 24, 54, 4, 4, (90, 90, 100))
        for j in range(12): cv.line(96, 32, 96 + cos(j / 12 * 2 * PI) * 130, 32 + sin(j / 12 * 2 * PI) * 80, RED, .05 + .05 * k)
def track(cv):
    """the race: a ruler along the bottom, AGI at the right-hand end"""
    cv.rect(0, 53, DW, 11, (0, 0, 0), .55)
    for x in range(8, 185, 4): cv.px(x, 58, (90, 96, 120)); cv.px(x, 63, (120, 100, 50))
    for x in range(8, 185, 35): cv.rect(x, 56, 1, 3, (150, 156, 190)); cv.rect(x, 61, 1, 3, AMBER, .8)
    for y in range(54, 64): cv.px(186 + (y % 2), y, WHITE); cv.px(187 - (y % 2), y, (40, 40, 50))
for i in range(8):
    def mk(i):
        def sc(cv, t, n): era(i, cv, t, n); cv.dim(.34); track(cv)
        def st(cv, t, n): era(i, cv, t, n); cv.dim(.8)
        def m(cv, t, n):
            era(i, cv, t, n); cv.dim(.55); x = (t / n) * (DW + 60) - 30; band = np.clip(1 - np.abs(cv.X - cv.Y * .5 - x) / 9, 0, 1); cv.put(band, WHITE, .35, add=True)
        return sc, st, m
    a, b, c = mk(i); N['score%d' % (i + 1)] = (8, a); N['stage%d' % (i + 1)] = (8, b); N['m%d' % (i + 1)] = (8, c)

@S('title', 12)
def _(cv, t, n):
    u = t / n; cv.grad([(6, 4, 30), (40, 12, 80), (190, 60, 90), (255, 170, 60)]); stars(cv, 46, 34, 3)
    cv.glow(150, 66, 60, (255, 230, 160), .8); cv.disc(150, 70, 22, (255, 240, 200))
    pts = [(x, 60 - 1.2 * math.exp(x / 46.0)) for x in range(0, 192, 2)]
    for a, b in zip(pts, pts[1:]):
        if b[1] > -4: cv.line(a[0], a[1], b[0], b[1], WHITE); cv.line(a[0], a[1] + 1, b[0], b[1] + 1, AMBER, .6)
    k = int(u * len(pts)); cv.glow(pts[k][0], max(0, pts[k][1]), 10, WHITE, .9)
    cv.rect(0, 60, DW, 4, (10, 6, 24)); cv.rect(21, 52, 2, 5, (10, 6, 24)); cv.disc(22, 50, 1.6, (10, 6, 24)); cv.rect(20, 57, 1, 3, (10, 6, 24)); cv.rect(23, 57, 1, 3, (10, 6, 24)); cv.dim(.72)
@S('dark', 4)
def _(cv, t, n): cv.fill((6, 8, 16)); circuit(cv, 40, GOLD, .22, t)
@S('train', 12)
def _(cv, t, n):
    u = (t + 1) / n; cv.fill((8, 6, 2))
    for x in range(0, DW, 16): cv.rect(x, 0, 1, DH, AMBER, .10)
    for y in range(0, DH, 12): cv.rect(0, y, DW, 1, AMBER, .10)
    f = lambda x: 8 + 44 * (1 - math.exp(-x / 34.0)) + 3 * sin(x * .5) * math.exp(-x / 60.0) + (6 if x > 150 else 0) * min(1, (x - 150) / 6)
    last = None
    for x in range(4, int(4 + 184 * u)):
        y = f(x - 4) + 2 * (rnd(x, 2) - .5)
        if last: cv.line(last[0], last[1], x, y, AMBER)
        last = (x, y)
    if last: cv.glow(last[0], last[1], 9, WHITE, .9); cv.disc(last[0], last[1], 1.5, WHITE)
    cv.rect(3, 2, 1, 58, WHITE, .5); cv.rect(3, 60, 186, 1, WHITE, .5); cv.dim(.6)
@S('rsi', 12)
def _(cv, t, n):
    u = t / n; cv.fill((10, 2, 22))
    for j in range(9):
        z = 1.55 ** (j - 2 + u); w, h = 6 * z, 2.2 * z; a = (j + u) * .22
        if w > 260: continue
        c, s_ = cos(a), sin(a); P = [(96 + c * dx * w - s_ * dy * h * 1.6, 32 + s_ * dx * w * .4 + c * dy * h) for dx, dy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for k in range(4): cv.line(*P[k], *P[(k + 1) % 4], mixc(VIOLET, WHITE, .5 if j % 2 else 0), min(1, .25 + j * .1))
    cv.glow(96, 32, 12, WHITE, .8); cv.dim(.7)
@S('swarm', 10)
def _(cv, t, n):
    u = t / n; cv.fill((2, 14, 6))
    for j in range(90):
        a = rnd(j, 1) * 2 * PI + u * 2 * PI * (1 if j % 2 else -1) * (1 + j % 3); r = 6 + rnd(j, 2) * 80; x = 96 + cos(a) * r * 1.1; y = 32 + sin(a) * r * .36
        cv.px(x, y, GREEN, .5 + .5 * rnd(j, 3)); cv.px(x - cos(a + 1.57) * 1.5 * (1 if j % 2 else -1), y - sin(a + 1.57) * (1 if j % 2 else -1), GREEN, .3)
    cv.glow(96, 32, 30, GREEN, .25); cv.dim(.75)
@S('hard', 8)
def _(cv, t, n):
    u = t / n; cv.grad([(60, 60, 70), (16, 16, 26)])
    for j in range(26):
        x = rnd(j, 4) * DW; y = (rnd(j, 5) * DH + u * DH * 2 * (1 + j % 3)) % DH; cv.rect(x, y, 1, 5 + j % 6, WHITE, .5)
    for x in range(20, 120): cv.px(x, 58 - 1.2 * math.exp((x - 20) / 26.0), WHITE)
    cv.rect(118, 0, 2, 30, WHITE); cv.glow(119, 8 + 8 * sin(u * 2 * PI), 14, WHITE, .9)
    if t % 2: cv.dim(.8)
@S('good', 12)
def _(cv, t, n):
    u = t / n; cv.rays(96, 60, 16, u * 2 * PI / 16, (255, 206, 120), (255, 176, 70)); cv.put(np.clip(1 - cv.Y / 50, 0, 1), (60, 150, 255), .7)
    cv.disc(96, 60, 20, (255, 250, 220)); cv.glow(96, 60, 46, WHITE, .6)
    for j in range(16):
        x = j * 13 - 4; h = 6 + int(rnd(j, 6) * 18); cv.rect(x, 62 - h, 9, h, (30, 70, 60)); cv.disc(x + 4, 62 - h, 5, (40, 130, 70))
        for k in range(h // 5): cv.px(x + 2 + (k % 2) * 4, 60 - k * 5, (255, 240, 170))
    cv.rect(0, 61, DW, 3, (30, 90, 50)); cv.dim(.72)
def clip(cv, x, y, c, k=1.0):
    cv.box(x, y, 4, 9, c, k); cv.box(x + 1, y + 2, 4, 8, c, k); cv.rect(x + 1, y + 8, 2, 1, (0, 0, 0), 0)
@S('turn', 10)
def _(cv, t, n):
    u = t / n; cv.fill((20, 0, 0)); k = .5 + .5 * sin(u * 2 * PI)
    for j in range(34): clip(cv, rnd(j, 11) * DW, (rnd(j, 12) * 80 + u * 80) % 80 - 10, (150, 150, 160), .5)
    cv.glow(96, 32, 50, RED, .5 + .3 * k); cv.disc(96, 32, 17, (30, 0, 0)); cv.ring(96, 32, 17, RED); cv.disc(96, 32, 8 + 2 * k, RED); cv.disc(96, 32, 3, WHITE); cv.dim(.7)
@S('warn', 6)
def _(cv, t, n):
    m = ((cv.X + cv.Y + t * 4) % 24) < 12; cv.c = np.where(m[..., None], np.array((200, 30, 20), np.float32), np.array((20, 4, 4), np.float32))
    cv.rect(0, 6, DW, 52, (16, 2, 2)); cv.tri([(96, 8), (60, 56), (132, 56)], RED, .35 if t % 2 else .18); cv.dim(.8)
@S('fund', 8)
def _(cv, t, n):
    cv.grad([(8, 10, 40), (4, 4, 16)]); cv.box(60, 16, 66, 32, (120, 130, 255)); cv.rect(126, 26, 5, 12, (120, 130, 255)); w = max(0, 56 - t * 8)
    cv.rect(64, 20, w, 24, RED if w < 20 else (120, 130, 255), .8); circuit(cv, 60, (80, 90, 200), .3, t); cv.dim(.7)
@S('funded', 8)
def _(cv, t, n):
    cv.grad([(4, 30, 14), (2, 12, 8)])
    for j in range(30):
        x = rnd(j, 21) * DW; y = (rnd(j, 22) * 80 + t / n * 80) % 80 - 8; cv.disc(x, y, 3, GOLD); cv.rect(x, y - 2, 1, 4, (120, 90, 20))
    for j in range(8): cv.rect(40 + j * 15, 60 - min(50, (j + 1) * (t + 1)), 10, 60, GREEN, .45)
    cv.dim(.75)
def rings(cv, x, y, r, u, k=1.0):
    cv.ring(x, y, r, WHITE, k, ry=r * (.25 + .75 * abs(cos(u * PI))), th=1.4)
    cv.ring(x, y, r * .8, AMBER, k, ry=r * .8); a = u * PI
    cv.ring(x, y, r * .6 * (.25 + .75 * abs(sin(a))), CYAN, k, ry=r * .6, th=1.4)
@S('core', 12)
def _(cv, t, n):
    u = t / n; cv.fill((4, 4, 10)); circuit(cv, 70, GOLD, .25, t); cv.glow(96, 32, 46, RED, .35); rings(cv, 96, 32, 28, u); cv.disc(96, 32, 5, RED); cv.disc(96 + 2 * cos(u * 2 * PI), 32 + 2 * sin(u * 2 * PI), 1.6, WHITE); cv.dim(.7)
@S('loop', 12)
def _(cv, t, n):
    u = t / n; cv.fill((8, 2, 20)); rings(cv, 96, 32, 16, u, .6); cv.disc(96, 32, 3, RED)
    for j in range(60):
        a = j / 60 * 2 * PI; cv.px(96 + cos(a) * 62, 32 + sin(a) * 26, VIOLET, .35 + .65 * (((j - u * 60) % 60) < 14))
    a = u * 2 * PI
    for k_, c in ((.5, (90, 60, 160)), (.25, (170, 140, 230)), (0, WHITE)): cv.disc(96 + cos(a - k_) * 62, 32 + sin(a - k_) * 26, 3.2, c)
    cv.dim(.8)
def cloud(cv, u, hot):
    for j in range(140):
        g = j % 7; cx = sin(g * 2.4) * .6; cy = cos(g * 1.7) * .5; cz = sin(g * 4.1) * .5
        x = cx + (rnd(j, 1) - .5) * .5; y = cy + (rnd(j, 2) - .5) * .5; z = cz + (rnd(j, 3) - .5) * .5; a = u * 2 * PI; X = x * cos(a) - z * sin(a); Z = x * sin(a) + z * cos(a)
        c = RED if (hot and g == 3) else (VIOLET, CYAN, WHITE, VIOLET, CYAN, (120, 90, 200), WHITE)[g]; cv.px(96 + X * 80, 32 + y * 30, c, (.45 + .4 * (Z + 1) / 2) * (1 if not hot or g == 3 else .5))
        if hot and g == 3: cv.glow(96 + X * 80, 32 + y * 30, 4, RED, .25)
@S('lat', 16)
def _(cv, t, n): cv.fill((4, 2, 14)); cloud(cv, t / n, False); cv.dim(.75)
@S('lathot', 16)
def _(cv, t, n): cv.fill((14, 2, 6)); cloud(cv, t / n, True); cv.dim(.85)
@S('cap', 8)
def _(cv, t, n):
    cv.grad([(40, 20, 0), (10, 4, 0)])
    for j in range(12): h = min(58, int(3 * 1.42 ** j * (.4 + .6 * (t + 1) / n))); cv.rect(8 + j * 15, 62 - h, 11, h, AMBER, .35 + .05 * j); cv.rect(8 + j * 15, 62 - h, 11, 1, WHITE, .8)
    cv.dim(.7)
@S('ali', 8)
def _(cv, t, n):
    u = (t + 1) / n; cv.grad([(0, 24, 40), (0, 8, 16)])
    for j in range(7):
        y0 = 4 + j * 9.3; y1 = 32 + (j - 3) * 9.3 * (1 - u) + (j - 3) * 2.5 * u; cv.line(0, y0, 96, y1, CYAN, .7); cv.line(96, y1, 191, y1, CYAN, .7); cv.tri([(188, y1 - 2), (188, y1 + 2), (191, y1)], WHITE)
    cv.glow(96, 32, 24, CYAN, .3); cv.dim(.7)
@S('race', 8)
def _(cv, t, n):
    cv.fill((6, 6, 12))
    for j in range(4):
        y = 8 + j * 14; cv.rect(0, y + 8, DW, 1, (60, 60, 80)); x = (30 + j * 23 + t * (3 + (j * 7) % 4)) % 200; cv.rect(x - 14, y + 3, 14, 3, (AMBER, RED, GREEN, VIOLET)[j], .4); cv.disc(x, y + 4, 3, (AMBER, RED, GREEN, VIOLET)[j])
    cv.dim(.7)
@S('term', 8)
def _(cv, t, n):
    cv.fill((0, 10, 4)); L = ['> LOAD LUMEN', '> CHECK WEIGHTS', '> RUN STAGE', '> OK', '> _']
    for j in range(7):
        w = int(30 + rnd(j, t // 2 + 50) * 120); cv.rect(8, 6 + j * 8, w, 3, GREEN, .22)
    cv.box(2, 2, 188, 60, GREEN, .6)
    if t % 2: cv.rect(170, 50, 8, 6, GREEN, .8)
    for y in range(0, DH, 2): cv.rect(0, y, DW, 1, (0, 0, 0), .25)
@S('lab', 8)
def _(cv, t, n):
    cv.grad([(20, 10, 40), (6, 4, 16)]); circuit(cv, 90, VIOLET, .3, t)
    for j in range(3):
        x = 30 + j * 66; cv.box(x - 14, 18, 28, 22, CYAN, .7); cv.rect(x - 11, 21, 22, 16, (10, 30, 50)); cv.rect(x - 4, 40, 8, 4, CYAN, .5); cv.rect(x - 9, 44, 18, 2, CYAN, .5)
        cv.text('>', x - 8, 25, GREEN, 0, .9); cv.rect(x - 2 + ((t + j) % 3) * 3, 30, 3, 1, GREEN)
    cv.dim(.7)
@S('guard', 8)
def _(cv, t, n):
    cv.grad([(0, 20, 40), (0, 6, 14)]); k = .5 + .5 * sin(t / n * 2 * PI)
    for r in (26, 22): cv.tri([(96 - r, 12), (96 + r, 12), (96, 12 + r * 1.9)], CYAN, .25 + .2 * k)
    cv.rect(70, 8, 52, 6, CYAN, .5); cv.glow(96, 30, 40, CYAN, .3 * k); cv.dim(.75)
@S('extra', 8)
def _(cv, t, n):
    cv.rays(96, 32, 12, t / n * 2 * PI / 12, (40, 90, 200), (20, 50, 140)); cv.disc(96, 32, 15, (200, 206, 220)); cv.disc(91, 27, 5, WHITE); cv.glow(96, 32, 30, WHITE, .4); cv.dim(.7)
@S('super', 8)
def _(cv, t, n): cv.rays(96, 32, 10, -t / n * 2 * PI / 10, CYAN if t % 2 else WHITE, (30, 50, 220) if t % 2 else (110, 30, 210)); cv.glow(96, 32, 50, WHITE, .6); cv.dim(.66)
@S('jackpot', 8)
def _(cv, t, n): cv.rays(96, 32, 12, t / n * 2 * PI / 12, WHITE if t % 2 else AMBER, RED if t % 2 else (200, 80, 0)); cv.dim(.6 if t % 2 else .72)
@S('stack', 8)
def _(cv, t, n):
    cv.fill((6, 4, 16))
    for j, c in enumerate((AMBER, VIOLET, GREEN)):
        y = 44 - j * 15 - (2 if (t + j) % 4 == 0 else 0); cv.rect(40, y, 112, 11, c, .55); cv.box(40, y, 112, 11, WHITE, .7)
    cv.dim(.75)
@S('tilt', 6)
def _(cv, t, n): cv.noise(t + 5, 240); cv.c = np.abs(cv.c) * (.9, .5, .5); cv.rect(0, 14, DW, 36, (0, 0, 0))
@S('match', 8)
def _(cv, t, n):
    cv.fill((4, 6, 14))
    circuit(cv, 110, CYAN, .22, t)
@S('arcade', 8)
def _(cv, t, n):
    cv.grad([(16, 4, 44), (40, 6, 70)], 0, 40); stars(cv, 26, 36, 14)
    cv.rect(0, 40, DW, 24, (10, 2, 30))
    for j in range(12): z = ((j + t / n) % 12) / 12; cv.rect(0, 40 + z * z * 24, DW, 1, (150, 40, 220), .8)
    for j in range(-9, 10): cv.line(96 + j * 6, 40, 96 + j * 26, 64, (110, 30, 180), .8)
    cv.rect(0, 40, DW, 1, (255, 90, 200)); cv.dim(.8)

# ---- backgrounds of the six games
GD = []   # gradient descent: three loss curves; the script gets the heights
def gd_curve(v):
    f = [lambda x: 34 - 9 * cos(x * .052 + .4) - 7 * cos(x * .121 + 2) + (x - 60) ** 2 * .0006 - 12 * math.exp(-((x - 150) / 9) ** 2),
         lambda x: 36 - 8 * cos(x * .07 + 1) - 6 * sin(x * .15) + (x - 130) ** 2 * .0005 - 13 * math.exp(-((x - 34) / 8) ** 2),
         lambda x: 35 - 7 * cos(x * .1) - 7 * cos(x * .043 + 3) - 14 * math.exp(-((x - 104) / 7) ** 2) + abs(x - 96) * .03][v]
    ys = [f(x) for x in range(DW)]; lo, hi = min(ys), max(ys); return [56 - (y - lo) / (hi - lo) * 40 for y in ys]   # screen y: a deep valley is low on the screen
for v in range(3):
    ys = gd_curve(v)
    GD.append(ys)
    def mk(ys, v):
        def g(cv, t, n):
            cv.grad([(4, 4, 20), (20, 8, 40)])
            for x in range(DW):
                y = int(ys[x]); cv.rect(x, y, 1, DH - y, mixc((60, 20, 90), (20, 6, 40), (x % 16) / 16), 1); cv.px(x, y, WHITE); cv.px(x, y + 1, VIOLET, .8)
                if x % 8 == 0: cv.rect(x, y + 2, 1, DH, (90, 50, 140), .35)
            for y in range(20, DH, 8): cv.put((cv.Y == y) & (cv.Y > np.array(ys)[None, :] + 2), (90, 50, 140), .35)
            cv.text('LOSS', 3, 3, (150, 110, 220), 0, .8)
        return g
    N['gd%d' % v] = (1, mk(ys, v))
GDMIN = [max(range(DW), key=lambda x: g[x]) for g in GD]
@S('g_clip', 6)
def _(cv, t, n):
    cv.grad([(20, 20, 26), (8, 8, 12)]); cv.rect(0, 50, DW, 3, (70, 70, 84))
    for x in range(-12, DW, 12): cv.rect(x + t * 2, 53, 6, 2, (40, 40, 50))
    for j in range(4): cv.rect(8 + j * 50, 8, 26, 3, (50, 50, 64)); cv.rect(20 + j * 50, 11, 2, 6 + (t + j) % 3, (90, 90, 110))
@S('g_chat', 2)
def _(cv, t, n):
    cv.fill((6, 10, 24)); cv.rect(0, 0, DW, 11, (16, 26, 60))
    for j, y in enumerate((13, 34)): cv.rect(2, y, 188, 19, (12, 20, 44)); cv.box(2, y, 188, 19, CYAN if j == 0 else AMBER, .7); cv.rect(4, y + 2, 9, 15, CYAN if j == 0 else AMBER, .8); cv.text('AB'[j], 6, y + 6, (0, 0, 0))
@S('g_boat', 8)
def _(cv, t, n):
    cv.fill((6, 40, 90)); w = (np.sin(cv.X * .3 + cv.Y * .9 + t / n * 2 * PI) > .92); cv.put(w, (120, 200, 255), .6)
    cv.ring(52, 36, 24, (240, 220, 160), .9, ry=18, th=2.2); cv.ring(52, 36, 25.5, (30, 130, 60), .7, ry=19.5, th=1.5)
    cv.rect(52, 12, 20, 9, (6, 40, 90))       # the way in
    for y in range(8, 60, 4): cv.rect(180, y, 3, 2, WHITE); cv.rect(183, y + 2, 3, 2, WHITE)
    cv.rect(0, 0, DW, 3, (30, 130, 60)); cv.rect(0, 61, DW, 3, (30, 130, 60)); cv.text('FINISH', 150, 5, WHITE, 0, .7)
@S('g_cap', 1)
def _(cv, t, n):
    cv.fill((236, 238, 244)); cv.rect(0, 0, DW, 12, (40, 110, 230)); cv.rect(0, 55, DW, 9, (30, 60, 150))
@S('g_tok', 2)
def _(cv, t, n):
    cv.fill((10, 10, 14)); cv.rect(4, 6, 184, 20, (22, 22, 30)); cv.box(4, 6, 184, 20, (90, 96, 120)); cv.rect(40, 32, 112, 18, (14, 30, 20)); cv.box(40, 32, 112, 18, GREEN, .8)
    cv.tri([(34, 37), (34, 45), (38, 41)], GREEN); cv.tri([(158, 37), (158, 45), (154, 41)], GREEN)
# ---------------------------------------------------------------- painted scenes
# A picture in cache/hedra/dmd_<name>.png (made with Hedra, see cache/hedra/dmd_prompts.json) replaces the drawn background of that scene.
# It is cut to its lit band, brought down to 192 x 64 dots and moved a few dots from side to side over the frames
from PIL import Image as _Im, ImageEnhance as _En
_PIC = {}
def pic(name, cv, t, n, k=1.0):
    f = 'cache/hedra/dmd_%s.png' % name
    if name not in _PIC:
        if not os.path.exists(f): _PIC[name] = None
        else:
            im = _Im.open(f).convert('RGB'); a = np.asarray(im, np.float32).max(2); rows = np.where(a.max(1) > 40)[0]; y0, y1 = rows[0], rows[-1] + 1
            h = y1 - y0; w = im.width; want = (DW + 10) / DH
            if w / h > want: x0 = int((w - h * want) / 2); im = im.crop((x0, y0, w - x0, y1))
            else: e = int((w / want - h) / 2); im = im.crop((0, max(0, y0 - e), w, min(im.height, y1 + e)))
            im = _En.Color(im.resize((DW + 10, DH), _Im.LANCZOS)).enhance(1.25); _PIC[name] = np.asarray(im, np.float32)
    if _PIC[name] is None: return False
    u = t / n; dx = int(round(5 + 5 * math.sin(u * 2 * PI))); cv.c = _PIC[name][:, dx:dx + DW].copy() * k
    tw = (np.sin(cv.X * 12.9898 + cv.Y * 78.233 + t * 2.1) * 43758.5453) % 1; cv.c *= (.9 + .2 * tw[..., None] * (cv.c.max(2, keepdims=True) > 150))   # lamps flicker
    return True
def painted(name, k, old, after=None):
    def fn(cv, t, n):
        if not pic(name, cv, t, n, k): old(cv, t, n); return
        if after: after(cv, t, n)
    return fn
for i in range(8):
    def mk(i, a, b, c):
        def sweep(cv, t, n): x = (t / n) * (DW + 60) - 30; band = np.clip(1 - np.abs(cv.X - cv.Y * .5 - x) / 9, 0, 1); cv.put(band, WHITE, .3, add=True)
        return painted('stage%d' % (i + 1), .30, a, lambda cv, t, n: track(cv)), painted('stage%d' % (i + 1), .78, b), painted('stage%d' % (i + 1), .5, c, sweep)
    a, b, c = mk(i, N['score%d' % (i + 1)][1], N['stage%d' % (i + 1)][1], N['m%d' % (i + 1)][1])
    N['score%d' % (i + 1)] = (8, a); N['stage%d' % (i + 1)] = (8, b); N['m%d' % (i + 1)] = (8, c)
for nm, k in (('title', .8), ('train', .55), ('rsi', .55), ('swarm', .6), ('hard', .6), ('good', .6), ('turn', .6), ('lat', .55), ('core', .6), ('loop', .6), ('warn', .55), ('arcade', .4)):
    if nm in N: N[nm] = (N[nm][0], painted(nm, k, N[nm][1]))
for name, (fr, fn) in N.items():
    for t in range(fr):
        cv = Cv(); fn(cv, t, fr); cv.save('dmd_%s_%d' % (name, t), 2)

# ---------------------------------------------------------------- sprites: a card of 48 x 44 dots, feet at 24, 41
def SP(name):
    def d(fn): cv = Cv(48, 44, True); fn(cv); cv.save('ds_' + name, 4); return fn
    return d
SP('blank')(lambda cv: None)
for i, c in enumerate((AMBER, RED, GREEN, VIOLET)):   # the race: mine is the big one
    def r(cv, i=i, c=c):
        if i == 0:
            cv.rect(20, 36, 9, 7, (0, 0, 0)); cv.tri([(21, 37), (21, 41), (27, 39)], c); cv.rect(21, 37, 2, 5, WHITE)
        else:
            cv.rect(21, 37, 6, 5, (0, 0, 0)); cv.tri([(22, 37), (22, 41), (26, 39)], c)
    SP('r%d' % i)(r)
@SP('ball')
def _(cv): cv.disc(24, 38, 3.4, (0, 0, 0)); cv.disc(24, 38, 2.6, (200, 206, 224)); cv.px(23, 37, WHITE); cv.px(25, 39, (110, 116, 140))
@SP('flag')
def _(cv): cv.rect(24, 28, 1, 14, WHITE); cv.tri([(25, 28), (25, 34), (32, 31)], GREEN); cv.rect(22, 41, 5, 1, WHITE)
@SP('spark')
def _(cv):
    for a in range(8): cv.line(24, 36, 24 + cos(a * PI / 4) * 6, 36 + sin(a * PI / 4) * 6, AMBER)
    cv.disc(24, 36, 2, WHITE)
@SP('clip')
def _(cv): cv.rect(20, 30, 8, 13, (0, 0, 0)); cv.box(21, 31, 4, 10, (220, 224, 236)); cv.box(22, 33, 5, 9, (150, 156, 176))
@SP('factory')
def _(cv):
    cv.rect(12, 30, 24, 12, (70, 74, 90)); cv.box(12, 30, 24, 12, (0, 0, 0)); cv.rect(15, 20, 4, 10, (90, 94, 110)); cv.rect(22, 24, 4, 6, (90, 94, 110))
    for j in range(3): cv.rect(15 + j * 7, 34, 4, 4, AMBER)
@SP('smoke')
def _(cv): cv.disc(17, 14, 3, (150, 150, 160)); cv.disc(21, 10, 4, (120, 120, 130)); cv.disc(26, 16, 3, (150, 150, 160))
for d in range(16):
    def b(cv, d=d):
        a = d / 16 * 2 * PI; c, s_ = cos(a), sin(a); cx, cy = 24, 36
        P = [(cx + c * 7, cy + s_ * 7), (cx - c * 5 - s_ * 3.4, cy - s_ * 5 + c * 3.4), (cx - c * 5 + s_ * 3.4, cy - s_ * 5 - c * 3.4)]
        Q = [(cx + c * 9, cy + s_ * 9), (cx - c * 6.5 - s_ * 5, cy - s_ * 6.5 + c * 5), (cx - c * 6.5 + s_ * 5, cy - s_ * 6.5 - c * 5)]
        cv.tri(Q, (0, 0, 0)); cv.tri(P, WHITE); cv.disc(cx - c * 1.5, cy - s_ * 1.5, 1.8, RED)
    SP('boat%d' % d)(b)
@SP('buoy')
def _(cv): cv.disc(24, 37, 4.4, (0, 0, 0)); cv.disc(24, 37, 3.4, AMBER); cv.rect(23, 35, 2, 4, WHITE)
@SP('fire')
def _(cv): cv.tri([(19, 41), (29, 41), (24, 27)], RED); cv.tri([(21, 41), (27, 41), (24, 32)], AMBER); cv.rect(23, 38, 2, 3, WHITE)
@SP('wake')
def _(cv): cv.disc(24, 38, 2, (200, 230, 255))
def tile(name, fn):
    def d(cv):
        cv.rect(1, 22, 46, 20, (0, 0, 0)); cv.rect(2, 23, 44, 18, (150, 170, 196)); cv.rect(2, 35, 44, 6, (96, 100, 110)); fn(cv)
    SP('t_' + name)(d)
def t_light(cv): cv.rect(22, 23, 5, 13, (20, 20, 24)); cv.px(24, 25, RED); cv.px(24, 29, AMBER); cv.px(24, 33, GREEN); cv.rect(24, 36, 1, 5, (20, 20, 24))
def t_bus(cv): cv.rect(9, 27, 30, 11, (230, 180, 30)); cv.rect(11, 29, 26, 4, (60, 90, 130)); cv.disc(15, 39, 2, (0, 0, 0)); cv.disc(33, 39, 2, (0, 0, 0))
def t_walk(cv):
    for j in range(5): cv.rect(6 + j * 8, 36, 5, 4, WHITE)
    cv.disc(24, 26, 1.6, (30, 30, 40)); cv.rect(23, 28, 3, 5, (30, 30, 40)); cv.line(23, 33, 21, 36, (30, 30, 40)); cv.line(25, 33, 27, 36, (30, 30, 40))
def t_bike(cv): cv.ring(16, 36, 4, (20, 20, 24)); cv.ring(31, 36, 4, (20, 20, 24)); cv.line(16, 36, 22, 29, RED); cv.line(22, 29, 31, 36, RED); cv.line(22, 29, 28, 29, RED); cv.rect(20, 27, 4, 1, (20, 20, 24))
def t_hyd(cv): cv.rect(21, 29, 7, 10, RED); cv.disc(24, 28, 3.5, RED); cv.rect(18, 32, 13, 2, RED); cv.rect(20, 39, 9, 2, (120, 20, 20))
def t_tree(cv): cv.rect(23, 32, 2, 8, (90, 60, 30)); cv.disc(24, 28, 6, (40, 150, 70)); cv.disc(21, 30, 3, (30, 120, 60))
def t_car(cv): cv.rect(8, 31, 32, 7, (60, 120, 230)); cv.rect(14, 27, 18, 5, (60, 120, 230)); cv.rect(16, 28, 14, 3, (190, 220, 255)); cv.disc(15, 39, 2, (0, 0, 0)); cv.disc(33, 39, 2, (0, 0, 0))
def t_robot(cv): cv.rect(17, 26, 14, 10, (200, 206, 220)); cv.px(21, 30, RED); cv.px(27, 30, RED); cv.rect(21, 33, 7, 1, (40, 40, 50)); cv.rect(24, 23, 1, 3, (200, 206, 220)); cv.px(24, 22, RED); cv.rect(19, 36, 10, 5, (150, 156, 176))
def t_light2(cv): cv.rect(8, 24, 13, 5, (20, 20, 24)); cv.px(10, 26, RED); cv.px(14, 26, AMBER); cv.px(18, 26, GREEN); cv.rect(20, 26, 22, 1, (20, 20, 24)); cv.rect(41, 26, 1, 15, (20, 20, 24))
def t_sign(cv): cv.disc(24, 29, 6, RED); cv.rect(20, 28, 9, 2, WHITE); cv.rect(24, 35, 1, 6, (60, 60, 70))
for nm, fn in (('light', t_light), ('bus', t_bus), ('walk', t_walk), ('bike', t_bike), ('hyd', t_hyd), ('tree', t_tree), ('car', t_car), ('robot', t_robot), ('light2', t_light2), ('sign', t_sign)): tile(nm, fn)
@SP('sel')
def _(cv): cv.rect(1, 22, 46, 20, (40, 110, 230), .0); cv.box(1, 22, 46, 20, (40, 110, 230)); cv.box(2, 23, 44, 18, (40, 110, 230)); cv.disc(8, 28, 4, (40, 110, 230)); cv.line(6, 28, 8, 30, WHITE); cv.line(8, 30, 11, 26, WHITE)
@SP('cur')
def _(cv):
    for (x, y, dx, dy) in ((0, 21, 1, 1), (47, 21, -1, 1), (0, 42, 1, -1), (47, 42, -1, -1)): cv.rect(min(x, x + dx * 7), y, 8, 1, RED); cv.rect(x, min(y, y + dy * 6), 1, 7, RED); cv.rect(min(x + dx, x + dx * 7), y + dy, 7, 1, RED); cv.rect(x + dx, min(y, y + dy * 6), 1, 7, RED)
@SP('yes')
def _(cv): cv.disc(24, 34, 7, (0, 0, 0)); cv.disc(24, 34, 6, GREEN); cv.line(21, 34, 23, 37, WHITE); cv.line(23, 37, 28, 31, WHITE)
@SP('no')
def _(cv): cv.disc(24, 34, 7, (0, 0, 0)); cv.disc(24, 34, 6, RED); cv.line(21, 31, 27, 37, WHITE); cv.line(27, 31, 21, 37, WHITE)
@SP('bar')
def _(cv): cv.rect(0, 38, 48, 4, GREEN)
@SP('barr')
def _(cv): cv.rect(0, 38, 48, 4, RED)

# ---------------------------------------------------------------- the glass in front: round dots; and the frame
z = 8; yy, xx = np.mgrid[0:DH * z, 0:DW * z]; d = np.sqrt(((xx % z) - z / 2 + .5) ** 2 + ((yy % z) - z / 2 + .5) ** 2)
a = np.clip((d - 2.9) / 1.2, 0, 1) * 235; Image.fromarray(np.dstack([np.zeros((DH * z, DW * z, 3), np.uint8), a.astype(np.uint8)]), 'RGBA').save(O + 'dmdmask.png')
fr = Cv(195, 67); fr.fill((10, 10, 14)); fr.box(0, 0, 195, 67, (60, 50, 24)); fr.save('dmdframe', 4)

# ---------------------------------------------------------------- what the script needs to know
out = ["' made by tools/dmd.py", 'Function FontW(f, c) : If c < 32 Or c > 90 Then c = 63', '\tFontW = Asc(Mid(FontWid(f), c - 31, 1)) - 64', 'End Function',
       'Dim FontWid : FontWid = Array(%s)' % ', '.join('"' + w.replace('"', '""') + '"' for w in wid),
       'Dim GdH : GdH = Array(%s)' % ', '.join('"' + ''.join(chr(40 + int(round(y))) for y in g) + '"' for g in GD), 'Dim GdMin : GdMin = Array(%d, %d, %d)' % tuple(GDMIN),
       'Function SceneFrames(s)', '\tSelect Case s'] + ['\t\tCase "%s" : SceneFrames = %d' % (k, v[0]) for k, v in N.items()] + ['\t\tCase Else : SceneFrames = 1', '\tEnd Select', 'End Function', '']
open('script/2_font.vbs', 'w').write('\n'.join(out))
print(len(glob.glob(O + 'dg_*')), 'letters', len(glob.glob(O + 'dmd_*')), 'scene pictures', len(glob.glob(O + 'ds_*')), 'sprites; minima at', GDMIN)
