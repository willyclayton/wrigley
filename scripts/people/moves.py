"""Fits recorded movement to the players' skeleton (player.py): public/data/people/moves.bin.
  CMU=<una-dinosauria/cmu-mocap/data> OUT=public/data/people python3 -I scripts/people/moves.py
The recordings are from the CMU Graphics Lab Motion Capture Database (README.md): people really pitching, swinging, running,
throwing and standing about. A recording gives the directions of the limbs; the body here has its own lengths, so each bone is
turned to the recorded direction, the feet are then put back where they stood, and the hands on the bat."""
import os, sys, json, struct, gzip
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from pose import turn, reach, u as unit
OUT = os.environ.get('OUT', 'public/data/people'); CMU = os.environ.get('CMU', '/home/user/una-dinosauria/cmu-mocap/data').rstrip('/') + '/'

# ---------------------------------------------------------------- the skeleton
def player():
    d = gzip.open(OUT + '/player.bin').read(); n = struct.unpack('<I', d[4:8])[0]; return json.loads(d[8:8 + n]), d[8 + n:]
HEAD, _ = player(); BONES = HEAD['bones']; ID = {b: i for i, b in enumerate(BONES)}; J = {k: np.array(v) for k, v in HEAD['joints'][0].items()}; N = len(BONES)
PARENT = dict(hips=None, spine='hips', chest='spine', neck='chest', head='neck'); 
for s in 'LR': PARENT.update({'clav' + s: 'chest', 'uarm' + s: 'clav' + s, 'farm' + s: 'uarm' + s, 'hand' + s: 'farm' + s, 'thigh' + s: 'hips', 'shin' + s: 'thigh' + s, 'foot' + s: 'shin' + s, 'toe' + s: 'foot' + s})
PAR = [-1 if PARENT[b] is None else ID[PARENT[b]] for b in BONES]; REST = np.array([J[b] for b in BONES]); SOLE = J['sole'][1] - .035      # the shoe's sole under the bare foot
ORDER = [ID[b] for b in ('hips', 'spine', 'chest', 'neck', 'head', 'clavL', 'uarmL', 'farmL', 'handL', 'clavR', 'uarmR', 'farmR', 'handR', 'thighL', 'shinL', 'footL', 'toeL', 'thighR', 'shinR', 'footR', 'toeR')]

# ---------------------------------------------------------------- reading a recording
def bvh(n):
    f = open(CMU + '%03d/%s.bvh' % (int(n.split('_')[0]), n)).read(); h, m = f.split('MOTION'); names, par, off, ch, st, cur = [], [], [], [], [], None
    for l in h.splitlines():
        w = l.split()
        if not w: continue
        if w[0] in ('ROOT', 'JOINT'): names.append(w[1]); par.append(st[-1] if st else -1); off.append(None); ch.append([]); cur = len(names) - 1
        elif w[0] == 'End': cur = -9
        elif w[0] == '{': st.append(cur)
        elif w[0] == '}': st.pop()
        elif w[0] == 'OFFSET' and cur != -9: off[cur] = [float(x) for x in w[1:4]]
        elif w[0] == 'CHANNELS': ch[cur] = w[2:]
    X = np.array([[float(x) for x in l.split()] for l in m.strip().splitlines()[2:]]); return names, par, np.array(off), ch, X
def rot(ax, a):
    c, s = np.cos(a), np.sin(a); R = np.zeros((len(a), 3, 3)); i, j, k = {'X': (0, 1, 2), 'Y': (1, 2, 0), 'Z': (2, 0, 1)}[ax]; R[:, i, i] = 1; R[:, j, j] = c; R[:, k, k] = c; R[:, j, k] = -s; R[:, k, j] = s; return R
