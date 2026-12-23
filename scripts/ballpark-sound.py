"""The sounds of a day at the park (src/ui/sound.ts): public/data/sound/{murmur,street,passes,bat,calls,organ}.mp3 and cues.json.

  python3 -I scripts/ballpark-sound.py murmur|street|passes|calls|organ|cues <folder of recordings> <folder of raw calls> <out>
  (numpy, scipy, pyworld, ffmpeg)

Recordings, all Public Domain Mark, from the Radio Aporee collection at archive.org (details/<name>):
  aporee_64542_74486  a loud crowd in a hall in Lisbon                                  -> the murmur of the stands
  aporee_21417_24865  Colorado and Los Robles, Pasadena, California                     -> the street
  aporee_40410_46149  cars on a road in Poznan, and one old car with a horn             -> cars passing, by era
  aporee_67819_78504  a tram in Chaussee de Charleroi, Brussels                         -> the Clark Street streetcar
  aporee_69071_80144  horses and carriages by the cathedral, Seville                    -> hooves, in the first years
  aporee_62756_72197  a subway train crossing the Broadway Bridge, New York             -> the 'L'
  aporee_19106_22158  a ball game in New Taipei City                                    -> bat on ball
  aporee_56474_64598  batting practice in Fukuoka                                       -> ball in glove
None of them is Wrigley's own. The vendors are not recordings: vendor-calls.py speaks them with an open speech model (Kokoro,
Apache 2.0), and here they are pitched up, drawn out and pushed, as a man calling over a crowd does. The organ is made here from
sine waves, one per drawbar, and plays only tunes out of copyright."""
import subprocess, sys, tempfile, os, json
import numpy as np
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter1d
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly
SR = 44100
what, rec, raw, out = sys.argv[1:5]; tmp = tempfile.mkdtemp(); rng = np.random.default_rng(7)
def load(p, ch=2, a=0, d=None):
    w = os.path.join(tmp, 'a.wav'); subprocess.run(['ffmpeg', '-v', 'fatal', '-y', '-ss', str(a), *(['-t', str(d)] if d else []), '-i', p, '-ac', str(ch), '-ar', str(SR), w], check=True)
    x = wavfile.read(w)[1].astype(float) / 32768; return x if ch == 2 else x.reshape(-1)
def find(name):
    for r, _, f in os.walk(rec):
        for n in f:
            if n.startswith(name): return os.path.join(r, n)
    raise SystemExit('missing ' + name)
