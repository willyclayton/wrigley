"""Builds the people of the near crowd, the walks and the field: public/data/people/{people.bin,color.webp,normal.webp}.
  ARA=<ara3d-data/assets> MESHOPT=<node_modules/meshoptimizer> OUT=public/data/people python3 -I scripts/people/build.py
The bodies, clothes, hair and skins are MakeHuman's (CC0; see README.md). The cap, the boater and the cup are made here.
A person is drawn from pieces that share one skeleton per sex: an outfit (clothes, arms, hands, legs, shoes), a head (face,
neck, eyes, hair) and a hat. The neck's lower edge is the same on every head and body of a sex, so any head fits any outfit."""
import os, sys, json, struct, subprocess, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import mh, pose
from pose import FT
OUT = os.environ.get('OUT', 'public/data/people'); MESHOPT = os.environ['MESHOPT']; TMP = tempfile.mkdtemp()
CLOTH, SKIN, HAT, PANTS, HAIR, ABS, CUP, SHOE = range(8)
REG = mh.BASE['regions']; FV = mh.BASE['faceVerts'].reshape(-1, 4).astype(int); FU = mh.BASE['faceUVs'].reshape(-1, 4).astype(int); BUV = mh.BASE['uvs'].reshape(-1, 2).astype(float)
P0 = mh.BASE['positions'].reshape(-1, 3).astype(float); W0 = pose.base_weights()
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

# ---------------------------------------------------------------- bodies
# how much of a vertex is head: 1 above the jaw, 0 from the base of the neck down, so shapes can differ on either side of it
headness = sm(6.05, 6.75, P0[:, 1]) * (np.abs(P0[:, 0]) < 1.6)
BASEBODY = {'m': mh.shape('male', 'caucasian', .12, .55, .52, .5), 'f': mh.shape('female', 'caucasian', .1, .5, .48, .5, [('breast/female-young-averagemuscle-averageweight-mincup-averagefirmness', .35)])}
def curl(P, closed=.55):
    """Fingers bent as a hand at rest has them: each finger bone turned about the axis across the palm."""
    J = {k: P[np.array(v)].mean(0) for k, v in mh.BASE_M['joints'].items()}; B = mh.BASE_M['bones']; names = [b['name'] for b in B]
    out = P.copy(); v = np.repeat(np.arange(19158), np.diff(mh.BASE['wOff'].astype(int))); wb = mh.BASE['wBone']; ww = mh.BASE['wVal']
    for s in 'LR':
        ax = J['finger5-1.%s____head' % s] - J['finger2-1.%s____head' % s]; ax /= np.linalg.norm(ax)
        for f in range(1, 6):
            M = np.eye(4)
            for j in range(1, 4):
                n = 'finger%d-%d.%s' % (f, j, s); a = ax if f > 1 else pose.u(np.cross(J['finger1-3.%s____tail' % s] - J['finger1-1.%s____head' % s], J['finger3-1.%s____head' % s] - J['finger1-1.%s____head' % s]) * (1 if s == 'R' else 1))
                ang = (closed * (.75 + .12 * f) if f > 1 else closed * .35) * (1 if s == 'L' else -1) * (1 if f > 1 else (1 if s == 'L' else -1)); c, sn = np.cos(ang), np.sin(ang)
                K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); R = np.eye(3) + sn * K + (1 - c) * K @ K; h = J[n + '____head']
                T = np.eye(4); T[:3, :3] = R; T[:3, 3] = h - R @ h; M = M @ T; k = wb == names.index(n)
                D = (np.concatenate([P[v[k]], np.ones((k.sum(), 1))], 1) @ M.T)[:, :3] - P[v[k]]; np.add.at(out, v[k], D * ww[k][:, None])
    return out
def body(sex, **k):
    """A body of another build: the base below the neck reshaped, the neck's edge and all above it left alone."""
    B = BASEBODY[sex]; S = mh.shape({'m': 'male', 'f': 'female'}[sex], **k); hd = np.maximum(sm(5.55, 6.05, P0[:, 1]) * (np.abs(P0[:, 0]) < 1.5), sm(4.4, 5.3, P0[:, 1]) * (1 - sm(.9, 1.9, np.abs(P0[:, 0]))))
    D = S - B; D[:, 1] -= np.median(D[(np.abs(P0[:, 1] - 5.9) < .15) & (np.abs(P0[:, 0]) < 1), 1]); return B + D * (1 - hd)[:, None]
def headshape(sex, race, age, weight=.5, extra=(), smile=.3):
    B = BASEBODY[sex]; S = mh.shape({'m': 'male', 'f': 'female'}[sex], race, age, .5, weight, .5, extra)
    for n, w in (('mouth-corner-puller', smile), ('mouth-upward-retraction', smile * .25), ('eyebrows-left-up', .35), ('eyebrows-right-up', .35), ('eyebrows-left-inner-up', .3), ('eyebrows-right-inner-up', .3), ('eye-left-opened-up', .12), ('eye-right-opened-up', .12)): S = S + w * mh.unit(race, n)
    k = (np.abs(P0[:, 1] - 6.4) < .15) & (np.abs(P0[:, 0]) < .8); return B + (S - B - (S - B)[k].mean(0)) * headness[:, None]

# ---------------------------------------------------------------- pictures: every source picture is a cell of one atlas
SIZE = 2048
class Cell:
    def __init__(s, img, w, h, rect=(0, 0, 1, 1), normal=None):      # kept at the size it will have in the atlas
        fit = lambda a: Image.fromarray((np.clip(crop(a, rect), 0, 1) * 255).round().astype('u1')).resize((w, h), Image.LANCZOS); s.w, s.h, s.rect, s.img, s.normal = w, h, rect, fit(img), None if normal is None else fit(normal[..., :3])
CELLS = []
def cell(*a, **k): c = Cell(*a, **k); CELLS.append(c); return c
def srgb2lin(x): return np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4)
def lin2srgb(x): x = np.clip(x, 0, 1); return np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)
def picture(f, most=1024):
    im = Image.open(mh.A + 'textures/' + f).convert('RGBA'); im = im if im.width <= most else im.resize((most, round(im.height * most / im.width)), Image.BOX); return np.asarray(im).astype(np.float32) / 255
def detail(im, mean=None, contrast=1., gray=False):
    """A picture as a multiplier of a tint: linear light over its mean, halved to leave room for the lights."""
    a = im.copy(); L = srgb2lin(im[..., :3])
    if gray: L = np.repeat(L.mean(-1, keepdims=True), 3, -1)
    m = L[im[..., 3] > .5].mean(0) if mean is None else mean; a[..., :3] = lin2srgb(.5 * np.clip(L / np.maximum(m, 1e-3), 0, 2) ** contrast); return a