_seen = {}
def recording(n):
    """Every joint's place and turn in every frame (120 a second). Frame 0 is the figure with its arms straight out."""
    if n in _seen: return _seen[n]
    names, par, off, ch, X = bvh(n); T = len(X); P, R, c = np.zeros((T, len(names), 3)), np.zeros((T, len(names), 3, 3)), 0
    for j in range(len(names)):
        t = np.tile(off[j], (T, 1)); r = np.tile(np.eye(3), (T, 1, 1))
        for q in ch[j]:
            v = X[:, c]; c += 1
            if q.endswith('position'): t[:, 'XYZ'.index(q[0])] = v
            else: r = r @ rot(q[0], np.radians(v))
        p = par[j]; P[:, j] = t if p < 0 else P[:, p] + (R[:, p] @ t[..., None])[..., 0]; R[:, j] = r if p < 0 else R[:, p] @ r
    _seen[n] = {b: (P[:, i], R[:, i] @ R[0, i].T) for i, b in enumerate(names)}; return _seen[n]

# ---------------------------------------------------------------- onto the players' bones
def forward(root, G):
    """Joint places from the hips' place and every bone's turn (as they end up, not relative)."""
    P = np.zeros((len(root), N, 3)); P[:, 0] = root
    for i in ORDER[1:]: p = PAR[i]; P[:, i] = P[:, p] + (G[:, p] @ (REST[i] - REST[p]))
    return P
def turns(d0, h0, D, H): F0 = np.linalg.inv(np.stack([*frame3(np.asarray(d0, float)[None], np.asarray(h0, float)[None])[0].T], 1)); return frame3(D, H) @ F0
def frame3(d, h):
    d = d / np.linalg.norm(d, axis=-1, keepdims=True); h = h - d * (h * d).sum(-1, keepdims=True); h = h / (np.linalg.norm(h, axis=-1, keepdims=True) + 1e-12); return np.stack([d, h, np.cross(d, h)], -1)
def fit(n, a, b, face=0.):
    """Frames a to b of a recording on the players' skeleton, starting over the origin; `face`: the way it faces turned to +z, degrees."""
    S = recording(n); g = {k: (p[a:b], r[a:b]) for k, (p, r) in S.items()}; T = b - a; G = np.tile(np.eye(3), (T, N, 1, 1)); col = lambda k, v: g[k][1] @ np.asarray(v, float)
    for b_, s in (('hips', 'Hips'), ('spine', 'Spine'), ('chest', 'Spine1'), ('neck', 'Neck1'), ('head', 'Head')): G[:, ID[b_]] = g[s][1]
    for s, S_, sg in (('L', 'Left', 1), ('R', 'Right', -1)):
        G[:, ID['clav' + s]] = g[S_ + 'Shoulder'][1]; at = lambda k: g[S_ + k][0]
        n0 = np.cross(J['farm' + s] - J['uarm' + s], J['hand' + s] - J['farm' + s])      # the elbow's hinge: with the arm straight out and the palm down, straight down on the left, up on the right
        G[:, ID['uarm' + s]] = turns(J['farm' + s] - J['uarm' + s], n0, at('ForeArm') - at('Arm'), col(S_ + 'Arm', [0, -sg, 0]))
        G[:, ID['farm' + s]] = turns(J['hand' + s] - J['farm' + s], n0, at('Hand') - at('ForeArm'), col(S_ + 'ForeArm', [0, -sg, 0]))
        f0 = J['f' + s] - J['hand' + s]; palm = np.cross(f0, J['i' + s] - J['p' + s]) * sg; G[:, ID['hand' + s]] = turns(f0, palm, col(S_ + 'Hand', [sg, 0, 0]), col(S_ + 'Hand', [0, -1, 0]))
        G[:, ID['thigh' + s]] = turns(J['shin' + s] - J['thigh' + s], [1, 0, 0], at('Leg') - at('UpLeg'), col(S_ + 'UpLeg', [1, 0, 0]))
        G[:, ID['shin' + s]] = turns(J['foot' + s] - J['shin' + s], [1, 0, 0], at('Foot') - at('Leg'), col(S_ + 'Leg', [1, 0, 0]))
        G[:, ID['foot' + s]] = g[S_ + 'Foot'][1]; G[:, ID['toe' + s]] = g[S_ + 'ToeBase'][1]
    leg = lambda Q: np.linalg.norm(Q[0] - Q[1]) + np.linalg.norm(Q[1] - Q[2]); k = leg([J['thighL'], J['shinL'], J['footL']]) / leg([S['LeftUpLeg'][0][0], S['LeftLeg'][0][0], S['LeftFoot'][0][0]])
    root = (g['LeftUpLeg'][0] + g['RightUpLeg'][0]) / 2 * k; root -= [root[0, 0], 0, root[0, 2]]
    c, s_ = np.cos(np.radians(-face)), np.sin(np.radians(-face)); Y = np.array([[c, 0, s_], [0, 1, 0], [-s_, 0, c]]); root = root @ Y.T; G = Y @ G
    root[:, 1] -= np.percentile(low(root, G), 4); return root, G
