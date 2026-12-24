"""The sounds of a day at the park (src/ui/sound.ts): public/data/sound/{murmur,street,passes,bat,organ}.mp3 and cues.json.

  python3 -I scripts/ballpark-sound.py murmur|near|calls|street|passes|organ <folder of recordings> <out>
  (numpy, scipy, ffmpeg)

Recordings, all Public Domain Mark but one, from the Radio Aporee collection at archive.org (details/<name>):
  aporee_64542_74486  a loud crowd in a hall in Lisbon                                  -> the murmur of the stands
  aporee_64498_74440  people waiting for a concert in Priory Park, Malvern, England      -> the talk of the seats around
  aporee_51739_59094  a ball game in Nickajack Park, Mableton, Georgia (SoundHunter; Creative Commons Attribution 3.0) -> players calling
  aporee_21417_24865  Colorado and Los Robles, Pasadena, California                     -> the street
  aporee_40410_46149  cars on a road in Poznan, and one old car with a horn             -> cars passing, by era
  aporee_67819_78504  a tram in Chaussee de Charleroi, Brussels                         -> the Clark Street streetcar
  aporee_69071_80144  horses and carriages by the cathedral, Seville                    -> hooves, in the first years
  aporee_62756_72197  a subway train crossing the Broadway Bridge, New York             -> the 'L'
  aporee_19106_22158  a ball game in New Taipei City                                    -> bat on ball
  aporee_56474_64598  batting practice in Fukuoka                                       -> ball in glove
None of them is Wrigley's own. The organ is made here from sine waves, one per drawbar, and plays only tunes out of copyright. The
announcer is made by announcer.py."""
import subprocess, sys, tempfile, os, json
import numpy as np
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter1d
from scipy.signal import stft, istft, butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly
SR = 44100
what, rec, out = sys.argv[1:4]; tmp = tempfile.mkdtemp(); rng = np.random.default_rng(7)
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
def lift(x, over=1.6, floor=.1):
    """The steady noise under a recording taken down: each band's own quiet level subtracted, never to nothing."""
    f, t, X = stft(x, SR, nperseg=2048, noverlap=1536); m = np.abs(X); q = np.percentile(m, 35, axis=1, keepdims=True); g = np.maximum(floor, 1 - over * q / (m + 1e-9)); g = gaussian_filter1d(gaussian_filter1d(g, 1.2, axis=1), 1.5, axis=0); return istft(X * g, SR, nperseg=2048, noverlap=1536)[1][:len(x)]
if what == 'near':
    # talk, a laugh, a word to a child: close by, but never loud, and nothing that can be followed
    x = load(find('aporee_64498_74440'), 2, 198, 62); x = level(high(low(x, 6500, 1), 190), .1, .5); cue('near', loopfile('near.mp3', ring(x, 38, 1, 2, 4, 5), .1, '80k'))