def absolute(im, k=1.): a = im.copy(); a[..., :3] = lin2srgb(srgb2lin(im[..., :3]) * k); return a      # shown as it is (region ABS)
def zone(im, r): h, w = im.shape[:2]; return slice(max(0, int((1 - r[3]) * h)), int(np.ceil((1 - r[1]) * h))), slice(int(r[0] * w), int(np.ceil(r[2] * w)))
def crop(im, r): h, w = im.shape[:2]; return im[int(round((1 - r[3]) * h)):int(round((1 - r[1]) * h)), int(round(r[0] * w)):int(round(r[2] * w))]

# ---------------------------------------------------------------- meshes
class Mesh:
    """Corner-indexed: a vertex is a (position, uv, region) triple."""
    def __init__(s, V, T, UV, region, cel, W): s.V, s.T, s.UV, s.region, s.cel, s.W = V, T, UV, region, cel, W   # UV per corner (n,3,2), region per face, cel per face (index into cells list)
def islands(n, tri):
    p = np.arange(n)
    while True:
        q = p.copy(); m = p[tri].min(1)
        for k in range(3): np.minimum.at(q, tri[:, k], m)
        q = q[q]
        if (q == p).all(): return p
        p = q
def garment(f, sex, P, region, cel):
    """A MakeHuman proxy on a body. `region(island)` and `cel(island)` decide by UV island: its triangles, extents and colour."""
    m, a = mh.load('proxies/' + f + '.pack'); V = mh.fit('proxies/' + f + '.pack', P); (fv, fu), _ = mh.quads(a['faceSizes'], a['faceVerts'].astype(int), a['faceUVs'].astype(int)); uv = a['uvs'].reshape(-1, 2).astype(float)
    W = (W0[a['refs'].reshape(-1, 3)] * a['weights'].reshape(-1, 3)[..., None]).sum(1); W = np.clip(W, 0, None); W /= W.sum(1, keepdims=True)
    c = islands(len(uv), fu)[fu[:, 0]]; R = np.zeros(len(fv), int); C = np.zeros(len(fv), int); ok = np.ones(len(fv), bool); V0 = mh.fit('proxies/' + f + '.pack', BASEBODY[sex])
    for k in np.unique(c):
        s = c == k; Q = V0[fv[s]].reshape(-1, 3); I = dict(n=s.sum(), lo=Q.min(0), hi=Q.max(0), mid=(Q.min(0) + Q.max(0)) / 2, uv=uv[fu[s]].reshape(-1, 2).mean(0))
        r = region(I); ok[s] = r is not None; R[s] = r or 0; C[s] = CELLS.index(cel(I) if callable(cel) else cel)
    return Mesh(V, fv[ok], uv[fu[ok]], R[ok], C[ok], W), a.get('deleteVerts', np.zeros(0, int)).astype(int)
def skinmesh(P, faces, cel):
    T = np.concatenate([FV[faces][:, [0, 1, 2]], FV[faces][:, [0, 2, 3]]]); U = np.concatenate([FU[faces][:, [0, 1, 2]], FU[faces][:, [0, 2, 3]]]); uv = BUV[U]; mid = uv.mean(1)
    return Mesh(P, T, uv, np.full(len(T), SKIN), np.array([CELLS.index(cel(m)) for m in mid]) if callable(cel) else np.full(len(T), CELLS.index(cel)), W0)
def clip(M, pick, n, d):
    """Cuts the picked triangles by the plane n.x = d, keeping the side above it."""
    T, UV, R, C = list(M.T[~pick]), list(M.UV[~pick]), list(M.region[~pick]), list(M.cel[~pick]); V, W = [M.V], [M.W]; nv = len(M.V); made = {}
    def mid(a, b, t):
        nonlocal nv; k = (min(a, b), max(a, b))
        if k not in made: V.append((M.V[a] + (M.V[b] - M.V[a]) * t)[None]); W.append((M.W[a] + (M.W[b] - M.W[a]) * t)[None]); made[k] = nv; nv += 1
        return made[k]
    for t, u, r, c in zip(M.T[pick], M.UV[pick], M.region[pick], M.cel[pick]):
        s = M.V[t] @ n - d; pv, pu = [], []
        for i in range(3):
            j = (i + 1) % 3
            if s[i] >= 0: pv.append(t[i]); pu.append(u[i])
            if (s[i] >= 0) != (s[j] >= 0): q = s[i] / (s[i] - s[j]); pv.append(mid(t[i], t[j], q)); pu.append(u[i] + (u[j] - u[i]) * q)
        for i in range(1, len(pv) - 1): T.append([pv[0], pv[i], pv[i + 1]]); UV.append([pu[0], pu[i], pu[i + 1]]); R.append(r); C.append(c)
    return Mesh(np.concatenate(V), np.array(T), np.array(UV), np.array(R), np.array(C), np.concatenate(W))
def normals(V, T):
    fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, T[:, k], fn)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
def occlusion(meshes, extra=(), dirs=48, px=22.):
    """The share of the sky each vertex sees past the rest of the figure, and which triangles can be seen at all."""
    k = np.arange(dirs) + .5; ph = np.arccos(1 - 2 * k / dirs); th = np.pi * (1 + 5 ** .5) * k; D = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1).astype(np.float32)
    rng = np.random.default_rng(3); S = []; G = 500
    for M in list(meshes) + list(extra):
        t = M.V[M.T]; ar = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 2; n = np.ceil(ar * px * px * 2.).astype(int); i = np.repeat(np.arange(len(t)), n); a, b = rng.random(len(i)), rng.random(len(i)); f = a + b > 1; a[f], b[f] = 1 - a[f], 1 - b[f]
        S.append((t[i] * np.stack([1 - a - b, a, b], 1)[..., None]).sum(1)); S.append(M.V[np.unique(M.T)])
    S = np.concatenate(S).astype(np.float32); NN = [normals(M.V, M.T).astype(np.float32) for M in meshes]; VV = [M.V.astype(np.float32) for M in meshes]; CC_ = [M.V[M.T].mean(1).astype(np.float32) for M in meshes]
    res = [(np.zeros(len(M.V)), np.zeros(len(M.V)), np.zeros(len(M.T), bool)) for M in meshes]
    for d in D:
        a = pose.u(np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0))).astype(np.float32); b = np.cross(d, a); A = np.stack([a, b, d], 1) * np.array([px, px, 1], np.float32)
        def q(X): Y = X @ A; return (Y[:, 0] + G / 2).astype(np.int32).clip(0, G - 1) * G + (Y[:, 1] + G / 2).astype(np.int32).clip(0, G - 1), Y[:, 2]
        z = np.full(G * G, -1e9, np.float32); ix, dd = q(S); np.maximum.at(z, ix, dd)
        for M, N, V, C, (num, den, vis) in zip(meshes, NN, VV, CC_, res):
            ix, dd = q(V); see = dd > z[ix] - .11; c = np.maximum(N @ d, 0); w = .35 + .65 * max(d[1], -.2); num += c * see * w; den += c * w
            ix, dd = q(C); g = z[ix]; vis |= (dd > g - .07) | see[M.T].any(1) & (dd > g - .16)
    return [(np.clip(n / np.maximum(e, 1e-6), 0, 1), v) for n, e, v in res]