def low(root, G):
    """The lowest point of either shoe."""
    P = forward(root, G); h = []
    for s in 'LR':
        i, t = ID['foot' + s], ID['toe' + s]; f0, t0 = REST[i], REST[t]
        for bone, p in ((i, [f0[0], SOLE, f0[2] - .22]), (i, [t0[0], SOLE, t0[2]]), (t, [t0[0], SOLE, J['tip' + s][2]])): h.append(P[:, bone, 1] + (G[:, bone] @ (np.array(p) - REST[bone]))[:, 1])
    return np.min(h, 0)
def smooth(x, w):
    if w < 1: return x
    k = np.hanning(2 * w + 3)[1:-1]; k /= k.sum(); p = np.pad(x, [(w, w)] + [(0, 0)] * (x.ndim - 1), mode='edge'); return np.stack([np.convolve(p[:, i], k, 'valid') for i in range(x.shape[1])], 1) if x.ndim == 2 else np.convolve(p, k, 'valid')
def tidy(R): U, _, V = np.linalg.svd(R); return U @ V
def legs(root, G, ankle):
    """Bends the legs so the ankles are at `ankle` {side: places}; the knees keep the way they point."""
    P = forward(root, G)
    for s in 'LR':
        t, k, f = (ID[b + s] for b in ('thigh', 'shin', 'foot')); hip, l1, l2 = P[:, t], np.linalg.norm(REST[k] - REST[t]), np.linalg.norm(REST[f] - REST[k])
        for i in range(len(root)):
            a, b = hip[i], ankle[s][i]; pole = G[i, t] @ np.array([0, 0, 1.]) + G[i, k] @ np.array([0, 0, 1.]); kn, an = reach(a, b, l1, l2, pole); hx = np.cross(pole, unit(an - a)); G[i, t] = turn(REST[k] - REST[t], (1, 0, 0), kn - a, hx); G[i, k] = turn(REST[f] - REST[k], (1, 0, 0), an - kn, hx)
    return G
def plant(root, G, fast=.9, high=.14, ease=8):
    """Keeps a shoe that is down where it is: the ball of the foot held still while it is low and slow, the ankle following from the foot's own turn."""
    P = forward(root, G); ankle = {}
    for s in 'LR':
        f, t = ID['foot' + s], ID['toe' + s]; ball = P[:, f] + G[:, f] @ (np.array([REST[t][0], SOLE, REST[t][2]]) - REST[f]); v = np.linalg.norm(np.gradient(smooth(ball, 3), axis=0) * 120, axis=1); on = (v < fast * 1.6) & (ball[:, 1] < high); want = ball.copy(); w = np.zeros(len(ball)); i = 0
        while i < len(on):
            if not on[i]: i += 1; continue
            j = i
            while j < len(on) and on[j]: j += 1
            if j - i > 5: m = np.median(ball[i:j], 0); want[i:j] = [m[0], 0, m[2]]; w[i:j] = 1
            i = j
        w = smooth(w, ease); 
        for i in range(1, len(want)):      # between stands the correction eases from one place to the next
            pass
        d = want - ball; held = w > .999; idx = np.nonzero(np.abs(d).sum(1) > 0)[0]
        D = np.zeros_like(d)
        if len(idx): 
            for c in range(3): D[:, c] = np.interp(np.arange(len(d)), idx, d[idx, c])
        D = smooth(D, ease); D[:, 1] = np.maximum(D[:, 1], -(ball[:, 1])); ankle[s] = P[:, f] + D
    return legs(root, G, ankle), ankle

