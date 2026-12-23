"""The crowd after a win (the W button): public/data/sound/crowd.mp3, from two recordings of real stadiums in the public domain.

  python3 -I scripts/crowd-sound.py <folder with the two files> public/data/sound/crowd.mp3        (numpy, scipy, ffmpeg)

  aporee_22905_26605.ogg  Estadio da Luz, Lisbon: Benfica score (archive.org/details/aporee_22905_26605, Public Domain Mark)
  aporee_67254_77805.mp3  Stadio Maradona, Naples: Napoli score (archive.org/details/aporee_67254_77805, Public Domain Mark)

Only stretches with nothing but the crowd are used: no music, announcer, whistle or clapping (looked for in the spectrum: no
steady line stands over its surroundings, no sharp peaks). It opens with the roar at the goal and settles into LOOP seconds of
steady cheering that join up with themselves: ui/win.ts plays on from START to START + LOOP, over and over."""
import subprocess, sys, tempfile, os
import numpy as np
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter1d
SR, START, LOOP, TAIL = 44100, 14.0, 26.0, 1.0
src, out = sys.argv[1:3]; tmp = tempfile.mkdtemp()
def load(name):
    w = os.path.join(tmp, 'a.wav'); subprocess.run(['ffmpeg', '-v', 'fatal', '-y', '-i', os.path.join(src, name), '-ac', '2', '-ar', str(SR), w], check=True)
    return wavfile.read(w)[1].astype(float) / 32768
cut = lambda x, a, b: x[int(a * SR):int(b * SR)].copy()
rms = lambda x: np.sqrt((x ** 2).mean())
def level(x, to=0.1, s=0.9):
    """Takes the slow rise and fall out of a stretch, so that pieces of it can be joined."""
    h = 441; m = (x[:len(x) // h * h] ** 2).mean(1).reshape(-1, h).mean(1); e = np.sqrt(gaussian_filter1d(m, s * SR / h, mode='nearest'))
    return x * (to / np.interp(np.arange(len(x)) / h - 0.5, np.arange(len(e)), e))[:, None]
def tone(x, like):
    """The balance of low and high of one recording given to another, in broad strokes (they were made with different machines)."""
    f = np.fft.rfftfreq(4096, 1 / SR); sp = lambda y: np.sqrt(np.mean([np.abs(np.fft.rfft(y[i:i + 4096].mean(1) * np.hanning(4096))) ** 2 for i in range(0, len(y) - 4096, 4096)], 0))
    g = np.log(sp(like) + 1e-9) - np.log(sp(x) + 1e-9); lf = np.log2(np.maximum(f, 20)); g = np.array([np.average(g, weights=np.exp(-((lf - c) / 0.45) ** 2)) for c in lf]); g = np.clip(g, -2.3, 2.3)
    F = np.fft.rfftfreq(len(x), 1 / SR); k = np.exp(np.interp(F, f, g))[:, None]; return np.fft.irfft(np.fft.rfft(x, axis=0) * k, n=len(x), axis=0)
lis, nap = load('aporee_22905_26605.ogg'), load('aporee_67254_77805.mp3')
A = cut(lis, 111.0, 120.0); B = tone(cut(nap, 12.6, 27.4), A); A, B = level(A), level(B)
# the loop: pieces some seconds long laid round a ring, each fading into the next, in two layers, the second turned left to right
rng = np.random.default_rng(5); n = int(LOOP * SR); ring = np.zeros((n, 2))
for layer in range(2):
    k = 5; step = n / k; f = int(2.2 * SR); L = int(step) + f
    for i in range(k):
        S = [B, A][(i + layer) % 2]; o = int(rng.integers(0, max(1, len(S) - L))); g = S[o:o + L].copy(); w = np.ones(len(g)); r = np.sin(np.linspace(0, np.pi / 2, f)); w[:f] = r; w[-f:] = r[::-1]; g *= w[:, None]
        if layer: g = g[:, ::-1]
        at = (int(i * step + layer * step / 2) + np.arange(len(g))) % n; np.add.at(ring, at, g)
ring *= 0.1 / rms(ring)
# the goal itself, falling into the loop
total = START + LOOP + TAIL; N = int(total * SR); t = np.arange(N) / SR; bed = ring[(np.arange(N) - int(START * SR)) % n]
c = cut(lis, 109.0, 119.5); roar = np.zeros((N, 2)); roar[:len(c)] = c * (0.27 / rms(cut(lis, 110.5, 113)))
sm = lambda a, b: (lambda x: x * x * (3 - 2 * x))(np.clip((t - a) / (b - a), 0, 1))
y = roar * np.sqrt(1 - sm(4.0, 10.4))[:, None] * np.minimum(1, t / 0.15)[:, None] + bed * np.sqrt(sm(3.2, 11.0))[:, None] * (1 + 0.5 * (1 - sm(8.0, 13.8)))[:, None]
y = np.tanh(y * 1.05) / 1.05
w = os.path.join(tmp, 'o.wav'); wavfile.write(w, SR, (np.clip(y, -1, 1) * 32767).astype(np.int16)); os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-map_metadata', '-1', '-codec:a', 'libmp3lame', '-b:a', '96k', out], check=True)
print(out, round(os.path.getsize(out) / 1024), 'KB', 'peak %.2f' % np.abs(y).max(), 'steady %.3f' % rms(y[int(START * SR):]))