JOBS, PIECES = [], {}
_hf = np.nonzero(np.isin(REG[FV], (0, 1)).all(1))[0]; _s = FV[(REG[FV] != 255).all(1)]; WHOLE = np.concatenate([_s[:, [0, 1, 2]], _s[:, [0, 2, 3]]])
def widen(M, vis, rings):
    """The faces that can be seen, and the next few round them: a fold closed in one pose opens in another."""
    for _ in range(rings): v = np.zeros(len(M.V), bool); v[M.T[vis]] = True; vis = v[M.T].any(1)
    return vis
def flatten(M, ao, vis, lock=None):
    """To one vertex per (position, uv, region, cell), as the GPU wants it."""
    T, UV, R, C = M.T[vis], M.UV[vis], M.region[vis], M.cel[vis]; N = normals(M.V, WHOLE if len(M.V) == 19158 else M.T); q = np.round(UV * 8192).astype(np.int64)
    key = np.stack([T.ravel(), q[..., 0].ravel(), q[..., 1].ravel(), np.repeat(R, 3), np.repeat(C, 3)], 1); K, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); v = K[:, 0]
    return dict(L=(NECKLINE | (False if lock is None else lock))[v] if len(M.V) == 19158 else np.zeros(len(v), bool), V=M.V[v], N=N[v], UV=UV.reshape(-1, 2)[first], R=K[:, 3], C=K[:, 4], W=M.W[v], AO=ao[v], T=inv.reshape(-1, 3))
RING = {}
def thin(parts, budgets):
    """Each part to its own number of triangles, so hands and faces keep theirs; one merged piece."""
    f = os.path.join(TMP, 'job'); buf = [np.array([len(parts)], '<u4').tobytes()]
    for p, b in zip(parts, budgets):
        s = np.ptp(p['V'], axis=0).max(); cu = np.stack([[c.w, c.h] for c in CELLS])[p['C']] / SIZE; uv = (p['UV'] * cu); A = np.concatenate([p['N'], uv], 1).astype('<f4')
        buf += [np.array([len(p['V']), p['T'].size, b * 3, 5], '<u4').tobytes(), np.array([1.], '<f4').tobytes(), np.array([.25, .25, .25, 2.5, 2.5], '<f4').tobytes(), (p['V'] / s).astype('<f4').tobytes(), A.tobytes(), (p['L'].astype('<u4') if 'L' in p else np.zeros(len(p['V']), '<u4')).tobytes(), p['T'].astype('<u4').tobytes()]
    open(f, 'wb').write(b''.join(buf)); subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'simplify.mjs'), MESHOPT, f, f + '.out'], check=True)
    r = np.fromfile(f + '.out', '<u4'); o = 0; out = []
    for p in parts: n = r[o]; out.append((p, r[o + 1:o + 1 + n].reshape(-1, 3))); o += 1 + n
    acc = {k: [] for k in 'V N UV R C W AO'.split()}; tri = []; base = 0
    for p, T in out:
        use, inv = np.unique(T, return_inverse=True); tri.append(inv.reshape(-1, 3) + base); base += len(use)
        for k in acc: acc[k].append(p[k][use])
    return {**{k: np.concatenate(v) for k, v in acc.items()}, 'T': np.concatenate(tri)}
_in = np.zeros(19158, bool); _in[FV[_hf]] = True; _out = np.zeros(19158, bool); _out[FV[(REG[FV] != 255).all(1) & ~np.isin(REG[FV], (0, 1)).all(1)]] = True; NECKLINE = _in & _out      # shared by head and body: kept by both when thinning
def split(M, pick):
    a = Mesh(M.V, M.T[pick], M.UV[pick], M.region[pick], M.cel[pick], M.W); b = Mesh(M.V, M.T[~pick], M.UV[~pick], M.region[~pick], M.cel[~pick], M.W); return a, b

# ---------------------------------------------------------------- the pictures used
def lookup(tri, uvt, val, n, count, seed=7):
    """A value per texel from a value per vertex, by sprinkling samples over the triangles."""
    rng = np.random.default_rng(seed); i = rng.integers(0, len(tri), count); a, b = rng.random(count), rng.random(count); f = a + b > 1; a[f], b[f] = 1 - a[f], 1 - b[f]; w = np.stack([1 - a - b, a, b], 1)
    q = (uvt[i] * w[..., None]).sum(1); v = (val[tri[i]] * w).sum(1); A = np.zeros((n, n)); C = np.zeros((n, n)); k = (((1 - q[:, 1]) * n).astype(int).clip(0, n - 1), (q[:, 0] * n).astype(int).clip(0, n - 1)); np.add.at(A, k, v); np.add.at(C, k, 1)
    im = Image.fromarray((np.where(C > 0, A / np.maximum(C, 1), 0) * 255).astype('u1')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5)); return np.asarray(im).astype(float) / 255
HT = np.concatenate([FV[_hf][:, [0, 1, 2]], FV[_hf][:, [0, 2, 3]]]); HU = BUV[np.concatenate([FU[_hf][:, [0, 1, 2]], FU[_hf][:, [0, 2, 3]]])]
FACENESS = lookup(HT, HU, sm(5.85, 6.75, P0[:, 1]), 512, 1500000)      # 0 where the neck meets the body, 1 from the jaw up
CHEEK = BUV[np.unique(FU[((REG == 0) & (P0[:, 2] > .9) & (P0[:, 1] > 7.) & (np.abs(P0[:, 0]) > .3))[FV].all(1)])]
BODYSKIN = {}
def skincell(race, sex, age, rect, w, h, brow=None):
    im = picture('skin_%s_%s_%s.jpg' % (age, race, sex), 2048); L = srgb2lin(im[::4, ::4, :3]); n = im.shape[0]
    c = CHEEK; cheek = srgb2lin(im[..., :3])[((1 - c[:, 1]) * n).astype(int).clip(0, n - 1), (c[:, 0] * n).astype(int).clip(0, n - 1)].mean(0)
    body_ = L.reshape(-1, 3).mean(0); K = np.array([.2126, .7152, .0722]); a = detail(brow(im) if brow else im, body_ * (cheek @ K) / (body_ @ K) * .97)      # as light as the tint at the cheeks, with the flush a face has over the body's colour
    if sex not in BODYSKIN: BODYSKIN[sex] = detail(picture('skin_young_caucasian_%s.jpg' % sex, 2048))
    t = np.asarray(Image.fromarray((FACENESS * 255).astype('u1')).resize((n, n), Image.BILINEAR)).astype(np.float32)[..., None] / 255
    a[..., :3] = a[..., :3] * t + BODYSKIN[sex][..., :3] * (1 - t); return cell(a, w, h, rect)

