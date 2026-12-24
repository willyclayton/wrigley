"""The hand that holds the ticket on the walk in (src/scene/ticket.ts): public/data/people/hand.bin.
  ARA=<ara3d-data/assets> python3 -I scripts/people/hand.py <out folder> [--check]
MakeHuman's right hand and forearm (CC0; README.md), its fingers bent so that a card stands between the thumb and the first two
fingers, divided once for a smooth outline. In the card's own frame, inches: x right, y up, z toward whoever holds it; the origin
is the point of the card under the thumb. hand.webp is the same model's skin, that part of it."""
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
    return out, JJ
# the first two fingers behind the card, the thumb before it, solved together; the other two curl in under it
REST = np.array([.45, .15, .0, .1, .5, .2, .0, .0]); CURL = [(1.2, 1.15, .55, -.02), (1.3, 1.2, .55, -.04)]      # added to the bend they have at rest: about 17, 12 and 7 degrees
def pad(JJ, f, at):
    """The middle of a finger's last bone, and which way the bone points."""
    a, b = (JJ[f, 3] @ np.r_[j(f, 3), 1])[:3], (JJ[f, 3] @ np.r_[j(f, 3, 'tail'), 1])[:3]; return a + (b - a) * at, u(b - a)
RF, RT = .082, .098                                                         # how far the soft side lies from the bone, in decimetres
def grip(t):
    A = [tuple(t[0:4]), tuple(t[4:8])] + CURL; Q, JJ = posed(A, t[8:]); (a2, d2), (a3, d3), (a1, d1) = pad(JJ, 2, .5), pad(JJ, 3, .4), pad(JJ, 1, .55); al = u(d2 + d3); N = u(np.cross(al, a3 - a2)); N = N if np.dot(N, palm) > 0 else -N
    return Q, JJ, a2, a3, a1, d2, d3, d1, al, N
def err(t):
    Q, JJ, a2, a3, a1, d2, d3, d1, al, N = grip(t); c = (a2 + a3) / 2
    return np.r_[(a1 - c - N * (RF + RT)) * 16, (np.linalg.norm(a3 - a2) - .2) * 9, (np.dot(d2, d3) - .985) * 5, (np.dot(d1, N) + .1) * 1.5, (np.dot(d1, al) - .55) * .8, (t[:8] - REST) * [.7, .5, .8, .9, .7, .5, .8, .9], t[8:] * [.14, .14, .14, .3, .3]]
