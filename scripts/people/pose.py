"""A 19-bone skeleton cut down from MakeHuman's, and the poses the crowd takes: seated ways, standing, a walk. All in feet,
x to the figure's left, y up, z the way it faces. Seated figures have the seat at y = 0 and the floor 1.3 ft below."""
import numpy as np
import mh
FT = 0.328084 / 1.0  # a decimetre in feet
BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'clavL', 'clavR', 'uarmL', 'uarmR', 'farmL', 'farmR', 'handL', 'handR', 'thighL', 'thighR', 'shinL', 'shinR', 'footL', 'footR']
ID = {b: i for i, b in enumerate(BONES)}
HEADJ = dict(spine='spine04', chest='spine02', neck='neck01', head='head', clav='clavicle', uarm='upperarm01', farm='lowerarm01', hand='wrist', thigh='upperleg01', shin='lowerleg01', foot='foot')

def owner(name):
    """Which of the 19 bones a MakeHuman bone's weight goes to."""
    b, s = (name[:-2], name[-1]) if name[-2:] in ('.L', '.R') else (name, '')
    if b in ('root', 'pelvis', 'spine05'): return 'hips'
    if b in ('spine04', 'spine03'): return 'spine'
    if b in ('spine02', 'spine01', 'breast'): return 'chest'
    if b.startswith('neck'): return 'neck'
    for k, v in (('clavicle', 'clav'), ('shoulder', 'clav'), ('upperarm', 'uarm'), ('lowerarm', 'farm'), ('wrist', 'hand'), ('metacarpal', 'hand'), ('finger', 'hand'), ('upperleg', 'thigh'), ('lowerleg', 'shin'), ('foot', 'foot'), ('toe', 'foot')):
        if b.startswith(k): return v + s
    return 'head'
def base_weights():
    B = mh.BASE; n = 19158; W = np.zeros((n, 19)); names = [ID[owner(b['name'])] for b in mh.BASE_M['bones']]
    v = np.repeat(np.arange(n), np.diff(B['wOff'].astype(int))); np.add.at(W, (v, np.array(names)[B['wBone']]), B['wVal'])
    s = W.sum(1, keepdims=True); s[s == 0] = 1; return W / s

def joints(P):
    J = {k: P[np.array(v)].mean(0) for k, v in mh.BASE_M['joints'].items()}; out = {}
    for b in BONES[1:]:
        s = b[-1] if b[-1] in 'LR' else ''; out[b] = J[HEADJ[b[:-1] if s else b] + ('.' + s if s else '') + '____head']
    out['hips'] = (out['thighL'] + out['thighR']) / 2
    for s in 'LR':
        out['f' + s] = J['finger3-1.%s____head' % s]; out['i' + s] = J['finger2-1.%s____head' % s]; out['p' + s] = J['finger5-1.%s____head' % s]
    return {k: v * FT for k, v in out.items()}

u = lambda v: np.asarray(v, float) / (np.linalg.norm(v) + 1e-12)
def euler(pitch=0, yaw=0, roll=0):
    p, y, r = np.radians([pitch, yaw, roll]); c, s = np.cos, np.sin
    X = np.array([[1, 0, 0], [0, c(p), -s(p)], [0, s(p), c(p)]]); Y = np.array([[c(y), 0, s(y)], [0, 1, 0], [-s(y), 0, c(y)]]); Z = np.array([[c(r), -s(r), 0], [s(r), c(r), 0], [0, 0, 1]])
    return Y @ X @ Z
def frame(d, h):
    d = u(d); h = u(np.asarray(h) - d * np.dot(h, d)); return np.stack([d, h, np.cross(d, h)], 1)
