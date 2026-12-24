"""The hand that holds the ticket on the walk in (src/scene/ticket.ts): public/data/people/hand.bin.
  ARA=<ara3d-data/assets> python3 -I scripts/people/hand.py <out folder> [--check]
MakeHuman's right hand and forearm (CC0; README.md), open and a little curled as a hand is when it holds something to be read: the
card lies on the fingers and the thumb comes over and holds it there. (The first version pinched it between the thumb and two
fingers with the other two rolled into the palm; turned toward the face that showed a fist. "The hand looks weird", 24 Dec 2026.)
Two of them: hand.bin for paper, and hand-phone.bin with the thumb a telephone's thickness above the fingers. Divided once for a
smooth outline. In the card's own frame, inches: x right, y up, z toward whoever holds it; the origin is the point on the card's
face under the thumb. hand.webp is the same model's skin, that part of it."""
import os, sys, json, struct, gzip
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy.optimize import least_squares
import mh
IN = 3.937                                                                # a decimetre in inches
P = mh.shape('male', 'caucasian', .15, .62, .5, .5); J = {k: P[np.array(v)].mean(0) for k, v in mh.BASE_M['joints'].items()}; names = [b['name'] for b in mh.BASE_M['bones']]
u = lambda v: np.asarray(v, float) / np.linalg.norm(v)
j = lambda f, k, e='head': J[f'finger{f}-{k}.R____{e}']
wr = J['wrist.R____head']; across = u(j(5, 1) - j(2, 1)); fd = u(j(3, 1) - wr); palm = u(np.cross(fd, across));     # a right hand: fingers up, thumb to the right, the palm looks at you
FACES = mh.BASE['faceVerts'].reshape(-1, 4).astype(int); FUV = mh.BASE['faceUVs'].reshape(-1, 4).astype(int); UV = mh.BASE['uvs'].reshape(-1, 2).astype(float)
def rot(axis, a):
    a_ = u(axis); K = np.array([[0, -a_[2], a_[1]], [a_[2], 0, -a_[0]], [-a_[1], a_[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
sgn = np.sign(np.dot(rot(across, .5) @ fd, palm)); flex = across * sgn      # turning about this bends a finger toward the palm
v = np.repeat(np.arange(19158), np.diff(mh.BASE['wOff'].astype(int))); wb, ww = mh.BASE['wBone'], mh.BASE['wVal']
WRIST = float(os.environ.get('WRIST', .62))                                # radians the wrist is bent back
def posed(ang, th):
    """ang: for fingers 2 to 5 the bend at each of three joints and the spread; th: the thumb's first joint as a turn vector, then two bends."""
    out = P.copy(); JJ = {}
    for f in range(1, 6):
        M = np.eye(4)
        tax = u(np.cross(u(j(1, 3, 'tail') - j(1, 2)), np.cross(palm, u(j(1, 3, 'tail') - j(1, 2))) + .9 * across))
        for k in range(1, 4):
            if f == 1: R = (rot(th[:3], np.linalg.norm(th[:3])) if k == 1 and np.linalg.norm(th[:3]) > 1e-9 else np.eye(3) if k == 1 else rot(tax, th[1 + k]))
            else: R = rot(flex, ang[f - 2][k - 1]) @ (rot(palm, ang[f - 2][3]) if k == 1 else np.eye(3))
            h = j(f, k); T = np.eye(4); T[:3, :3] = R; T[:3, 3] = h - R @ h; M = M @ T; JJ[f, k] = M
            s = wb == names.index(f'finger{f}-{k}.R'); D = (np.c_[P[v[s]], np.ones(s.sum())] @ M.T)[:, :3] - P[v[s]]; np.add.at(out, v[s], D * ww[s][:, None])
    # the wrist bent back, as it is whenever the fingers close on something: without it the forearm, in the card's frame, came 40
    # degrees toward the eye and filled the corner of the picture
    M = np.eye(4); R = rot(flex, WRIST); M[:3, :3] = R; M[:3, 3] = wr - R @ wr
    for b in ('lowerarm01.R', 'lowerarm02.R'): s = wb == names.index(b); D = (np.c_[P[v[s]], np.ones(s.sum())] @ M.T)[:, :3] - P[v[s]]; np.add.at(out, v[s], D * ww[s][:, None])
    return out, JJ
# ---- the grip: the fingers open, each a little more bent than the one before it (bends at the three joints, then the spread)
OPEN = [tuple(float(x) for x in os.environ.get(f'F{f}', d).split(',')) for f, d in ((2, '.27,.33,.18,.17'), (3, '.32,.39,.22,.05'), (4, '.41,.45,.26,-.10'), (5, '.52,.50,.30,-.28'))]
RT = .098                                                                   # how far the thumb's soft side lies from its bone, in decimetres
fw = np.zeros(19158); s = np.isin(wb, [names.index(f'finger{f}-{k}.R') for f in range(2, 6) for k in range(1, 4)]); np.add.at(fw, v[s], ww[s]); FING = fw > .6
def tip(JJ, f, k): return (JJ[f, k] @ np.r_[j(f, k + 1) if k < 3 else j(f, 3, 'tail'), 1])[:3]
def head_(JJ, f, k): return (JJ[f, k] @ np.r_[j(f, k), 1])[:3]
def lay(th, gap):
    """The pose, the card's normal (out of the palm), how far along it the card's back lies, and the thumb's pad and direction."""
    Q, JJ = posed(OPEN, th); pts = np.array([(head_(JJ, f, k) + tip(JJ, f, k)) / 2 for f in range(2, 6) for k in (1, 2)])
    N = np.linalg.svd(pts - pts.mean(0))[2][2]; N = N if np.dot(N, palm) > 0 else -N; d = (Q[FING] @ N).max()      # it rests on whatever stands highest
    a, b = head_(JJ, 1, 3), tip(JJ, 1, 3); return Q, JJ, N, d, a + (b - a) * .55, u(b - a)
def solve(gap, at):
    """`at`: where on the fingers the thumb comes down, as (along the first finger's first bone, toward the second finger)."""
    def err(th):
        Q, JJ, N, d, a1, d1 = lay(th, gap); want = head_(JJ, 2, 1) + (tip(JJ, 2, 1) - head_(JJ, 2, 1)) * at[0]; want = want + ((head_(JJ, 3, 1) + tip(JJ, 3, 1)) / 2 - want) * at[1]
        off = a1 - want; flat = off - N * np.dot(off, N); knuckle = head_(JJ, 1, 3) @ N - d - gap - RT
        return np.r_[(a1 @ N - d - gap - RT) * 16, flat * 9, (np.dot(d1, N) + .16) * 2, min(0, knuckle) * 12, th * [.12, .12, .12, .3, .3]]
    rng = np.random.default_rng(3); best = min((least_squares(err, np.r_[rng.uniform(-1, 1, 3), .2, .2], bounds=([-1.4, -1.4, -1.4, -.4, -.5], [1.4, 1.4, 1.4, .8, .9])) for _ in range(12)), key=lambda s: s.cost)
    Q, JJ, N, d, a1, d1 = lay(best.x, gap); print('gap', gap, 'cost', round(best.cost, 3), best.x.round(2), 'thumb over the card, cm', round((a1 @ N - d - gap) * 10, 2), 'wanted', round(RT * 10, 2))
    f3 = tip(JJ, 3, 2) - head_(JJ, 3, 1); return Q, N, a1 - N * (a1 @ N - d - gap), u(f3 - N * (f3 @ N))
# the part of the mesh: hand and forearm to the elbow
el = J['lowerarm01.R____head']; ax = u(wr - el); d_ = (P - wr) @ ax; keep = (d_ > -1.75) & (np.linalg.norm(P - wr, axis=1) < 3.3) & (np.arange(19158) < 13380) & (P[:, 0] < 0)
fs = np.nonzero(keep[FACES].all(1))[0]; F, U = FACES[fs], FUV[fs]
def subdivide(V, F, U, T):
    """One step of Catmull and Clark, on four-sided faces; the picture's coordinates are carried straight."""
    fc = V[F].mean(1); E = np.stack([F, np.roll(F, -1, 1)], 2).reshape(-1, 2); key = np.sort(E, 1); e, inv, cnt = np.unique(key, axis=0, return_inverse=True, return_counts=True); inv = inv.reshape(-1); fi = np.repeat(np.arange(len(F)), 4)
    s = np.zeros((len(e), 3)); np.add.at(s, inv, fc[fi]); mid = V[e].mean(1); ep = np.where((cnt == 2)[:, None], (s + V[e].sum(1)) / 4, mid)
    n = np.bincount(F.ravel(), minlength=len(V)); Fs = np.zeros_like(V); np.add.at(Fs, F.ravel(), np.repeat(fc, 4, 0)); Es = np.zeros_like(V); en = np.zeros(len(V)); np.add.at(Es, e.ravel(), np.repeat(mid, 2, 0)); np.add.at(en, e.ravel(), 1)
    bd = np.zeros(len(V), bool); bd[e[cnt == 1].ravel()] = True; o = V.copy(); k = (n > 0) & ~bd; o[k] = (Fs[k] / n[k, None] + 2 * Es[k] / en[k, None] + (n[k] - 3)[:, None] * V[k]) / n[k, None]
    a, b = len(V), len(V) + len(e); W = np.concatenate([o, ep, fc]); q = inv.reshape(-1, 4) + a; ce = np.arange(len(F)) + b; H = np.stack([np.stack([F[:, i], q[:, i], ce, np.roll(q, 1, 1)[:, i]], 1) for i in range(4)], 1).reshape(-1, 4)
    tc = T[U]; tm = (tc + np.roll(tc, -1, 1)) / 2; cen = tc.mean(1); TT = np.stack([np.stack([tc[:, i], tm[:, i], cen, np.roll(tm, 1, 1)[:, i]], 1) for i in range(4)], 1).reshape(-1, 4, 2); return W, H, TT
out = sys.argv[1]; os.makedirs(out, exist_ok=True); lo = hi = None
for name, gap, at in (('hand', .006, (.6, .55)), ('hand-phone', .088, (.5, .5))):     # paper; a telephone 0.34 in thick with its glass
    Q, N, O, along = solve(gap, at)
    # turned in the card's plane so that the fingers lie up along the card, leaning a little to the left, and the arm comes from
    # below on the right, as one's own does
    Z = N; Y = rot(N, -np.radians(float(os.environ.get('LEAN', 24)))) @ along
    X = np.cross(Y, Z); B = np.stack([X, Y, Z], 1); G = ((Q - O) @ B) * IN
    W, H, TT = subdivide(G, F, U, UV)
    t = np.concatenate([H[:, [0, 1, 2]], H[:, [0, 2, 3]]]); tt = np.concatenate([TT[:, [0, 1, 2]], TT[:, [0, 2, 3]]]); fn = np.cross(W[t[:, 1]] - W[t[:, 0]], W[t[:, 2]] - W[t[:, 0]]); NN = np.zeros_like(W); [np.add.at(NN, t[:, i], fn) for i in range(3)]; NN /= np.linalg.norm(NN, axis=1, keepdims=True) + 1e-9
    corner = np.c_[t.reshape(-1), np.round(tt.reshape(-1, 2) * 8192).astype(int)]; un, idx = np.unique(corner, axis=0, return_inverse=True); idx = idx.reshape(-1); pos, nrm, uv = W[un[:, 0]], NN[un[:, 0]], un[:, 1:] / 8192
    lo, hi = uv.min(0), uv.max(0); print(name, 'vertices', len(pos), 'triangles', len(t), 'inches', pos.min(0).round(1), pos.max(0).round(1), 'picture', lo.round(3), hi.round(3))
    uv = (uv - lo) / (hi - lo)
    data = struct.pack('<II', len(pos), len(idx)) + (pos * 2000).round().astype('<i2').tobytes() + (nrm * 127).round().astype('i1').tobytes() + (uv * 65535).round().astype('<u2').tobytes() + idx.astype('<u2').tobytes()
    open(f'{out}/{name}.bin', 'wb').write(gzip.compress(data, 9, mtime=0)); print(os.path.getsize(f'{out}/{name}.bin'), 'bytes')
from PIL import Image
im = Image.open(mh.A + 'web/textures/skin_young_caucasian_male.jpg').convert('RGB'); w, h = im.size; print(w, h); y0, y1 = (lo[1], hi[1]) if '--top' in sys.argv else (1 - hi[1], 1 - lo[1])
im.crop((int(lo[0] * w), int(y0 * h), int(np.ceil(hi[0] * w)), int(np.ceil(y1 * h)))).save(f'{out}/hand.webp', quality=88); print(Image.open(f'{out}/hand.webp').size, os.path.getsize(f'{out}/hand.webp'))