def browed(P, which, strength=.8):
    """Paints MakeHuman's eyebrow strips onto the skin picture, looked up through the face as seen from the front."""
    f = 'proxies/eyebrows_eyebrow%03d.pack' % which; m, a = mh.load(f); V = mh.fit(f, P); (fv, fu), _ = mh.quads(a['faceSizes'], a['faceVerts'].astype(int), a['faceUVs'].astype(int)); uv = a['uvs'].reshape(-1, 2)
    t = np.asarray(Image.open(mh.A + 'textures/' + m['material']['diffuse']).convert('RGBA')).astype(float) / 255; rng = np.random.default_rng(5)
    def samples(tri, n): i = rng.integers(0, len(tri), n); a, b = rng.random(n), rng.random(n); f = a + b > 1; a[f], b[f] = 1 - a[f], 1 - b[f]; w = np.stack([1 - a - b, a, b], 1); return i, w
    i, w = samples(fv, 300000); p = (V[fv[i]] * w[..., None]).sum(1); q = (uv[fu[i]] * w[..., None]).sum(1); al = t[((1 - q[:, 1]) * t.shape[0]).astype(int).clip(0, t.shape[0] - 1), (q[:, 0] * t.shape[1]).astype(int).clip(0, t.shape[1] - 1), 3]
    lo = V.min(0)[:2] - .02; K = 160.; G = np.zeros((900, 900)); ix = ((p[:, :2] - lo) * K).astype(int).clip(0, 899); np.maximum.at(G, (ix[:, 0], ix[:, 1]), al)
    near = (P[FV][:, :, 2].min(1) > .6) & (REG[FV] == 0).all(1) & (P[FV][:, :, 1].max(1) > V[:, 1].min() - .1) & (P[FV][:, :, 1].min(1) < V[:, 1].max() + .1); FQ, FUQ = FV[near], FU[near]
    TT = np.concatenate([FQ[:, [0, 1, 2]], FQ[:, [0, 2, 3]]]); UU = np.concatenate([FUQ[:, [0, 1, 2]], FUQ[:, [0, 2, 3]]])
    i, w = samples(TT, 900000); p = (P[TT[i]] * w[..., None]).sum(1); q = (BUV[UU[i]] * w[..., None]).sum(1); ix = ((p[:, :2] - lo) * K).astype(int); ok = ((ix >= 0) & (ix < 900)).all(1); g = np.zeros(len(p)); g[ok] = G[ix[ok, 0], ix[ok, 1]]
    def paint(im):
        n = im.shape[0]; A = np.zeros((n, n)); np.maximum.at(A, (((1 - q[:, 1]) * n).astype(int).clip(0, n - 1), (q[:, 0] * n).astype(int).clip(0, n - 1)), g)
        A = np.asarray(Image.fromarray((A * 255).astype('u1')).filter(ImageFilter.GaussianBlur(1.2))).astype(float) / 255 * strength; im = im.copy(); im[..., :3] = im[..., :3] * (1 - A[..., None]) + np.array([.16, .115, .09]) * A[..., None]; return im
    return paint

# ---------------------------------------------------------------- what is built
HEADRECT = (.628, .137, .992, .845)
EYES = {k: cell(absolute(picture('eyes_%s.png' % k)), 64, 64) for k in ('brown', 'blue', 'darkbrown')}
HEADS = {   # sex, features, age (0 = 25, 1 = 90), weight, skin, eyebrows, hair, eyes, small changes to the features
    'm0': ('m', 'caucasian', .02, .45, 'young', 1, 'short02', 'brown', [('nose/nose-scale-horiz-incr', .2), ('mouth/mouth-angles-up', .35), ('head/head-oval', .3)]),
    'm1': ('m', 'caucasian', .40, .60, 'middleage', 4, 'short04', 'blue', [('chin/chin-width-incr', .4), ('nose/nose-hump-incr', .5), ('head/head-rectangular', .35)]),
    'm2': ('m', 'caucasian', .78, .62, 'old', 6, None, 'blue', [('nose/nose-scale-depth-incr', .3), ('neck/neck-double-incr', .4), ('ears/l-ear-scale-incr', .3), ('ears/r-ear-scale-incr', .3)]),
    'm3': ('m', 'african', .05, .5, 'young', 8, None, 'darkbrown', [('mouth/mouth-angles-up', .3), ('head/head-diamond', .2)]),
    'm4': ('m', 'african', .42, .66, 'middleage', 2, 'afro01', 'darkbrown', [('head/head-square', .3)]),
    'm5': ('m', 'asian', .12, .5, 'young', 5, 'short01', 'darkbrown', [('mouth/mouth-angles-up', .25)]),
    'm6': ('m', 'caucasian', .28, .92, 'middleage', 3, 'culturalibre_hair_02', 'brown', [('head/head-round', .5), ('head/head-fat-incr', .5), ('neck/neck-double-incr', .5)]),
    'f0': ('f', 'caucasian', .02, .45, 'young', 10, 'long01', 'blue', [('mouth/mouth-angles-up', .4), ('head/head-oval', .4)]),
    'f1': ('f', 'caucasian', .36, .55, 'middleage', 9, 'toigo_curled_under_bob', 'brown', [('mouth/mouth-angles-up', .3), ('nose/nose-scale-vert-decr', .3)]),
    'f2': ('f', 'african', .06, .5, 'young', 11, 'rehmanpolanski_hair_bun_brown', 'darkbrown', [('mouth/mouth-angles-up', .35)]),
    'f3': ('f', 'asian', .08, .45, 'young', 12, 'ponytail01', 'darkbrown', [('mouth/mouth-angles-up', .3)]),
    'f4': ('f', 'caucasian', .74, .6, 'old', 9, 'culturalibre_hair_05', 'blue', [('neck/neck-double-incr', .3)]),
    'f5': ('f', 'caucasian', .16, .62, 'young', 10, 'ponytail01', 'brown', [('head/head-round', .5), ('nose/nose-scale-horiz-incr', .3)]),
    'f6': ('f', 'african', .4, .62, 'middleage', 11, 'afro01', 'darkbrown', [('head/head-round', .3), ('mouth/mouth-angles-up', .3)]),
}
def hairpicture(h):
    import glob; f = [x for x in glob.glob(mh.A + 'textures/hair_%s*' % h) if 'normal' not in x]; d = [x for x in f if '_dye' in x]; return picture(os.path.basename((d or f)[0])), bool(d)
