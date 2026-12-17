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
  year: number; op: Path; sGate: number; gate: GateSpec; gated: Station[][]; lf: Path | null; brickHalf: number; lfBoardS: number; topH: (s: Station) => number;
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
/** Black steel pickets, 8 ft: a rail top and bottom, a bar every 5 in. One tile is 4 ft. */
function picketTex(): THREE.CanvasTexture {
  return T.canvasTex('picketLF', 128, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#16191a';
    c.fillRect(0, h * 0.04, w, 6); c.fillRect(0, h * 0.9, w, 6); for (let i = 0; i < 10; i++) c.fillRect(i * w / 10 + 2, 0, 5, h);
  });
}
/** A green rule board hung under the gate header: white lines of small print (not legible at this scale, so no wording). */
function ruleBoardTex(): THREE.CanvasTexture {
  return T.canvasTex('ruleBoard', 96, 64, (c, w, h) => {
    c.fillStyle = '#1d4a35'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e9e6da'; c.lineWidth = 2; c.strokeRect(3, 3, w - 6, h - 6);
    c.fillStyle = '#e9e6da'; for (let i = 0; i < 5; i++) { const lw = w * (0.55 + 0.25 * ((i * 7) % 3) / 2); c.fillRect((w - lw) / 2, 11 + i * 9.5, lw, 3.5); }
  }, false);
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
/** Harry Caray by Lou Cella, dedicated April 12, 1999 (2005 photograph research/img/exterior/2005_harry_caray_statue.jpg,
 *  2010 photograph research/img/p2/scoreboard/2010_caray_statue_at_gate.jpg). Larger than life, leaning forward in a zip
 *  jacket with the Cubs roundel on its left breast, the big glasses, the microphone thrust out in his right hand and the left
 *  arm flung wide; he rises from the thighs out of a mass of fans' faces, between two little grandstands, on a polished black
 *  granite plinth about 4 ft each way. The plinth stands corner-on to the statue: the dedication on the face to his left, his
 *  call on the face to his right. +z is the way he faces. */
function carayStatue(): THREE.Group {
  const g = new THREE.Group(), P = 4.25;
  const bronze = sharedMat('bronzeC', () => mat({ color: 0x5f4a38, roughness: 0.36, metalness: 0.55 }));
  const darkB = sharedMat('bronzeDark', () => mat({ color: 0x241b14, roughness: 0.5, metalness: 0.3 })), lightB = sharedMat('bronzeLight', () => mat({ color: 0x8c6f4f, roughness: 0.3, metalness: 0.6 }));
  const granite = sharedMat('graniteBlack', () => mat({ color: 0x111213, roughness: 0.12, metalness: 0.2 }));
  const face = (lines: string[], key: string, size: number) => sharedMat('caray' + key, () => mat({ roughness: 0.12, metalness: 0.2, map: T.canvasTex('caray' + key, 256, 256, (c, w, h) => {
    c.fillStyle = '#111213'; c.fillRect(0, 0, w, h); c.fillStyle = '#e2ded6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${size}px Arial, sans-serif`;
    lines.forEach((t, i) => c.fillText(t, w / 2, h * 0.42 + (i - (lines.length - 1) / 2) * size * 1.35, w * 0.86)); }, false) }));
  const mesh = (geo: THREE.BufferGeometry, m: THREE.Material | THREE.Material[]) => { const k = new THREE.Mesh(geo, m); k.castShadow = true; g.add(k); return k; };
  // the plinth, corner-on. Box faces run +x, -x, +y, -y, +z, -z; turned 45 degrees, +z faces front and to his left (the
  // dedication) and -x front and to his right (the call), as the 2005 photograph shows them
  const ins = [granite, face(['"LET ME HEAR \'YA ...', 'A ONE ... A TWO ...', 'A THREE ....."', '- HARRY CARAY'], 'Call', 18), granite, granite, face(['DEDICATED BY THE CHICAGO CUBS', 'APRIL 12, 1999'], 'Ded', 17), granite];
  const plinth = mesh(new THREE.BoxGeometry(4, 4, 4), ins); plinth.position.y = 2; plinth.rotation.y = Math.PI / 4;
  const cap = mesh(new THREE.BoxGeometry(4.25, 0.25, 4.25), granite); cap.position.y = 4.12; cap.rotation.y = Math.PI / 4;
  // the bronze: a lumpy crowd with faces in it, and a little grandstand either side
  const bits: THREE.BufferGeometry[] = [];
  const lump = new THREE.SphereGeometry(1, 18, 12), pos = lump.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), k = 1 + 0.12 * Math.sin(x * 9.1 + z * 7.3) * Math.cos(y * 8.7); pos.setXYZ(i, x * k * 1.5, Math.max(-0.2, y) * k * 1.75, z * k * 1.0); }
  lump.computeVertexNormals(); lump.translate(0, P + 0.2, 0.05); bits.push(lump);
  for (const [x, y, z, r] of [[-1.05, 1.0, 0.72, 0.24], [-0.45, 1.25, 0.95, 0.26], [0.2, 1.05, 1.0, 0.25], [0.75, 1.55, 0.78, 0.27], [1.2, 1.0, 0.6, 0.22], [-1.35, 0.6, 0.35, 0.2]]) { const h = new THREE.SphereGeometry(r, 10, 8); h.scale(1, 1.2, 1); h.translate(x, P + y, z); bits.push(h); }
  for (const sx of [-1, 1]) {
    const st1 = new THREE.BoxGeometry(1.3, 0.45, 1.5); st1.translate(sx * 1.75, P + 0.22, 0.1); bits.push(st1);
    const st2 = new THREE.BoxGeometry(0.9, 0.4, 1.5); st2.translate(sx * 1.95, P + 0.62, 0.1); bits.push(st2);
    const roof = new THREE.BoxGeometry(1.3, 0.08, 1.6); roof.rotateZ(sx * 0.25); roof.translate(sx * 1.85, P + 1.05, 0.1); bits.push(roof);
  }
  // the figure, leaning forward about 10 degrees
  const lean = 0.17, up = (y: number) => [Math.sin(lean) * (y - P - 1), y] as [number, number];
  const limb = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) => {
    const L = a.distanceTo(b), c = new THREE.CylinderGeometry(r1, r0, L, 10); c.translate(0, L / 2, 0);
    c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); c.translate(a.x, a.y, a.z); bits.push(c);
    const j = new THREE.SphereGeometry(r1, 10, 8); j.translate(b.x, b.y, b.z); bits.push(j);
  };
  for (const sx of [-0.33, 0.33]) limb(new THREE.Vector3(sx, P + 0.9, 0.1), new THREE.Vector3(sx * 1.05, P + 2.75, 0.1 + up(P + 2.75)[0]), 0.45, 0.42);
  const torso = new THREE.LatheGeometry([[0.01, 0], [0.7, 0.05], [0.86, 0.55], [0.88, 1.05], [0.82, 1.55], [0.66, 1.95], [0.34, 2.12], [0.01, 2.18]].map(([r, y]) => new THREE.Vector2(r, y)), 16);
  torso.scale(1, 1, 0.72); torso.rotateX(lean); torso.translate(0, P + 2.55, 0.1 + up(P + 2.55)[0]); bits.push(torso);
  const hz = 0.1 + up(P + 5.2)[0] + 0.12, hy = P + 5.15;
  const head = new THREE.SphereGeometry(0.46, 16, 12); head.scale(1, 1.15, 0.98); head.translate(0, hy, hz); bits.push(head);
  const neck = new THREE.CylinderGeometry(0.3, 0.34, 0.4, 10); neck.translate(0, hy - 0.55, hz - 0.05); bits.push(neck);
  const sh = (sx: number) => new THREE.Vector3(sx * 0.86, P + 4.35, 0.1 + up(P + 4.35)[0]);
  // right arm (his right, -x) straight out in front, the microphone in the fist pointing across to his left
  const rE = new THREE.Vector3(-0.8, P + 4.05, 1.1), rH = new THREE.Vector3(-0.42, P + 4.25, 2.15);
  limb(sh(-1), rE, 0.3, 0.27); limb(rE, rH, 0.27, 0.24);
  const fist = new THREE.SphereGeometry(0.25, 10, 8); fist.scale(1.1, 0.9, 1); fist.translate(rH.x, rH.y, rH.z + 0.1); bits.push(fist);
  const mic = new THREE.CylinderGeometry(0.07, 0.08, 1.0, 8); mic.rotateZ(Math.PI / 2 - 0.25); mic.translate(rH.x + 0.45, rH.y + 0.12, rH.z + 0.1); bits.push(mic);
  const flag = new THREE.BoxGeometry(0.3, 0.28, 0.28); flag.rotateZ(-0.25); flag.translate(rH.x + 0.72, rH.y + 0.19, rH.z + 0.1); bits.push(flag);
  const ball = new THREE.SphereGeometry(0.2, 10, 8); ball.scale(1.35, 1, 1); ball.rotateZ(-0.25); ball.translate(rH.x + 1.05, rH.y + 0.28, rH.z + 0.1); bits.push(ball);
  // left arm flung out to the side and forward, hand open
  const lE = new THREE.Vector3(1.55, P + 4.15, 0.75), lH = new THREE.Vector3(2.15, P + 4.05, 1.35);
  limb(sh(1), lE, 0.3, 0.27); limb(lE, lH, 0.27, 0.23);
  const palm = new THREE.BoxGeometry(0.42, 0.12, 0.5); palm.rotateY(-0.6); palm.rotateZ(0.3); palm.translate(lH.x + 0.22, lH.y + 0.05, lH.z + 0.2); bits.push(palm);
  mesh(mergeGeometries(bits.map(b => b.index ? b.toNonIndexed() : b)), bronze);
  // the glasses: heavy dark frames, and the patch of the roundel on the jacket
  const glass: THREE.BufferGeometry[] = [];
  for (const sx of [-0.19, 0.19]) { const t = new THREE.TorusGeometry(0.16, 0.045, 6, 14); t.scale(1.1, 0.85, 1); t.translate(sx, hy + 0.06, hz + 0.44); glass.push(t); }
  const br = new THREE.BoxGeometry(0.1, 0.04, 0.04); br.translate(0, hy + 0.08, hz + 0.45); glass.push(br);
  mesh(mergeGeometries(glass.map(b => b.index ? b.toNonIndexed() : b)), darkB);
  const patch = new THREE.CircleGeometry(0.2, 16); patch.rotateX(0.1); patch.translate(0.42, P + 3.95, 0.1 + up(P + 3.95)[0] + 0.66); mesh(patch, lightB);
  g.traverse(m => { m.userData.feature = 'statues'; });
  return g;
}

