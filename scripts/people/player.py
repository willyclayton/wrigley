"""Builds the body the players and umpires on the field share: public/data/people/{player.bin,folds.webp}.
  ARA=<ara3d-data/assets> MESHOPT=<node_modules/meshoptimizer> OUT=public/data/people python3 -I scripts/people/player.py
One skeleton (the crowd's nineteen bones, build.py, with the toes added), one body in two builds, lean and heavy, whose
vertices match, and what goes on it: a shirt tucked in at the belt, trousers, sleeves and stockings, all at full length.
players.ts cuts sleeve and trouser leg to the season's length and loosens them, so one set of shapes dresses 1914 to 2025.
The body, the shirt, the trousers and the shoes are MakeHuman's (CC0; README.md); the belt is made here."""
import os, sys, json, struct, gzip
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import mh, pose
import build as B
from build import FT, REG, FV, P0, sm
OUT = B.OUT
BONES = pose.BONES + ['toeL', 'toeR']; ID = {b: i for i, b in enumerate(BONES)}
# the crowd's weights with the toes taken out of the feet
n = 19158; W = np.zeros((n, 21)); own = [ID['toe' + b['name'][-1]] if b['name'].startswith('toe') else ID[pose.owner(b['name'])] for b in mh.BASE_M['bones']]
v = np.repeat(np.arange(n), np.diff(mh.BASE['wOff'].astype(int))); np.add.at(W, (v, np.array(own)[mh.BASE['wBone']]), mh.BASE['wVal']); s = W.sum(1, keepdims=True); s[s == 0] = 1; W /= s
B.W0 = W
HEAD = np.isin(REG[FV], (0, 1)).all(1); REAL = (REG[FV] != 255).all(1)
LEAN = B.body('m', race='caucasian', age=.08, muscle=.74, weight=.46, height=.5); HEAVY = B.body('m', race='caucasian', age=.4, muscle=.56, weight=.90, height=.5)

def joints(P):
    J = pose.joints(P); j = {k: P[np.array(x)].mean(0) * FT for k, x in mh.BASE_M['joints'].items()}
    for s in 'LR': J['toe' + s] = j['toe2-1.%s____head' % s]; J['tip' + s] = j['toe2-3.%s____tail' % s]
    J['sole'] = np.array([0, P[(REG == 9)][:, 1].min() * FT, 0]); J['crown'] = np.array([0, P[REG == 0][:, 1].max() * FT, 0]); return J
JL, JH = joints(LEAN), joints(HEAVY)

def wear(name, P):
    """A proxy laid on a body: its vertices, in dm."""
    return mh.fit('proxies/' + name + '.pack', P)
def panels(name):
    """The proxy's triangles, texture corners, weights and the island each triangle is on."""
    m, a = mh.load('proxies/' + name + '.pack'); (fv, fu), _ = mh.quads(a['faceSizes'], a['faceVerts'].astype(int), a['faceUVs'].astype(int)); uv = a['uvs'].reshape(-1, 2).astype(float)
    w = np.clip((W[a['refs'].reshape(-1, 3)] * a['weights'].reshape(-1, 3)[..., None]).sum(1), 0, None); w /= w.sum(1, keepdims=True); return fv, uv[fu], w, B.islands(len(uv), fu)[fu[:, 0]]
def turnabout(x, z): return (.25 + np.arctan2(x, z) / (2 * np.pi)) % 1

# ---------------------------------------------------------------- the clothes
SUIT = 'outfit_male_casualsuit01'; T, UV, WG, isl = panels(SUIT); V = [wear(SUIT, P) for P in (LEAN, HEAVY)]
part = np.empty(len(T), object)
for k in np.unique(isl):
    f = isl == k; Q = V[0][T[f]].reshape(-1, 3) * FT; lo, hi, mid = Q.min(0), Q.max(0), (Q.min(0) + Q.max(0)) / 2
    part[f] = 'collar' if hi[1] - lo[1] < .6 and lo[1] > 1.4 else 'legL' if hi[1] < 1 and mid[0] > 0 else 'legR' if hi[1] < 1 else 'sleeveL' if lo[0] > .3 else 'sleeveR' if hi[0] < -.3 else 'shirt'
