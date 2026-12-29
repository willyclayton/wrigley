import * as THREE from 'three';
import { registerCache } from './cache';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as T from './textures';
import { hash } from './geom';

// ---------------------------------------------------------------------------------------------
// The main concourse before the 2016-19 rebuilding: what hung in it and stood on its floor.
//
// From photographs of 2006 (research/img/p2/concourse/2006_concourse-banners-a/b/c, 2006_chicago-dogs-stand,
// 2006_tunnel-to-seats-bw), 13 July 2008 (research/img/p2/park25/ov_35628160613.jpg), August 2009 (Flickr
// 3783360329, 3784151016, 3784108470, 3784169482: a tour of the empty park) and 2010 (research/img/p2/facade-old/
// 2010_concourse_inside_gateF_4437328630.jpg):
//   - a galvanised ladder tray of cables run along the columns, hung from the steel; bundles of conduit beside it
//   - black drum lights on stems from the underside of the seats
//   - banners of former players: a photograph over a blue band with the name in gold and the years in white, a red
//     stripe and the club's roundel between. The photographs themselves are not reproduced: a plain figure stands in.
//   - stacked dark boards giving the aisles, white lettering, an arrow at the left end
//   - television sets hung from the steel, green "No smoking" plaques on the columns, a First Aid sign
//   - blue carts with a pitched roof and a red band lettered ICE COLD SODA
//   - green gooseneck lamps over the stands
// Only wording a photograph shows is used. Where each thing hung along the walk is not known: the spacing is an assumption.
//
// Feet; y up. Everything is merged into three batches.
// ---------------------------------------------------------------------------------------------

/** Name, years, and whether the photograph on it is an old one (sepia) - as the banners read in the photographs. */
export const BANNERS: [string, string, boolean][] = [
  ['RYNE|SANDBERG', '1982-94, 1996-97', false], // 2006
  ['ERNIE|BANKS', '1953-1971', true],            // 2006
  ['SAMMY|SOSA', '1992-2004', false],            // 2006
  ['BILLY|WILLIAMS', '1959-1974', true],         // 2006
  ['BILL|BUCKNER', '1977-1984', false],          // 2006
  ['ANDRE|DAWSON', '1987-1992', false],          // 13 July 2008
  ['ANDY|PAFKO', '1943-1951', true],             // August 2009
  ['GABBY|HARTNETT', '1922-1940', true],         // August 2009
];
/** The aisle boards. A: third-base side, August 2009. B: first-base side, 2006 and 13 July 2008 (the numbers complete in 2008). */
const BOARDS: Record<'A' | 'B', [string, string][]> = {
  A: [['Terrace Reserved Aisles', '201-220'], ['Upper Deck Box Aisles', '403-420'], ['Upper Deck Reserved Aisles', '503-518'], ['Mezzanine Suites', '1-67']],
  B: [['Terrace Reserved Aisles', '222-243'], ['Upper Deck Box Aisles', '421-438'], ['Upper Deck Reserved Aisles', '523-538']],
};

// places on the sheet of artwork, in pixels: x, y, width, height
const AW = 2048, AH = 1024, BW = 200, BH = 400;
export const R = {
  boardsA: [0, 420, 840, 240], boardsB: [0, 680, 840, 180], restroom: [860, 420, 420, 110], firstAid: [860, 550, 420, 96],
  soda: [860, 670, 420, 60], plaque: [1300, 420, 84, 126], screen: [1400, 420, 256, 150], dark: [1700, 430, 40, 40],
  women: [1300, 600, 240, 64], programs: [1300, 760, 640, 150], restroom16: [860, 760, 420, 110],
} as const;