# ---------------------------------------------------------------- writing
def quat(R):
    """Turns as unit quaternions (x, y, z, w), each on the same side as the one before."""
    q = np.zeros(R.shape[:-2] + (4,)); tr = R[..., 0, 0] + R[..., 1, 1] + R[..., 2, 2]
    c = np.stack([1 + R[..., 0, 0] - R[..., 1, 1] - R[..., 2, 2], 1 - R[..., 0, 0] + R[..., 1, 1] - R[..., 2, 2], 1 - R[..., 0, 0] - R[..., 1, 1] + R[..., 2, 2], 1 + tr], -1); k = c.argmax(-1); r = R
    Q = np.stack([np.stack([c[..., 0], r[..., 1, 0] + r[..., 0, 1], r[..., 0, 2] + r[..., 2, 0], r[..., 2, 1] - r[..., 1, 2]], -1), np.stack([r[..., 1, 0] + r[..., 0, 1], c[..., 1], r[..., 2, 1] + r[..., 1, 2], r[..., 0, 2] - r[..., 2, 0]], -1),
                  np.stack([r[..., 0, 2] + r[..., 2, 0], r[..., 2, 1] + r[..., 1, 2], c[..., 2], r[..., 1, 0] - r[..., 0, 1]], -1), np.stack([r[..., 2, 1] - r[..., 1, 2], r[..., 0, 2] - r[..., 2, 0], r[..., 1, 0] - r[..., 0, 1], c[..., 3]], -1)], -2)
    q = np.take_along_axis(Q, k[..., None, None].repeat(4, -1), -2)[..., 0, :]; q /= np.linalg.norm(q, axis=-1, keepdims=True)
    for i in range(1, len(q)): f = (q[i] * q[i - 1]).sum(-1) < 0; q[i][f] *= -1
    return q
def local(G):
    L = G.copy()
    for i in range(N):
        if PAR[i] >= 0: L[:, i] = np.swapaxes(G[:, PAR[i]], -1, -2) @ G[:, i]
    return L

# ---------------------------------------------------------------- the bat, and hands on things
def slerpish(A, B, w):
    """Between two sets of turns, w from 0 to 1 (a straight mix put back to a turn: close enough for small steps)."""
    w = np.asarray(w, float).reshape(-1, *([1] * (A.ndim - 1))); return tidy(A * (1 - w) + B * w)
def hand_to(root, G, s, wrist, H, w):
    """Puts a wrist at a place with the hand turned as H, the elbow bending the way it already does; w: how much of it."""
    P = forward(root, G); a, f, h = (ID[b + s] for b in ('uarm', 'farm', 'hand')); l1, l2 = np.linalg.norm(REST[f] - REST[a]), np.linalg.norm(REST[h] - REST[f]); n0 = np.cross(REST[f] - REST[a], REST[h] - REST[f])
    for i in range(len(root)):
        if w[i] <= 0: continue
        hd = tidy(G[i, h] * (1 - w[i]) + H[i] * w[i]); t = P[i, h] * (1 - w[i]) + wrist[i] * w[i]; el, wr = reach(P[i, a], t, l1, l2, P[i, f] - (P[i, a] + P[i, h]) / 2); n1 = np.cross(el - P[i, a], wr - el)
        G[i, a] = turn(REST[f] - REST[a], n0, el - P[i, a], n1); fa = turn(REST[h] - REST[f], n0, wr - el, n1); G[i, h] = hd
        ax = unit(wr - el); r = hd @ fa.T; v = np.array([r[2, 1] - r[1, 2], r[0, 2] - r[2, 0], r[1, 0] - r[0, 1]]) / 2; k = np.clip(np.arctan2(v @ ax, (np.trace(r) - 1) / 4 + .5), -1.5, 1.5) * .55      # half the twist of the wrist is the forearm's
        K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); G[i, f] = (np.eye(3) + np.sin(k) * K + (1 - np.cos(k)) * K @ K) @ fa
    return G