print({k: int((part == k).sum()) for k in np.unique(part.astype(str))})
of = lambda k: np.unique(T[np.isin(part.astype(str), k)])
BELT = []
for i, (X, J) in enumerate(zip(V, (JL, JH))):
    # the shirt goes into the trousers at the belt, where the proxy's hangs a little over them
    legs, shirt = of(['legL', 'legR']), of(['shirt']); top = X[legs][:, 1].max(); mid = np.array([0, 0, X[legs][X[legs][:, 1] > top - .4][:, 2].mean()])
    a = np.arctan2(X[legs][:, 0], X[legs][:, 2] - mid[2]); r = np.hypot(X[legs][:, 0], X[legs][:, 2] - mid[2]); near = X[legs][:, 1] > top - .42
    def rim(t, a=a[near], r=r[near]): return np.array([np.max(np.where(np.abs((a - x + np.pi) % (2 * np.pi) - np.pi) < .16, r, 0)) for x in np.atleast_1d(t)])
    g = np.linspace(-np.pi, np.pi, 73); rg = rim(g); rg = (rg + np.roll(rg, 1) + np.roll(rg, -1)) / 3; at = lambda t: np.interp(t, g, rg)
    q = X[shirt]; lo = q[:, 1].min(); span = top + 1.0 - lo; t = (q[:, 1] - lo) / span; low = t < 1; th = np.arctan2(q[:, 0], q[:, 2] - mid[2]); rr = np.hypot(q[:, 0], q[:, 2] - mid[2])
    y2 = np.where(low, top - .12 + t * 1.12, q[:, 1]); r2 = np.where(low, np.minimum(rr, at(th) - .10) * (1 - sm(.02, .32, t)) + rr * sm(.02, .32, t), rr)
    X[shirt] = np.stack([r2 * np.sin(th), y2, r2 * np.cos(th) + mid[2]], 1)
    # the belt: a strap round the top of the trousers, .12 ft wide
    ring = np.linspace(-np.pi, np.pi, 33)[:-1]; prof = [(-.40, .02), (-.36, .065), (-.03, .065), (.01, .02)]
    BELT.append(np.concatenate([np.stack([(at(ring) + o) * np.sin(ring), np.full(32, top + y), (at(ring) + o) * np.cos(ring) + mid[2]], 1) for y, o in prof]))
nb = 32; BT = np.array([[[k * nb + i, k * nb + (i + 1) % nb, (k + 1) * nb + (i + 1) % nb], [k * nb + i, (k + 1) * nb + (i + 1) % nb, (k + 1) * nb + i]] for k in range(3) for i in range(nb)]).reshape(-1, 3)
L = of(['legL', 'legR']); near = np.array([L[np.argmin(((V[0][L] - x) ** 2).sum(1))] for x in BELT[0]]); BW = WG[near]
SHOE = 'outfit_shoes02' if os.path.exists(mh.A + 'proxies/outfit_shoes02.pack') else 'shoes_shoes02'; ST, SU, SW, _ = panels(SHOE); SV = [wear(SHOE, P) for P in (LEAN, HEAVY)]

# ---------------------------------------------------------------- the pieces
skin = lambda sel: (np.concatenate([FV[sel][:, [0, 1, 2]], FV[sel][:, [0, 2, 3]]]), np.concatenate([B.BUV[B.FU[sel]][:, [0, 1, 2]], B.BUV[B.FU[sel]][:, [0, 2, 3]]]))
arm = W[:, [ID[b + s] for b in ('uarm', 'farm', 'hand') for s in 'LR']].sum(1) + .6 * W[:, [ID['clavL'], ID['clavR']]].sum(1); shin = W[:, [ID[b + s] for b in ('shin', 'foot') for s in 'LR']].sum(1)
cx = np.abs(P0[FV][:, :, 0].mean(1)); cy = P0[FV][:, :, 1].mean(1); body = REAL & ~HEAD; hand = body & (np.abs(P0[FV][:, :, 0]) > 4.05).all(1); left = P0[FV][:, :, 0].mean(1) > 0
sel = dict(handL=hand & left, handR=hand & ~left, armL=body & ~hand & left & (arm[FV].mean(1) > .45), armR=body & ~hand & ~left & (arm[FV].mean(1) > .45), throat=body & (cx < 1.5) & (cy > 4.35))
sel['shinL'] = body & left & (shin[FV].mean(1) > .3) & (cy > -8.0); sel['shinR'] = body & ~left & (shin[FV].mean(1) > .3) & (cy > -8.0)
open_, shut = B.curl(LEAN, .45), B.curl(LEAN, 1.18); JJ = {'L': (JL, JH), 'R': (JL, JH)}
src = {}      # name -> triangles, texture corners, [lean, heavy, fist] positions, weights
for k, f in sel.items():
    t, u = skin(f); hv = HEAVY + (open_ - LEAN) if k.startswith('hand') else HEAVY; src[k] = (t, u, [open_, hv, shut], W)
