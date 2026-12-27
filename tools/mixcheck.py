# The sound of a robot game, mixed as spawn/game/sound.js would mix it (without the rolling noise, pitch changes and stereo), and measured:
#   .venv/bin/python tools/mixcheck.py build/bot/soundlog.json build/bot/mix.wav      (the log is made by game/soundlog.mjs)
import sys, json, subprocess, glob, os
import numpy as np
from scipy.io import wavfile
SR = 44100
ev = json.load(open(sys.argv[1])); out = sys.argv[2]
files = {os.path.basename(f)[:-4]: f for f in glob.glob('build/pack/snd/**/*.mp3', recursive=True)}
cache = {}
def wav(n):
    if n not in cache:
        f = files.get(n)
        cache[n] = None if not f else np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, dtype=np.float32)
    return cache[n]
N = int((ev[-1][0] / 1000 + 6) * SR); bus = {k: np.zeros(N, np.float32) for k in ('fx', 'mus', 'vo')}
energy = {}; gap = {}; mus = {}; loops = {}; vo = {}
def add(b, s, at, g):
    at = int(at); e = min(N, at + len(s))
    if e > at: bus[b][at:e] += s[:e - at] * g
def env(points, n0, n1, tau0=.3):  # a gain that moves to each target as setTargetAtTime does
    g = np.zeros(n1 - n0, np.float32); v = 0.; p = n0
    for i, (t, target, tau) in enumerate(points):
        t = max(t, n0); e = points[i + 1][0] if i + 1 < len(points) else n1; e = min(max(e, t), n1)
        if e > t: k = np.arange(e - t, dtype=np.float32) / SR; g[t - n0:e - n0] = target + (v - target) * np.exp(-k / tau); v = float(g[e - n0 - 1])
    return g
def close(n, t):  # a music track or a loop ends: mix what it played
    a = mus.pop(n, None) or loops.pop(n, None)
    if not a: return
    s = wav(n)
    if s is None or not len(s): return
    n0 = a['t0']; fade = .45 if n.startswith('mus_') else .04; n1 = min(N, int(t + fade * 5 * SR)); a['pts'].append((int(t), 0., fade))
    g = env(a['pts'], n0, n1); body = np.resize(s, n1 - n0) * g; bus['mus' if n.startswith('mus_') else 'fx'][n0:n1] += body * (1.25 if n.startswith('mus_') else .9)
for e in ev:
    t = e[0] / 1000 * SR; n = e[2]
    if n.startswith('fx_ballrolling') or n == 'mus_': continue
    if e[1] == 's':
        if n in vo: a = vo.pop(n); c = int(t); k = int(.2 * SR); seg = bus['vo'][c:a['end']]; seg -= a['s'][c - a['t0']:c - a['t0'] + len(seg)] * 1.15 * (1 - np.minimum(1, np.arange(len(seg)) / k)) if c < a['end'] else 0
        close(n, t); continue
    loop, vol = e[3], max(0, min(1.5, e[4]))
    if n.startswith('fx_ball_drop'): n = 'fx_ball_drop'
    if n.startswith('mus_') or loop:
        d = mus if n.startswith('mus_') else loops
        if n in d: d[n]['pts'].append((int(t), vol, .1 if vol < .3 else .3))
        else: d[n] = {'t0': int(t), 'pts': [(int(t), vol, .4 if n.startswith('mus_') else .005)]}
        continue
    s = wav(n)
    if s is None: continue
    if n.startswith('vo_'):
        add('vo', s, t, 1.15 * vol); vo[n] = {'t0': int(t), 'end': min(N, int(t) + len(s)), 's': s}; continue
    if t - gap.get(n, -1e9) < .07 * SR: continue
    gap[n] = t
    if n.startswith('metalhit'): vol *= .55
    elif n == 'fx_spinner': vol *= .5
    if n.startswith('sfx_'): vol *= .55
    if vol < .004: continue
    add('fx', s, t, .9 * vol); energy[n] = energy.get(n, 0) + float(np.sum((s * .9 * vol) ** 2))
for n in list(mus) + list(loops): close(n, N - 3 * SR)
# while a voice line sounds the effects step back (sound.js talk)
_v = (np.abs(bus['vo']) > .004).astype(np.float32); _k = int(.25 * SR); _v = np.minimum(1, np.convolve(_v, np.ones(_k, np.float32), 'same')); bus['fx'] *= 1 - _v * (1 - .4 / .9)
mix = bus['fx'] + bus['mus'] + bus['vo']
db = lambda x: -99. if x <= 0 else 20 * np.log10(x)
rms = lambda x: float(np.sqrt(np.mean(x.astype(np.float64) ** 2))) if len(x) else 0.
W = int(.05 * SR); win = lambda x: np.abs(x[:len(x) // W * W]).reshape(-1, W).max(1)
pk = win(mix); print('length %.0f s' % (N / SR))
print('mix before the limiter: peak %.1f dBFS, loudness (rms) %.1f dBFS' % (db(pk.max()), db(rms(mix))))
print('  50 ms windows over the limiter threshold (-4 dBFS): %.1f%%, over full scale: %.1f%%, over +6: %.1f%%' % (100 * np.mean(pk > 10 ** (-4 / 20)), 100 * np.mean(pk > 1), 100 * np.mean(pk > 2)))
for k in ('mus', 'fx', 'vo'):
    act = win(bus[k]) > .003; x = bus[k][:len(act) * W].reshape(-1, W)[act].ravel()
    print('  %-3s rms while sounding %.1f dBFS, peak %.1f, sounding %.0f%% of the time' % (k, db(rms(x)), db(np.abs(bus[k]).max()), 100 * act.mean()))
va = win(bus['vo']) > .02; sel = lambda b: b[:len(va) * W].reshape(-1, W)[va].ravel()
if va.any(): print('during voice lines: voice %.1f dBFS, music %.1f, effects %.1f  -> voice over the rest by %.1f dB' % (db(rms(sel(bus['vo']))), db(rms(sel(bus['mus']))), db(rms(sel(bus['fx']))), db(rms(sel(bus['vo']))) - db(rms(sel(bus['mus'] + bus['fx'])))))
tot = sum(energy.values()) or 1
print('loudest effects by share of all effect energy:', ', '.join('%s %.0f%%' % (n, 100 * v / tot) for n, v in sorted(energy.items(), key=lambda x: -x[1])[:10]))
sec = int(SR); lv = np.array([rms(mix[i:i + sec]) for i in range(0, N - sec, sec)]); lv = lv[lv > 1e-4]
print('one-second loudness: median %.1f dBFS, 10th to 90th percentile %.1f to %.1f' % (db(np.median(lv)), db(np.percentile(lv, 10)), db(np.percentile(lv, 90))))
wavfile.write(out, SR, (np.tanh(mix * .7) * 32000).astype(np.int16))
