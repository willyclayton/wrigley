"""Extract the high-rises round the park from OpenStreetMap data into research/osm/towers-osm.json.

Usage: python3 -I scripts/towers-extract.py <overpass.json> <tile.json> [<tile.json> ...]

Inputs (both from OpenStreetMap, ODbL):
  overpass.json  Overpass output (`out body geom`) of building ways with building:levels >= 10 or a height, in the box
                 41.915..41.985 N, 87.665..87.620 W (Diversey to Bryn Mawr, the lake to Clark).
  tile.json      api.openstreetmap.org/api/0.6/map.json tiles. Inside a tile, a building drawn as building:part ways
                 (a low outline with tall parts, as the 2024-25 3D mapping of Lakeview and Uptown does) is taken
                 part by part; the Overpass list alone misses those towers (Lake Park Plaza, Eight Eleven Uptown).

Heights: the height tag (metres unless it says ft), else building:levels x 9.6 ft + 12 (Park Place Tower: 56 levels,
530 ft by its height tag). Anything under 85 ft is left to the generic far city.
"""
import json, sys

def num(s):
    try: return float(str(s).split()[0].replace(',', '.'))
    except Exception: return None

def height(t):
    h, L = num(t.get('height')), num(t.get('building:levels'))
    if h and h > 0: return h * (1 if 'ft' in str(t.get('height')) else 3.2808)
    return L * 9.6 + 12 if L else 0

def base(t):
    h, m = num(t.get('min_height')), num(t.get('building:min_level'))
    return h * 3.2808 if h else (m * 9.6 + 12 if m else 0)

def inside(pt, poly):
    x, y = pt; c = False
    for i in range(len(poly)):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % len(poly)]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c

def cen(p): return (sum(a for a, b in p) / len(p), sum(b for a, b in p) / len(p))
def name(t): return t.get('name') or (t.get('addr:housenumber', '') + ' ' + t.get('addr:street', '')).strip()
KEEP = ('name', 'addr:housenumber', 'addr:street', 'building', 'building:part', 'building:levels', 'height', 'min_height',
        'building:min_level', 'building:colour', 'building:material', 'building:facade:material', 'roof:colour', 'start_date',
        'wikipedia', 'chicago:building_id')

overpass = json.load(open(sys.argv[1]))['elements']
nodes, ways, bounds = {}, {}, []
for f in sys.argv[2:]:
    d = json.load(open(f))
    if 'bounds' in d: b = d['bounds']; bounds.append((b['minlat'], b['maxlat'], b['minlon'], b['maxlon']))
    for e in d['elements']:
        if e['type'] == 'node': nodes[e['id']] = (e['lat'], e['lon'])
        elif e['type'] == 'way' and ('building' in e.get('tags', {}) or 'building:part' in e.get('tags', {})): ways[e['id']] = e
covered = lambda la, lo: any(b[0] <= la <= b[1] and b[2] <= lo <= b[3] for b in bounds)
ring = lambda w: [nodes[n] for n in w['nodes']][:-1]
ways = {i: w for i, w in ways.items() if all(n in nodes for n in w['nodes'])}
outlines = [w for w in ways.values() if 'building' in w['tags']]
parts = [(w, ring(w)) for w in ways.values() if 'building:part' in w['tags'] and 'building' not in w['tags']]
out = []
def add(w, r, parent=None, ptags=None):
    t = w['tags']; tags = {k: v for k, v in t.items() if k in KEEP}
    pt = {k: v for k, v in (ptags or {}).items() if k in KEEP}
    out.append({'id': 'w%d' % w['id'], 'parent': parent, 'name': name(ptags or t), 'h': round(height(t)), 'h0': round(base(t)),
                'ring': [[round(a, 7), round(b, 7)] for a, b in r], 'tags': tags, 'ptags': pt})
for w in outlines:
    r = ring(w); mine = [(p, pr) for p, pr in parts if inside(cen(pr), r)]
    if any(height(p['tags']) >= 85 for p, pr in mine):
        for p, pr in mine:
            if height(p['tags']) >= 30: add(p, pr, 'w%d' % w['id'], w['tags'])
    elif height(w['tags']) >= 85: add(w, r)
seen = {o['id'] for o in out} | {o['parent'] for o in out if o['parent']}
for e in overpass:
    if e['type'] != 'way' or 'w%d' % e['id'] in seen: continue
    r = [(g['lat'], g['lon']) for g in e['geometry']][:-1]; la, lo = cen(r)
    if covered(la, lo) or height(e.get('tags', {})) < 85: continue
    add({'id': e['id'], 'tags': e.get('tags', {})}, r)
json.dump({'note': 'High-rises round Wrigley Field from OpenStreetMap (ODbL), by scripts/towers-extract.py. Rings are [lat, lon]; heights in feet.',
           'tiles': [list(b) for b in bounds], 'towers': out}, open('research/osm/towers-osm.json', 'w'), separators=(',', ':'))
print(len(out), 'towers or parts')
