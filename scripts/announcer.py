"""The announcer: "Now batting, the second baseman, Ryne Sandberg", as the page plays him (src/ui/sound.ts).

  python3 -I scripts/announcer.py say <model folder> <tokenizer.json> <misaki data> <cmudict.dict> <plays folder> <raw folder> <part> <parts>
  python3 -I scripts/announcer.py pack <plays folder> <raw folder> <out folder>          (numpy, scipy, onnxruntime, ffmpeg)
`say` speaks the whole sentence for every batter in public/data/plays, one .wav each (about half an hour on three processors; run the
parts side by side). It is never cut or joined: put together from an opening and a name it sounded pasted in, and cut out of the sentence
it lost its first word, for the voice makes no pause after "Now batting,". `pack` makes said/<year>.mp3, the batters of that year's game,
and said/a.mp3, Pieper's words before the lineups, each with a .json that says where each begins and how long it is. The voice is Kokoro-82M, an open speech model (Apache 2.0; hexgrad). Two voices, for Pat Pieper's years (to 1974) and
after, each a mix of a deep one of the model's (am_onyx) and a clear one, and then lowered a little (LOWER) by playing it slower, which
makes the man bigger as well as the note deeper; more than that and it stops sounding like a person. Medians, measured: 98 and 90 Hz
(they were 132 and 109). Nobody's real voice is imitated. Names are read from announcer-names.txt, then misaki's word lists (Apache 2.0; hexgrad), then
the CMU Pronouncing Dictionary (BSD). The loudspeaker, by year, is put on by the page."""
import sys, os, json, glob, re, subprocess, unicodedata, numpy as np
VOICE = {'a': {'am_onyx': .5, 'am_fenrir': .5}, 'b': {'am_onyx': .55, 'am_michael': .45}}; PACE = {'a': 0.84, 'b': 0.92}; LOWER = .94; TURN = 1975; RATE = 24000
A = dict(AA='ɑ', AE='æ', AH='ʌ', AO='ɔ', AW='W', AY='I', EH='ɛ', ER='ɜɹ', EY='A', IH='ɪ', IY='i', OW='O', OY='Y', UH='ʊ', UW='u', B='b', CH='ʧ', D='d', DH='ð', F='f', G='ɡ', HH='h', JH='ʤ', K='k', L='l', M='m', N='n', NG='ŋ', P='p', R='ɹ', S='s', SH='ʃ', T='t', TH='θ', V='v', W='w', Y='j', Z='z', ZH='ʒ')
POS = ['', 'pˈɪʧəɹ', 'kˈæʧəɹ', 'fˈɜɹst bˈAsmən', 'sˈɛkənd bˈAsmən', 'θˈɜɹd bˈAsmən', 'ʃˈɔɹtstˌɑp', 'lˈɛft fˈildəɹ', 'sˈɛntəɹ fˈildəɹ', 'ɹˈIt fˈildəɹ', 'dˈɛzɪɡnˌAɾᵻd hˈɪɾəɹ']
OPEN = {'now': 'nˈW bˈæɾɪŋ,', 'pinch': 'nˈW pˈɪnʧ hˈɪɾɪŋ,'}
# Pat Pieper's words before the lineups, as en.wikipedia.org/wiki/Pat_Pieper gives them
WORDS = {'lineup': "ətˈɛnʃən! ətˈɛnʃən, plˈiz! hæv jʊɹ pˈɛnsᵊl ænd skˈɔɹkˌɑɹdz ɹˈɛdi, ænd ˌIl ɡˈɪv jˌu ðə kəɹˈɛkt lˈInˌʌp, fɔɹ tədˈAz bˈɔl ɡˌAm."}
bare = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))
slug = lambda n: re.sub(r'[^a-z0-9]+', '-', bare(n).lower()).strip('-')

def reader(mis, cmu):
    gold, silver = (json.load(open(f'{mis}/us_{k}.json')) for k in ('gold', 'silver')); cd, own = {}, {}
    for l in open(cmu, encoding='utf8'):
        w, *p = l.split('#')[0].split(); cd.setdefault(w.split('(')[0], p)
    for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'announcer-names.txt'), encoding='utf8'):
        if not l.startswith('#'): own.update(x.split('=') for x in l.split())
    def arpa(p):
        o = ''
        for x in p:
            b, s = (x[:-1], x[-1]) if x[-1].isdigit() else (x, '')
            o += 'ə' if b + s == 'AH0' else 'əɹ' if b + s == 'ER0' else {'1': 'ˈ', '2': 'ˌ'}.get(s, '') + A[b]
        return o
    def word(t):
        k = bare(t.strip('.,')); g = gold.get(k) or gold.get(k.lower()); g = g.get('DEFAULT') if isinstance(g, dict) else g
        r = own.get(k) or g or silver.get(k) or (arpa(cd[k.lower()]) if k.lower() in cd else None)
        if not r: raise SystemExit(f'no reading for {k}: add it to announcer-names.txt')
        return r
    def name(n):
        w = n.split(); w = [x for x in w if x != 'Jr.'] + ['Jr.'] * ('Jr.' in w)      # "Gary Jr. Matthews"
        if len(w) > 1 and len(w[0]) == 1: w = w[1:]                                      # a first name nobody wrote down
        return ' '.join(' '.join(word(p) for p in x.split('-')) for x in w)
    return name

