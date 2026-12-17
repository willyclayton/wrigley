import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, Station } from './geom';
import * as T from './textures';
import { blockText, ironTex, signTex } from './texturesExt';
import { Kit, Path } from './exterior';
import { alphaMat, concreteMat, mat, sharedMat, steelMat } from './park';
import { nightGlow } from './daylight';

export interface GateSpec { /** Half the length of street line taken by the open gate, feet (0: no open gateway). */ half: number; fenceH: number; canopyY: number }
/** The bleacher entrance at Waveland and Sheffield. Since the 2006 rebuild it is an open sweep of iron fencing under the stand. */
export function bleacherGateSpec(year: number): GateSpec {
  if (year >= 2015) return { half: 50, fenceH: 10.5, canopyY: 12.2 };
  if (year >= 2006) return { half: 42, fenceH: 10.5, canopyY: 12.6 };
  return { half: 0, fenceH: 0, canopyY: 0 };
}

interface Ctx {
  year: number; op: Path; sGate: number; gate: GateSpec; gated: Station[][]; lfGate: [number, number] | null; brickHalf: number; lfBoardS: number; topH: (s: Station) => number;
  brick: THREE.Material; soffit: THREE.Material; steel: THREE.Material;
  add: (feature: string, geo: THREE.BufferGeometry, material: THREE.Material, opts?: { cast?: boolean; receive?: boolean }) => THREE.Mesh;
  ribbon: (st: Station[], profile: (D: number, s: Station, i: number) => P2[], uvScale?: P2, flip?: boolean) => THREE.BufferGeometry;
}

const lit = (key: string, map: THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) => sharedMat('sign' + key, () => new THREE.MeshStandardMaterial({ map, roughness: 0.6, ...o }));
const cut = (key: string, map: THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) => sharedMat('cut' + key, () => new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.35, roughness: 0.6, side: THREE.DoubleSide, ...o }));

/** White capitals on a transparent ground: one sign of separate letters. */
function lettersTex(text: string, color = '#f4f2ea', gap = 0.9, weight = 0.15): THREE.CanvasTexture {
  return T.canvasTex('letters' + text + color + gap, 1024, 96, (c, w, h) => { c.clearRect(0, 0, w, h); blockText(c, text, w / 2, h / 2, h * 0.78, { color, gap, weight, maxW: w * 0.98 }); }, false);
}
/** The brewer's red bow-tie sign over the gate (2006 on). */
function bowtieTex(): THREE.CanvasTexture {
  return T.canvasTex('bowtie', 512, 160, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const tie = (g: number, col: string) => { c.beginPath(); c.moveTo(g, g * 0.6); c.lineTo(w / 2, h * 0.16 + g); c.lineTo(w - g, g * 0.6); c.lineTo(w - g * 2.4, h / 2); c.lineTo(w - g, h - g * 0.6); c.lineTo(w / 2, h * 0.84 - g); c.lineTo(g, h - g * 0.6); c.lineTo(g * 2.4, h / 2); c.closePath(); c.fillStyle = col; c.fill(); };
    tie(2, '#f1efe8'); tie(9, '#c3202a');
    c.fillStyle = '#f7f5ee'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 700 82px Georgia, "Times New Roman", serif'; c.fillText('Budweiser', w / 2, h / 2 + 4, w * 0.74);
  }, false);
}
/** The "BUD LIGHT" logotype over the gate, 2006 to about 2011: blue capitals edged in white. */
function budLightTex(): THREE.CanvasTexture {
  return T.canvasTex('budlight', 512, 84, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 900 66px Arial, Helvetica, sans-serif';
    c.lineJoin = 'round'; c.lineWidth = 10; c.strokeStyle = '#f4f2ea'; c.strokeText('BUD LIGHT', w / 2, h / 2 + 3, w * 0.94);
    c.fillStyle = '#1f4a9c'; c.fillText('BUD LIGHT', w / 2, h / 2 + 3, w * 0.94);
  }, false);
}
function gateNoTex(n: string): THREE.CanvasTexture {
  return signTex('gateNo' + n, { w: 128, h: 160, bg: '#1d3f2c', border: '#e9e6da', borderW: 4, lines: [], extra: (c, w, h) => { blockText(c, 'GATE', w / 2, h * 0.22, h * 0.15, { gap: 0.3 }); blockText(c, n, w / 2, h * 0.62, h * 0.44, { weight: 0.2, gap: 0.12 }); } });
}
function ticketsTex(): THREE.CanvasTexture {
  return signTex('ticketsBand', { w: 512, h: 72, bg: '#1d3f2c', lines: [], extra: (c, w, h) => { blockText(c, 'TICKETS', w / 2, h / 2, h * 0.56, { gap: 0.8, weight: 0.16 }); } });
}
/** Ticket windows in a wall: dark glass in pale surrounds, a counter ledge under them. One tile is one window. */
function ticketWindowTex(): THREE.CanvasTexture {
  return T.canvasTex('tktWin', 128, 192, (c, w, h) => {
    c.fillStyle = '#d6cfba'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d3f2c'; c.fillRect(8, 8, w - 16, h - 44);
    const g = c.createLinearGradient(0, 14, 0, h - 40); g.addColorStop(0, '#3c4a52'); g.addColorStop(1, '#10161a'); c.fillStyle = g; c.fillRect(14, 14, w - 28, h - 56);
    c.fillStyle = '#b9b2a0'; c.fillRect(0, h - 34, w, 10); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(0, h - 24, w, 4);
  }, false);
}