PALM = {}
for s, sg in (('L', 1), ('R', -1)):
    f0 = J['f' + s] - J['hand' + s]; ac = J['i' + s] - J['p' + s]; ac = unit(ac - unit(f0) * (ac @ unit(f0))); pn = unit(np.cross(f0, ac)) * sg
    PALM[s] = dict(across=ac, finger=unit(f0), palm=pn, grip=f0 * .92 + pn * .085)      # the middle of what a closed hand holds, from the wrist
def spline(x, k, v):
    """A smooth curve through the keys (v at k) that does not overshoot them."""
    k, v = np.asarray(k, float), np.asarray(v, float); h = np.diff(k); d = np.diff(v) / h; m = np.zeros(len(k)); m[1:-1] = [0 if a * b <= 0 else 2 * a * b / (a + b) for a, b in zip(d, d[1:])]; m[0], m[-1] = d[0], d[-1]
    i = np.clip(np.searchsorted(k, x) - 1, 0, len(k) - 2); t = np.clip((x - k[i]) / h[i], 0, 1); return v[i] * (1 + 2 * t) * (1 - t) ** 2 + h[i] * m[i] * t * (1 - t) ** 2 + v[i + 1] * t * t * (3 - 2 * t) + h[i] * m[i + 1] * t * t * (t - 1)
# the bat was not recorded. Its heading (degrees round from the plate, 90 toward the pitcher) and its rise, by frame of 124_07,
# drawn after the hands: back over the shoulder, laid off as the hands start, trailing them, square over the plate at the
# meeting (frame 339), then round the front shoulder and down the back.
BAT = [(1, -146, 56), (285, -146, 56), (300, -142, 53), (310, -138, 46), (318, -130, 34), (325, -108, 13), (330, -72, -5), (334, -34, -12), (339, 14, -9), (344, 62, 2), (349, 112, 14), (356, 172, 24), (364, 225, 22), (374, 285, 2), (386, 322, -18), (400, 336, -26), (430, 330, -30), (560, 330, -30)]
CONTACT = 339
def on_bat(root, G, frames, w=1.):
    """Both hands on the bat, the left at the knob: returns the bat's turn as well (its length along +y, the barrel up)."""
    k = np.array(BAT, float); yaw, up = np.radians(spline(frames, k[:, 0], k[:, 1])), np.radians(spline(frames, k[:, 0], k[:, 2])); d = np.stack([np.sin(yaw) * np.cos(up), np.sin(up), np.cos(yaw) * np.cos(up)], 1)
    P = forward(root, G); mid = sum(P[:, ID['hand' + s]] + G[:, ID['hand' + s]] @ PALM[s]['grip'] for s in 'LR') / 2; mid = smooth(mid, 3)
    for s, off in (('L', -.165), ('R', .165)):
        p = PALM[s]; fa = P[:, ID['hand' + s]] - P[:, ID['farm' + s]]; hand = np.stack([turn(p['across'], p['finger'], d[i], fa[i]) for i in range(len(d))]); hand_to(root, G, s, mid + d * off - hand @ p['grip'], hand, np.full(len(d), w))
    return G
"""The bat in the left hand's own frame: which way its barrel points, and where the middle of the grip is."""
BATREST = dict(dir=PALM['L']['across'], at=PALM['L']['grip'])