def batters(plays):
    N = {'a': set(), 'b': set()}
    for f in glob.glob(plays + '/*.json'): N['a' if int(f[-9:-5]) < TURN else 'b'] |= {(n, k) for _, n, k in atbat(f)}
    return N
def atbat(f):
    """Who bats in a game, and as what (plays.ts, PA.role): (id, name, position), each once, in order."""
    as_, al, out = {}, {}, []
    for r in json.load(open(f))['rec']:
        if r[0] in ('s', 'u'): as_[r[1]] = int(r[5]); al[r[1]] = r[2]
        elif r[0] == 'p': out.append((r[3], al[r[3]], as_.get(r[3], 0)))
    return list(dict.fromkeys(out))
key = lambda n, k: f'{slug(n)}.{k}'

class Speaker:
    def __init__(self, K, tok, threads=1):
        import onnxruntime as ort
        V = json.load(open(tok)); self.vocab = V['model']['vocab'] if 'model' in V else V; self.K = K; o = ort.SessionOptions(); o.intra_op_num_threads = threads
        self.s = ort.InferenceSession(K + '/kokoro-quantized.onnx', o, providers=['CPUExecutionProvider'])
    def say(self, p, voice, at=None):
        miss = [c for c in p if c not in self.vocab]
        if miss: raise SystemExit(f'not in the vocabulary: {miss} in {p}')
        ids = [self.vocab[c] for c in p]; st = sum(w * np.fromfile(f'{self.K}/voices/{v}.bin', np.float32).reshape(-1, 256)[at or len(ids)][None] for v, w in VOICE[voice].items())
        return self.s.run(None, {'input_ids': np.array([[0, *ids, 0]], np.int64), 'style': st, 'speed': np.array([PACE[voice] / LOWER], np.float32)})[0].ravel().astype(float)
def lower(y):
    from scipy.signal import resample_poly
    return resample_poly(y, 100, round(100 * LOWER))
def loud(y, n=240):
    e = np.sqrt(np.convolve(y * y, np.ones(n) / n, 'same')); return e
def trim(y, pad=.03):
    e = loud(y); on = np.where(e > e.max() * .02)[0]; a, b = max(0, on[0] - int(pad * RATE)), min(len(y), on[-1] + int(.07 * RATE)); y = y[a:b].copy()
    k = int(.012 * RATE); y[:k] *= np.linspace(0, 1, k); k = int(.05 * RATE); y[-k:] *= np.linspace(1, 0, k); return y
def level(y, to=.13):
    e = loud(y, 1200); return y * min(to / np.sqrt(np.mean(y[e > e.max() * .15] ** 2)), .97 / np.abs(y).max())

def said(mode, *a):
    from scipy.io import wavfile
    if mode == 'say':
        K, tok, mis, cmu, plays, raw = a[:6]; i, n = int(a[6]), int(a[7]); sp, name = Speaker(K, tok), reader(mis, cmu)
        jobs = [('a', 'w-' + k, p) for k, p in WORDS.items()] + [(v, key(x, k), OPEN['pinch' if k == 11 else 'now'] + (f' ðə {POS[k]}, ' if k < 11 and POS[k] else ' ') + name(x) + '.') for v, N in batters(plays).items() for x, k in sorted(N)]
        for v, k, p in jobs[i::n]:
            f = f'{raw}/{v}-{k}.wav'
            if os.path.exists(f): continue
            wavfile.write(f, RATE, (level(lower(trim(sp.say(p, v)))) * 32767).astype(np.int16))
        return
    plays, raw, out = a; os.makedirs(out, exist_ok=True); rd = lambda f: wavfile.read(f'{raw}/{f}.wav')[1] / 32768
    def pack(to, items):
        gap = np.zeros(int(.2 * RATE)); y = [gap]; at = {}; t = len(gap)
        for k, f in items: w = rd(f); at[k] = [round(t / RATE, 3), round(len(w) / RATE, 3)]; y += [w, gap]; t += len(w) + len(gap)
        pcm = (np.clip(np.concatenate(y), -1, 1) * 32767).astype('<i2').tobytes()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-fflags', '+bitexact', '-c:a', 'libmp3lame', '-b:a', '24k', f'{out}/{to}.mp3'], input=pcm, check=True)
        json.dump(at, open(f'{out}/{to}.json', 'w'), separators=(',', ':')); return t / RATE
    pack('a', [(k, f'a-w-{k}') for k in WORDS])
    for f in sorted(glob.glob(plays + '/*.json')):
        y = f[-9:-5]; v = 'a' if int(y) < TURN else 'b'; pack(y, [(f'{i}.{k}', f'{v}-{key(n, k)}') for i, n, k in atbat(f)])
if __name__ == '__main__': said(*sys.argv[1:])