LO, HI = [0, -.15, -.2, -.35, 0, -.15, -.2, -.35, -1.4, -1.4, -1.4, -.4, -.5], [1.3, 1.1, .5, .35, 1.3, 1.1, .5, .35, 1.4, 1.4, 1.4, .8, .9]
rng = np.random.default_rng(3); best = min((least_squares(err, np.r_[REST, rng.uniform(-1, 1, 3), 0, 0], bounds=(LO, HI)) for _ in range(12)), key=lambda s: s.cost)
Q, JJ, a2, a3, ta, d2, d3, d1, along, N = grip(best.x); c = (a2 + a3) / 2; face = c + N * RF
print('cost', round(best.cost, 3), best.x.round(2), 'from finger to thumb, cm', round(np.dot(ta - c, N) * 10, 2), 'wanted', round((RF + RT) * 10, 2))
# the part of the mesh: hand and forearm to the elbow
el = J['lowerarm01.R____head']; ax = u(wr - el); d = (P - wr) @ ax; keep = (d > -1.75) & (np.linalg.norm(P - wr, axis=1) < 3.3) & (np.arange(19158) < 13380) & (P[:, 0] < 0)
fs = np.nonzero(keep[FACES].all(1))[0]; F, U = FACES[fs], FUV[fs]
# turned in the card's plane so that the arm comes from below, a little to the right, as one's own does
Z = N; arm = u(-ax - N * np.dot(-ax, N)); Y = rot(N, np.radians(180 - float(os.environ.get('TILT', 30)))) @ arm
X = np.cross(Y, Z); B = np.stack([X, Y, Z], 1); O = face + (ta - face) - N * np.dot(ta - face, N); G = ((Q - O) @ B) * IN
def subdivide(V, F, U, T):
    """One step of Catmull and Clark, on four-sided faces; the picture's coordinates are carried straight."""
    fc = V[F].mean(1); E = np.stack([F, np.roll(F, -1, 1)], 2).reshape(-1, 2); key = np.sort(E, 1); e, inv, cnt = np.unique(key, axis=0, return_inverse=True, return_counts=True); inv = inv.reshape(-1); fi = np.repeat(np.arange(len(F)), 4)
    s = np.zeros((len(e), 3)); np.add.at(s, inv, fc[fi]); mid = V[e].mean(1); ep = np.where((cnt == 2)[:, None], (s + V[e].sum(1)) / 4, mid)
    n = np.bincount(F.ravel(), minlength=len(V)); Fs = np.zeros_like(V); np.add.at(Fs, F.ravel(), np.repeat(fc, 4, 0)); Es = np.zeros_like(V); en = np.zeros(len(V)); np.add.at(Es, e.ravel(), np.repeat(mid, 2, 0)); np.add.at(en, e.ravel(), 1)
    bd = np.zeros(len(V), bool); bd[e[cnt == 1].ravel()] = True; o = V.copy(); k = (n > 0) & ~bd; o[k] = (Fs[k] / n[k, None] + 2 * Es[k] / en[k, None] + (n[k] - 3)[:, None] * V[k]) / n[k, None]
    a, b = len(V), len(V) + len(e); W = np.concatenate([o, ep, fc]); q = inv.reshape(-1, 4) + a; ce = np.arange(len(F)) + b; H = np.stack([np.stack([F[:, i], q[:, i], ce, np.roll(q, 1, 1)[:, i]], 1) for i in range(4)], 1).reshape(-1, 4)
    tc = T[U]; tm = (tc + np.roll(tc, -1, 1)) / 2; cen = tc.mean(1); TT = np.stack([np.stack([tc[:, i], tm[:, i], cen, np.roll(tm, 1, 1)[:, i]], 1) for i in range(4)], 1).reshape(-1, 4, 2); return W, H, TT
W, H, TT = subdivide(G, F, U, UV)
t = np.concatenate([H[:, [0, 1, 2]], H[:, [0, 2, 3]]]); tt = np.concatenate([TT[:, [0, 1, 2]], TT[:, [0, 2, 3]]]); fn = np.cross(W[t[:, 1]] - W[t[:, 0]], W[t[:, 2]] - W[t[:, 0]]); NN = np.zeros_like(W); [np.add.at(NN, t[:, i], fn) for i in range(3)]; NN /= np.linalg.norm(NN, axis=1, keepdims=True) + 1e-9
corner = np.c_[t.reshape(-1), np.round(tt.reshape(-1, 2) * 8192).astype(int)]; un, idx = np.unique(corner, axis=0, return_inverse=True); idx = idx.reshape(-1); pos, nrm, uv = W[un[:, 0]], NN[un[:, 0]], un[:, 1:] / 8192
lo, hi = uv.min(0), uv.max(0); print('vertices', len(pos), 'triangles', len(t), 'inches', pos.min(0).round(1), pos.max(0).round(1), 'picture', lo.round(3), hi.round(3))
out = sys.argv[1]; os.makedirs(out, exist_ok=True); uv = (uv - lo) / (hi - lo)
data = struct.pack('<II', len(pos), len(idx)) + (pos * 2000).round().astype('<i2').tobytes() + (nrm * 127).round().astype('i1').tobytes() + (uv * 65535).round().astype('<u2').tobytes() + idx.astype('<u2').tobytes()
open(f'{out}/hand.bin', 'wb').write(gzip.compress(data, 9, mtime=0)); print(os.path.getsize(f'{out}/hand.bin'), 'bytes')
from PIL import Image
im = Image.open(mh.A + 'web/textures/skin_young_caucasian_male.jpg').convert('RGB'); w, h = im.size; print(w, h); y0, y1 = (lo[1], hi[1]) if '--top' in sys.argv else (1 - hi[1], 1 - lo[1])
im.crop((int(lo[0] * w), int(y0 * h), int(np.ceil(hi[0] * w)), int(np.ceil(y1 * h)))).save(f'{out}/hand.webp', quality=88); print(Image.open(f'{out}/hand.webp').size, os.path.getsize(f'{out}/hand.webp'))