for k in ('shirt', 'collar', 'sleeveL', 'sleeveR', 'legL', 'legR'): f = part == k; src[k] = (T[f], UV[f], [V[0], V[1], V[0]], WG)
src['belt'] = (BT, np.full((len(BT), 3, 2), .5), [BELT[0], BELT[1], BELT[0]], BW)
for s, l in (('L', True), ('R', False)): f = (SV[0][ST][:, :, 0].mean(1) > 0) == l; src['shoe' + s] = (ST[f], SU[f], [SV[0], SV[1], SV[0]], SW)

def limb(J, names, X):
    """Along a chain of joints: how far (0 at the first, 1 at the second ...), feet along it, and the turn about it."""
    p = [J[k] for k in names]; best = np.full(len(X), 1e9); far = np.zeros(len(X)); run = np.zeros(len(X)); u = np.zeros(len(X)); acc = 0; side = 1 if p[0][0] > 0 else -1
    for i, (a, b) in enumerate(zip(p, p[1:])):
        d = b - a; L = np.linalg.norm(d); d = d / L; t = (X - a) @ d / L; tc = np.clip(t, 0 if i else -9, 1 if i < len(p) - 2 else 9); q = X - (a + np.outer(tc * L, d)); r = (q ** 2).sum(1)
        f = pose.u(np.array([0, 0, 1.]) - d * d[2]); o = np.cross(f, d) if side > 0 else np.cross(d, f); o = o if o[0] * side > 0 or abs(o[0]) < .2 and o[1] > 0 else -o
        k = r < best; best[k] = r[k]; far[k] = (i + tc)[k]; run[k] = (acc + tc * L)[k]; u[k] = turnabout(q @ o, q @ f)[k]; acc += L
    return far, run, u
def own_uv(name, X):
    """The uniform's own coordinates: round the body or the limb with the front at .25 and the outside at .5, and up the shirt or down the limb."""
    if name in ('shirt', 'collar', 'throat', 'belt'): lo = BELT[0][:, 1].max() * FT; hi = JL['neck'][1] - .16; return np.zeros(len(X)), (X[:, 1] - lo) / (hi - lo), turnabout(X[:, 0], X[:, 2] - .03)
    s = name[-1]
    if name.startswith(('leg', 'shin')): return limb(JL, ['thigh' + s, 'shin' + s, 'foot' + s], X)
    if name.startswith('shoe'): return np.zeros(len(X)), (X[:, 1] - JL['sole'][1]) / .4, turnabout(X[:, 0], X[:, 2])
    return limb(JL, ['uarm' + s, 'farm' + s, 'hand' + s], X)

