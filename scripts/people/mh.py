"""Reads the MakeHuman data (CC0) as published in the npm package ara3d-data, and shapes, dresses and poses bodies from it.
Everything is plain numbers: no code from the package is run.   ARA=<...>/ara3d-data/assets python3 -I scripts/people/build.py
MakeHuman's units are decimetres: y up, z toward the face, the figure's left at +x."""
import gzip, struct, json, os, functools
import numpy as np
A = os.environ.get('ARA', '/tmp/claude-0/s/693502949442/scratchpad/pk/ara/package/assets/').rstrip('/') + '/'
DT = {'Uint32Array': '<u4', 'Float32Array': '<f4', 'Uint8Array': 'u1', 'Uint16Array': '<u2', 'Int16Array': '<i2'}

@functools.lru_cache(maxsize=None)
def load(f):
    """A .pack file: gzip of 'MHP1', the header's length, a JSON header naming the arrays, the arrays."""
    d = gzip.open(A + f).read(); assert d[:4] == b'MHP1'
    n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); b = d[8 + n:]
    return h['meta'], {a['name']: np.frombuffer(b, DT[a['type']], a['length'], a['offset']) for a in h['arrays']}

def quads(sizes, *corner):
    """Faces of three or four corners to triangles; each array in `corner` holds one value per face corner."""
    s = np.asarray(sizes, int); o = np.concatenate([[0], np.cumsum(s)])[:-1]; q = s == 4
    t = np.concatenate([np.stack([o, o + 1, o + 2], 1), np.stack([o[q], o[q] + 2, o[q] + 3], 1)])
    f = np.concatenate([np.arange(len(s)), np.nonzero(q)[0]])
    return [c[t] for c in corner], f

def target(name, pack=None):
    """How far a slider moves each vertex of the base mesh."""
    m, a = load('web/targets/' + (pack or name.replace('/', '_')) + '.pack'); st, n, k = m['targets'][name] if pack else next(iter(m['targets'].values())); z = slice(st, st + n)
    out = np.zeros((19158, 3)); idx = np.cumsum(a['idx'][z].astype(np.int64))      # both the indices and the values are stored as steps
    for c, x in enumerate('xyz'):
        out[idx, c] = np.cumsum(a[x + 'lo'][z].astype(np.uint16) | (a[x + 'hi'][z].astype(np.uint16) << 8), dtype=np.uint16).astype(np.int16) * k
    return out
def unit(race, name): return target('expression/units/%s/%s' % (race, name), 'expression-units')

BASE_M, BASE = load('base.pack')
def shape(sex, race='caucasian', age=0.0, muscle=0.5, weight=0.5, height=0.5, extra=()):
    """The base mesh shaped as MakeHuman's own sliders do it. age 0 = 25 years, 1 = 90 years."""
    P = BASE['positions'].reshape(-1, 3).astype(float).copy()
    def mix(v, lo, mid, hi): return [(lo, max(0, 1 - 2 * v)), (mid, 1 - abs(2 * v - 1)), (hi, max(0, 2 * v - 1))]
    for ag, wa in (('young', 1 - age), ('old', age)):
        if not wa: continue
        P += wa * target(f'macrodetails/{race}-{sex}-{ag}')
        for mu, wm in mix(muscle, 'minmuscle', 'averagemuscle', 'maxmuscle'):
            for we, ww in mix(weight, 'minweight', 'averageweight', 'maxweight'):
                w = wa * wm * ww
                if not w: continue
                P += w * target(f'macrodetails/universal-{sex}-{ag}-{mu}-{we}')
                for he, wh in mix(height, 'minheight', '', 'maxheight'):
                    if wh and he: P += w * wh * target(f'macrodetails/height/{sex}-{ag}-{mu}-{we}-{he}')
    for t, w in extra: P += w * target(t)
    return P

def fit(pack, P):
    """A garment, a head of hair or a pair of shoes laid on the shaped body."""
    m, a = load(pack); r = a['refs'].reshape(-1, 3); w = a['weights'].reshape(-1, 3); o = a['offsets'].reshape(-1, 3)
    s = np.array([abs(P[int(q[0])][c] - P[int(q[1])][c]) / q[2] if q else 1.0 for c, q in enumerate(m['scale'])])
    return (P[r] * w[..., None]).sum(1) + o * s
