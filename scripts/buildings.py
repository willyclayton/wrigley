# Print OSM buildings from public/data/context.json in grid feet (e east, n north of home plate's street grid).
# Usage: python3 -I scripts/buildings.py public/data/context.json <id> [<id> ...]
#        python3 -I scripts/buildings.py public/data/context.json --box e0 e1 n0 n1   (centroid inside the box)
import json, sys
d = json.load(open(sys.argv[1]))
GE = (0.9964, -0.0842); GN = (0.0842, 0.9964)
def tg(q): return (q[0] * GE[0] + q[1] * GE[1], q[0] * GN[0] + q[1] * GN[1])
args = sys.argv[2:]
box = [float(x) for x in args[1:5]] if args and args[0] == '--box' else None
want = set() if box else {int(x) for x in args}
for b in d['buildings']:
    g = [tg(q) for q in b['p']]; e = [x for x, _ in g]; n = [y for _, y in g]
    ce, cn = sum(e) / len(e), sum(n) / len(n)
    if (box and box[0] < ce < box[1] and box[2] < cn < box[3]) or b['id'] in want:
        print(b['id'], b.get('name'), b['levels'], 'e %.0f..%.0f n %.0f..%.0f' % (min(e), max(e), min(n), max(n)), 'c', round(ce), round(cn))