BUDGET = dict(shirt=(2300, 620), collar=(150, 50), sleeveL=(760, 190), sleeveR=(760, 190), legL=(1150, 300), legR=(1150, 300), belt=(192, 96), shoeL=(420, 110), shoeR=(420, 110), handL=(460, 130), handR=(460, 130), armL=(330, 110), armR=(330, 110), throat=(260, 70), shinL=(200, 70), shinR=(200, 70))
def main():
    os.makedirs(OUT, exist_ok=True); cell = B.CELLS.index(B.LIMB['m'])
    M = {k: B.Mesh(np.asarray(x[0]), t, u, np.zeros(len(t), int), np.full(len(t), cell), np.concatenate([w, x[1], x[2]], 1)) for k, (t, u, x, w) in src.items()}
    order = list(M); ao = dict(zip(order, B.occlusion([M[k] for k in order], [B.skinmesh(LEAN, HEAD, B.LIMB['m'])])))
    head = dict(bones=BONES, joints=[{k: [round(float(c), 4) for c in x] for k, x in J.items()} for J in (JL, JH)], pieces={}); blob = []; off = 0; tot = [0, 0]
    def put(a):
        nonlocal off; b = a.tobytes(); b += b'\0' * (-len(b) % 4); o = off; blob.append(b); off += len(b); return o
    for k, m in M.items():
        a = ao[k][0]; lock = np.zeros(len(m.V), bool)
        if k[:-1] in ('hand', 'arm'): lock[np.intersect1d(np.unique(src['hand' + k[-1]][0]), np.unique(src['arm' + k[-1]][0]))] = True      # the wrist, shared by both
        if k == 'throat': lock = B.NECKLINE.copy()      # and the neck, shared with every head of people.bin
        head['pieces'][k] = []
        for li, n in enumerate(BUDGET[k]):
            f = B.flatten(m, a, np.ones(len(m.T), bool)); f['L'] = np.zeros(len(f['V']), bool)
            if lock.any(): kk = {tuple(np.round(x, 5)) for x in m.V[lock]}; f['L'] = np.array([tuple(np.round(x, 5)) in kk for x in f['V']])
            r = B.thin([f], [n]) if n < len(m.T) else {**f}; X = r['V'] * FT; far, run, u = own_uv(k, X); tri = r['T'].copy()
            # a triangle across the seam where the turn wraps gets its own corners, a turn further on
            c = u[tri]; wrap = np.ptp(c, axis=1) > .5; keep = {}; more = []
            for t in np.nonzero(wrap)[0]:
                for j in range(3):
                    i = tri[t, j]
                    if u[i] < .5: keep.setdefault(i, len(X) + len(keep)); tri[t, j] = keep[i]
            ids = np.concatenate([np.arange(len(X)), np.array(list(keep), int)]).astype(int); u = np.concatenate([u, u[list(keep)] + 1]) if keep else u
            Wt = r['W'][ids]; w, Xh, Xf = Wt[:, :21], Wt[:, 21:24] * FT, Wt[:, 24:27] * FT; o = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, o, 1); ww /= ww.sum(1, keepdims=True); w8 = np.round(ww * 255).astype(int); w8[:, 0] = 255 - w8[:, 1:].sum(1)
            q = lambda P: put(np.round((P + 4) / 8 * 65535).astype('<u2')); L = dict(v=len(ids), t=len(tri), pos=q(X[ids]), fat=q(Xh), nrm=put(np.round(r['N'][ids] * 127).astype('i1')), uv=put(np.stack([u, run[ids]], 1).astype('<f4')), far=put(far[ids].astype('<f4')),
                fold=put(np.round(np.clip(r['UV'][ids], 0, 1) * 65535).astype('<u2')), bone=put(o.astype('u1')), wgt=put(w8.astype('u1')), ao=put(np.round(r['AO'][ids] * 255).astype('u1')), idx=put(tri.astype('<u2')))
            if k.startswith('hand'): L['fist'] = q(Xf)
            head['pieces'][k].append(L); tot[li] += len(tri)
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(OUT + '/player.bin', 'wb').write(gzip.compress(struct.pack('<4sI', b'WFB1', len(h)) + h + b''.join(blob), 9, mtime=0))
    Image.open(mh.A + 'textures/' + SUIT + '_normal.jpg').convert('RGB').resize((1024, 1024), Image.LANCZOS).save(OUT + '/folds.webp', quality=84, method=6)
    print('triangles', tot, 'player.bin %d KB, folds.webp %d KB' % (os.path.getsize(OUT + '/player.bin') // 1024, os.path.getsize(OUT + '/folds.webp') // 1024)); print({k: np.round(x, 2).tolist() for k, x in JL.items()})
if __name__ == '__main__': main()
