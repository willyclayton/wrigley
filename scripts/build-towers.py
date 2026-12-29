"""Build src/data/towers.ts, the high-rises of the far city, from research/osm/towers-osm.json (scripts/towers-extract.py),
the City of Chicago's construction years in research/osm/chicago-footprints.json (scripts/towers-dates.py) and the evidence
in research/catalog/towers.json (dates, colours and massing read from photographs and documents), which wins over both.

Usage: python3 -I scripts/build-towers.py

Coordinates: the same projection as scripts/build-context.mjs (field feet, home plate at the origin), turned onto the
street grid the far city is laid out on (e = q.GE, n = q.GN). Footprints are simplified to about 3 ft.

Massing: OpenStreetMap often draws a 1950s-70s lakefront tower as one outline over its whole lot, garage podium
included, with the tower's storey count. An outline more than 120 ft deep both ways and over 20,000 sq ft is drawn as
a two-storey podium with one slab 75 ft deep down its long axis, an assumption unless towers.json gives the slabs.
"""
import json, math, sys

LAT0, LON0, FT_LAT, FT_LON = 41.9481, -87.6556, 364413, 271620
HOME, TH = (-61, -68), math.radians(6)
GE, GN = (0.9964, -0.0842), (0.0842, 0.9964)
NEAR = dict(e0=-735, e1=742, n0=-592, n1=748)  # the modelled blocks (context.ts NEAR): their buildings come from context.json

def grid(lat, lon):
    x = (lon - LON0) * FT_LON - HOME[0]; y = (lat - LAT0) * FT_LAT - HOME[1]
    u, v = x * math.cos(TH) + y * math.sin(TH), -x * math.sin(TH) + y * math.cos(TH)
    return (u * GE[0] + v * GE[1], u * GN[0] + v * GN[1])

def area(p): return 0.5 * abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))))
def ccw(p): return p if sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) > 0 else p[::-1]

def simplify(p, tol=3.0):
    """Douglas-Peucker on a closed ring."""
    if len(p) <= 4: return p
    def dp(pts):
        if len(pts) < 3: return pts
        (x1, y1), (x2, y2) = pts[0], pts[-1]; L = math.hypot(x2 - x1, y2 - y1) or 1e-9
        d = [abs((y2 - y1) * x - (x2 - x1) * y + x2 * y1 - y2 * x1) / L for x, y in pts[1:-1]]
        i = max(range(len(d)), key=d.__getitem__)
        return dp(pts[:i + 2])[:-1] + dp(pts[i + 1:]) if d[i] > tol else [pts[0], pts[-1]]
    far = max(range(len(p)), key=lambda i: (p[i][0] - p[0][0]) ** 2 + (p[i][1] - p[0][1]) ** 2)
    q = dp(p[:far + 1])[:-1] + dp(p[far:] + [p[0]])[:-1]
    return q if len(q) >= 3 else p

def hull(P):
    P = sorted(set(P))
    cr = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for q in P:
        while len(lo) >= 2 and cr(lo[-2], lo[-1], q) <= 0: lo.pop()
        lo.append(q)
    for q in reversed(P):
        while len(up) >= 2 and cr(up[-2], up[-1], q) <= 0: up.pop()
        up.append(q)
    return lo[:-1] + up[:-1]

def frame(p):
    """Minimum-area rectangle: its angle and extent; returns a mapper from (along long side, along short side) in feet."""
    H, best = hull(p), None
    for i in range(len(H)):
        a, b = H[i], H[(i + 1) % len(H)]; ang = math.atan2(b[1] - a[1], b[0] - a[0]); c, s = math.cos(ang), math.sin(ang)
        us = [x * c + y * s for x, y in H]; vs = [-x * s + y * c for x, y in H]
        A = (max(us) - min(us)) * (max(vs) - min(vs))
        if best is None or A < best[0]: best = (A, c, s, min(us), max(us), min(vs), max(vs))
    _, c, s, u0, u1, v0, v1 = best
    if u1 - u0 >= v1 - v0: L, W, f = u1 - u0, v1 - v0, lambda a, b: (u0 + a, v0 + b)
    else: L, W, f = v1 - v0, u1 - u0, lambda a, b: (u0 + b, v0 + a)
    def to(a, b): u, v = f(a, b); return (u * c - v * s, u * s + v * c)
    return L, W, to

def slab(p, a0, a1, b0, b1):
    """A rectangle in the outline's own frame, as fractions of its long (a) and short (b) sides."""
    L, W, to = frame(p)
    return [to(a0 * L, b0 * W), to(a1 * L, b0 * W), to(a1 * L, b1 * W), to(a0 * L, b1 * W)]

# OpenStreetMap's own colour or material, used when towers.json has nothing better
MATERIAL = {'brick': '#8c5e4a', 'tan brick': '#b39a7c', 'silver brick': '#a8a8a4', 'glass': '#4a5562', 'metal': '#8a9096', 'limestone,brick': '#b8aa92', 'concrete': '#bdbab2'}
def osm_colour(tags):
    c = tags.get('building:colour', '').strip().lower()
    if c and not c.startswith('#') and len(c) == 6 and all(x in '0123456789abcdef' for x in c): c = '#' + c
    if c.startswith('#') and len(c) == 7: return c
    return MATERIAL.get(tags.get('building:material', '').strip().lower())