function art(orange: boolean): THREE.CanvasTexture {
  return T.canvasTex('concOldArt3' + orange, AW, AH, (c) => {
    c.fillStyle = '#16201b'; c.fillRect(0, 0, AW, AH);
    const serif = (px: number, wt = 700) => `${wt} ${px}px Georgia, "Times New Roman", serif`;
    const cond = (px: number, wt = 800) => `${wt} ${px}px "Arial Narrow", "Roboto Condensed", Arial, sans-serif`;
    // banners
    BANNERS.forEach(([name, years, old], k) => {
      const x = k * BW, split = BH * 0.58;
      // the picture: a crowd out of focus behind a batter in the home whites (a stand-in for the photograph)
      const sky = c.createLinearGradient(0, 0, 0, split);
      if (old) { sky.addColorStop(0, '#b79b6b'); sky.addColorStop(0.55, '#8d7146'); sky.addColorStop(1, '#cdb88d'); }
      else { sky.addColorStop(0, '#3f6fb4'); sky.addColorStop(0.6, '#2c4f8c'); sky.addColorStop(1, '#5d8a4e'); }
      c.fillStyle = sky; c.fillRect(x, 0, BW, split);
      for (let i = 0; i < 90; i++) { const h1 = hash(i * 3.1 + k), h2 = hash(i * 7.7 + k * 2); c.fillStyle = old ? `rgba(60,44,22,${0.10 + h1 * 0.14})` : `rgba(${200 * h2 | 0},${210 * h1 | 0},255,${0.08 + h1 * 0.12})`; c.beginPath(); c.arc(x + h1 * BW, h2 * split * 0.8, 6 + h2 * 9, 0, 7); c.fill(); }
      // the batter from the side, shaded, all in the tones of the print: as flat white shapes they read as blank cut-outs
      const lite = old ? '#cdbb93' : '#d3d6da', mid = old ? '#a08a5f' : '#a4abb6', dark = old ? '#4a3a22' : '#1c2f5e', skin = old ? '#a98a60' : '#b08262', X = (u: number) => x + u * BW, Y = (v: number) => v * split;
      const shape = (pts: number[][], a = lite, b = mid) => { const gr = c.createLinearGradient(X(0.28), 0, X(0.72), 0); gr.addColorStop(0, b); gr.addColorStop(0.55, a); gr.addColorStop(1, b); c.fillStyle = gr; c.beginPath(); pts.forEach(([u, v], i) => i ? c.lineTo(X(u), Y(v)) : c.moveTo(X(u), Y(v))); c.closePath(); c.fill(); };
      c.save(); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 8;
      shape([[0.36, 0.62], [0.52, 0.60], [0.44, 0.80], [0.36, 1.0], [0.24, 1.0], [0.31, 0.80]]); shape([[0.44, 0.60], [0.59, 0.60], [0.66, 0.79], [0.73, 1.0], [0.62, 1.0], [0.55, 0.81]]); // legs, set wide
      shape([[0.35, 0.29], [0.44, 0.25], [0.56, 0.28], [0.60, 0.40], [0.58, 0.62], [0.37, 0.63], [0.35, 0.46]]); // shirt
      c.fillStyle = dark; c.fillRect(X(0.37), Y(0.60), BW * 0.215, 6); // belt
      shape([[0.37, 0.30], [0.47, 0.31], [0.40, 0.44], [0.31, 0.42]]); shape([[0.31, 0.42], [0.38, 0.43], [0.31, 0.30], [0.26, 0.31]], skin, skin); shape([[0.50, 0.30], [0.57, 0.33], [0.40, 0.42], [0.33, 0.33], [0.36, 0.30], [0.42, 0.35]], skin, skin); // arms, hands back
      c.fillStyle = skin; c.beginPath(); c.ellipse(X(0.51), Y(0.19), 13, 16, 0.1, 0, 7); c.fill(); c.fillStyle = dark; c.beginPath(); c.ellipse(X(0.50), Y(0.165), 16, 14, 0, Math.PI, 0); c.fill(); c.fillRect(X(0.50), Y(0.158), 27, 5); // head and cap
      c.strokeStyle = old ? '#6b5433' : '#b08a55'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(X(0.29), Y(0.31)); c.lineTo(X(0.34), Y(0.16)); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(X(0.34), Y(0.16)); c.lineTo(X(0.40), Y(0.02)); c.stroke(); c.restore(); // bat, up over the shoulder
      // the band
      c.fillStyle = '#1d47a0'; c.fillRect(x, split, BW, BH - split);
      c.fillStyle = '#c8202f'; c.fillRect(x, split - 4, BW, 9);
      T.cubsRoundel(c, x + BW - 30, split + 1, 19);
      c.fillStyle = '#e9c84a'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = cond(40);
      name.split('|').forEach((t, j) => c.fillText(t, x + 12, split + 58 + j * 38, BW - 24));
      c.fillStyle = '#ffffff'; c.textAlign = 'right'; c.font = cond(years.length > 10 ? 21 : 25, 700); c.fillText(years, x + BW - 10, BH - 14, BW - 20);
      c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2; c.strokeRect(x + 1, 1, BW - 2, BH - 2);
    });
    // aisle boards: an arrow up and to the left, the stand's name small, the aisles large
    const boards = (key: 'A' | 'B', [x0, y0, w]: readonly number[]) => BOARDS[key].forEach(([label, nums], j) => {
      const y = y0 + j * 60, h = 56;
      c.fillStyle = '#1b2a22'; c.fillRect(x0, y, w, h);
      c.strokeStyle = '#e9e7df'; c.lineWidth = 2; c.strokeRect(x0 + 8, y + 8, 40, 40);
      c.lineWidth = 5; c.lineCap = 'square'; c.beginPath(); c.moveTo(x0 + 40, y + 40); c.lineTo(x0 + 18, y + 18); c.moveTo(x0 + 18, y + 34); c.lineTo(x0 + 18, y + 18); c.lineTo(x0 + 34, y + 18); c.stroke();
      if (orange) { c.fillStyle = '#d4532b'; c.fillRect(x0 + 60, y + 4, 120, h - 8); } // 2006: an orange panel after the arrow
      c.fillStyle = '#f1efe8'; c.textBaseline = 'middle'; c.textAlign = 'right'; c.font = serif(22); c.fillText(label, x0 + w - 250, y + h / 2 + 1, 330);
      c.textAlign = 'left'; c.font = serif(44); c.fillText(nums, x0 + w - 232, y + h / 2 + 2, 224);
    });
    boards('A', R.boardsA); boards('B', R.boardsB);
    // "Women's Restroom" under the first-base boards (2006, 2008), and the same board in green over the restroom's door
    // on 10 August 2016
    for (const [[x, y, w, h], ground] of [[R.restroom, '#1b2a22'], [R.restroom16, '#24573f']] as const) { c.fillStyle = ground; c.fillRect(x, y, w, h); c.strokeStyle = '#f1efe8'; c.lineWidth = 3; c.strokeRect(x + 12, y + 12, 86, h - 24);
      c.fillStyle = '#f1efe8'; c.beginPath(); c.arc(x + 55, y + 34, 9, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + 55, y + 44); c.lineTo(x + 38, y + 84); c.lineTo(x + 72, y + 84); c.closePath(); c.fill();
      c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = serif(38); c.fillText('Women\u2019s', x + 116, y + 36, 290); c.fillText('Restroom', x + 116, y + 78, 290); }
    // "First Aid": a white cross on red, the words in white on green (13 July 2008)
    { const [x, y, w, h] = R.firstAid; c.fillStyle = '#2f5a46'; c.fillRect(x, y, w, h); c.fillStyle = '#f4f2ea'; c.fillRect(x + 8, y + 8, 80, h - 16); c.fillStyle = '#c8202f'; c.fillRect(x + 14, y + 14, 68, h - 28);
      c.fillStyle = '#ffffff'; c.fillRect(x + 42, y + 24, 12, h - 48); c.fillRect(x + 28, y + h / 2 - 6, 40, 12);
      c.fillStyle = '#f4f2ea'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = serif(50); c.fillText('First Aid', x + 110, y + h / 2 + 2, 290); }
    // the cart's band (August 2009)
    { const [x, y, w, h] = R.soda; c.fillStyle = '#c8202f'; c.fillRect(x, y, w, h); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = cond(44); c.fillText('ICE COLD SODA', x + w / 2, y + h / 2 + 2, w - 30); }
    // the plaque on the columns (2008, 2009): a white panel with the sign, the words below
    { const [x, y, w, h] = R.plaque; c.fillStyle = '#2f6a4c'; c.fillRect(x, y, w, h); c.fillStyle = '#f4f2ea'; c.fillRect(x + 12, y + 10, w - 24, 60);
      c.strokeStyle = '#2f6a4c'; c.lineWidth = 5; c.beginPath(); c.arc(x + w / 2, y + 40, 20, 0, 7); c.moveTo(x + w / 2 - 14, y + 26); c.lineTo(x + w / 2 + 14, y + 54); c.stroke();
      c.fillStyle = '#f4f2ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = cond(22, 700); c.fillText('No', x + w / 2, y + 88, w - 10); c.fillText('smoking', x + w / 2, y + 110, w - 10); }
    // a television's screen: the game, from the camera in center field, with no wording (which picture was on is not known)
    { const [x, y, w, h] = R.screen; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
      c.fillStyle = '#2f3b46'; c.fillRect(x, y, w, h * 0.3); for (let i = 0; i < 260; i++) { const a = hash(i * 1.7), b = hash(i * 4.3), d = hash(i * 9.1); c.fillStyle = ['#d9d9d6', '#2b4fa6', '#b04038', '#8d99a5', '#c9a07a'][Math.floor(d * 5)]; c.fillRect(x + a * w, y + b * h * 0.22, 4, 4); } // the stand
      c.fillStyle = '#24492f'; c.fillRect(x, y + h * 0.24, w, h * 0.09); c.fillStyle = '#a9794c'; c.fillRect(x, y + h * 0.33, w, h * 0.3); c.fillStyle = '#4f8a3c'; c.fillRect(x, y + h * 0.62, w, h * 0.38); // wall, dirt round the plate, turf
      c.fillStyle = '#b98a5c'; c.beginPath(); c.ellipse(x + w * 0.4, y + h * 1.0, w * 0.34, h * 0.16, 0, 0, 7); c.fill(); // the mound
      const man = (cx: number, foot: number, k: number, top: string, legs: string, cap: string) => { c.fillStyle = legs; c.fillRect(cx - 5 * k, foot - 22 * k, 4 * k, 22 * k); c.fillRect(cx + 1 * k, foot - 22 * k, 4 * k, 22 * k); c.fillStyle = top; c.beginPath(); c.ellipse(cx, foot - 30 * k, 7 * k, 11 * k, 0, 0, 7); c.fill(); c.fillStyle = '#b98a66'; c.beginPath(); c.arc(cx, foot - 45 * k, 4.4 * k, 0, 7); c.fill(); c.fillStyle = cap; c.beginPath(); c.arc(cx, foot - 46.5 * k, 4.8 * k, Math.PI, 0); c.fill(); };
      man(x + w * 0.60, y + h * 0.42, 0.8, '#22262c', '#5a5f66', '#22262c'); man(x + w * 0.60, y + h * 0.5, 0.62, '#8f969e', '#8f969e', '#8a2a2a'); man(x + w * 0.73, y + h * 0.52, 1, '#a6abb0', '#a6abb0', '#8a2a2a'); man(x + w * 0.4, y + h * 0.97, 1.7, '#f1f1ee', '#f1f1ee', '#1c2f5e'); // umpire, catcher, batter, pitcher
      c.fillStyle = 'rgba(255,255,255,0.05)'; c.beginPath(); c.moveTo(x + w * 0.2, y); c.lineTo(x + w * 0.45, y); c.lineTo(x + w * 0.25, y + h); c.lineTo(x, y + h); c.closePath(); c.fill(); c.restore(); }
    { const [x, y, w, h] = R.dark; c.fillStyle = '#141a17'; c.fillRect(x - 6, y - 6, w + 12, h + 12); }
    // the small plate by the restroom's door: WOMEN in pale capitals on black (10 August 2016, Commons IMG 2353)
    { const [x, y, w, h] = R.women; c.fillStyle = '#0d0f10'; c.fillRect(x, y, w, h); c.strokeStyle = '#8f9290'; c.lineWidth = 3; c.strokeRect(x + 3, y + 3, w - 6, h - 6);
      c.fillStyle = '#d6d7d2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = serif(38, 600); c.fillText('WOMEN', x + w / 2, y + h / 2 + 2, w - 28); }
    // the price board of the programme stand, about 1988 (research/img/concourse-old/v9.17.04.png): blue-green on white
    { const [x, y, w, h] = R.programs; c.fillStyle = '#eceee8'; c.fillRect(x, y, w, h); c.fillStyle = c.strokeStyle = '#3d7f92'; c.lineWidth = 3; c.textBaseline = 'middle';
      const t = (s: string, cx: number, cy: number, px: number, max: number) => { c.font = cond(px, 700); c.textAlign = 'center'; c.fillText(s, x + cx, y + cy, max); };
      t('PROGRAM', 92, 48, 48, 160); t('SCORECARD', 92, 106, 48, 160); t('$2.00', 228, 78, 84, 100);
      t('YEARBOOK', 356, 48, 46, 124); t('$5.00', 464, 44, 40, 72); t('SCORECARD', 356, 106, 46, 124); t('50\u00a2', 464, 106, 46, 60);
      t('PENCIL', 574, 48, 46, 110); t('25\u00a2', 574, 106, 46, 70);
      for (const lx of [286, 510]) { c.beginPath(); c.moveTo(x + lx, y + 22); c.lineTo(x + lx, y + 130); c.stroke(); } }
  }, false);
}

export class OldConcourse {
  protected paint: THREE.BufferGeometry[] = [];
  protected glow: THREE.BufferGeometry[] = [];
  protected sheet: THREE.BufferGeometry[] = [];
  constructor(private orange: boolean) {}

  protected tint(g: THREE.BufferGeometry, hex: number) {
    const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.paint.push(g.index ? g.toNonIndexed() : g);
  }
  /** A shade open at the bottom: its outside, and its inside as a second skin turned inward, so that from below it is not seen through. */
  protected shade(g: THREE.BufferGeometry, hex: number) {
    const n = g.clone(), ix = n.index!, nm = n.attributes.normal;
    for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); }
    for (let i = 0; i < nm.count; i++) nm.setXYZ(i, -nm.getX(i), -nm.getY(i), -nm.getZ(i));
    this.tint(g, hex); this.tint(n, hex);
  }
  /** A box with its long axis from a to b. */
  protected bar(a: THREE.Vector3, b: THREE.Vector3, w: number, h: number, hex: number) {
    const len = a.distanceTo(b); if (len < 0.01) return;
    const g = new THREE.BoxGeometry(w, h, len), up = Math.abs(b.y - a.y) > len * 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const m = new THREE.Matrix4().lookAt(a, b, up); m.setPosition(a.clone().add(b).multiplyScalar(0.5)); g.applyMatrix4(m); this.tint(g, hex);
  }
  /** A box at p, turned to face n: w across, h up, d deep. */
  protected box(p: THREE.Vector3, n: THREE.Vector3, w: number, h: number, d: number, hex: number) {
    const g = new THREE.BoxGeometry(w, h, d); g.rotateY(Math.atan2(n.x, n.z)); g.translate(p.x, p.y, p.z); this.tint(g, hex);
  }
  /** A panel of the artwork, its centre at p, facing n (unit, level): read the right way round from the side n points to. */
  protected panel(p: THREE.Vector3, n: THREE.Vector3, w: number, h: number, [x, y, pw, ph]: readonly number[]) {
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + uv.getX(i) * pw) / AW, 1 - (y + (1 - uv.getY(i)) * ph) / AH);
    g.rotateY(Math.atan2(n.x, n.z)); g.translate(p.x, p.y, p.z); this.sheet.push(g.toNonIndexed());
  }

  /** A length of cable tray, a to b along its centre: two rails, a rung every 9 in. */
  tray(a: THREE.Vector3, b: THREE.Vector3) {
    const along = b.clone().sub(a), len = along.length(); along.normalize();
    const side = new THREE.Vector3(-along.z, 0, along.x), W = 1.5, K = 0xb9bcb8;
    for (const sgn of [-1, 1]) this.bar(a.clone().addScaledVector(side, sgn * W / 2), b.clone().addScaledVector(side, sgn * W / 2), 0.08, 0.34, K);
    const n = Math.max(1, Math.round(len / 0.75));
    for (let k = 0; k < n; k++) { const p = a.clone().addScaledVector(along, (k + 0.5) * len / n); this.bar(p.clone().addScaledVector(side, -W / 2), p.clone().addScaledVector(side, W / 2), 0.1, 0.06, K); }
    // the cables lying in it, dark
    this.bar(a.clone().setY(a.y + 0.02), b.clone().setY(b.y + 0.02), W * 0.7, 0.12, 0x2c2f33);
    // conduit run beside it
    for (const o of [1.15, 1.4, 1.65]) this.bar(a.clone().addScaledVector(side, o).setY(a.y + 0.5), b.clone().addScaledVector(side, o).setY(b.y + 0.5), 0.13, 0.13, 0x9a9d98);
  }
  /** A rod from p up to the height `top`. */
  hanger(p: THREE.Vector3, top: number) { this.bar(p, p.clone().setY(top), 0.06, 0.06, 0xb9bcb8); }
  /** A drum light: its lens at p, its stem up to `top`. */
  pendant(p: THREE.Vector3, top: number) {
    const shade = new THREE.CylinderGeometry(0.42, 0.55, 0.9, 12, 1, true); shade.translate(p.x, p.y + 0.45, p.z); this.shade(shade, 0x1a1c1d);
    const cap = new THREE.CylinderGeometry(0.42, 0.42, 0.06, 12); cap.translate(p.x, p.y + 0.9, p.z); this.tint(cap, 0x1a1c1d);
    this.bar(p.clone().setY(p.y + 0.9), p.clone().setY(top), 0.07, 0.07, 0x2a2c2d);
    const lens = new THREE.CircleGeometry(0.5, 14); lens.rotateX(Math.PI / 2); lens.translate(p.x, p.y + 0.04, p.z); this.glow.push(lens.toNonIndexed());
  }
  /**
   * A gooseneck lamp over a stand: a green arm out of the wall at p, up, over and down to a bell shade, toward n. As over
   * the stands on 13 July 2008 and in August 2009 (Flickr 3783360329, 3784108470).
   */
  gooseneck(p: THREE.Vector3, n: THREE.Vector3) {
    const G = 0x4f7f72, yaw = Math.atan2(n.x, n.z), put = (g: THREE.BufferGeometry, hex: number) => { g.rotateY(yaw); g.translate(p.x, p.y, p.z); this.tint(g, hex); };
    // the arm clears the awning below it and carries the shade out past the awning's edge (shade about 1.7 ft across)
    const arm = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 0.15, 0.8], [0, 0.9, 1.9], [0, 1.2, 3.0], [0, 0.75, 4.0], [0, 0.1, 4.2]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    put(new THREE.TubeGeometry(arm, 14, 0.07, 6), G);
    const plate = new THREE.CylinderGeometry(0.26, 0.26, 0.1, 10); plate.rotateX(Math.PI / 2); plate.translate(0, 0, 0.05); put(plate, G);
    const bell = new THREE.CylinderGeometry(0.18, 0.85, 0.7, 14, 1, true); bell.translate(0, -0.25, 4.2); bell.rotateY(yaw); bell.translate(p.x, p.y, p.z); this.shade(bell, G);
    const cap = new THREE.CylinderGeometry(0.18, 0.18, 0.06, 10); cap.translate(0, 0.1, 4.2); put(cap, G);
    const lens = new THREE.CircleGeometry(0.78, 14); lens.rotateX(Math.PI / 2); lens.translate(0, -0.57, 4.2); lens.rotateY(yaw); lens.translate(p.x, p.y, p.z); this.glow.push(lens.toNonIndexed());
  }
  /** A banner, k-th of BANNERS: the middle of its top edge at p, facing n and, on its other side, the other way. */
  banner(p: THREE.Vector3, n: THREE.Vector3, h: number, k: number, top: number) {
    const w = h * BW / BH, side = new THREE.Vector3(n.z, 0, -n.x), c = p.clone().setY(p.y - h / 2), r = [(k % BANNERS.length) * BW, 0, BW, BH];
    this.panel(c.clone().addScaledVector(n, 0.02), n, w, h, r); this.panel(c.clone().addScaledVector(n, -0.02), n.clone().negate(), w, h, r);
    this.bar(p.clone().addScaledVector(side, -w / 2 - 0.2), p.clone().addScaledVector(side, w / 2 + 0.2), 0.09, 0.09, 0xb9bcb8); // the pole it hangs on
    for (const sgn of [-1, 1]) this.hanger(p.clone().addScaledVector(side, sgn * w * 0.42), top);
  }
  /** The aisle boards, the middle of the top edge at p, read from the side n points to; `rest`: the restroom sign below. */
  boards(p: THREE.Vector3, n: THREE.Vector3, key: 'A' | 'B', top: number, rest = false) {
    const [, , pw, ph] = R[key === 'A' ? 'boardsA' : 'boardsB'], w = 9, h = w * ph / pw, side = new THREE.Vector3(n.z, 0, -n.x);
    this.box(p.clone().setY(p.y - h / 2), n, w, h, 0.22, 0x141a17);
    this.panel(p.clone().setY(p.y - h / 2).addScaledVector(n, 0.12), n, w, h, R[key === 'A' ? 'boardsA' : 'boardsB']);
    for (const sgn of [-1, 1]) this.hanger(p.clone().addScaledVector(side, sgn * w * 0.45), top);
    if (rest) { const [, , rw, rh] = R.restroom, w2 = 4.4, h2 = w2 * rh / rw, q = p.clone().addScaledVector(side, -w / 2 + w2 / 2).setY(p.y - h - 0.25 - h2 / 2);
      this.box(q, n, w2, h2, 0.2, 0x141a17); this.panel(q.clone().addScaledVector(n, 0.11), n, w2, h2, R.restroom); }
  }
  /** The First Aid sign, flat on a wall: centre p, facing n. */
  firstAid(p: THREE.Vector3, n: THREE.Vector3) { const [, , pw, ph] = R.firstAid, w = 4.2; this.box(p, n, w, w * ph / pw, 0.12, 0x23443a); this.panel(p.clone().addScaledVector(n, 0.07), n, w, w * ph / pw, R.firstAid); }
  /** A "No smoking" plaque on a column's face: centre p, facing n. */
  plaque(p: THREE.Vector3, n: THREE.Vector3) { const [, , pw, ph] = R.plaque, w = 0.8; this.panel(p, n, w, w * ph / pw, R.plaque); }
  /** A television set hung from the steel: the screen's centre at p, facing n. */
  tv(p: THREE.Vector3, n: THREE.Vector3, top: number) {
    this.box(p.clone().addScaledVector(n, -0.2), n, 3.5, 2.2, 0.4, 0x121416); this.panel(p.clone().addScaledVector(n, 0.01), n, 3.2, 1.9, R.screen);
    // a second set back to back with it, for those walking the other way (an assumption: from behind, a lone set was a black board)
    this.box(p.clone().addScaledVector(n, -0.6), n, 3.5, 2.2, 0.4, 0x121416); this.panel(p.clone().addScaledVector(n, -0.81), n.clone().negate(), 3.2, 1.9, R.screen);
    this.bar(p.clone().addScaledVector(n, -0.2).setY(p.y + 1.1), p.clone().addScaledVector(n, -0.2).setY(top), 0.14, 0.14, 0x2a2c2d);
  }
  /** A drinks cart on the floor at p (y: the floor), its front toward n: blue boards, glass above, a pitched roof, the red band. */
  cart(p: THREE.Vector3, n: THREE.Vector3) {
    const at = (y: number) => p.clone().setY(p.y + y), BLUE = 0x2b4fa6;
    this.box(at(1.6), n, 4.2, 3.2, 2.6, BLUE); this.box(at(3.28), n, 4.5, 0.16, 2.9, 0xc9ccc8);            // base and counter
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const q = at(4.9).addScaledVector(new THREE.Vector3(n.z, 0, -n.x), sx * 2).addScaledVector(n, sz * 1.2); this.box(q, n, 0.12, 3.1, 0.12, 0xd8dad6); } // posts
    this.box(at(6.6), n, 4.4, 0.5, 2.8, 0x2f3f7a);
    const [, , pw, ph] = R.soda; this.panel(at(6.6).addScaledVector(n, 1.41), n, 4.2, 4.2 * ph / pw, R.soda); this.panel(at(6.6).addScaledVector(n, -1.41), n.clone().negate(), 4.2, 4.2 * ph / pw, R.soda);
    const roof = new THREE.CylinderGeometry(0.02, 2.6, 1.3, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1, 1, 0.66); roof.rotateY(Math.atan2(n.x, n.z)); roof.translate(p.x, p.y + 7.5, p.z); this.tint(roof, BLUE);
  }

  /** The programme stand of about 1988: a half-round counter of painted sheet metal, two posts, the price board across them, stacks of programmes. */
  programs(p: THREE.Vector3, n: THREE.Vector3) {
    const TEAL = 0x3f8296, side = new THREE.Vector3(n.z, 0, -n.x), at = (s: number, y: number, d: number) => p.clone().addScaledVector(side, s).addScaledVector(n, d).setY(p.y + y);
    const drum = (r: number, y0: number, h: number, hex: number) => { const g = new THREE.CylinderGeometry(r, r, h, 24, 1, false, -Math.PI / 2, Math.PI); g.rotateY(Math.atan2(n.x, n.z)); g.translate(p.x, p.y + y0 + h / 2, p.z); this.tint(g, hex); };
    drum(1.9, 0, 3.1, TEAL); drum(2, 3.1, 0.08, TEAL); this.box(at(0, 1.55, -0.05), n, 3.8, 3.1, 0.1, TEAL);
    for (const s of [-1, 1]) this.box(at(s * 1.95, 3.9, 0), n, 0.2, 7.8, 0.2, TEAL);
    for (const y of [6.1, 7.7]) this.box(at(0, y, 0), n, 4.1, 0.2, 0.2, TEAL);
    const [, , pw, ph] = R.programs, w = 3.7; this.box(at(0, 6.9, 0), n, 3.7, 1.4, 0.1, 0xeceee8); this.panel(at(0, 6.9, 0.07), n, w, w * ph / pw, R.programs); this.panel(at(0, 6.9, -0.07), n.clone().negate(), w, w * ph / pw, R.programs);
    [[-1.15, 0.45, 0.95], [-0.35, 0.75, 1.1], [0.5, 0.6, 0.7], [0.2, 1.3, 0.5]].forEach(([s, d, h], i) => { for (let j = 0; j < 6; j++) this.box(at(s + 0.04 * Math.sin(j * 5 + i), 3.18 + h * (j + 0.5) / 6, d + 0.03 * Math.cos(j * 3 + i)), n, 0.7, h / 6 - 0.012, 0.9, j % 2 ? 0xe9e7df : 0xd2cfc6); });
  }

  flush(add: (g: THREE.BufferGeometry, m: THREE.Material) => void) {
    const key = 'concOld' + this.orange;
    if (this.paint.length) add(mergeGeometries(this.paint)!, shared(key + 'P', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.15, emissive: 0x20201e })));
    if (this.glow.length) add(mergeGeometries(this.glow)!, shared(key + 'G', () => new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3dc, emissiveIntensity: 1.7, side: THREE.DoubleSide })));
    if (this.sheet.length) add(mergeGeometries(this.sheet)!, shared(key + 'S', () => { const t = art(this.orange); return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.42, roughness: 0.75 }); }));
  }
}
const mats = registerCache(new Map<string, THREE.Material>());
function shared<M extends THREE.Material>(key: string, make: () => M): M { let m = mats.get(key) as M | undefined; if (!m) { m = make(); mats.set(key, m); } return m; }