# ---------------------------------------------------------------- strides that repeat
def travel(root): v = root[-1] - root[0]; return np.degrees(np.arctan2(v[0], v[2]))
def cycle(n, n_out=32, lo=60, hi=150, slow=0.):
    """One stride (two steps) of a run or a walk that joins its own end, beginning as the left foot comes down; the feet it covers."""
    T = len(recording(n)['Hips'][0]); root, G = fit(n, 1, T); root, G = fit(n, 1, T, face=travel(root)); L = local(G); best = (9e9, 0, 0); v = np.gradient(root[:, 2])
    for p in range(lo, min(hi, T - 8)):
        for a in range(2, T - 1 - p - 2, 2):
            e = ((L[a, 1:] - L[a + p, 1:]) ** 2).sum() + 9 * (root[a, 1] - root[a + p, 1]) ** 2 + ((G[a, 0] - G[a + p, 0]) ** 2).sum() + 40 * (v[a] - v[a + p]) ** 2
            if e < best[0]: best = (e, a, p)
    _, a, p = best; far = root[a + p, 2] - root[a, 2]; x = np.arange(n_out) / n_out; at = a + x * p; i = np.floor(at).astype(int); f = at - i
    g = lambda A: slerpish(A[i], A[i + 1], f); w = x[:, None]; GL = g(L); d = L[a] @ np.swapaxes(L[a + p], -1, -2)      # what it misses by at the join is spread over the stride
    GL = np.stack([slerpish(GL, d @ GL, x)[k] for k in range(n_out)]); r = root[i] * (1 - f[:, None]) + root[i + 1] * f[:, None]; r = r + (root[a] - root[a + p])[None] * w; r[:, [0, 2]] -= r[:, [0, 2]].mean(0)
    G2 = GL.copy()
    for j in ORDER[1:]: G2[:, j] = G2[:, PAR[j]] @ GL[:, j]
    P = forward(r, G2); down = int(np.argmax(P[:, ID['footL'], 2])); r, G2 = np.roll(r, -down, 0), np.roll(G2, -down, 0); r[:, 1] -= np.percentile(low(r, G2), 5)
    print('  %s: %.2f s, %.1f ft a stride, joins to %.2f' % (n, p / 120, far, best[0])); return r, G2, float(far), p / 120

# ---------------------------------------------------------------- the library
def yaw(R): return np.degrees(np.arctan2(R[0, 2], R[2, 2]))
def held(root, G, until, over):
    """The ball hand in the glove until the hands part (frame `until`, over the frames that follow)."""
    P = forward(root, G); n = len(root); w = 1 - np.clip((np.arange(n) - until) / over, 0, 1); w = w * w * (3 - 2 * w); L = P[:, ID['handL']] + G[:, ID['handL']] @ (PALM['L']['grip'] + PALM['L']['palm'] * .06); R = P[:, ID['handR']] + G[:, ID['handR']] @ PALM['R']['grip']
    mid = L * .55 + R * .45; mid = smooth(mid, 6)
    for s, sg in (('L', 1), ('R', -1)):      # palms toward each other, fingers up and out
        p = PALM[s]; H = np.stack([turn(p['finger'], p['palm'], G[i, 0] @ np.array([-.35 * sg, .75, .55]), G[i, 0] @ np.array([-sg, 0, -.3])) for i in range(n)]); hand_to(root, G, s, mid - H @ p['grip'] + (G[:, 0] @ np.array([sg * .045, 0, 0])), H, w)
    return G
def move(n, a, b, face, origin='hips', at=None, bat=False, hands=None, still=True, **k):
    """A stretch of a recording: frames a to b, `at` the frame that matters (the release, the meeting, the catch), standing on the ground with its origin under the hips at the start, or under the hands at `at`."""
    if face is None: face = yaw(recording(n)['Spine1'][1][at])
    root, G = fit(n, a, b, face=face)
    if still: G, _ = plant(root, G)
    fr = np.arange(a, b)
    if bat: G = on_bat(root, G, fr)
    if hands: G = held(root, G, hands[0] - a, hands[1])
    if origin == 'hands': P = forward(root, G)[at - a]; o = sum(P[ID['hand' + s]] + G[at - a, ID['hand' + s]] @ PALM[s]['grip'] for s in 'LR') / 2; root[:, [0, 2]] -= o[[0, 2]]
    return root, G