HAIRS = {}
def haircell(h):
    if h not in HAIRS: im, _ = hairpicture(h); HAIRS[h] = cell(detail(im, None, .8, True), 216, 216)
    return HAIRS[h]
def flat(im, rects, contrast):
    """Each part of a garment's picture as a multiplier about its own mean; `contrast` 0 wipes what is printed on it."""
    out = im.copy()
    for r, c in zip(rects, contrast): z = zone(im, r); out[z] = detail(im[z], None, c, True)
    return out
LIMB = {'m': cell(detail(picture('skin_young_caucasian_male.jpg'), None, 1.), 256, 256), 'f': cell(detail(picture('skin_young_caucasian_female.jpg'), None, 1.), 256, 256)}
HANDRECT = (.385, .0, .775, .185); HANDS = {s: cell(detail(picture('skin_young_caucasian_%s.jpg' % n), None, 1.), 288, 136, HANDRECT) for s, n in (('m', 'male'), ('f', 'female'))}
def limbcell(s): return lambda m: HANDS[s] if HANDRECT[0] < m[0] < HANDRECT[2] and m[1] < HANDRECT[3] - .01 else LIMB[s]
SHOES = {k: cell(detail(picture('outfit_%s.jpg' % k), None, .8, True), 192, 192) for k in ('shoes01', 'shoes02', 'shoes03')}
def cloth(name, w, rects=((0, 0, 1, 1),), contrast=(1.,), im=None, normal=True, use=(0, 0, 1, 1)):
    im = picture('outfit_%s.jpg' % name) if im is None else im; n = 'outfit_%s_normal.jpg' % name
    return cell(flat(im, rects, contrast), int(w * (use[2] - use[0])), int(w * (use[3] - use[1])), use, picture(n) if normal and os.path.exists(mh.A + 'textures/' + n) else None)