export function statue(kind: 'caller' | 'batter' = 'caller'): THREE.Group {
  if (kind === 'caller') return carayStatue();
  const g = new THREE.Group();
  const bronze = sharedMat('bronze', () => mat({ color: 0x5a4632, roughness: 0.45, metalness: 0.75 })), stone = sharedMat('plinth', () => concreteMat('#4a4744', 0.6));
  const part = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rz = 0, rx = 0) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.rotation.set(rx, 0, rz); k.castShadow = true; g.add(k); return k; };
  part(new THREE.BoxGeometry(4.4, 3.4, 4.4), stone, 0, 1.7, 0);
  const y0 = 3.4;
  for (const sx of [-0.55, 0.55]) part(new THREE.CylinderGeometry(0.36, 0.3, 3.3, 8), bronze, sx, y0 + 1.65, 0);
  part(new THREE.CylinderGeometry(0.78, 0.62, 2.7, 10), bronze, 0, y0 + 4.55, 0);
  part(new THREE.SphereGeometry(0.52, 12, 10), bronze, 0, y0 + 6.55, 0);
  part(new THREE.CylinderGeometry(0.2, 0.18, 2.2, 6), bronze, 0.7, y0 + 5.2, 0.5, 0.9); part(new THREE.CylinderGeometry(0.2, 0.18, 2.2, 6), bronze, -0.7, y0 + 5.2, 0.5, -0.9); part(new THREE.CylinderGeometry(0.09, 0.13, 3.6, 6), bronze, 0.5, y0 + 7.2, 0.7, 0.35);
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
      const dg = Math.abs(s - sGate); if (dg < reach || (era === 0 && dg > x.brickHalf)) continue;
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
    if (x.lf) {
      // LEFT FIELD GATE, 2015 on. It stands on Waveland under the open end of the grandstand, not in the bleacher wall
      // (2018 photographs: research/img/p2/facade-new/2018_leftfield-gate-waveland_43344228102.jpg looking south at it,
      // 2018_leftfield-corner-waveland_42488159445.jpg from the end of the bleachers, and
      // research/img/p2/streetwalls/2018_waveland_east_from_lf_gate_c663d0f7.jpg looking east from it). Going west from the
      // end of the bleacher wall: a black picket fence about 8 ft high in front of a green steel stair that climbs east to
      // the deck at the corner; the east pavilion (a plaque and a flush door); the dark green portal lettered LEFT FIELD GATE
      // over four bays of ornamental gates, the west bay the open lane; the west pavilion, TICKETS over two windows. Brick
      // pavilions about 13.5 ft high with tile coping on a pale stone base. Distances along the street: +/- 10 ft.
      const lf = x.lf, stone = concreteMat('#c9c3b4'), E0 = 45, E1 = 60, W0 = 98, W1 = 114, back = -9.3;
      for (const [c, w] of [[(E0 + E1) / 2, E1 - E0], [(W0 + W1) / 2, W1 - W0]] as [number, number][]) {
        kit.box(lf, c, w, 13.5, 9, 0, x.brick, back, 8); kit.box(lf, c, w + 0.3, 1.5, 9.3, 0, stone, back - 0.15); kit.box(lf, c, w + 0.9, 0.55, 9.9, 13.5, tile, back - 0.45);
      }
      const n = 4, w = (W0 - E1) / n;
      kit.box(lf, (E1 + W0) / 2, W0 - E1, 2, 0.7, 8.5, green, -1); for (let i = 0; i <= n; i++) kit.box(lf, E1 + i * w, 0.7, 8.5, 0.7, 0, green, -1);
      for (let i = 0; i < n - 1; i++) kit.panel(lf, E1 + (i + 0.5) * w, w - 0.7, 8, 0, lattice, -0.9);
      kit.panel(lf, (E1 + W0) / 2, 15, 0.95, 9.05, cut('letLFG', lettersTex('LEFT FIELD GATE', '#f4f2ea', 0.6, 0.15)), -0.25);
      // the rule boards hung under each end of the header: white lines on green, too small to read at this scale
      for (const c of [E1 + 4, W0 - 4]) kit.panel(lf, c, 3, 2, 6.4, lit('ruleBoard', ruleBoardTex()), -0.25);
      kit.panel(lf, (W0 + W1) / 2, 5, 1.3, 8.2, lit('ticketsBand', ticketsTex()), -0.25); for (const dx of [-1.8, 1.8]) kit.panel(lf, (W0 + W1) / 2 + dx, 2, 3.5, 3.4, lit('tktWin', ticketWindowTex()), -0.25);
      kit.panel(lf, E0 + 4, 2.5, 5, 3, sharedMat('blPlaque', () => mat({ color: 0x1f3a2c, roughness: 0.6 })), -0.25);
      kit.panel(lf, E1 - 4, 3.2, 7, 0, sharedMat('blFlushDoor', () => mat({ color: 0x1d3527, roughness: 0.7 })), -0.25);
      // the picket fence on the sidewalk line, from the bleacher wall to the east pavilion
      kit.wall(lf, 0, E0, 0, 8, alphaMat('picketLF', picketTex(), { roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide, depthWrite: true, transparent: false, alphaTest: 0.5 }), -0.3, [0, 0, E0 / 4, 1]);
      for (let s = 0; s <= E0; s += 8) kit.box(lf, Math.min(s, E0 - 0.3), 0.5, 8.4, 0.5, 0, sharedMat('picketPost', () => mat({ color: 0x151816, roughness: 0.6, metalness: 0.3 })), -0.55);
      // the stair behind it: from the foot of the east pavilion up east to the deck at the corner, 20 ft
      const sTop = 14, sBot = E0 - 2, H = 20, steps = 32, run = (sBot - sTop) / steps, o0 = -8.2, o1 = -1.6, ang = Math.atan2(H, sBot - sTop), Ls = Math.hypot(H, sBot - sTop);
      for (let i = 0; i < steps; i++) kit.box(lf, sBot - (i + 0.5) * run, run + 0.08, 0.28, o1 - o0, (i + 1) * H / steps - 0.28, green, o0);
      const galv = steelMat(0xb9bdba), incl = (h: number, d: number) => { const g = new THREE.BoxGeometry(Ls, h, d); g.rotateZ(-ang); return g; };
      for (const o of [o0 + 0.2, o1 - 0.2]) { kit.put(lf, (sTop + sBot) / 2, incl(1.1, 0.35), green, o, H / 2 - 0.5); kit.put(lf, (sTop + sBot) / 2, incl(0.16, 0.16), galv, o, H / 2 + 3); }
    }
    if (era === 1) { // 2006-14 left-field bleacher entrance: a brick pier with a tile cap and green lattice gates (2007 photograph)
      kit.box(op, 62, 9, 11, 2.4, 0, x.brick, 0.2, 8); kit.box(op, 62, 9.8, 0.6, 3.2, 11, tile, 0.2); kit.panel(op, 62, 6, 8, 0, dark, 1.45); kit.panel(op, 62, 6, 8, 0, lattice, 1.5);
    }
    if (x.lfBoardS > 0) { kit.panel(op, x.lfBoardS, 12, 11, 0, dark, -0.42); kit.panel(op, x.lfBoardS, 12, 11, 0, lattice, -0.38, [0, 0, 2, 1]); } // gate in the Waveland wall under the left-field board
  }
  kit.build((g, m) => add('bleachers', g, m), mergeGeometries);
}
