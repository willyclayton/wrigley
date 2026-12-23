"""The announcer: "Now batting, the second baseman, Ryne Sandberg", in pieces the page puts together (src/ui/sound.ts).

  python3 -I scripts/announcer.py say <model folder> <tokenizer.json> <misaki data> <cmudict.dict> <plays folder> <raw folder> <part> <parts>
  python3 -I scripts/announcer.py pack <plays folder> <raw folder> <out folder>          (numpy, scipy, onnxruntime, ffmpeg)
`say` speaks the words round the names, and every batter in public/data/plays, one .wav each (about 25 minutes of one processor; run
the parts side by side). `pack` makes said/<year>.mp3, the batters of that year's game, and said/<voice>.mp3, the words, each with a
.json that says where each begins and how long it is. The voice is Kokoro-82M, an open speech model (Apache 2.0; hexgrad), at its own pitch and nearly its own pace:
stretched and pushed, as the vendors' cries were, it stops sounding like a person. Nobody's real voice is imitated. Two voices, for
Pat Pieper's years (to 1974) and after. Names are read from announcer-names.txt, then misaki's word lists (Apache 2.0; hexgrad), then
the CMU Pronouncing Dictionary (BSD). The loudspeaker, by year, is put on by the page."""
import sys, os, json, glob, re, subprocess, unicodedata, numpy as np
VOICE = {'a': 'am_fenrir', 'b': 'am_michael'}; PACE = {'a': 0.84, 'b': 0.92}; TURN = 1975; RATE = 24000
A = dict(AA='ɑ', AE='æ', AH='ʌ', AO='ɔ', AW='W', AY='I', EH='ɛ', ER='ɜɹ', EY='A', IH='ɪ', IY='i', OW='O', OY='Y', UH='ʊ', UW='u', B='b', CH='ʧ', D='d', DH='ð', F='f', G='ɡ', HH='h', JH='ʤ', K='k', L='l', M='m', N='n', NG='ŋ', P='p', R='ɹ', S='s', SH='ʃ', T='t', TH='θ', V='v', W='w', Y='j', Z='z', ZH='ʒ')
POS = ['', 'pˈɪʧəɹ', 'kˈæʧəɹ', 'fˈɜɹst bˈAsmən', 'sˈɛkənd bˈAsmən', 'θˈɜɹd bˈAsmən', 'ʃˈɔɹtstˌɑp', 'lˈɛft fˈildəɹ', 'sˈɛntəɹ fˈildəɹ', 'ɹˈIt fˈildəɹ', 'dˈɛzɪɡnˌAɾᵻd hˈɪɾəɹ']
WORDS = {'now': 'nˈW bˈæɾɪŋ,', 'cubs': 'nˈW bˈæɾɪŋ, fɔɹ ðə kˈʌbz,', 'chicago': 'nˈW bˈæɾɪŋ, fɔɹ ʃəkˈɑɡO,', 'pinch': 'nˈW pˈɪnʧ hˈɪɾɪŋ,', **{f'p{i}': f'ðə {w},' for i, w in enumerate(POS) if w}}
# Pat Pieper's words before the lineups, as en.wikipedia.org/wiki/Pat_Pieper gives them
WORDS_A = {'lineup': "ətˈɛnʃən! ətˈɛnʃən, plˈiz! hæv jʊɹ pˈɛnsᵊl ænd skˈɔɹkˌɑɹdz ɹˈɛdi, ænd ˌIl ɡˈɪv jˌu ðə kəɹˈɛkt lˈInˌʌp, fɔɹ tədˈAz bˈɔl ɡˌAm."}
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
    for f in glob.glob(plays + '/*.json'):
        d = json.load(open(f)); al = {r[1]: r[2] for r in d['rec'] if r[0] in 'su'}; v = 'a' if int(f[-9:-5]) < TURN else 'b'
        N[v] |= {al[r[3]] for r in d['rec'] if r[0] == 'p'}
    return N

class Speaker:
    def __init__(self, K, tok, threads=1):
        import onnxruntime as ort
        V = json.load(open(tok)); self.vocab = V['model']['vocab'] if 'model' in V else V; self.K = K; o = ort.SessionOptions(); o.intra_op_num_threads = threads
        self.s = ort.InferenceSession(K + '/kokoro-quantized.onnx', o, providers=['CPUExecutionProvider'])
    def say(self, p, voice, at=None):
        miss = [c for c in p if c not in self.vocab]
        if miss: raise SystemExit(f'not in the vocabulary: {miss} in {p}')
        ids = [self.vocab[c] for c in p]; st = np.fromfile(f'{self.K}/voices/{VOICE[voice]}.bin', np.float32).reshape(-1, 256)[at or len(ids)][None]
        return self.s.run(None, {'input_ids': np.array([[0, *ids, 0]], np.int64), 'style': st, 'speed': np.array([PACE[voice]], np.float32)})[0].ravel().astype(float)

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
        jobs = [(v, 'w-' + k, p) for v in VOICE for k, p in {**WORDS, **(WORDS_A if v == 'a' else {})}.items()] + [(v, slug(x), name(x) + '.') for v, N in batters(plays).items() for x in sorted(N)]
        for v, k, p in jobs[i::n]:
            f = f'{raw}/{v}-{k}.wav'
            if not os.path.exists(f): wavfile.write(f, RATE, (level(trim(sp.say(p, v))) * 32767).astype(np.int16))
        return
    plays, raw, out = a; os.makedirs(out, exist_ok=True); rd = lambda f: wavfile.read(f'{raw}/{f}.wav')[1] / 32768
    def pack(to, items):
        gap = np.zeros(int(.2 * RATE)); y = [gap]; at = {}; t = len(gap)
        for k, f in items: w = rd(f); at[k] = [round(t / RATE, 3), round(len(w) / RATE, 3)]; y += [w, gap]; t += len(w) + len(gap)
        pcm = (np.clip(np.concatenate(y), -1, 1) * 32767).astype('<i2').tobytes()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-fflags', '+bitexact', '-c:a', 'libmp3lame', '-b:a', '32k', f'{out}/{to}.mp3'], input=pcm, check=True)
        json.dump(at, open(f'{out}/{to}.json', 'w'), separators=(',', ':')); return t / RATE
    for v in VOICE: pack(v, [(k, f'{v}-w-{k}') for k in {**WORDS, **(WORDS_A if v == 'a' else {})}])
    for f in sorted(glob.glob(plays + '/*.json')):
        d = json.load(open(f)); y = f[-9:-5]; v = 'a' if int(y) < TURN else 'b'; al = {r[1]: r[2] for r in d['rec'] if r[0] in 'su'}
        pack(y, [(i, f'{v}-{slug(al[i])}') for i in dict.fromkeys(r[3] for r in d['rec'] if r[0] == 'p')])
if __name__ == '__main__': said(*sys.argv[1:])