suit = flat(picture('outfit_male_elegantsuit01_dye.jpg'), [(0, 0, 1, 1)], [.7]); so = picture('outfit_male_elegantsuit01.jpg')
suit = np.asarray(Image.fromarray((suit * 255).astype('u1')).resize(so.shape[1::-1])).astype(np.float32) / 255
for r in ((.325, .53, .345, .90), (.345, .815, .50, .99), (.345, .53, .392, .72)): suit[zone(so, r)] = so[zone(so, r)]
CC = dict(
    tee=cloth('male_casualsuit06', 448, [(0, 0, 1, .57), (0, .57, 1, 1)], [.75, 0]),
    shirt=cloth('male_casualsuit01', 448, contrast=[.8]),
    suit=cell(suit, 448, 448),
    wtee=cloth('female_casualsuit01', 384, [(0, 0, .74, .55), (0, .55, 1, 1), (.74, 0, 1, .55)], [.75, 0, 0]),
    wshorts=cloth('female_casualsuit02', 384, [(0, 0, .74, .55), (0, .55, 1, 1), (.74, 0, 1, .55)], [.6, 0, 0]),
    blouse=cloth('female_elegantsuit01', 384, contrast=[.45], im=picture('outfit_female_elegantsuit01_dye.jpg')),
    dress=cloth('aethelraed_flapper_dress', 256, contrast=[.5], im=picture('outfit_aethelraed_flapper_dress_dye.jpg')),
    day=cloth('wdg_mycenaean_tunic', 256, contrast=[.6]),
    plain=cell(np.full((16, 16, 4), (lin2srgb(.5), lin2srgb(.5), lin2srgb(.5), 1.), np.float32), 16, 16),
)
def twopiece(I): return PANTS if I['lo'][1] < -2 or I['hi'][1] < 2.4 else CLOTH
OUTFITS = {   # sex, body, garment, region by island, cell, shoes, cut trousers off at this height
    'mTee': ('m', dict(), 'male_casualsuit06', twopiece, 'tee', 'shoes01', None),
    'mShorts': ('m', dict(age=.1, muscle=.6, weight=.6), 'male_casualsuit06', twopiece, 'tee', 'shoes01', -3.1),
    'mBig': ('m', dict(age=.4, muscle=.45, weight=.88), 'male_casualsuit06', twopiece, 'tee', 'shoes01', None),
    'mShirt': ('m', dict(age=.3, muscle=.5, weight=.6), 'male_casualsuit01', twopiece, 'shirt', 'shoes02', None),
    'mSuit': ('m', dict(age=.3, muscle=.5, weight=.58), 'male_elegantsuit01', lambda I: PANTS if I['lo'][1] < -2 else None if I['n'] < 75 else ABS if I['uv'][0] < .5 and .325 < I['uv'][0] and (I['uv'][1] > .8 or I['n'] < 300) else CLOTH, 'suit', 'shoes02', None),
    'fTee': ('f', dict(), 'female_casualsuit01', twopiece, 'wtee', 'shoes01', None),
    'fShorts': ('f', dict(age=.1, weight=.55), 'female_casualsuit02', twopiece, 'wshorts', 'shoes01', None),
    'fBig': ('f', dict(age=.4, muscle=.45, weight=.82), 'female_casualsuit01', twopiece, 'wtee', 'shoes01', None),
    'fSkirt': ('f', dict(age=.1), 'female_elegantsuit01', lambda I: PANTS if I['hi'][1] < 2.4 else CLOTH, 'blouse', 'shoes03', None),
    'fDress': ('f', dict(age=.1), 'aethelraed_flapper_dress', lambda I: None if I['hi'][1] < 1 else CLOTH, 'dress', 'shoes03', None),
    'fDay': ('f', dict(age=.3, weight=.6), 'wdg_mycenaean_tunic', lambda I: CLOTH, 'day', 'shoes03', None),
}
def tuck(P, faces, over):
    """Skin close under a garment drawn in by up to .07 dm, easing off beyond the hem."""
    use = np.unique(FV[faces]); X = np.concatenate([M.V[np.unique(M.T)] for M in over]); X = X[::max(1, len(X) // 3500)]; d = np.concatenate([np.sqrt(((P[use[i:i + 500], None] - X[None]) ** 2).sum(-1)).min(1) for i in range(0, len(use), 500)])
    N = normals(P, WHOLE); k = (1 - sm(.12, .45, d)) * ~NECKLINE[use] * (np.abs(P0[use, 0]) < 4.3); Q = P.copy(); Q[use] -= N[use] * (.07 * k)[:, None]; return Q
def cup(J):
    """A paper cup in the right hand, upright in the drinking poses; the shader hides it in the others."""
    f = pose.u(J['fR'] - J['handR']); up = pose.u((J['iR'] - J['pR']) - f * np.dot(J['iR'] - J['pR'], f)); palm = np.cross(f, up) * -1
    c = J['handR'] + f * .30 + palm * .135; V, T = [], []; n = 12
    if np.dot(palm, np.array([-1, 0, 0])) < 0 and False: palm = -palm
    for h, r in ((-.21, .105), (.25, .145), (.25, .155), (.268, .150)): V += [c + up * h + r * (np.cos(a) * f + np.sin(a) * palm) for a in np.arange(n) / n * 2 * np.pi]
    V += [c + up * .262, c - up * .21]
    for k in range(3):
        for i in range(n): a, b = k * n + i, k * n + (i + 1) % n; T += [[a, b, b + n], [a, b + n, a + n]]
    for i in range(n): T += [[3 * n + i, 3 * n + (i + 1) % n, 4 * n], [(i + 1) % n, i, 4 * n + 1]]
    V = np.array(V) / FT; T = np.array(T); W = np.zeros((len(V), 19)); W[:, pose.ID['handR']] = 1
    return Mesh(V, T, np.full((len(T), 3, 2), .5), np.full(len(T), CUP), np.full(len(T), CELLS.index(CC['plain'])), W)

def cap(sup, hy, hz):
    """A baseball cap: six gores rising to a button, the front pair stood up, a curved bill. `sup(theta, y)`: the radius the head needs."""
    n = 30; V, T = [], []; rows = [(0, 0), (.16, 0), (.34, 0), (.52, 0), (.70, 0), (.85, 0), (.95, 0)]; top = 1.02; tilt = lambda z: .22 * z      # dm above the band; the band sits lower at the back
    def pt(k, i):
        a = 2 * np.pi * i / n; s, c = np.sin(a), np.cos(a); f = rows[k][0]; y = f * top; r0 = sup(a, 0) + .05; front = max(0, c)
        r = r0 * (1 - max(0, f - .06) ** 2.6 * (1.0 - .03 * front)) ** .5 * (1 + .0 * f); r = r if f < .3 else max(r, (sup(a, y) + .05) if f < .7 else 0); r += .05 * front * f * (1 - f) * 2
        return np.array([r * s, y + (-.30 * (1 - c) / 2 if f < .4 else -.30 * (1 - c) / 2 * (1 - f) / .6), r * c])
    for k in range(len(rows)): V += [pt(k, i) for i in range(n)]
    V.append(np.array([0, top * 1.0, .05]))
    for k in range(len(rows) - 1):
        for i in range(n): a, b = k * n + i, k * n + (i + 1) % n; T += [[a, b, b + n], [a, b + n, a + n]]
    for i in range(n): T.append([(len(rows) - 1) * n + i, (len(rows) - 1) * n + (i + 1) % n, len(rows) * n])
    nb = len(V); N = 12; D = 5                                      # the bill: from the band's front, curving down at the sides
    for side in (0, 1):
        for d in range(D + 1):
            for i in range(N + 1):
                a = (i / N - .5) * 2 * 1.02; s, c = np.sin(a), np.cos(a); r0 = sup(a, 0) + .05; q = d / D; ext = .66 * np.cos(a * 1.35) ** .55 if abs(a * 1.35) < np.pi / 2 else 0; x = r0 * s * (1 + .02 * q); z = r0 * c + ext * q
                V.append(np.array([x, .03 - .03 * side - .10 * q - .20 * (x / .9) ** 2 * (.35 + .65 * q), z]))
    m = (D + 1) * (N + 1)
    for d in range(D):
        for i in range(N):
            a = nb + d * (N + 1) + i; T += [[a, a + N + 1, a + N + 2], [a, a + N + 2, a + 1]]; b = a + m; T += [[b, b + N + 2, b + N + 1], [b, b + 1, b + N + 2]]
    o = len(V)
    for r, y in ((.075, 0), (.06, .045)): V += [np.array([r * np.cos(a), top + y - .012, .05 + r * np.sin(a)]) for a in np.arange(8) / 8 * 2 * np.pi]
    V.append(np.array([0, top + .05, .05]))
    for i in range(8): j = (i + 1) % 8; T += [[o + j, o + i, o + 8 + i], [o + j, o + 8 + i, o + 8 + j], [o + 8 + j, o + 8 + i, o + 16]]
    return np.array(V) + np.array([0, hy + .09, hz]), np.array(T)      # the band clears the brows
def boater(sup, hy, hz):
    """A stiff straw hat: a flat crown, a ribbon, a flat brim."""
    n = 30; prof = [(0., .02), (.34, .02), (.92, .02), (.95, .0), (.92, -.0)]; V, T, B = [], [], []
    ring = lambda f, y: [np.array([f(2 * np.pi * i / n) * np.sin(2 * np.pi * i / n), y, f(2 * np.pi * i / n) * np.cos(2 * np.pi * i / n)]) for i in range(n)]
    s0 = lambda a: sup(a, .05) + .06
    rows = [(lambda a: s0(a), 0.), (lambda a: s0(a) + .62, -.01), (lambda a: s0(a) + .64, .02), (lambda a: s0(a) + .62, .05), (lambda a: s0(a) + .02, .05), (lambda a: s0(a) + .02, .36), (lambda a: s0(a) + .0, .37), (lambda a: s0(a) - .02, .99), (lambda a: s0(a) - .07, 1.03), (lambda a: .02, 1.04)]
    for f, y in rows: V += ring(f, y)
    for k in range(len(rows) - 1):
        for i in range(n): a, b = k * n + i, k * n + (i + 1) % n; T += [[a, b, b + n], [a, b + n, a + n]]; B += [k == 4] * 2
    return np.array(V) + np.array([0, hy, hz]), np.array(T), np.array(B)

def build():
    os.makedirs(OUT, exist_ok=True); HEADF = np.isin(REG[FV], (0, 1)).all(1); pieces = {}; J = {}; poses = {}
    B = {}
    for s in 'mf':
        BASEBODY[s] = curl(BASEBODY[s]); J[s] = pose.joints(BASEBODY[s]); J[s]['floor'] = BASEBODY[s][REG == 9][:, 1].min() * FT - .055; poses[s] = pose.poses(J[s], s == 'f')
    stand_in = {s: skinmesh(BASEBODY[s], (REG[FV] != 255).all(1) & ~HEADF, LIMB[s]) for s in 'mf'}
    # heads
    shapes = {}
    for i, (k, (sex, race, age, wt, skin, brow, hair, eye, extra)) in enumerate(HEADS.items()):
        P = shapes[k] = headshape(sex, race, age, wt, extra, (.25, .5, .75)[i % 3]); c = skincell(race, {'m': 'male', 'f': 'female'}[sex], skin, HEADRECT, 232, 452, browed(P, brow, .5))
        H = skinmesh(P, HEADF, c); eyes, _ = garment('eyes_low-poly', sex, P, lambda I: ABS, EYES[eye]); parts = [H, eyes]
        if hair: parts.append(garment('hair_' + hair, sex, P, lambda I: HAIR, haircell(hair))[0])
        vis = occlusion([H, eyes], [stand_in[sex]]); ao = occlusion(parts, [stand_in[sex]]); ao[1] = (np.maximum(ao[1][0], .8), ao[1][1])      # the sockets would leave the eyes black
        fl = [flatten(M, a[0], (vis[i][1] if i < 2 else a[1])) for i, (M, a) in enumerate(zip(parts, ao))]
        if hair:   # hair is lit as a rounded mass, not as the separate strips it is made of
            h = fl[2]; cen = np.array([0, P[REG == 0][:, 1].max() - 1.05, .1]); d = h['V'] - cen; d[:, 1] = np.maximum(d[:, 1], -.4 + 0 * d[:, 1]); d /= np.linalg.norm(d, axis=1, keepdims=True); flip = np.sign((h['N'] * d).sum(1))[:, None]; m = h['N'] * np.where(flip == 0, 1, flip) * .5 + d; h['N'] = m / np.linalg.norm(m, axis=1, keepdims=True)
        n = {None: 0, 'afro01': 420}.get(hair, 620)
        pieces['head.' + k] = [thin(fl, [1500, 120, n * 2][:len(fl)]), thin(fl, [420, 30, n // 2 + 60][:len(fl)])]
    # hats, made to clear every head of the sex
    for s in 'mf':
        S = [P[(REG == 0)] for k, P in shapes.items() if k[0] == s]; hy = np.mean([p[:, 1].max() for p in S]) - .90; hz = .12; A = np.concatenate(S)
        A = np.concatenate([A] + [mh.fit('proxies/hair_%s.pack' % HEADS[k][6], shapes[k]) for k in ()]) - np.array([0, hy, hz]); th = np.arctan2(A[:, 0], A[:, 2]); rr = np.hypot(A[:, 0], A[:, 2])
        def sup(a, y): k = (np.abs((th - a + np.pi) % (2 * np.pi) - np.pi) < .3) & (np.abs(A[:, 1] - y) < .16); return rr[k].max() if k.any() else 0.
        W = np.zeros(19); W[pose.ID['head']] = 1; J[s]['hat'] = [hy * FT, hz * FT]
        tab = {}
        def sp(a, y, sup=sup, tab=tab): k = (round(float(a) % (2 * np.pi), 2), round(float(y), 2)); tab[k] = tab.get(k) or np.mean([sup(a + d, y) for d in (-.2, 0, .2)]); return tab[k]
        V, T = cap(sp, hy, hz); P_ = CELLS.index(CC['plain']); q = lambda V, T, r=HAT: Mesh(V, T, np.full((len(T), 3, 2), .5), np.full(len(T), r) if np.isscalar(r) else r, np.full(len(T), P_), np.repeat(W[None], len(V), 0))
        hats = {'cap': q(V, T)}; V, T, band = boater(sp, hy, hz); hats['boater'] = q(V, T, np.where(band, CUP + 2, HAT))
        fed, _ = garment('hat_fedora01', s, shapes['m1' if s == 'm' else 'f1'], lambda I: HAT, FEDORA); c = np.array([0, hy, hz]); fed.V = (fed.V - c) * 1.06 + c; hats['fedora'] = fed
        for k, M in hats.items():
            ao, vis = occlusion([M], [skinmesh(BASEBODY[s], HEADF, LIMB[s])])[0]; f = flatten(M, ao, np.ones(len(M.T), bool)); pieces['hat.%s.%s' % (s, k)] = [thin([f], [{'cap': 700, 'boater': 540, 'fedora': 700}[k]]), thin([f], [200])]
    # outfits
    for k, (sex, b, g, region, c, shoe, cut) in OUTFITS.items():
        P = curl(body(sex, **{**dict(race='caucasian'), **b})) if b else BASEBODY[sex]; G, d1 = garment('outfit_' + g, sex, P, region, CC[c]); S, d2 = garment('shoes_' + shoe, sex, P, lambda I: SHOE, SHOES[shoe])
        gone = np.zeros(19158, bool); gone[d1] = True; gone[d2] = True
        if cut is not None: G = clip(G, G.region == PANTS, np.array([0, 1., 0]), cut); gone[(P0[:, 1] < cut + .25) & (P0[:, 1] > -7.2)] = False
        faces = (REG[FV] != 255).all(1) & ~HEADF & ~gone[FV].all(1); K = skinmesh(tuck(P, faces, (G, S)), faces, limbcell(sex)); C = cup(J[sex])
        res = occlusion([G, S, K], [skinmesh(P, HEADF, LIMB[sex])]); hand = (P0[K.T][:, :, 0].__abs__() > 4.05).all(1); fl = []
        for M, (ao, vis), n in ((G, res[0], 3), (S, res[1], 1)): fl.append(flatten(M, ao, widen(M, vis, n)))
        seen = widen(K, res[2][1], 1); wrist = np.zeros(len(K.V), bool); wrist[np.intersect1d(K.T[hand], K.T[~hand])] = True
        for sel in (hand, ~hand): fl.append(flatten(Mesh(K.V, K.T[sel], K.UV[sel], K.region[sel], K.cel[sel], K.W), res[2][0], seen[sel], wrist))      # the ring they share is kept by both
        fl.append(flatten(C, np.ones(len(C.V)), np.ones(len(C.T), bool)))
        bare = len(fl[3]['T']) > 1500; pieces['body.' + k] = [thin(fl, [1700, 260, 760, 420 if bare else 200, 200]), thin(fl, [560, 80, 170, 130 if bare else 60, 60])]
    # hands on their own for the players: the right one, at rest and closed round a bat, in the frame players.ts uses: from the
    # wrist, fingers down -y, palm to +z, in dm
    f = (REG[FV] != 255).all(1) & ~HEADF; two = []
    for shut in (.5, 1.12):
        P = curl(mh.shape('male', 'caucasian', .12, .55, .52, .5), shut); j = pose.joints(P); Y = -pose.u(j['fR'] - j['handR']); a = j['iR'] - j['pR']; up = pose.u(a - Y * np.dot(a, Y)); Z = np.cross(up, -Y); B_ = np.stack([np.cross(Y, Z), Y, Z], 1)
        if np.linalg.det(B_) < 0: raise SystemExit('hand frame is mirrored')
        V = (P - j['handR'] / FT) @ B_; two.append((V, normals(V, WHOLE)))
    K = skinmesh(two[0][0], f, limbcell('m')); sel = (P0[K.T][:, :, 0] < -4.05).all(1); M = Mesh(K.V, K.T[sel], K.UV[sel], K.region[sel], K.cel[sel], np.concatenate(two[1], 1))      # the fist rides along, so both keep the same vertices
    fl = [flatten(M, np.ones(len(M.V)), np.ones(len(M.T), bool))]; pieces['hand.m.rest'], pieces['hand.m.fist'] = [], []; w = np.eye(19)[[0]]
    for n in (420, 150):
        t = thin(fl, [n]); fv, fn = t['W'][:, :3], t['W'][:, 3:]; t['W'] = np.repeat(w, len(fv), 0); pieces['hand.m.rest'].append(t); pieces['hand.m.fist'].append({**t, 'V': fv, 'N': fn})
    mj = lambda P, k: [round(float(x) * FT, 4) for x in P[np.array(mh.BASE_M['joints'][k])].mean(0)]
    J['faces'] = {k: dict(eye=mj(P, 'eye.L____tail'), lip=mj(P, 'oris04.L____head'), chin=mj(P, 'jaw____tail'), corner=mj(P, 'levator05.L____tail'), top=round(float(P[REG == 0][:, 1].max()) * FT, 4)) for k, P in shapes.items()}      # for the beards the players wear
    return pieces, J, poses

def pack_cells():
    im = Image.new('RGBA', (SIZE, SIZE), (188, 188, 188, 255)); nm = Image.new('RGB', (SIZE, SIZE), (128, 128, 255)); sky = np.zeros(SIZE // 8, int); used = 0
    for c in sorted(CELLS, key=lambda c: (-c.h, -c.w)):      # each where it lies lowest on what is already there
        n = -(-c.w // 8); y, x = min((int(sky[i:i + n].max()), i) for i in range(len(sky) - n + 1))
        if y + c.h > SIZE: raise SystemExit('atlas full: %d px of %d' % (sum(c.w * c.h for c in CELLS), SIZE ** 2))
        sky[x:x + n] = y + c.h; c.x, c.y = x * 8, y; used += c.w * c.h; im.paste(c.img, (c.x, c.y))
        if c.normal is not None: nm.paste(c.normal, (c.x, c.y))
    print('atlas: %d cells, %.0f%% used' % (len(CELLS), 100 * used / SIZE ** 2)); return im, nm
def write(pieces, J, poses):
    im, nm = pack_cells(); im.save(OUT + '/color.webp', quality=82, alpha_quality=80, method=6); nm.resize((SIZE // 2,) * 2, Image.LANCZOS).save(OUT + '/normal.webp', quality=80, method=6)
    head = dict(bones=pose.BONES, sexes={}, pieces={}); blob = []; off = 0
    def put(a):
        nonlocal off; b = a.tobytes(); b += b'\0' * (-len(b) % 4); o = off; blob.append(b); off += len(b); return o
    head['faces'] = J['faces']
    for s in 'mf': n = list(poses[s]); head['sexes'][s] = dict(poses=n, at=put(np.stack([poses[s][k] for k in n]).astype('<f4').round(4)), joints={k: [round(float(x), 4) for x in np.atleast_1d(v)] for k, v in J[s].items()})
    total = [0, 0]
    for k, lods in pieces.items():
        head['pieces'][k] = []
        for li, p in enumerate(lods):
            V = p['V'] * FT; q = np.round((V + 8) / 16 * 65535).astype('<u2'); N = np.round(p['N'] * 127).astype('i1'); o = np.argsort(-p['W'], 1)[:, :3]; w = np.take_along_axis(p['W'], o, 1); w /= w.sum(1, keepdims=True); w8 = np.round(w * 255).astype(int); w8[:, 0] = 255 - w8[:, 1] - w8[:, 2]
            R = np.array([c.rect for c in CELLS], float)[p['C']]; XY = np.array([[c.x, c.y, c.w, c.h] for c in CELLS], float)[p['C']]; f = np.clip((p['UV'] - R[:, :2]) / (R[:, 2:] - R[:, :2]), 0, 1); px = XY[:, :2] + np.stack([f[:, 0], 1 - f[:, 1]], 1) * (XY[:, 2:] - 3) + 1.5
            uv = np.stack([px[:, 0] / SIZE, 1 - px[:, 1] / SIZE], 1); total[li] += len(p['T'])
            head['pieces'][k].append(dict(v=len(V), t=len(p['T']), pos=put(q), nrm=put(N), uv=put(np.round(uv * 65535).astype('<u2')), bone=put(o.astype('u1')), wgt=put(w8.astype('u1')), reg=put(p['R'].astype('u1')), ao=put(np.round(p['AO'] * 255).astype('u1')), idx=put(p['T'].astype('<u2'))))
            print('  %-16s level %d: %5d vertices %5d triangles' % (k, li, len(V), len(p['T'])))
    import gzip; h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); d = struct.pack('<4sI', b'WFP1', len(h)) + h + b''.join(blob); open(OUT + '/people.bin', 'wb').write(gzip.compress(d, 9, mtime=0))
    for f in ('people.bin', 'color.webp', 'normal.webp'): print(f, os.path.getsize(OUT + '/' + f) // 1024, 'KB')
FEDORA = cell(detail(picture('outfit_fedora01.jpg'), None, .7, True), 192, 192, normal=picture('outfit_fedora01_normal.jpg'))
if __name__ == '__main__':
    import pickle; keep = os.environ.get('KEEP')      # a file to keep the shaped pieces in, so packing can be run again on its own
    if keep and os.path.exists(keep) and 'pack' in sys.argv: r, CELLS[:] = pickle.load(open(keep, 'rb'))
    else:
        r = build()
        if keep: pickle.dump((r, CELLS), open(keep, 'wb'))
    write(*r)