def save(name, x, rate):
    x = np.clip(x, -.98, .98); w = os.path.join(tmp, 'o.wav'); wavfile.write(w, SR, (x * 32767).astype(np.int16)); p = os.path.join(out, name)
    subprocess.run(['ffmpeg', '-v', 'fatal', '-y', '-i', w, '-c:a', 'libmp3lame', '-b:a', rate, '-write_xing', '1', p], check=True)
    print(name, '%.1f s' % (len(x) / SR), os.path.getsize(p) // 1024, 'KB  peak %.2f  rms %.3f' % (np.abs(x).max(), np.sqrt((x ** 2).mean())))
band = lambda x, lo, hi, n=2: sosfilt(butter(n, [lo, hi], 'band', fs=SR, output='sos'), x, axis=0)
low = lambda x, f, n=2: sosfilt(butter(n, f, 'low', fs=SR, output='sos'), x, axis=0)
high = lambda x, f, n=2: sosfilt(butter(n, f, 'high', fs=SR, output='sos'), x, axis=0)
rms = lambda x: np.sqrt((x ** 2).mean())
def fade(x, a, b):
    n, m = int(a * SR), int(b * SR); w = np.ones(len(x)); w[:n] = np.sin(np.linspace(0, np.pi / 2, n)) ** 2; w[len(x) - m:] = np.cos(np.linspace(0, np.pi / 2, m)) ** 2; return x * (w[:, None] if x.ndim == 2 else w)
def level(x, to, s):
    h = 441; m = (x[:len(x) // h * h] ** 2).reshape(len(x) // h, -1).mean(1); e = np.sqrt(gaussian_filter1d(m, s * SR / h, mode='nearest')); g = to / np.interp(np.arange(len(x)) / h - .5, np.arange(len(e)), e); return x * (g[:, None] if x.ndim == 2 else g)
def ring(src, loop, layers, k, xf, seed):
    """`loop` seconds that join up with themselves: pieces of a recording laid round, fading into each other, in layers."""
    r = np.random.default_rng(seed); n = int(loop * SR); R = np.zeros((n, 2)); f = int(xf * SR); L = n // k + f
    for q in range(layers):
        for i in range(k):
            o = int(r.integers(0, len(src) - L)); g = src[o:o + L].copy(); w = np.ones(L); c = np.sin(np.linspace(0, np.pi / 2, f)); w[:f] = c; w[-f:] = c[::-1]; g *= w[:, None]
            if q % 2: g = g[:, ::-1]
            np.add.at(R, (int((i + q / layers) * n / k) + np.arange(L)) % n, g)
    return R
def loopfile(name, R, to, rate):
    """A second of lead and of tail round the loop, so that the coder's edges fall outside it: loops from 1 to 1 + loop."""
    R = R * (to / rms(R)); save(name, np.concatenate([R[-SR:], R, R[:SR]]), rate); return [1, 1 + len(R) / SR]
def room(x, t60, dark, wet, seed=3, pre=.03):
    """The stands answering: a tail of noise that dies away and loses its top."""
    r = np.random.default_rng(seed); n = int(round(t60 * SR)); h = r.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n); h = low(h, dark, 1); h[:int(pre * SR)] = 0; h /= np.sqrt((h ** 2).sum()); y = np.concatenate([x, np.zeros(n)]); c = fftconvolve(x, h); y[:len(c)] += wet * c[:len(y)]; return y
def sprite(name, parts, rate, gap=.25):
    """Several sounds in one file, and where each begins and how long it is."""
    at = {}; L = []; t = gap; L.append(np.zeros(int(gap * SR)))
    for k, x in parts.items(): at[k] = [round(t, 3), round(len(x) / SR, 3)]; L += [x, np.zeros(int(gap * SR))]; t += len(x) / SR + int(gap * SR) / SR
    save(name, np.concatenate(L), rate); return at
def cue(k, v):
    p = os.path.join(out, 'cues.json'); d = json.load(open(p)) if os.path.exists(p) else {}; d[k] = v; json.dump(dict(sorted(d.items())), open(p, 'w'), separators=(',', ':'))

if what == 'murmur':
    x = load(find('aporee_64542_74486'), 2, 13.5, 47.5); x = high(low(x, 5200, 1), 140); x = level(x, .1, 1.5)
    # many more voices than one hall holds: copies a little slower and faster, laid over each other
    R = sum(ring(resample_poly(x, a, b, axis=0), 26, 2, 3, 2.4, s) for s, (a, b) in enumerate([(1, 1), (17, 16), (15, 16), (9, 8)])); cue('murmur', loopfile('murmur.mp3', R, .1, '112k'))
if what == 'street':
    x = load(find('aporee_21417_24865'), 2, .6, 66); x = level(high(x, 45), .1, 6); cue('street', loopfile('street.mp3', ring(x, 34, 1, 3, 4, 2), .1, '96k'))
if what == 'passes':
    P = {}; cut = lambda n, a, b, fi, fo, hp=45: fade(high(load(find(n), 1, a, b - a), hp), fi, fo); poz, tram = 'aporee_40410_46149', 'aporee_67819_78504'
    P['car1'] = cut(poz, 19.4, 29, 2, 3.4); P['car2'] = cut(poz, 80, 91, 2.4, 3.4); P['car3'] = cut(poz, 122.6, 132, 2, 3.6)
    P['oldcar'] = cut(poz, 174, 186.5, 2.4, 2.6); P['tram'] = cut(tram, 74.6, 92, 2.5, 4.5)
    h = high(load(find('aporee_69071_80144'), 1, 116.05, 4.55), 350); h = low(h, 6500, 1); f = int(.25 * SR); H = np.zeros(3 * len(h))
    for i in range(3): s = fade(h, .12, .25); H[i * (len(h) - f):][:len(s)] += s
    P['hooves'] = fade(H[:3 * (len(h) - f)], 3.5, 4.5)
    P['train'] = cut('aporee_62756_72197', 13, 43, 6, 8, 35)
    for k in P: P[k] = P[k] * (.62 / np.percentile(np.abs(P[k]), 99.95))
    # bat on ball, and ball in glove: one knock of each, the rest of the recording gone from under it
    def knock(n, t, hold, die): s = load(find(n), 1, t - .02, hold + .02); s = high(s, 160); i = int(np.argmax(np.abs(s))); s = s[max(0, i - 60):]; w = np.exp(-np.maximum(0, np.arange(len(s)) / SR - .02) / die); w[:20] = np.linspace(0, 1, 20); s = s * w; return s / np.abs(s).max()
    bat = knock('aporee_19106_22158', 62.37, .25, .03); t = np.arange(len(bat)) / SR
    wood = sum(a * np.sin(2 * np.pi * f * t + p) * np.exp(-t / d) for f, a, d, p in [(570, .5, .02, 0), (1180, .55, .013, 1), (1790, .35, .009, 2), (2650, .22, .006, .5)]); wood[:12] *= np.linspace(0, 1, 12)
    P['bat'] = .9 * (lambda y: y / np.abs(y).max())(room(bat * .8 + wood * .7, 1.1, 3000, .22)); P['glove'] = .7 * (lambda y: y / np.abs(y).max())(room(low(knock('aporee_56474_64598', 230.41, .2, .03), 2600), .7, 1800, .16))
    knocks = {k: P.pop(k) for k in ('bat', 'glove')}; cue('bat', sprite('bat.mp3', knocks, '80k')); cue('passes', sprite('passes.mp3', P, '80k'))
if what == 'calls':
    import pyworld as pw
    P = {}
    # who: how high he calls (Hz), how much he draws out the ends of his words, his size (formants), and his tune, in semitones over the voiced parts
    WHO = {'peanuts1': (262, 1.55, 1.03, (3, -2, 0, 4, 1, -1)), 'peanuts2': (300, 1.5, 1.06, (0, 3, 1, 4, -1)), 'peanuts3': (232, 1.7, .98, (1, 0, 4, -2)), 'hotdogs1': (285, 1.5, 1.05, (0, 4, 1, 3, -1)), 'hotdogs2': (245, 1.6, 1., (0, 3, 1, -2)),
           'beer1': (270, 1.6, 1.02, (4, 0, 1, 3, -1)), 'beer2': (225, 1.6, .97, (0, 3, 0, 2, -2)), 'pop1': (315, 1.4, 1.08, (1, 0, 4, 2, 0)), 'score1': (250, 1.5, 1.01, (0, 3, 1, 3, -1)), 'program1': (290, 1.5, 1.04, (3, 0, 1, 4, 0))}
    for name, (hz, draw, size, tune) in WHO.items():
        fs, x = wavfile.read(os.path.join(raw, name + '.wav')); x = x.astype(float) / 32768; e = np.sqrt(gaussian_filter1d(x ** 2, 200)); k = np.flatnonzero(e > .012); x = np.ascontiguousarray(np.concatenate([np.zeros(1200), x[max(0, k[0] - 1600):k[-1] + 1200]]))
        f0, t = pw.harvest(x, fs, f0_floor=60, f0_ceil=400); f0 = pw.stonemask(x, f0, t, fs); sp = pw.cheaptrick(x, f0, t, fs); ap = pw.d4c(x, f0, t, fs); n = len(f0); v = f0 > 0; E = sp.sum(1)
        runs = []; i = 0
        while i < n:
            if v[i]:
                j = i
                while j < n and v[j]: j += 1
                if j - i > 8: runs.append((i, j))
                i = j
            else: i += 1
        # the tune: a note to each stretch of voice, sliding between them, with some of the speaker's own movement kept
        lf = np.where(v, np.log2(np.maximum(f0, 1)), np.nan); base = np.nanmedian(lf); want = np.zeros(n); at = np.array([(a + b) / 2 for a, b in runs]); note = np.array([tune[min(len(tune) - 1, int(q * len(tune) / max(1, len(runs))))] for q in range(len(runs))])
        want = np.interp(np.arange(n), at, note) / 12; new = np.where(v, hz * 2 ** (want + .55 * np.nan_to_num(lf - base)), 0)
        # drawn out: time runs slow through the loud middle of each word's vowel, most of all the last
        slow = np.ones(n)
        for q, (a, b) in enumerate(runs):
            m = a + int(np.argmax(gaussian_filter1d(E[a:b], 6))); s = draw * (1.25 if q == len(runs) - 1 else 1); slow += (s - 1) * 1.9 * np.exp(-((np.arange(n) - m - 3) / 13.) ** 2)
        T = np.concatenate([[0], np.cumsum(slow)]); m = int(T[-1]); src = np.interp(np.arange(m), T, np.arange(n + 1)); q0 = np.clip(src.astype(int), 0, n - 1); q1 = np.clip(q0 + 1, 0, n - 1); w = (src - q0)[:, None]
        nf = new[np.clip(np.round(src).astype(int), 0, n - 1)]; nf = np.where(nf > 0, nf * (1 + .012 * np.sin(2 * np.pi * 5.3 * np.arange(m) * .005 + 1)), 0); S = np.exp((1 - w) * np.log(sp[q0] + 1e-16) + w * np.log(sp[q1] + 1e-16)); A = (1 - w) * ap[q0] + w * ap[q1]
        # a raised voice: the throat's resonances move up a little and the upper partials come forward
        F = np.linspace(0, fs / 2, S.shape[1]); S = np.stack([np.interp(F / size, F, s) for s in S]); dB = -7 * np.exp(-(F / 330) ** 2) + 9 * np.exp(-((np.log2(np.maximum(F, 50) / 2300)) / .85) ** 2); S = S * 10 ** (dB / 10)
        y = pw.synthesize(np.ascontiguousarray(nf), np.ascontiguousarray(S), np.ascontiguousarray(np.clip(A, 0, 1)), fs, 5.); y = resample_poly(y, SR, fs) if SR % fs else np.repeat(y, SR // fs)
        y = np.tanh(level(high(y, 170), .2, .12) * .55 * 1.6 + y / np.abs(y).max() * .55); y = room(y, .6, 2600, .07)   # only a trace: more than this and a speech recognizer loses the words
        y = y[:np.flatnonzero(np.abs(y) > .004)[-1]]; P[name] = fade(y * (.7 / np.abs(y).max()), .004, .12)
    cue('calls', sprite('calls.mp3', P, '72k'))
# ---- the organ: tunes in C, a note and its length in beats; chords a bar at a time. Each was checked note by note against old
#      recordings of it (1908 to 1951), used for that and nothing else ------------------------------------------
def T(s): return [(a.split(':')[0], float(a.split(':')[1]) if ':' in a else 1.) for a in s.replace('|', ' ').split()]
TUNES = {
 # Albert Von Tilzer, 1908: the chorus
 'ballgame': (3, 178, T('C4:2 C5 | A4 G4 E4 | G4:3 | D4:3 | C4:2 C5 | A4 G4 E4 | G4:5 r | A4 G#4 A4 | E4 F4 G4 | A4:2 F4 | D4:3 | A4:2 A4 | A4 B4 C5 | D5 B4 A4 | G4 E4 D4 | C4:2 C5 | A4 G4 E4 | G4:3 | D4:2 D4 | C4:2 D4 | E4 F4 G4 | A4:3 | r A4 B4 | C5:3 | C5:3 | C5 B4 A4 | G4 F#4 G4 | A4:3 | B4:3 | C5:5 r'),
              'C C G7 G7 C C G7 G7 A7 A7 Dm Dm D7 D7 G7 G7 C C G7 G7 C C7 F F F F#o C A7 D7 G7 C C'),
 # Harry Dacre, 1892: the chorus
 'daisy': (3, 186, T('G5:3 | E5:3 | C5:3 | G4:3 | A4 B4 C5 | A4:2 C5 | G4:6 | D5:3 | G5:3 | E5:3 | C5:3 | A4 B4 C5 | D5:2 E5 | D5:5 E5 | F5 E5 D5 | G5:2 E5 | D5 C5:4 D5 | E5:2 C5 | A4:2 C5 | A4 G4:4 G4 | C5:2 E5 | D5:2 G4 | C5:2 E5 | D5 E5 F5 | G5 E5 C5 | D5:2 G4 | C5:5 r'),
           'C C C C F F C C G7 G7 C C F F G7 G7 G7 C C C F F C C C G7 C G7 C G7 C C'),
 # Scott Joplin, 1902: the first strain
 'rag': (2, 84, T('D4:.25 D#4:.25 | E4:.25 C5:.5 E4:.25 C5:.5 E4:.25 C5:1.25 r:.25 C5:.25 D5:.25 D#5:.25 | E5:.25 C5:.25 D5:.25 E5:.5 B4:.25 D5:.5 | C5:1 r:.5 D4:.25 D#4:.25 | E4:.25 C5:.5 E4:.25 C5:.5 E4:.25 C5:1.25 r:.5 A4:.25 G4:.25 | F#4:.25 A4:.25 C5:.25 E5:.5 D5:.25 C5:.25 A4:.25 | D5:1.5 D4:.25 D#4:.25 | E4:.25 C5:.5 E4:.25 C5:.5 E4:.25 C5:1.25 r:.25 C5:.25 D5:.25 D#5:.25 | E5:.25 C5:.25 D5:.25 E5:.5 B4:.25 D5:.5 | C5:1 r:.5 C5:.25 D5:.25 | E5:.25 C5:.25 D5:.25 E5:.5 C5:.25 D5:.25 C5:.25 | E5:.25 C5:.25 D5:.25 E5:.5 C5:.25 D5:.25 C5:.25 | E5:.25 C5:.25 D5:.25 E5:.5 B4:.25 D5:.5 | C5:1.5 r:.5'),
         'C C F C G7 C C C D7 G7 C C F C G7 C C C7 G7 C'),
}
CH = {'C': 'C E G', 'C7': 'C E G A#', 'F': 'C F A', 'G7': 'B D F G', 'A7': 'C# E G A', 'Dm': 'D F A', 'D7': 'C D F# A', 'F#o': 'C D# F# A'}; PC = {n: i for i, n in enumerate('C C# D D# E F F# G G# A A# B'.split())}
midi = lambda n: PC[n[:-1]] + 12 * (int(n[-1]) + 1)
def pipe(m, d, bars, amp):
    """One key held `d` seconds: a sine for each drawbar, a small click as it closes."""
    n = int((d + .05) * SR); t = np.arange(n) / SR; f = 440 * 2 ** ((m - 69) / 12); y = sum(a * np.sin(2 * np.pi * f * h * t + h) for h, a in zip((.5, 1.5, 1, 2, 3, 4, 5, 6, 8), bars) if f * h < 9000)
    e = np.minimum(1, t / .007) * np.clip((d + .03 - t) / .03, 0, 1); k = min(n, 260); y[:k] += .5 * np.random.default_rng(int(m)).standard_normal(k) * np.exp(-np.arange(k) / 60.); return amp * y * e
LEAD, BACK, FEET = (.5, .55, 1, .75, .45, .5, .12, .1, .3), (.0, .25, 1, .45, .2, .1, 0, 0, 0), (1, 0, .9, .3, .1, 0, 0, 0, 0)
def organ(name):
    meter, bpm, tune, chords = TUNES[name]; b = 60 / bpm; pick = sum(d for _, d in tune) % meter; pick = pick if 0 < pick < meter and name == 'rag' else 0; Y = np.zeros(int((sum(d for _, d in tune) + 1) * b * SR) + SR); put = lambda t, y: np.add.at(Y, int(t * SR) + np.arange(len(y)), y); t = 0
    for n, d in tune:
        if n != 'r':
            m = midi(n) + (12 if name in ('ballgame', 'rag') else 0); put(t * b, pipe(m, d * b * .93, LEAD, .5)); c = [PC[x] for x in CH[chords.split()[min(len(chords.split()) - 1, max(0, int((t - pick) // meter)))]].split()]
            u = next((m - k for k in range(3, 10) if (m - k) % 12 in c), None)      # a second voice under the tune, out of the chord
            if u and d >= .5: put(t * b, pipe(u, d * b * .9, LEAD, .28))
        t += d
    for i, c in enumerate(chords.split()):
        t0 = pick + i * meter
        if t0 >= sum(d for _, d in tune) - .01: break
        pcs = [PC[x] for x in CH[c].split()]; root = PC[c.rstrip('7mo')]; put(t0 * b, pipe(36 + root + (0 if root < 8 else -12), b * .8, FEET, .55))
        if meter == 2 and i % 1 == 0: put((t0 + 1) * b, pipe(36 + (root + 7) % 12, b * .7, FEET, .42))
        for q in ((1, 2) if meter == 3 else (.5, 1.5)):
            for x in pcs: put((t0 + q) * b, pipe(48 + x if x > 4 else 60 + x, b * (.5 if meter == 3 else .3), BACK, .13))
    return Y[:int((sum(d for _, d in tune) * b + .1) * SR)]
def rally(kind):
    """The organ stirring up the stands: stabs that climb a half step at a time and hurry, then a held chord. Our own, after no tune."""
    Y = np.zeros(14 * SR); t = 0; put = lambda t, y: np.add.at(Y, int(t * SR) + np.arange(len(y)), y)
    if kind == 1:
        for i in range(8):
            for q in range(4):
                d = .36 * .94 ** (i + q / 4)
                for x in (0, 4, 7, 12): put(t, pipe(55 + i + x, d * .55, LEAD, .2 + .012 * i))
                put(t, pipe(31 + i, d * .5, FEET, .4)); t += d
        for x in (0, 4, 7, 10, 12, 16): put(t, pipe(55 + x, 1.7, LEAD, .24))
        put(t, pipe(31, 1.7, FEET, .6)); t += 1.8
    else:
        for i, r in enumerate((0, 0, 5, 7)):
            for q in (0, 1, 2, 2.5, 3):
                for x in (0, 4, 7, 12): put(t + q * .3, pipe(60 + r + x, .16, LEAD, .22))
                put(t + q * .3, pipe(36 + r, .16, FEET, .45))
            t += 4 * .3
        for x in (0, 4, 7, 12, 16): put(t, pipe(60 + x, .9, LEAD, .22))
        t += 1.
    return Y[:int((t + .1) * SR)]
def played(y):
    """Through a turning speaker, then the park's horns, then the air of the place."""
    t = np.arange(len(y)) / SR; r = np.sin(2 * np.pi * 6.4 * t); hi = high(y, 700, 1); lo = y - hi; hi = np.interp(np.arange(len(y)) - (12 + 11 * r), np.arange(len(y)), hi) * (1 + .17 * np.sin(2 * np.pi * 6.4 * t + .8)); lo = lo * (1 + .08 * np.sin(2 * np.pi * 5.7 * t)); y = lo + hi
    y = np.tanh(band(y, 110, 5200, 1) / np.percentile(np.abs(y), 99.5) * 1.1); y = room(y, 2.1, 2600, .42, 11, .06); return fade(y * (.62 / np.abs(y).max()), .003, 1.)
if what == 'organ':
    P = {k: played(organ(k)) for k in TUNES}; P['rally1'] = played(rally(1)); P['rally2'] = played(rally(2)); cue('organ', sprite('organ.mp3', P, '72k'))