ACTS = {   # recording, first and last frame, which way it is turned (None: the way the chest faces at the moment that matters), that moment, pictures a second
    'pitch0': dict(n='124_02', a=100, b=700, face=-90, at=402, fps=60, hands=(296, 14)),
    'pitch1': dict(n='124_01', a=130, b=640, face=-90, at=443, fps=60, hands=(322, 14)),
    'pitch2': dict(n='124_02', a=770, b=1280, face=-90, at=1063, fps=60, hands=(955, 14)),
    'swing': dict(n='124_07', a=200, b=470, face=-90, at=CONTACT, fps=60, bat=True),
    'stance': dict(n='124_07', a=44, b=250, face=-90, at=44, fps=24, bat=True),
    'throw': dict(n='15_12', a=3170, b=3420, face=-90, at=3302, fps=60),
    'high': dict(n='33_02', a=8, b=112, face=None, at=54, fps=40),
    'pick': dict(n='33_01', a=786, b=930, face=None, at=846, fps=40, origin='hands'),
    'low': dict(n='34_01', a=916, b=1090, face=None, at=1010, fps=40, origin='hands'),
    'easy0': dict(n='40_10', a=20, b=700, face=None, at=300, fps=12),
    'easy1': dict(n='40_11', a=170, b=555, face=None, at=300, fps=12),
    'easy2': dict(n='124_12', a=828, b=1226, face=None, at=900, fps=12),
    'hips0': dict(n='40_10', a=2150, b=2470, face=None, at=2300, fps=12),
    'easy3': dict(n='40_11', a=1340, b=1570, face=None, at=1420, fps=12),
    'easy4': dict(n='40_10', a=3440, b=3690, face=None, at=3560, fps=12),
    'easy5': dict(n='40_10', a=5390, b=5780, face=None, at=5600, fps=12),
    'cap0': dict(n='40_10', a=2200, b=2620, face=None, at=2400, fps=15),      # a hand up to the head, and down
    'cap1': dict(n='40_11', a=3190, b=3560, face=None, at=3300, fps=15),
}
GAITS = {'sprint': '78_12', 'run': '09_01', 'jog': '35_17', 'walk': '35_01', 'stroll': '07_01'}
def pack(q):
    """A turn in 32 bits: which of its four numbers is the largest, and the other three."""
    k = np.abs(q).argmax(-1); s = np.sign(np.take_along_axis(q, k[..., None], -1)); q = q * np.where(s == 0, 1, s); o = np.array([[1, 2, 3], [0, 2, 3], [0, 1, 3], [0, 1, 2]])[k]; r = np.take_along_axis(q, o, -1); v = np.round((r / 2 ** .5 + .5) * 1023).clip(0, 1023).astype(np.uint32); return (k.astype(np.uint32) << 30) | (v[..., 0] << 20) | (v[..., 1] << 10) | v[..., 2]
def build():
    out = {}
    for k, d in ACTS.items():
        d = dict(d); fps, a, b, at = d.pop('fps'), d['a'], d['b'], d['at']; root, G = move(**d); x = np.arange(0, b - a - 1e-6, 120 / fps); i = np.minimum(np.floor(x).astype(int), b - a - 2); f = x - i; L = local(G); out[k] = dict(root=root[i] * (1 - f[:, None]) + root[i + 1] * f[:, None], L=slerpish(L[i], L[i + 1], f), fps=fps, at=(at - a) / 120)
    for k, n in GAITS.items(): r, G, far, s = cycle(n); out[k] = dict(root=r, L=local(G), fps=len(r) / s, at=0., far=far)
    return out
def write(lib):
    head = dict(bones=BONES, parents=PAR, sole=round(float(SOLE), 4), palm={s: {k: [round(float(c), 4) for c in v] for k, v in PALM[s].items()} for s in 'LR'}, clips={}); blob = []; off = 0
    for k, c in lib.items():
        r = np.round(np.clip((c['root'] + 8) / 16, 0, 1) * 65535).astype('<u2'); q = pack(quat(c['L'])).astype('<u4'); b = q.tobytes() + r.tobytes(); b += b'\0' * (-len(b) % 4)
        head['clips'][k] = dict(n=len(r), fps=round(c['fps'], 3), at=round(c['at'], 4), o=off, **({'far': round(c['far'], 3)} if 'far' in c else {})); blob.append(b); off += len(b)
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(OUT + '/moves.bin', 'wb').write(gzip.compress(struct.pack('<4sI', b'WFM1', len(h)) + h + b''.join(blob), 9, mtime=0)); print(sum(c['n'] for c in head['clips'].values()), 'frames, moves.bin %d KB' % (os.path.getsize(OUT + '/moves.bin') // 1024))
if __name__ == '__main__': write(build())