/** A bronze figure on a granite plinth, about life size and a half. */
export function statue(kind: 'caller' | 'batter' = 'caller'): THREE.Group {
  const g = new THREE.Group();
  const bronze = sharedMat('bronze', () => mat({ color: 0x5a4632, roughness: 0.45, metalness: 0.75 })), stone = sharedMat('plinth', () => concreteMat('#4a4744', 0.6));
  const part = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rz = 0, rx = 0) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.rotation.set(rx, 0, rz); k.castShadow = true; g.add(k); return k; };
  part(new THREE.BoxGeometry(4.4, 3.4, 4.4), stone, 0, 1.7, 0);
  const y0 = 3.4;
  for (const sx of [-0.55, 0.55]) part(new THREE.CylinderGeometry(0.36, 0.3, 3.3, 8), bronze, sx, y0 + 1.65, 0);
  part(new THREE.CylinderGeometry(0.78, 0.62, 2.7, 10), bronze, 0, y0 + 4.55, 0);
  part(new THREE.SphereGeometry(0.52, 12, 10), bronze, 0, y0 + 6.55, 0);
  if (kind === 'caller') { part(new THREE.CylinderGeometry(0.2, 0.18, 2.6, 6), bronze, 1.25, y0 + 6.1, 0.2, -0.55); part(new THREE.CylinderGeometry(0.2, 0.18, 2.4, 6), bronze, -1.0, y0 + 4.6, 0.3, 0.5); }
  else { part(new THREE.CylinderGeometry(0.2, 0.18, 2.2, 6), bronze, 0.7, y0 + 5.2, 0.5, 0.9); part(new THREE.CylinderGeometry(0.2, 0.18, 2.2, 6), bronze, -0.7, y0 + 5.2, 0.5, -0.9); part(new THREE.CylinderGeometry(0.09, 0.13, 3.6, 6), bronze, 0.5, y0 + 7.2, 0.7, 0.35); }
  g.traverse(m => { m.userData.feature = 'statues'; });
  return g;
}