if what == 'calls':
    # single calls of the players across a field, the hum of the place taken from under them, and the stands answering
    C = {}; src = find('aporee_51739_59094')
    for i, (a, b) in enumerate([(258.1, 259.9), (283.1, 284.9), (683.3, 685.2), (692.6, 694.3), (741.0, 742.6), (751.2, 752.8)]):
        x = lift(load(src, 1, a - 1.5, b - a + 3)); x = high(low(x, 4200, 2), 520, 3); x = fade(x[int(1.4 * SR):int((1.6 + b - a) * SR)], .12, .3); x = room(x / np.abs(x).max(), 1.3, 2600, .3); C['call%d' % (i + 1)] = .55 * x / np.abs(x).max()
    cue('calls', sprite('calls.mp3', C, '64k'))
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
 # Stephen Foster, 1850: verse and chorus
 'camptown': (2, 176, T('G5 G5 E5 G5 | A5 G5 E5:2 | E5 D5:3 | E5 D5:3 | G5 G5 E5 G5 | A5 G5 E5:2 | D5 E5 D5:2 | C5:4 | C5:1.5 C5:.5 E5 G5 | C6:4 | A5:1.5 A5:.5 C6 A5 | G5:4 | G5:.5 G5:.5 E5 G5:.5 G5:.5 E5 | A5 G5 E5:2 | D5 E5:.5 F5:.5 E5 D5:.5 D5:.5 | C5:4'),
              'C C C C G7 G7 G7 G7 C C C C G7 G7 C C C C C C F F C C C C C C G7 G7 C C'),
 # traditional: "For He's a Jolly Good Fellow", also "The Bear Went Over the Mountain"
 'fellow': (3, 210, T('r r C5 | E5 E5 E5 | D5:2 E5 | F5:3 | E5:2 E5 | D5 D5 D5 | C5:2 D5 | E5:3 | C5:2 C5 | E5 E5 E5 | D5:2 E5 | F5:3 | A5:2 A5 | G5 G5 G5 | F5:2 D5 | C5:3 | C5:3'),
            'C C C F C G7 G7 C C C C F F C G7 C C'),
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
def riff(kind):
    """A bar or two between pitches, our own but for the last, the tag of 1899 that ends a joke ("Shave and a Haircut")."""
    Y = np.zeros(8 * SR); put = lambda t, y: np.add.at(Y, int(t * SR) + np.arange(len(y)), y); chord = lambda t, r, c, d, a=.2: [put(t, pipe(r + x, d, LEAD, a)) for x in c]; end = 0
    if kind == 1:                       # up the chord and stop
        for i, m in enumerate((55, 60, 64, 67, 72, 76)): put(i * .13, pipe(m, .12, LEAD, .5))
        chord(.86, 60, (0, 4, 7, 12, 16), .5); put(.86, pipe(36, .5, FEET, .5)); chord(1.46, 60, (0, 4, 7, 12, 16), .22); end = 1.9
    if kind == 2:                       # a walking bass under two stabs, twice, the second time a fourth up
        for j, r in enumerate((0, 5)):
            for i, x in enumerate((0, 4, 7, 9, 10, 9, 7, 4)): put((j * 8 + i) * .2, pipe(36 + r + x, .17, FEET, .5))
            for q in (1, 3, 5, 6.5): chord((j * 8 + q) * .2, 60 + r, (0, 4, 7, 10), .13)
        chord(3.2, 60, (0, 4, 7, 12), .7); put(3.2, pipe(36, .7, FEET, .55)); end = 4.
    if kind == 3:                       # the count is full: a chord that shakes and climbs
        for i in range(24): chord(i * .1, 57 + i // 6, (0, 3, 6, 9) if i % 2 else (12,), .09, .16 + .004 * i)
        chord(2.4, 62, (0, 4, 7, 12), .55, .24); put(2.4, pipe(38, .55, FEET, .5)); end = 3.1
    if kind == 4:                       # question and answer
        for t, m, d in ((0, 67, .2), (.22, 67, .1), (.33, 69, .2), (.55, 67, .2), (.77, 64, .4), (1.32, 60, .2), (1.54, 62, .2), (1.76, 64, .2), (1.98, 62, .55)): put(t, pipe(m, d, LEAD, .5)); put(t, pipe(m - 8 if m in (67, 64, 72) else m - 5, d, LEAD, .22))
        for t, r in ((0, 0), (.55, 7), (1.32, 0), (1.98, 7)): put(t, pipe(36 + r, .3, FEET, .45))
        end = 2.7
    if kind == 5:
        for t, m, d in ((0, 72, .3), (.36, 67, .16), (.54, 67, .16), (.72, 68, .32), (1.08, 67, .32), (1.8, 71, .3), (2.16, 72, .45)): put(t, pipe(m, d, LEAD, .55)); put(t, pipe(m - 12, d, FEET, .45))
        end = 2.8
    return Y[:int(end * SR)]
def played(y):
    """Through a turning speaker, then the park's horns, then the air of the place."""
    t = np.arange(len(y)) / SR; r = np.sin(2 * np.pi * 6.4 * t); hi = high(y, 700, 1); lo = y - hi; hi = np.interp(np.arange(len(y)) - (12 + 11 * r), np.arange(len(y)), hi) * (1 + .17 * np.sin(2 * np.pi * 6.4 * t + .8)); lo = lo * (1 + .08 * np.sin(2 * np.pi * 5.7 * t)); y = lo + hi
    y = np.tanh(band(y, 110, 5200, 1) / np.percentile(np.abs(y), 99.5) * 1.1); y = room(y, 2.1, 2600, .42, 11, .06); return fade(y * (.62 / np.abs(y).max()), .003, 1.)
if what == 'organ':
    P = {k: played(organ(k)) for k in TUNES}; P['rally1'] = played(rally(1)); P['rally2'] = played(rally(2)); P.update({'riff%d' % k: played(riff(k)) for k in range(1, 6)}); cue('organ', sprite('organ.mp3', P, '56k'))
