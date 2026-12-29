#!/usr/bin/env python3
"""The low city round the modelled blocks, as it stands: public/data/city.json, read by src/scene/far.ts.

Usage: python3 scripts/build-city.py <dir>   with these four files in <dir>:
  a.json    City of Chicago "Building Footprints" (data.cityofchicago.org, syp8-uezg): within_circle(the_geom,41.9481,-87.6556,1900),
            select the_geom,bldg_id,bldg_statu,stories,year_built,shape_area,non_standa. Drawn from the 1998 aerials, kept up to 2015.
  st.json   City of Chicago "Street Center Lines" (pr57-gg9e): within 2300 m, select the_geom,class,street_nam,street_typ,status
  osm.json  Overpass, bbox 41.929,-87.681,41.967,-87.630: highway=service, landuse, leisure, amenity=parking, natural=tree; out geom
Coordinates are whole feet on the street grid (east, north of home plate), as in far.ts and build-towers.py.

Output: b: buildings, flat ints: storeys, year built (0 not recorded), kind, front edge (-1 none), corner count, first corner e,n, then steps.
          kind 0 house or flats, 1 garage or shed, 2 shops on the street, 3 anything large, 4 a rectangle that may take a gable
        s: streets and alleys, [half-width, e,n, ...] (half-width 8 = alley); g: ground, [kind, e,n, ...] (0 cemetery, 1 park, 2 parking);
        t: mapped trees, flat e,n; l: the 'L', [e,n, ...]
"""
import json, math, sys, re
from shapely.geometry import Polygon, LineString, Point, box
from shapely.strtree import STRtree

DIR = sys.argv[1]; R = 5900
LAT0, LON0, FT_LAT, FT_LON = 41.9481, -87.6556, 364413, 271620
HOME, TH = (-61, -68), math.radians(6)
GE, GN = (0.9964, -0.0842), (0.0842, 0.9964)
NEAR = box(-735, -592, 742, 748)  # context.ts: the modelled blocks

def fld(u, v): return (u * GE[0] + v * GE[1], u * GN[0] + v * GN[1])
def grid(lon, lat):
    x = (lon - LON0) * FT_LON - HOME[0]; y = (lat - LAT0) * FT_LAT - HOME[1]
    return fld(x * math.cos(TH) + y * math.sin(TH), -x * math.sin(TH) + y * math.cos(TH))
def load(n): return json.load(open(DIR + '/' + n))
def r2(p): return math.hypot(p[0] - 150, p[1] - 150)

# streets
streets, lines = [], []
W = {'1': 34, '2': 30, '3': 24, '4': 16, '9': 14, 'E': 10}  # half the roadway, feet, by the city's class (1 expressway or drive, 2 arterial, 3 collector, 4 street)
for s in load('st.json'):
    g = s['the_geom']; L = g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]
    for l in L:
        q = [grid(*c) for c in l]
        if min(map(r2, q)) > R + 500: continue
        w = W.get(s.get('class'), 16); ls = LineString(q).simplify(2)
        streets.append([w] + [round(c) for p in ls.coords for c in p]); lines.append((ls, w))
osm = load('osm.json')['elements']; ground, trees = [], []
for e in osm:
    t = e.get('tags', {})
    if e['type'] == 'node':
        p = grid(e['lon'], e['lat'])
        if r2(p) < R and not NEAR.contains(Point(p)): trees += [round(p[0]), round(p[1])]
        continue
    if e['type'] != 'way': continue
    q = [grid(p['lon'], p['lat']) for p in e['geometry']]
    if min(map(r2, q)) > R: continue
    if t.get('service') == 'alley':
        streets.append([8] + [round(c) for p in LineString(q).simplify(2).coords for c in p]); continue
    k = 0 if t.get('landuse') == 'cemetery' else 1 if t.get('leisure') in ('park', 'pitch', 'garden', 'nature_reserve') or t.get('landuse') in ('recreation_ground', 'grass', 'forest') else 2 if t.get('amenity') == 'parking' else -1
    if k < 0 or len(q) < 4 or t.get('name') == 'Gallagher Way': continue
    P = Polygon(q)
    if P.area < 2500 or NEAR.contains(P.centroid): continue
    ground.append([k] + [round(c) for p in list(P.simplify(4).exterior.coords)[:-1] for c in p])

# what is already modelled: the near blocks and the high-rises
ctx = json.load(open('public/data/context.json'))
def rings(o):
    """Every footprint in context.json, whatever list it is in."""
    if isinstance(o, dict):
        for v in o.values(): yield from rings(v)
    elif isinstance(o, list):
        if len(o) > 2 and all(isinstance(p, list) and len(p) == 2 and all(isinstance(c, (int, float)) for c in p) for p in o): yield o
        else:
            for v in o: yield from rings(v)
near = [Polygon([fld(*p) for p in r]).buffer(0) for r in rings(ctx.get('buildings', ctx))]
near = [p.intersection(NEAR) for p in near if 200 < p.area < 200000]; near = [p for p in near if p.area > 200]  # context.ts draws them only inside its blocks
tow = [Polygon(list(zip(*[iter(map(float, m.split(',')))] * 2))).buffer(0) for m in re.findall(r'p: \[(.*?)\]', open('src/data/towers.ts').read())]
known = near + tow; KT = STRtree(known); ST = STRtree([l for l, _ in lines]); IDX = {id(l): i for i, (l, _) in enumerate(lines)}