/** Brick pavers laid herringbone, dark and worn (2006 and August 2009 photographs): bricks about 4.5 by 9 in. 512 px = 12 ft. */
export function paverTexture(): THREE.CanvasTexture {
  return T.canvasTex('concPavers', 512, 512, (c, w, h) => {
    c.fillStyle = '#35322f'; c.fillRect(0, 0, w, h);
    const u = 16, n = w / u;
    // herringbone: a cell belongs to a brick lying along the walk (a = 0, 1) or across it (a = 3, 2); bricks cut by an
    // edge take their colour from the wrapped cell, so the sheet tiles
    const wrap = (k: number) => ((k % n) + n) % n;
    for (let cy = -1; cy < n; cy++) for (let cx = -1; cx < n; cx++) {
      const a = (((cx - cy) % 4) + 4) % 4; if (a !== 0 && a !== 3) continue;
      const g = hash(wrap(cx) * 12.9898 + wrap(cy) * 78.233), v = 70 + g * 26, warm = hash(wrap(cx) * 3.3 + wrap(cy) * 9.1) * 10;
      c.fillStyle = `rgb(${v + warm | 0},${v + warm * 0.4 | 0},${v - 2 | 0})`;
      c.fillRect(cx * u + 1, cy * u + 1, (a === 0 ? 2 * u : u) - 2, (a === 0 ? u : 2 * u) - 2);
    }
    // wear down the middle of the walk and the odd stain
    for (let i = 0; i < 26; i++) { const x = hash(i * 5.3) * w, y = hash(i * 8.9) * h, r = 30 + hash(i * 2.2) * 70, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${0.10 + hash(i * 4.4) * 0.12})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) c.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); }
  });
}
/** Concrete block under white paint, running bond: blocks 16 by 8 in. 512 px = 8 ft. */
export function whiteBlockTexture(): THREE.CanvasTexture {
  return T.canvasTex('concWhiteBlock', 512, 512, (c, w, h) => {
    c.fillStyle = '#dedcd2'; c.fillRect(0, 0, w, h);
    const bh = h / 12, bw = w / 6;
    for (let r = 0; r < 12; r++) for (let k = -1; k < 6; k++) {
      const x = (k + (r % 2) * 0.5) * bw, g = hash(r * 7.1 + k * 3.7);
      c.fillStyle = `rgba(${g > 0.5 ? 255 : 120},${g > 0.5 ? 255 : 118},${g > 0.5 ? 250 : 110},${0.05 + g * 0.05})`; c.fillRect(x, r * bh, bw, bh);
      c.strokeStyle = 'rgba(96,94,86,0.5)'; c.lineWidth = 1.5; c.strokeRect(x + 0.5, r * bh + 0.5, bw, bh);
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 2, r * bh + 2.5); c.lineTo(x + bw - 1, r * bh + 2.5); c.stroke();
    }
    // scuffs low down are left to the floor's contact shading; a little grime overall
    for (let i = 0; i < 18; i++) { const x = hash(i * 6.1) * w, y = hash(i * 9.7) * h, r = 30 + hash(i * 3.3) * 60, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(90,86,74,0.10)'); g.addColorStop(1, 'rgba(90,86,74,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  });
}
/**
 * The underside of the seats, painted white: the steps of the seating run along the walk, ribs cross them (2006 and August
 * 2009 photographs). One tile is four steps deep and two ribs long: 10 ft each way on the soffit's ribbon.
 */
export function whiteSoffitTexture(): THREE.CanvasTexture {
  return T.canvasTex('concWhiteSoffit', 256, 256, (c, w, h) => {
    c.fillStyle = '#d3d1c7'; c.fillRect(0, 0, w, h);
    const st = h / 4;
    for (let k = 0; k < 4; k++) { // each step: its flat underside, darker toward the riser, and the riser's shadow
      const g = c.createLinearGradient(0, k * st, 0, (k + 1) * st); g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.8, 'rgba(0,0,0,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.22)');
      c.fillStyle = g; c.fillRect(0, k * st, w, st); c.fillStyle = 'rgba(40,38,32,0.5)'; c.fillRect(0, (k + 1) * st - 3, w, 3);
    }
    for (let k = 0; k < 2; k++) { // the ribs: a pale face between two shadows
      const x = (k + 0.5) * w / 2; c.fillStyle = 'rgba(40,38,32,0.42)'; c.fillRect(x - 9, 0, 3, h); c.fillRect(x + 6, 0, 3, h); c.fillStyle = '#dddbd1'; c.fillRect(x - 6, 0, 12, h);
    }
    for (let i = 0; i < 14; i++) { const x = hash(i * 4.7) * w, y = hash(i * 8.3) * h, r = 18 + hash(i * 2.9) * 40, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(96,90,76,0.10)'); g.addColorStop(1, 'rgba(96,90,76,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  });
}
