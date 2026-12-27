# Faults in single sound files that can be measured: a late start, a cut end, clipping, a constant offset, a loop that does not meet itself.
#   .venv/bin/python tools/sndcheck.py
import subprocess, glob, os
import numpy as np
SR = 44100; bad = 0
for f in sorted(glob.glob('build/pack/snd/**/*.mp3', recursive=True)):
    n = os.path.basename(f)[:-4]; s = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, dtype=np.float32)
    if not len(s): print(n, 'EMPTY'); bad += 1; continue
    pk = float(np.abs(s).max()); notes = []
    if pk < .02: notes.append('nearly silent (peak %.3f)' % pk)
    on = int(np.argmax(np.abs(s) > pk * .1)) / SR * 1000
    music = n.startswith('mus_')
    if not music and on > 60: notes.append('starts %d ms late' % on)
    tail = float(np.abs(s[-int(.004 * SR):]).max())
    if not music and tail > pk * .2 and tail > .03: notes.append('ends cut at %.0f%% of its peak' % (100 * tail / pk))
    st = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f, '-f', 'f32le', '-ar', str(SR), '-'], capture_output=True).stdout, dtype=np.float32)  # each channel as it is: a mono sum of two channels can pass full scale without any clipping
    if np.mean(np.abs(st) > .985) > .001: notes.append('clipped %.2f%% of samples' % (100 * np.mean(np.abs(st) > .985)))
    if abs(float(s.mean())) > .01: notes.append('offset %.3f' % s.mean())
    if music and len(s) > 12 * SR:
        a = np.sqrt(np.mean(s[int(.03 * SR):int(2.5 * SR)] ** 2)); b = np.sqrt(np.mean(s[-int(2.5 * SR):] ** 2)); d = 20 * np.log10(max(a, 1e-5) / max(b, 1e-5))
        if abs(d) > 9: notes.append('loop start and end differ by %.0f dB' % d)
    if n.startswith('vo_') and len(s) / SR > 7: notes.append('voice line of %.1f s' % (len(s) / SR))
    if notes: bad += 1; print('%-22s %5.2f s  %s' % (n, len(s) / SR, '; '.join(notes)))
print(bad, 'files with a note, of', len(glob.glob('build/pack/snd/**/*.mp3', recursive=True)))
