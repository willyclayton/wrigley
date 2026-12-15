// Converts an OpenStreetMap extract of the Wrigley block into field coordinates
// (origin = home plate, +u = right-field line, +v = left-field line, feet).
// Usage: node scripts/build-context.mjs <osm-map.json>  (from api.openstreetmap.org/api/0.6/map.json?bbox=-87.6595,41.9455,-87.6525,41.9505)
import fs from 'fs';
const src = process.argv[2];
const d = JSON.parse(fs.readFileSync(src));
const nodes = new Map(); for (const e of d.elements) if (e.type === 'node') nodes.set(e.id, e);
const ways = d.elements.filter(e => e.type === 'way');
const LAT0 = 41.9481, LON0 = -87.6556, FT_LAT = 364413, FT_LON = 271620;
const HOME = [-61, -68], TH = 6 * Math.PI / 180; // home plate + rotation of the foul lines vs. the street grid
const F = n => {
  const x = (n.lon - LON0) * FT_LON - HOME[0], y = (n.lat - LAT0) * FT_LAT - HOME[1];
  return [+(x * Math.cos(TH) + y * Math.sin(TH)).toFixed(1), +(-x * Math.sin(TH) + y * Math.cos(TH)).toFixed(1)];
};
const pts = w => w.nodes.map(id => F(nodes.get(id)));
const cen = p => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]);
const inPark = c => c[0] > -235 && c[0] < 425 && c[1] > -262 && c[1] < 405;
const R = 1150;
const buildings = [], roads = [], rails = [], rooftops = [];
for (const w of ways) {
  const t = w.tags || {}; const p = pts(w); const c = cen(p);
  if (Math.hypot(c[0], c[1]) > R && !t.highway && !t.railway) continue;
  if ((t.building || t['building:part']) && p.length >= 4) {
    if (t.building === 'roof') continue;
    const keep = /Caretaker|DraftKings/.test(t.name || '');
    if (inPark(c) && !keep) continue;
    if (t['building:part'] === 'mast') continue;
    const levels = parseFloat(t['building:levels']) || (t.height ? parseFloat(t.height) / 3.5 : 0) || 0;
    buildings.push({ id: w.id, name: t.name || null, levels, kind: t.building || t['building:part'], p: p.slice(0, -1) });
  } else if (t.leisure === 'bleachers' && !inPark(c)) {
    rooftops.push({ id: w.id, p: p.slice(0, -1) });
  } else if (t.highway && ['secondary', 'tertiary', 'residential', 'service', 'unclassified'].includes(t.highway)) {
    if (t.service === 'parking_aisle' || t.service === 'driveway') continue;
    roads.push({ id: w.id, name: t.name || null, kind: t.highway, p });
  } else if (t.railway && ['subway', 'light_rail', 'rail'].includes(t.railway)) {
    rails.push({ id: w.id, kind: t.railway, bridge: !!t.bridge, p });
  }
}
const out = { note: 'Derived from OpenStreetMap (ODbL). Coordinates in feet, origin home plate.', buildings, rooftops, roads, rails };
fs.writeFileSync('public/data/context.json', JSON.stringify(out));
console.log(buildings.length, 'buildings', rooftops.length, 'rooftops', roads.length, 'roads', rails.length, 'rails');
console.log(buildings.filter(b => b.name).map(b => `${b.name} [${cen(b.p).map(v => v.toFixed(0))}] L${b.levels}`).join('\n'));
console.log([...new Set(roads.map(r => r.name + ':' + r.kind))].join(' | '));
console.log(rails.map(r => r.kind + (r.bridge ? ' bridge ' : ' ') + cen(r.p).map(v => v.toFixed(0))).join(' | '));