def street(p, reach=260):
    best = (1e9, 16)
    for l in ST.query(p.buffer(reach)):
        l = l if hasattr(l, 'distance') else lines[l][0]
        d = l.distance(p)
        if d < best[0]: best = (d, next(w for k, w in lines if k is l), l)
    return best

rows, n = [], dict(all=0, near=0, garage=0)
for d in load('a.json'):
    if d.get('bldg_statu') != 'ACTIVE': continue
    for part in d['the_geom']['coordinates']:
        P = Polygon([grid(*c) for c in part[0]]).buffer(0)
        if P.is_empty or P.geom_type != 'Polygon' or P.area < 140: continue
        c = P.centroid; n['all'] += 1
        if r2((c.x, c.y)) > R: continue
        if P.intersects(NEAR):  # one that crosses the line is drawn inside by context.ts, and outside from here
            P = P.difference(NEAR)
            if P.is_empty or P.geom_type != 'Polygon' or P.area < 260: n['near'] += 1; continue
            c = P.centroid
        hit = [(k if hasattr(k, 'area') else known[k]) for k in KT.query(P)]
        if sum(P.intersection(k).area for k in hit) > 0.2 * P.area: n['near'] += 1; continue
        st, yr = int(d.get('stories') or 0), int(d.get('year_built') or 0); far = street(c); mr = P.minimum_rotated_rectangle
        side = sorted(math.dist(a, b) for a, b in zip(mr.exterior.coords[:2], mr.exterior.coords[1:3])); full = P.area / max(mr.area, 1)
        garage = st == 0 and yr == 0 and (P.area < 700 or (P.area < 1500 and far[0] > 95)) or d.get('non_standa') == 'RSGARAGE'
        if garage: kind, st = 1, 1; n['garage'] += 1
        elif P.area > 9000: kind = 3
        else: kind = 2 if far[1] >= 24 and far[0] - far[1] < 62 else 0
        if not st: st = 1 if P.area > 25000 else 2
        if kind == 0 and (st <= 2 or st == 3 and 0 < yr < 1900) and full > 0.8 and side[0] < 27 and side[1] < 75: kind = 4
        q = mr if kind in (1, 4) else P.simplify(1.8 if r2((c.x, c.y)) < 2700 else 3.2)
        if q.geom_type != 'Polygon' or len(q.exterior.coords) < 4: q = mr
        p = list(q.exterior.coords)[:-1]
        if not q.exterior.is_ccw: p = p[::-1]
        p = [(round(x), round(y)) for x, y in p]; p = [a for i, a in enumerate(p) if a != p[i - 1]]
        if len(p) < 3: continue
        # the front: the wall that looks squarely at the nearest street
        front, best = -1, 1e9
        if kind != 1:
            for i, a in enumerate(p):
                b = p[(i + 1) % len(p)]; L = math.dist(a, b)
                if L < 8: continue
                m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); o = ((b[1] - a[1]) / L, -(b[0] - a[0]) / L); s = street(Point(m))
                if s[0] > 250: continue
                x = s[2].interpolate(s[2].project(Point(m))); g = ((x.x - m[0]) * o[0] + (x.y - m[1]) * o[1]) / max(s[0], 1)
                sc = s[0] - min(L, 25) * 0.6
                if g > 0.8 and sc < best: best, front = sc, i
        rows.append((r2((c.x, c.y)), [min(st, 60), yr, kind, front, len(p), p[0][0], p[0][1]] + [v for i in range(1, len(p)) for v in (p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])]))
rows.sort(key=lambda r: r[0])  # nearest first, so a phone can stop early

EL = [[590, -6200, 590, -4400, 592, -3700, 592, -2780, 606, -2500, 604, -1500, 604, -1000, 600, 0, 600, 800, 602, 1200, 614, 1700, 628, 1919, 612, 2050, 575, 2110, 500, 2160, 400, 2188, 0, 2160, -105, 2195, -170, 2250, -213, 2330, -222, 2460, -220, 4900, -240, 5150, -300, 5500, -420, 6050],
      [604, -1900, 560, -1735, 430, -1560, 250, -1460, 0, -1445, -6000, -1445]]  # the North Side main line (1900) and the Ravenswood branch (1907), from OpenStreetMap's tracks
out = dict(b=[v for _, r in rows for v in r], s=streets, g=ground, t=trees, l=EL)
json.dump(out, open('public/data/city.json', 'w'), separators=(',', ':'))
import collections, gzip
raw = open('public/data/city.json', 'rb').read()
print(n, 'kept', len(rows), 'kinds', collections.Counter(r[2] for _, r in rows), 'no front', sum(r[3] < 0 and r[2] != 1 for _, r in rows), 'corners', sum(r[4] for _, r in rows), 'near polys', len(near), 'towers', len(tow))
print('streets', len(streets), 'ground', len(ground), 'trees', len(trees) // 2, 'bytes', len(raw), 'gz', len(gzip.compress(raw)))