def turn(d0, h0, d1, h1): return frame(d1, h1) @ frame(d0, h0).T
def reach(a, t, l1, l2, pole):
    """Where the elbow or knee goes, for a limb from a toward t bending toward the pole."""
    d = t - a; D = np.clip(np.linalg.norm(d), abs(l1 - l2) + .01, (l1 + l2) * .9985); d = u(d); x = (l1 * l1 - l2 * l2 + D * D) / (2 * D)
    p = u(np.asarray(pole, float) - d * np.dot(pole, d)); return a + d * x + p * np.sqrt(max(0, l1 * l1 - x * x)), a + d * D

def solve(J, hips, spine=(0,), chest=(0,), neck=(0,), head=(0,), L=None, R=None, legL=None, legR=None, clavL=(0, 0, 0), clavR=(0, 0, 0)):
    """hips: (position, pitch, yaw, roll); trunk parts: (pitch, yaw, roll) as they end up, not relative; L, R: wrist position,
    elbow pole, finger direction, palm direction; legs: ankle position, knee pole, foot pitch, toe yaw. A 3-by-4 matrix per bone."""
    Rm, P = {}, {}
    Rm['hips'] = euler(*hips[1:]); P['hips'] = np.array(hips[0], float)
    for b, par, e in (('spine', 'hips', spine), ('chest', 'spine', chest), ('neck', 'chest', neck), ('head', 'neck', head)):
        Rm[b] = euler(*e); P[b] = P[par] + Rm[par] @ (J[b] - J[par])
    for s, arm, cl in (('L', L, clavL), ('R', R, clavR)):
        c, a, f, h = 'clav' + s, 'uarm' + s, 'farm' + s, 'hand' + s
        Rm[c] = Rm['chest'] @ euler(*cl); P[c] = P['chest'] + Rm['chest'] @ (J[c] - J['chest']); P[a] = P[c] + Rm[c] @ (J[a] - J[c])
        wr, pole, fd, pn = arm; l1, l2 = np.linalg.norm(J[f] - J[a]), np.linalg.norm(J[h] - J[f])
        P[f], P[h] = reach(P[a], np.array(wr, float), l1, l2, pole)
        n0 = np.cross(J[f] - J[a], J[h] - J[f]); n1 = np.cross(P[f] - P[a], P[h] - P[f])
        Rm[a] = turn(J[f] - J[a], n0, P[f] - P[a], n1)
        # the palm turns with the forearm: half the twist is taken by it
        fa = turn(J[h] - J[f], n0, P[h] - P[f], n1); f0 = J['f' + s] - J[h]; across = J['i' + s] - J['p' + s]; q0 = np.cross(f0, across) * (1 if s == 'L' else -1)
        Rm[h] = turn(f0, q0, fd, pn)
        ax = u(P[h] - P[f]); rel = Rm[h] @ fa.T; w = np.array([rel[2, 1] - rel[1, 2], rel[0, 2] - rel[2, 0], rel[1, 0] - rel[0, 1]]) / 2
        tw = np.arctan2(np.dot(w, ax), (np.trace(rel) - 1) / 2 * .5 + .5); k = np.clip(tw, -1.4, 1.4) * .5
        K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); Rm[f] = (np.eye(3) + np.sin(k) * K + (1 - np.cos(k)) * K @ K) @ fa
    for s, leg in (('L', legL), ('R', legR)):
        t, k, f = 'thigh' + s, 'shin' + s, 'foot' + s; an, pole, fp, fy = leg
        P[t] = P['hips'] + Rm['hips'] @ (J[t] - J['hips']); l1, l2 = np.linalg.norm(J[k] - J[t]), np.linalg.norm(J[f] - J[k])
        P[k], P[f] = reach(P[t], np.array(an, float), l1, l2, pole); h = np.cross(pole, u(P[f] - P[t]))
        Rm[t] = turn(J[k] - J[t], (1, 0, 0), P[k] - P[t], h); Rm[k] = turn(J[f] - J[k], (1, 0, 0), P[f] - P[k], h); Rm[f] = euler(fp, fy)
    M = np.zeros((19, 3, 4))
    for b, i in ID.items(): M[i, :, :3] = Rm[b]; M[i, :, 3] = P[b] - Rm[b] @ J[b]
    return M