# Facades by when a tower went up, where no photograph or OpenStreetMap tag gives one (an assumption): brick hotels and
# apartments to the 1930s, pale brick and limestone after the war, white and grey concrete or buff brick in the 1960s-70s,
# tan brick and grey in the 1980s-90s, glass and grey panels since.
ERA = [(1940, ['#b59f82', '#8f5f4c', '#c2ad8d', '#a7826a']), (1960, ['#c4b9a5', '#b9a78a', '#cbc5b8']), (1980, ['#cfcbc2', '#bdbab3', '#b8a184', '#d6d3cc']),
       (2000, ['#b3a58f', '#a9a7a2', '#c0b6a4']), (9999, ['#5b6773', '#8c9298', '#6f7880'])]
def era_colour(year, key):
    pal = next(p for y, p in ERA if year < y); h = sum(ord(c) * (i + 1) for i, c in enumerate(key))
    return pal[h % len(pal)]
CITY = json.load(open('research/osm/chicago-footprints.json'))['buildings']

src = json.load(open('research/osm/towers-osm.json'))['towers']
ev = json.load(open('research/catalog/towers.json'))
EVT = ev['towers']; DEF = ev['default']
rows, skipped = [], 0
for t in src:
    key = t['parent'] or t['id']; e = dict(DEF); tags = {**t.get('ptags', {}), **t['tags']}
    city = CITY.get(tags.get('chicago:building_id', ''), {})
    if city.get('year_built'): e['from'] = city['year_built']
    k = osm_colour(tags)
    if k: e['colour'] = k
    e.update(EVT.get(key, {})); e.update(EVT.get(t['id'], {}))
    if 'colour' not in e: e['colour'] = era_colour(e['from'], key)
    if e.get('skip'): skipped += 1; continue
    p = [grid(a, b) for a, b in t['ring']]
    ce, cn = sum(x for x, y in p) / len(p), sum(y for x, y in p) / len(p)
    if NEAR['e0'] < ce < NEAR['e1'] and NEAR['n0'] < cn < NEAR['n1']: skipped += 1; continue
    p = ccw(simplify(p))
    h, h0 = e.get('h', t['h']), t['h0']
    pieces = []
    L, W, _ = frame(p)
    if not t['parent'] and ('slabs' in e or (W > 120 and area(p) > 20000 and h > 120)):
        slabs = e.get('slabs') or [[0, 1, 0.5 - 37.5 / W, 0.5 + 37.5 / W]]
        pieces.append((p, 0, min(24, h)))
        for a0, a1, b0, b1 in slabs: pieces.append((ccw(slab(p, a0, a1, b0, b1)), 0, h))
    else: pieces.append((p, h0, h))
    for q, y0, y1 in pieces:
        rows.append(dict(name=t['name'], id=t['id'], y0=round(y0), y1=round(y1), frm=e['from'], to=e.get('to'), k=e['colour'], face=e.get('face'), plant=e.get('plant') if y1 > 24 else None, p=[round(v) for xy in q for v in xy]))
    # parts read from photographs, given on the street grid
    for x in EVT.get(t['id'], {}).get('add', []): rows.append(dict(name=t['name'], id=t['id'], y0=x.get('y0', 0), y1=x['y1'], frm=e['from'], to=e.get('to'), k=x.get('colour', e['colour']), face=x.get('face'), plant=None, p=x['p']))
# blocks that OpenStreetMap leaves out, wholly from photographs
for t in ev.get('extra', []):
    for x in t['add']: rows.append(dict(name=t['name'], id=t['id'], y0=x.get('y0', 0), y1=x['y1'], frm=t['from'], to=t.get('to'), k=x['colour'], face=x.get('face'), plant=None, p=x['p']))
rows.sort(key=lambda r: (r['frm'], r['id']))
names = sorted({r['name'] for r in rows if r['name']})
out = ['// Generated by scripts/build-towers.py from research/osm/towers-osm.json (OpenStreetMap, ODbL) and research/catalog/towers.json.',
       '// Do not edit by hand: change the evidence file and run the script again.',
       '/** One block of a high-rise: base and roof height (ft), first and last year standing, facade colour, footprint on the street grid',
       ' *  as e,n pairs (ft, home plate at the origin), counter-clockwise. `n` indexes NAMES. `f`: how it is faced, `r`: colour of the',
       ' *  plant house on the roof, both only where a photograph shows them. */',
       'export interface Tower { n: number; y0: number; y1: number; from: number; to?: number; k: number; f?: number; r?: number; p: number[] }',
       'export const NAMES: string[] = ' + json.dumps(names) + ';',
       'export const TOWERS: Tower[] = [']
for r in rows:
    to = f", to: {r['to']}" if r['to'] else ''
    face = (f", f: {r['face']}" if r['face'] is not None else '') + (f", r: 0x{int(r['plant'].lstrip('#'), 16):06x}" if r['plant'] else '')
    out.append(f"  {{ n: {names.index(r['name']) if r['name'] else -1}, y0: {r['y0']}, y1: {r['y1']}, from: {r['frm']}{to}, k: 0x{int(r['k'].lstrip('#'), 16):06x}{face}, p: [{','.join(map(str, r['p']))}] }},")
out.append('];')
open('src/data/towers.ts', 'w').write('\n'.join(out) + '\n')
print(len(rows), 'blocks from', len(src) - skipped, 'towers;', skipped, 'skipped')