export function bleacherStreet(park: THREE.Group, x: Ctx) {
  const { year, op, sGate, gate, add, ribbon } = x, kit = new Kit();
  const green = steelMat(0x1d3f2c), cream = sharedMat('creamSteel', () => mat({ color: 0xd8d0b8, roughness: 0.7, metalness: 0.1 })), dark = sharedMat('dark2', () => new THREE.MeshStandardMaterial({ color: 0x15181a, roughness: 1, side: THREE.DoubleSide }));

  if (gate.half === 0) {
    // To 2005 (2003 photograph from the L): a low, flat-roofed entrance building wrapped round the corner - a plain grey
    // parapet band over a shadowed row of ticket windows and turnstile bays, four globe lamps, a small sign pylon in front.
    // Its lettering is not legible in the photograph; what stood here before the 1980s is not recorded.
    const s0 = sGate - 33, s1 = sGate + 33, grey = concreteMat('#8f8b83', 0.9), globe = sharedMat('fGlobe', () => nightGlow(mat({ color: 0xf4f1e4, roughness: 0.3, emissive: 0xfff0d0, emissiveIntensity: 0.2 }), 0.2, 2.6));
    const n = 8, w = (s1 - s0) / n;
    kit.wall(op, s0, s1, 0, 7.2, dark, 1.2); kit.slab(op, s0, s1, 7.2, 0, 5.2, grey, false); kit.slab(op, s0, s1, 12, 0, 5.2, grey);
    for (let i = 0; i < n; i++) kit.wall(op, s0 + i * w, s0 + (i + 1) * w, 7.2, 12, grey, 5.2, [0, 0, 1, 1]);
    for (let i = 0; i <= n; i++) kit.box(op, s0 + i * w, i === 0 ? 7 : 1.4, 7.2, i === 0 ? 5 : 3.6, 0, grey, i === 0 ? 2.6 : 3.2);
    for (let i = 0; i < n; i++) if (i % 2) kit.panel(op, s0 + (i + 0.5) * w, w - 2.2, 3.4, 3.4, sharedMat('oldGateTix', () => mat({ map: signTex('oldGateTix', { w: 256, h: 128, bg: '#cfcabb', lines: [], extra: (c, cw, ch) => { for (const f of [0.28, 0.72]) { c.fillStyle = '#1d2326'; c.fillRect(cw * f - 34, 22, 68, 84); c.strokeStyle = '#2f4a3c'; c.lineWidth = 6; c.strokeRect(cw * f - 34, 22, 68, 84); } } }), roughness: 0.8 })), 1.3);
    for (const f of [0.14, 0.38, 0.62, 0.86]) { kit.put(op, s0 + (s1 - s0) * f, new THREE.SphereGeometry(0.8, 10, 8), globe, 6.8, 11.2); kit.box(op, s0 + (s1 - s0) * f, 0.15, 0.15, 1.6, 10.6, green, 6); }
    for (const dx of [-1.1, 1.1]) kit.box(op, sGate + dx, 0.35, 9.5, 0.35, 0, cream, 16);
    kit.box(op, sGate, 2.6, 2.6, 0.3, 7.2, green, 16);
  }
  if (gate.half > 0) {
    const s0 = sGate - gate.half, s1 = sGate + gate.half, fh = gate.fenceH, cy = gate.canopyY;
    // iron fence: 2006 green pickets over a lattice band; 2015 black-green framed panels
    const iron = alphaMat('iron' + (year >= 2015), ironTex(year >= 2015 ? '#16241c' : '#24503a', year >= 2015 ? 'lattice' : 'picket'), { roughness: 0.5, metalness: 0.5, depthWrite: true, transparent: false, alphaTest: 0.5 });
    const n = Math.round((s1 - s0) / 9.6), w = (s1 - s0) / n;
    for (let i = 0; i < n; i++) kit.panel(op, s0 + (i + 0.5) * w, w - 0.5, fh, 0, iron, 0.05);
    for (let i = 0; i <= n; i++) kit.box(op, s0 + i * w, 0.55, cy, 0.55, 0, green, -0.25);
    // brick piers closing the walls on either side, each with a gate number
    for (const [s, sg] of [[s0 - 2.2, -1], [s1 + 2.2, 1]] as [number, number][]) {
      kit.box(op, s, 4.4, cy + 4, 2.2, 0, x.brick, -1.6, 8);
      kit.box(op, s, 4.9, 0.7, 2.7, cy + 4, concreteMat('#cfc9ba'), -1.85);
      if (year >= 2015) kit.panel(op, s, 2.4, 3, cy - 3.6, lit('gateNo10', gateNoTex('10')), 0.68);
      void sg;
    }
    // canopy ring over the gate: green fascia, pale soffit, the letters standing on it
    for (const run of x.gated) {
      add('bleachers', ribbon(run, D => [[D - 14, cy + 0.4], [D + 1.6, cy], [D + 1.6, cy + 2.6], [D - 1, cy + 3]], [10, 10]), green);
      add('bleachers', ribbon(run, D => [[D - 26, cy + 0.9], [D + 1.5, cy - 0.05]], [10, 10], true), x.soffit, { cast: false });
      // under the stand: floor, a dark back wall, and the wall of the deck above
      add('bleachers', ribbon(run, D => [[D - 26, 0], [D - 26, cy + 1]], [10, 10], true), dark, { cast: false });
      add('bleachers', ribbon(run, (D, s) => [[D - 0.2, cy + 3], [D - 0.2, x.topH(s) - 2.4]], [10, 10]), x.soffit, { cast: false });
      add('bleachers', ribbon(run, (D, s) => [[D - 1.2, x.topH(s) + (year >= 2015 ? 1 : 0)], [D + 0.1, x.topH(s) + (year >= 2015 ? 1 : 0)], [D + 0.1, x.topH(s) - 2.4]], [10, 10]), green);
    }
    // cream columns behind the fence, with knee braces (2012 photograph)
    const nc = Math.round((s1 - s0) / 16);
    for (let i = 0; i <= nc; i++) { const s = s0 + i * (s1 - s0) / nc; kit.box(op, s, 1.1, cy + 0.6, 1.1, 0, cream, -9.5); kit.box(op, s, 1.1, cy + 0.6, 1.1, 0, cream, -19); }
    kit.panel(op, sGate, 44, 2.7, cy + 0.05, cut('letBLEACHERS', lettersTex('BLEACHERS')), 1.72);
    // the brewer's mark over the letters (research/catalog/details-2026.md section 4): the "BUD LIGHT" logotype 2006 to about 2011
    // (2006, 2007 photographs), a small red bow-tie 2012-14, a larger red neon one on the rebuilt gate from 2015 (2016, 2018, 2021
    // and November 2024 photographs; 2025 held from 2024)
    if (year >= 2015) kit.panel(op, sGate, 15, 4.7, cy + 3.3, cut('bowtie', bowtieTex()), 1.9);
    else if (year >= 2012) kit.panel(op, sGate, 10, 3.1, cy + 2.9, cut('bowtie', bowtieTex()), 1.9);
    else kit.panel(op, sGate, 16, 2.6, cy + 3.0, cut('budlight', budLightTex()), 1.9);
    if (year >= 2015) {
      // ticket windows in the brick either side of the gate, under a TICKETS band
      for (const sg of [-1, 1]) { const s = sGate + sg * (gate.half + 14); kit.panel(op, s, 14, 1.7, 9.4, lit('ticketsBand', ticketsTex()), 0.12); for (let k = -1; k <= 1; k++) kit.panel(op, s + k * 4.2, 3.2, 5, 3.4, lit('tktWin', ticketWindowTex()), 0.12); }
      kit.panel(op, sGate, 9, 1.3, x.topH(x.gated[0]?.[Math.floor((x.gated[0]?.length ?? 1) / 2)] ?? ({ a: [0, 0], b: [0, 0], t: 0 } as Station)) - 1.4, lit('platform14', signTex('platform14', { w: 512, h: 72, bg: '#1f2f5e', border: '#e9e6da', borderW: 3, lines: [], extra: (c, w, h) => { blockText(c, 'PLATFORM 14', w / 2, h / 2, h * 0.5, { gap: 0.35 }); } })), 0.2);
    }
    // Harry Caray, moved here from Addison and Sheffield in 2010
    if (year >= 2010) { const st = statue('caller'), p = op.pos(sGate, 13, 0); st.position.copy(p); st.rotation.y = op.yaw(sGate); park.add(st); }
  }
  // ---- along the walls: pilasters, vents, gates ----
  {
    const era = year >= 2015 ? 2 : year >= 2006 ? 1 : 0, gap = [9.2, 19, 12][era], ph = [11.6, 12.5, 13][era], pw = [1.35, 1.7, 2][era], reach = gate.half > 0 ? gate.half + 5 : 36;
    const ventM = sharedMat('blVent', () => mat({ color: 0x141414, roughness: 1 }));
    for (let s = gap / 2; s < op.len - 2; s += gap) {
      const dg = Math.abs(s - sGate); if (dg < reach || (era === 0 && dg > x.brickHalf) || (x.lfGate && s > x.lfGate[0] - 9 && s < x.lfGate[1] + 9)) continue;
      kit.box(op, s, pw, ph, 0.7, 0, x.brick, era === 2 ? -0.35 : 0.1, 8);
      if (era === 0) kit.panel(op, s + gap / 2, 1.35, 0.7, 8.6, ventM, 0.05);
      if (era === 1) { // diagonal steel bracket under the walkway, from the pilaster head out to the fascia
        const L = Math.hypot(4.6, 3.6), g = new THREE.BoxGeometry(0.45, L, 0.45); g.rotateX(Math.atan2(4.6, 3.6)); g.translate(0, 0, 0);
        kit.put(op, s, g, steelMat(0x2f5a45), 0.7 + 2.3, 12.6 + 1.8);
        if (Math.round(s / gap) % 5 === 2) kit.panel(op, s + gap / 2, 5, 7.5, 0, sharedMat('blSvcDoor', () => mat({ color: 0x4a2a24, roughness: 0.8 })), 0.06);
      }
    }
    if (era === 0) kit.panel(op, sGate - 70, 6, 7, 0, sharedMat('blOldDoor', () => mat({ color: 0xa9adab, roughness: 0.7 })), 0.06); // pale grey flush doors near the scoreboard on Waveland
    const lattice = alphaMat('ironLFG', ironTex('#1d3a2c', 'lattice'), { roughness: 0.5, metalness: 0.5, depthWrite: true, transparent: false, alphaTest: 0.5 });
    const tile = sharedMat('blCoping', () => mat({ map: T.tileTexture('#a8492f'), roughness: 0.8 }));
    if (x.lfGate) {
      // LEFT FIELD GATE: two brick pavilions with tile coping and a pale stone base, a green portal between them lettered in
      // white, four bays of ornamental gates; TICKETS over two windows on the east pavilion (2018 photographs)
      const [a, b] = x.lfGate, stone = concreteMat('#c9c3b4');
      for (const [c, w] of [[a + 7.5, 15], [b - 8, 16]] as [number, number][]) { kit.box(op, c, w, 13.5, 9, 0, x.brick, -4.8, 8); kit.box(op, c, w + 0.3, 1.5, 9.3, 0, stone, -4.8); kit.box(op, c, w + 0.9, 0.55, 9.9, 13.5, tile, -4.8); }
      const g0 = a + 15, g1 = b - 16, n = 4, w = (g1 - g0) / n;
      kit.box(op, (g0 + g1) / 2, g1 - g0, 2, 0.7, 8.5, green, -1); for (let i = 0; i <= n; i++) kit.box(op, g0 + i * w, 0.7, 8.5, 0.7, 0, green, -1);
      for (let i = 0; i < n - 1; i++) kit.panel(op, g0 + (i + 0.5) * w, w - 0.7, 8, 0, lattice, -0.9);
      kit.panel(op, (g0 + g1) / 2, 15, 0.95, 9.05, cut('letLFG', lettersTex('LEFT FIELD GATE', '#f4f2ea', 0.6, 0.15)), -0.22);
      kit.wall(op, g0, g1, 0, 13, dark, -14);
      kit.panel(op, b - 8, 5, 1.3, 8.2, lit('ticketsBand', ticketsTex()), -0.25); for (const dx of [-1.8, 1.8]) kit.panel(op, b - 8 + dx, 2, 3.5, 3.4, lit('tktWin', ticketWindowTex()), -0.25);
      kit.panel(op, a + 7.5, 2.5, 5, 3, sharedMat('blPlaque', () => mat({ color: 0x1f3a2c, roughness: 0.6 })), -0.25);
    }
    if (era === 1) { // 2006-14 left-field bleacher entrance: a brick pier with a tile cap and green lattice gates (2007 photograph)
      kit.box(op, 62, 9, 11, 2.4, 0, x.brick, 0.2, 8); kit.box(op, 62, 9.8, 0.6, 3.2, 11, tile, 0.2); kit.panel(op, 62, 6, 8, 0, dark, 1.45); kit.panel(op, 62, 6, 8, 0, lattice, 1.5);
    }
    if (x.lfBoardS > 0) { kit.panel(op, x.lfBoardS, 12, 11, 0, dark, -0.42); kit.panel(op, x.lfBoardS, 12, 11, 0, lattice, -0.38, [0, 0, 2, 1]); } // gate in the Waveland wall under the left-field board
  }
  kit.build((g, m) => add('bleachers', g, m), mergeGeometries);
}