def poses(J, female):
    """name -> matrices. Thigh and shin lengths differ between the sexes, so targets are set against the joints."""
    hx = J['thighL'][0]; H = .31 if female else .33; k = 1. if not female else .92   # hip joints above the seat
    out = {}; sit = -1.32; ank = J['footL'][1] - J['floor']; fz = 1.5 * k
    legs = lambda dxL=.42, dxR=.42, zL=0., zR=0., out_=.12: dict(legL=((dxL * k, sit + ank, fz + zL), (out_, .8, .6), 0, 6), legR=((-dxR * k, sit + ank, fz + zR), (-out_, .8, .6), 0, -6))
    hip = lambda p=-14, y=0, r=0, z=0: ((0, H, z), p, y, r)
    flat = lambda s, x, y, z, px=.35: ((s * x * k, y, z * k), (s * .9, -.25, -px), (-s * .35, -.25, .9), (0, -1, -.15))     # a hand laid on the thigh
    out['lap'] = solve(J, hip(-16), (-9, 0), (-4, 0), (4, 0), (2, 0), flat(1, .42, .82, .98), flat(-1, .42, .82, .98), **legs())
    out['lap2'] = solve(J, hip(-13, 4, 1), (-7, 3, 1), (1, 2, 1), (8, -2), (5, -4), ((.1 * k, .78, .84 * k), (.95, -.3, -.2), (-.75, -.3, .55), (-.2, -.75, -.6)), ((-.1 * k, .80, .78 * k), (-.95, -.3, -.2), (.7, -.35, .6), (.2, -.75, -.6)), **legs(.46, .38, -.15, .1))
    out['drink'] = solve(J, hip(-15, -3), (-8, -3), (-4, -3), (3, -2), (1, 0), flat(1, .44, .82, .95), ((-.36 * k, 1.12, .98 * k), (-.8, -.7, -.1), (.12, .25, .95), (1, .05, -.05)), **legs(.44, .46, .08, -.1))
    out['sip'] = solve(J, hip(-15, -3), (-9, -3), (-7, -3), (-6, 0), (-8, 2), flat(1, .44, .82, .95), ((-.2 * k, 1.86 * (.95 if female else 1), .74 * k), (-.9, -.45, .2), (.6, .35, .6), (.7, -.1, -.6)), **legs(.44, .46, .08, -.1))
    out['crossed'] = solve(J, hip(-18), (-11, 0), (-6, 0), (5, 0), (3, 0), ((-.24 * k, 1.28 * k, .52), (.9, -.75, .25), (-.85, .3, -.2), (-.1, -.3, -1)), ((.2 * k, 1.12 * k, .60), (-.9, -.75, .25), (.9, .15, -.3), (0, -.2, -1)), **legs(.5, .5, .2, .2, .2))
    out['lean'] = solve(J, hip(16, 0, 0, -.12), (26, 0), (33, 0), (16, 0), (2, 0), ((.12, .92, 1.62 * k), (.9, -.6, -.2), (-.55, -.45, .7), (-.75, -.6, 0)), ((-.12, .95, 1.56 * k), (-.9, -.6, -.2), (.55, -.5, .65), (.75, -.6, 0)), **legs(.56, .56, -.12, -.05, .3))
    out['chin'] = solve(J, hip(10, 0, 0, -.1), (19, -4, 0), (25, -6, 0), (10, -4), (4, -6), ((.36, .62, 1.12 * k), (.9, -.2, -.35), (-.6, -.3, .75), (-.1, -1, -.2)), ((-.14, 1.62 * (.95 if female else 1), 1.2 * k), (-.7, -.9, .1), (.45, .75, -.35), (.35, .1, -.95)), **legs(.5, .56, .05, -.2, .3))
    out['legover'] = solve(J, hip(-17, 0, -2), (-11, 3, -1), (-6, 4), (3, 2), (1, 0), ((.12, .98, .86 * k), (.95, -.3, -.2), (-.8, -.2, .45), (0, -.9, -.4)), flat(-1, .3, 1.0, .9),
                          legL=((.32 * k, sit + ank, fz), (.05, .8, .6), 0, 4), legR=((.42 * k, -.38, 1.95 * k), (-.12, .9, .45), 28, 8))
    out['clap'] = solve(J, hip(-6), (-2, 0), (4, 0), (0, 0), (-4, 0), ((.07, 1.42 * k, .98), (.9, -.7, 0), (-.25, .62, .7), (-1, 0, 0)), ((-.07, 1.42 * k, .98), (-.9, -.7, 0), (.25, .62, .7), (1, 0, 0)), **legs())
    out['clap2'] = solve(J, hip(-6), (-2, 0), (3, 0), (0, 0), (-4, 0), ((.36, 1.40 * k, .94), (.9, -.7, 0), (.1, .65, .72), (-1, 0, .1)), ((-.36, 1.40 * k, .94), (-.9, -.7, 0), (-.1, .65, .72), (1, 0, .1)), **legs())
    # standing: the floor at y = -2.93, as the figures before these had it, so every place people are put still fits
    fl = -2.965; hh = fl + (J['hips'][1] - J['floor']); side = lambda s, y=0, z=0.: ((s * (.86 if not female else .78), hh - .28 + y, .12 + z), (s * .35, -.1, -1), (-s * .06, -1, .22), (-s * 1, 0, -.15))
    st = lambda aL, aR, h=0., wl=0.: dict(legL=((aL * k, fl + ank, .02 + wl), (.1, 0, 1), 0, 8), legR=((-aR * k, fl + ank, -.02 - wl), (-.1, 0, 1), 0, -8))
    up = lambda p=0, y=0, r=0, x=0.: ((x, hh - .03, 0), p, y, r)
    out['stand'] = solve(J, up(2, 0, 1.5, .05), (0, 0, 0), (-2, 0, 0), (4, 0), (1, 0), side(1), side(-1, .02, .03), **st(.40, .36))
    out['pockets'] = solve(J, up(2, 3, -2, -.05), (0, 2, 0), (-1, 1, 1), (5, 0), (3, -3), ((.62 * k, hh + .14, .2), (1, -.1, -.8), (-.25, -.9, .35), (-.9, 0, -.35)), ((-.62 * k, hh + .14, .2), (-1, -.1, -.8), (.25, -.9, .35), (.9, 0, -.35)), **st(.36, .44, 0, .05))
    out['standDrink'] = solve(J, up(2, 0, 2, .06), (0, -2, 0), (-2, -3, 0), (3, 0), (1, 0), side(1), ((-.42 * k, hh + 1.0 * k, .86 * k), (-.7, -.8, -.3), (.1, .25, .95), (1, .05, -.05)), **st(.38, .44))
    out['foldarms'] = solve(J, up(1, 0, -1, -.04), (-2, 0, 0), (-4, 0, 0), (4, 0), (2, 0), ((-.24 * k, hh + .92 * k, .50), (.9, -.75, .25), (-.85, .3, -.2), (-.1, -.3, -1)), ((.2 * k, hh + .78 * k, .58), (-.9, -.75, .25), (.9, .15, -.3), (0, -.2, -1)), **st(.42, .4))
    out['cheer'] = solve(J, up(-2), (-4, 0, 0), (-8, 0, 0), (-8, 0), (-8, 0), ((.80 * k, hh + 2.72 * k, .32), (.8, -.2, .5), (.12, 1, .08), (-.4, 0, 1)), ((-.76 * k, hh + 2.64 * k, .38), (-.8, -.2, .5), (-.12, 1, .1), (.4, 0, 1)), clavL=(0, 0, 16), clavR=(0, 0, -16), **st(.46, .46))
    out['cheer1'] = solve(J, up(0, 4), (-2, 6, 0), (-5, 9, 0), (-6, 4), (-6, 2), ((.52 * k, hh + 1.1, .72), (.8, -.6, -.2), (-.3, .6, .7), (-1, .1, 0)), ((-.62 * k, hh + 2.78 * k, .42), (-.8, -.2, .4), (.05, 1, .1), (.6, 0, 1)), clavR=(0, 0, -18), **st(.44, .48))
    out['applaud'] = solve(J, up(1), (0, 0), (2, 0), (0, 0), (-3, 0), ((.07, hh + 1.12 * k, .98), (.9, -.7, 0), (-.25, .62, .7), (-1, 0, 0)), ((-.07, hh + 1.12 * k, .98), (-.9, -.7, 0), (.25, .62, .7), (1, 0, 0)), **st(.42, .42))
    # a flag held up by its two top corners, arms spread: high, and a little lower
    for name, x, y, z in (('hold', 1.30, 2.90, .42), ('hold1', 1.38, 2.56, .56)):
        out[name] = solve(J, up(-1), (-2, 0, 0), (-4, 0, 0), (-5, 0), (-5, 0), ((x * k, hh + y * k, z), (.9, -.35, .2), (.25, 1, .10), (-.35, 0, 1)), ((-x * k, hh + y * k, z), (-.9, -.35, .2), (-.25, 1, .10), (.35, 0, 1)), clavL=(0, 0, 15), clavR=(0, 0, -15), **st(.46, .46))
    # the walk: a stride of 4.1 ft, as the walkers' pace has it (seating.ts strollers), the feet planted for 60% of it
    N = 16; half = 4.1 * .60 / 2
    for i in range(N):
        t = i / N; Lg = {}
        for s, sg, ph in (('L', 1, t), ('R', -1, (t + .5) % 1)):
            if ph < .6:
                q = ph / .6; z = half * (1 - 2 * q); lift = 0; pitch = -18 * max(0, 1 - q / .16) + 38 * max(0, (q - .62) / .38) ** 1.4
            else:
                q = (ph - .6) / .4; e = q * q * (3 - 2 * q); z = -half + 2 * half * e; lift = .26 * np.sin(np.pi * q) ** 1.1 * (1 - .35 * q); pitch = 38 * (1 - q) ** 1.6 + 14 * np.sin(np.pi * q) * (1 - q) - 18 * q ** 2
            # the ankle rises as the heel does: the foot rolls on the ball, .42 ft ahead of the ankle, or on the heel behind it
            r = np.radians(pitch); up_ = (.44 * np.sin(r) + ank * (np.cos(r) - 1)) if pitch > 0 else .16 * np.sin(-r); zz = (.44 * (1 - np.cos(r)) + ank * np.sin(r) * .5) if pitch > 0 else -ank * np.sin(-r) * .6
            Lg[s] = ((sg * .23 * k, fl + ank + lift + up_, z + zz), (sg * .10, 0, 1), pitch, sg * 6)
        c, s2 = np.cos(2 * np.pi * t), np.sin(2 * np.pi * t); bob = -.055 * np.cos(4 * np.pi * t) - .085
        arm = lambda sg, a: ((sg * (.74 - .05 * abs(a)) * k, hh - .16 + .16 * a * a + .1 * max(a, 0), .16 + .62 * a), (sg * .35, -.2, -1), (-sg * .1, -1 + .25 * max(a, 0), .3 + .5 * a), (-sg * 1, 0, -.1))
        out['walk%02d' % i] = solve(J, ((-.05 * s2, hh + bob, 0), 3, -6 * c, 2.2 * s2), (4, 0, 0), (3, 7 * c, 0), (5, 0, 0), (1, 0, 0), arm(1, -c), arm(-1, c), legL=Lg['L'], legR=Lg['R'])
    return out
