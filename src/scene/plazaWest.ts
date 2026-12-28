import * as THREE from 'three';
import * as T from './textures';
import { blockText } from './texturesExt';
import { Kit, Path } from './exterior';
import { bayLine } from './facade';
import { nightGlow } from './daylight';
import { mat, sharedMat, steelMat } from './park';

// What stands on Gallagher Way close under the park's west wall, from the 2017 season on: Toyota's container by the ticket windows, the
// DRINKS bars, café tables, queue rails, bins and the drain that follows the wall. Placed along the wall by a camera fitted to
// research/img/p2/facade-new/2018_west-toyota-booth-stair_42488180875.jpg, good to about 3 ft; the rest from
//  - 2017_west-tickets-grilles_185032.jpg (the container open at its south end, a car in it),
//  - 2018_west-from-plaza-lawn_43344192702.jpg (the second bar, the tables),
//  - 2024_west-from-clark_54299887611.jpg, 2024_west-plaza-paving_8489.jpg and 2024_west-elevation-tickets-grilles_8506.jpg.
// 2019-21 are held from 2018 and 2025 from 2024 (assumptions); 2022 and 2023 follow the 17 June 2022 aerial, which shows the black
// container with its red top.

const G0 = -0.46;
const glowM = (k: string, c: number, e: number) => sharedMat('pw' + k, () => nightGlow(mat({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.5 }), e, 2.4));
const plain = (c: number, rough = 0.85) => sharedMat('pwP' + c.toString(16) + rough, () => mat({ color: c, roughness: rough }));

function toyota(c: CanvasRenderingContext2D, x: number, y: number, s: number, col: string) {
  c.strokeStyle = col; c.lineWidth = s * 0.13;
  for (const [rx, ry, dy] of [[1, 0.66, 0], [0.36, 0.66, 0], [0.72, 0.24, -0.33]]) { c.beginPath(); c.ellipse(x, y + dy * s, rx * s, ry * s, 0, 0, 7); c.stroke(); }
}
const rnd = (s: number) => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };
/** A printed photograph of ivy, as the container was wrapped in. */
function ivy(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: number) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#26381c'; c.fillRect(x, y, w, h);
  for (let i = 0, n = w * h / 42; i < n; i++) { const a = rnd(i + seed), b = rnd(i + seed + 0.31), d = rnd(i + seed + 0.63); c.fillStyle = ['#3e5a2a', '#527234', '#31491f', '#6b8a42', '#1c2c14', '#46632f'][Math.floor(d * 6)]; const px = x + a * w, py = y + b * h, r = 3 + d * 5; c.beginPath(); c.moveTo(px, py - r); c.lineTo(px + r * 0.9, py - r * 0.1); c.lineTo(px + r * 0.35, py + r * 0.8); c.lineTo(px - r * 0.35, py + r * 0.8); c.lineTo(px - r * 0.9, py - r * 0.1); c.fill(); }
  c.restore();
}
const brickBandRow = (c: CanvasRenderingContext2D, w: number, h: number) => { c.fillStyle = '#7a3a30'; c.fillRect(0, 0, w, h); for (let r = 0, y = 0; y < h; y += 11, r++) for (let x = -(r % 2) * 14; x < w; x += 28) { c.fillStyle = ['#87443a', '#733429', '#92503f'][Math.floor(rnd(r * 31 + x) * 3)]; c.fillRect(x + 1, y + 1, 26, 9); } };

/** The container's faces. PX per foot. */
const PX = 50;
type Face = 'west' | 'south';
/** Words over the doors: the emblem, the line, and on the long side of the ivy one a roundel after it. */
function bandWords(c: CanvasRenderingContext2D, w: number, y: number, h: number, long: boolean, dark: boolean) {
  const line = long ? 'TOYOTA OFFICIAL VEHICLE OF THE CHICAGO CUBS' : 'TOYOTA OFFICIAL VEHICLE', x0 = h * 0.95;
  if (dark) { c.fillStyle = '#d3202b'; c.fillRect(h * 0.3, y + h * 0.12, h * 1.05, h * 0.76); }
  toyota(c, dark ? h * 0.82 : x0 * 0.85, y + h / 2, h * 0.36, '#ffffff');
  c.fillStyle = '#ffffff'; c.font = `700 ${h * 0.52}px Arial, Helvetica, sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(line, x0 * 1.6, y + h * 0.53, w - x0 * 1.6 - (long ? h * 1.5 : h * 0.3)); if (long) T.cubsRoundel(c, w - h * 0.8, y + h / 2, h * 0.42);
}
function containerTex(year: number, face: Face): THREE.CanvasTexture {
  const kind = year >= 2022 ? 'black' : 'ivy', W = (face === 'west' ? 20 : 8) * PX, H = 10 * PX;
  return T.canvasTex(`pwToy2-${kind}-${face}`, W, H, (c, w, h) => {
    if (kind === 'ivy') {
      ivy(c, 0, 0, w, h, face === 'west' ? 3 : 8); c.fillStyle = 'rgba(38,40,36,0.42)'; c.fillRect(0, 0, w, h); // greyer than live ivy
      for (let y = 105; y < h - 40; y += 62) { c.fillStyle = 'rgba(12,20,10,0.22)'; c.fillRect(0, y, w, 20); c.fillStyle = 'rgba(210,225,190,0.10)'; c.fillRect(0, y + 20, w, 4); }
      c.save(); c.beginPath(); c.rect(0, 0, w, 88); c.clip(); brickBandRow(c, w, 88); c.restore(); bandWords(c, w, 4, 80, face === 'west', false);
      if (face === 'west') {
        // dark green double doors on the locking bars, a big white emblem over the name; three figures stacked at the north end
        const x0 = 255, x1 = 760; c.fillStyle = '#23392b'; c.fillRect(x0, 130, x1 - x0, h - 185); for (let y = 160; y < h - 60; y += 62) { c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x0, y, x1 - x0, 18); }
        toyota(c, 508, 245, 112, '#f4f5f3'); c.fillStyle = '#f4f5f3'; c.font = '700 74px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TOYOTA', 508, 395, 300);
        c.fillStyle = '#d9b92c'; c.font = '700 58px "Courier New", monospace'; ['3', '5', '5'].forEach((t, i) => c.fillText(t, 78, 168 + i * 56));
        for (const x of [16, 200, 478, 540, 800, 985]) { c.fillStyle = '#c6c9c4'; c.fillRect(x, 92, 7, h - 125); c.fillRect(x - 6, 100, 19, 9); c.fillRect(x - 6, h - 60, 19, 9); }
        c.fillStyle = '#aeb2ac'; c.fillRect(812, 330, 70, 7); c.fillRect(486, 322, 60, 7);
      } else { c.fillStyle = '#eceae2'; c.beginPath(); c.arc(w * 0.5, 268, 103, 0, 7); c.fill(); T.cubsRoundel(c, w * 0.5, 268, 99); }
      c.fillStyle = '#5a2f22'; c.fillRect(0, h - 34, w, 34); c.fillStyle = '#6d3a29'; c.fillRect(0, h - 34, w, 5);
      for (const f of [0.27, 0.73]) { c.fillStyle = '#1f130f'; c.fillRect(w * f - 28, h - 24, 56, 14); }
      c.fillStyle = '#23402f'; c.fillRect(0, 0, w, 7);
    } else {
      c.fillStyle = '#191a1c'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 26) { c.fillStyle = 'rgba(255,255,255,0.045)'; c.fillRect(x, 95, 11, h); }
      c.fillStyle = '#c31f2a'; c.fillRect(0, 0, w, 30); bandWords(c, w, 34, 62, face === 'west', true);
      if (face === 'west') {
        c.fillStyle = '#8d9aa2'; c.fillRect(420, 130, 170, h - 150); c.fillStyle = '#2b3a42'; c.fillRect(430, 140, 72, h - 170); c.fillRect(508, 140, 72, h - 170);
        c.fillStyle = '#e9ecee'; c.font = '700 21px Arial, sans-serif'; c.textAlign = 'center'; c.fillText('TOYOTA CROWN', 505, 250, 140);
      } else T.cubsRoundel(c, w / 2, 292, 158);
    }
  }, false);
}
/** 2017's display car seen from behind: blue and white, TOYOTA across the rear window. */
const carBack = () => T.canvasTex('pwCar17', 384, 288, (c, w, h) => {
  c.clearRect(0, 0, w, h); const body = (x: number, y: number, a: number, b: number, col: string, r = 26) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, a, b, r); c.fill(); };
  body(12, 118, 360, 128, '#dfe5ee', 30); body(12, 176, 360, 72, '#2b56a4', 18); body(62, 14, 260, 128, '#e8ecf1', 46); body(80, 34, 224, 82, '#15191d', 24);
  c.fillStyle = '#ffffff'; c.font = '700 42px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; toyota(c, 118, 78, 15, '#ffffff'); c.fillText('TOYOTA', 212, 80, 150);
  body(20, 140, 56, 28, '#b3222b', 10); body(308, 140, 56, 28, '#b3222b', 10); body(140, 190, 104, 32, '#e9e9e4', 4); toyota(c, 192, 156, 16, '#f7f8f8'); body(44, 236, 54, 50, '#101112', 8); body(286, 236, 54, 50, '#101112', 8);
}, false);
const entryBoard = () => T.canvasTex('pwEnter17', 256, 448, (c, w, h) => {
  c.fillStyle = '#f3f3f1'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; toyota(c, 48, 52, 24, '#c9202a'); c.fillStyle = '#23262a'; c.font = '700 38px Arial, sans-serif'; c.fillText('TOYOTA', 160, 54, 150);
  c.fillStyle = '#c9202a'; for (const [y, t, z] of [[136, 'ENTER TO WIN', 36], [196, 'FRONT ROW', 40], [244, 'TICKETS', 40]] as [number, string, number][]) { c.font = `900 ${z}px Arial, sans-serif`; c.fillText(t, w / 2, y, 224); }
  c.fillStyle = '#23262a'; c.font = '700 26px Arial, sans-serif'; c.fillText('and grab your', w / 2, 306, 210); c.fillText('Cubs gear', w / 2, 340, 210); T.cubsRoundel(c, w / 2, 400, 34);
}, false);
const park17 = () => T.canvasTex('pwNeighbors', 256, 384, (c, w, h) => { c.fillStyle = '#1f4630'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8e6da'; c.lineWidth = 5; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#f1efe4'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 36px Georgia, serif'; ['PLEASE', 'RESPECT', 'OUR', 'NEIGHBORS'].forEach((t, i) => c.fillText(t, w / 2, 70 + i * 48, 210)); c.font = '700 21px Georgia, serif'; c.fillText('THE PARK AT WRIGLEY', w / 2, 320, 210); }, false);
const drinks = () => T.canvasTex('pwDrinks', 512, 128, (c, w, h) => { c.clearRect(0, 0, w, h); blockText(c, 'DRINKS', w / 2, h / 2, h * 0.86, { gap: 0.34, weight: 0.17, color: '#33383a', align: 'center', maxW: w - 12 }); blockText(c, 'DRINKS', w / 2, h / 2, h * 0.78, { gap: 0.42, weight: 0.07, color: '#cfd3d2', align: 'center', maxW: w - 24 }); }, false);
/** Back of the bar: planks, shelves of bottles, and a black menu board whose lines are too small to read in the photograph. */
const barBack = () => T.canvasTex('pwBarBack', 768, 320, (c, w, h) => {
  for (let y = 0; y < h; y += 20) { c.fillStyle = ['#5a3f2c', '#4c3423', '#654832'][Math.floor(rnd(y) * 3)]; c.fillRect(0, y, w, 19); }
  c.fillStyle = '#17191a'; c.fillRect(400, 26, 190, 130); c.strokeStyle = '#8a8f90'; c.strokeRect(400, 26, 190, 130); for (let y = 44; y < 146; y += 12) { c.fillStyle = 'rgba(232,232,224,0.6)'; c.fillRect(414, y, 60 + rnd(y) * 50, 4); c.fillRect(550, y, 26, 4); }
  for (const y of [120, 200]) { c.fillStyle = '#2d2119'; c.fillRect(30, y, 330, 8); for (let x = 36; x < 350; x += 15) { c.fillStyle = ['#7b4a22', '#2f5a3b', '#c9c3a8', '#8c2a25', '#38506f'][Math.floor(rnd(x + y) * 5)]; const t = 26 + rnd(x * 3 + y) * 18; c.fillRect(x, y - t, 9, t); c.fillRect(x + 3, y - t - 9, 3, 9); } }
}, false);

export function buildPlazaWest(kit: Kit, path: Path, bw: number, year: number) {
  if (year < 2017) return;
  const S = (k: number) => bayLine(k) * bw, black = steelMat(0x1c1d1f);
  const pic = (key: string, t: THREE.CanvasTexture, alpha = false) => sharedMat('pwM' + key, () => mat({ map: t, roughness: 0.75, ...(alpha ? { alphaTest: 0.45, side: THREE.DoubleSide } : {}) }));
  /** A place by feet along the wall and out from it, a box or picture there turned `yaw` from facing the street. */
  const put = (g: THREE.BufferGeometry, m: THREE.Material, s: number, o: number, y: number, yaw = 0) => { g.rotateY(yaw); kit.put(path, s, g, m, o, G0 + y); };
  const bx = (s: number, o: number, y: number, w: number, h: number, d: number, m: THREE.Material, yaw = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); put(g, m, s, o, y, yaw); };
  const flag = (s: number, o: number, y: number, w: number, h: number, m: THREE.Material, yaw = 0, fwd = 0) => { const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, fwd); put(g, m, s, o, y, yaw); };
  const tube = (s: number, o: number, y: number, r0: number, r1: number, h: number, m: THREE.Material, seg = 14) => { const g = new THREE.CylinderGeometry(r1, r0, h, seg); g.translate(0, h / 2, 0); put(g, m, s, o, y); };
  const southward = (path.handed > 0 ? 1 : -1) * Math.PI / 2;
  /** Iron rail on feet, about 3.4 ft: two bars and pickets, its line from (s0, o0) to (s1, o1). */
  const railing = (s0: number, o0: number, s1: number, o1: number, h = 3.4) => {
    const L = Math.hypot(s1 - s0, o1 - o0), n = Math.max(1, Math.round(L / 6.5)), a = Math.atan2(-(o1 - o0), s1 - s0) * (path.handed > 0 ? 1 : -1);
    for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, s = s0 + (s1 - s0) * f, o = o0 + (o1 - o0) * f, w = L / n - 0.12; for (const y of [0.35, h - 0.12]) bx(s, o, y, w, 0.12, 0.1, black, a);
      for (let j = 0, m = Math.round(w / 0.42); j <= m; j++) { const x = (j / m - 0.5) * w * Math.cos(a), z = -(j / m - 0.5) * w * Math.sin(a); const g = new THREE.BoxGeometry(j % m ? 0.05 : 0.12, h, 0.05); g.translate(x, h / 2, z); kit.put(path, s, g, black, o, G0); } }
  };

  // ---- the trench drain: a rusty grating between two pale curbs, concentric with the wall from the queue rails south (2017, 2024) ----
  {
    // measured from 8489 (2024) through its pavers: pale kerbs 0.7 ft wide with a grating of the same width between, 4.9 to 7 ft out
    const stone = sharedMat('pwCurb2', () => mat({ map: T.concreteDetail('#bdb09c', 'fs'), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -7 }));
    const iron = sharedMat('pwGrate', () => { const t = T.canvasTex('pwGrate2', 64, 128, (c, w, h) => { c.fillStyle = '#5e4a42'; c.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) for (const r of [0, 1]) { c.fillStyle = '#1b1411'; c.fillRect(r * 32 + (i % 2 ? 5 : 21) - (i % 2 ? 0 : 16), 8 + i * 11.4, 21, 6); } c.fillStyle = 'rgba(150,110,86,0.35)'; c.fillRect(0, 0, w, 4); c.fillRect(0, h - 4, w, 4); }); t.repeat.set(29.4, 14.29); return mat({ map: t, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -7 }); });
    for (let s = S(18.4); s < S(25.6) - 0.1; s += 3.5) { const e = Math.min(s + 3.5, S(25.6)); kit.slab(path, s, e, G0 + 0.06, 4.9, 5.6, stone); kit.slab(path, s, e, G0 + 0.055, 5.6, 6.3, iron); kit.slab(path, s, e, G0 + 0.06, 6.3, 7, stone); }
  }

  // ---- queue rails between the wall and the container (2018, 2024; barriers there in 2017 too) ----
  // in summer 2018 nothing stands across the container's foot, only a dark folded stack in the gap beside it (42488187655)
  { const a = S(18.95), b = S(17.05); if (year !== 2018) railing(a, 1.4, a, 10.2); railing(a - (year === 2018 ? 8 : 1), 4.4, b, 4.4); }

  // ---- Toyota's container: 20 x 8 ft, about 10 high, end on to the ticket windows ----
  {
    const s = 18 * bw, o = 11.4, H = 10, dark = year >= 2022, shell = plain(dark ? 0x1a1b1d : 0x2b3a26), top = plain(dark ? 0xb8202a : 0x24402f);
    const west = pic('toyW' + dark, containerTex(year, 'west')), south = pic('toyS' + dark, containerTex(year, 'south'));
    if (year === 2017) { // open at the south end, tubes lit inside, the car tail out
      bx(s - 3.5, o, 0, 13, H, 8, shell); for (const d of [-3.9, 3.9]) bx(s + 6.5, o + d, 0, 7, H, 0.2, shell); bx(s + 6.5, o, H - 1.8, 7, 1.8, 7.9, shell); bx(s + 6.5, o, 0, 7, 0.45, 7.9, plain(0x3b3a38));
      flag(s + 3.05, o, 0.45, 7.6, 7.75, plain(0x141617), southward); for (const d of [-2.4, 0, 2.4]) bx(s + 5.6, o + d, H - 1.95, 0.25, 0.12, 1.6, glowM('tube', 0xfff4dc, 1.3));
      const car = new THREE.BoxGeometry(6.1, 2.3, 4.5); car.translate(0, 1.35, -2.4); put(car, plain(0x2b56a4, 0.4), s + 9.2, o, 0.45, southward); const cab = new THREE.BoxGeometry(4.6, 2.1, 3.4); cab.translate(0, 3.5, -2.9); put(cab, plain(0xdfe5ee, 0.35), s + 9.2, o, 0.45, southward); flag(s + 9.25, o, 0.35, 6.6, 4.95, pic('car17', carBack(), true), southward);
      const strip = sharedMat('pwBand17', () => mat({ map: T.canvasTex('pwBand17', 400, 88, (c, w, h) => { brickBandRow(c, w, h); bandWords(c, w, 4, 80, false, false); }, false), roughness: 0.8 })); flag(s + 10.05, o, H - 1.76, 8, 1.76, strip, southward);
      bx(s + 11.5, o + 6.5, 0, 0.3, 7.3, 4.2, plain(0xe9e9e6)); flag(s + 11.7, o + 6.5, 0.2, 4.1, 7.1, pic('enter17', entryBoard()), southward);
      tube(s + 13, o - 6.5, 0, 0.48, 0.1, 2.3, plain(0xe0561c), 12); bx(s + 13, o - 6.5, 0, 1.2, 0.1, 1.2, plain(0x2a2524)); // a traffic cone
      railing(18.92 * bw, 4, 19.39 * bw, 15.2); railing(19.39 * bw, 15.2, 20 * bw, 30); // the barriers across the plaza
      for (const d of [-0.5, 0.5]) { const g = new THREE.PlaneGeometry(2.1, 3.2); g.translate(0, 1.6, 0); g.rotateX(-0.2); if (d < 0) g.rotateY(Math.PI); put(g, pic('nbr', park17(), true), s + 34, 31 + d, 0); }
      // its long side toward the plaza is not in the photograph: ivy and band as in 2018, without the doors' lettering read there
      flag(s, o + 4.03, 0, 20, H, pic('toyW17', T.canvasTex('pwToy17w', 1000, 500, (c, w, h) => { ivy(c, 0, 0, w, h, 5); c.save(); c.beginPath(); c.rect(0, 0, w, 88); c.clip(); brickBandRow(c, w, 88); c.restore(); bandWords(c, w, 4, 80, false, false); c.fillStyle = '#5a2f22'; c.fillRect(0, h - 34, w, 34); }, false)));
    } else {
      bx(s, o, 0, 20, H, 8, shell); bx(s, o, H, 20.1, 0.16, 8.1, top); flag(s, o + 4.04, 0, 20, H, west); flag(s + 10.04, o, 0, 8, H, south, southward);
      for (const x of [-9.8, 9.8]) for (const d of [-3.8, 3.8]) bx(s + x, o + d, 0, 0.5, H, 0.5, plain(dark ? 0x232427 : 0x3a2a20)); // corner posts
    }
  }

  // ---- DRINKS: a brown container opened up as a bar, first photographed in 2018, one north of Toyota's and one north of the deck ----
  const bar = (s: number, o: number) => {
    const brown = plain(0x3b2d25), wood = plain(0x54402f), W = 20, D = 8, H = 9.6;
    bx(s, o - D / 2 + 0.15, 0, W, H, 0.3, brown); bx(s, o, H - 0.4, W, 0.4, D, brown); bx(s, o, 0, W, 0.45, D, plain(0x2b2724)); for (const x of [-W / 2 + 0.15, W / 2 - 0.15]) bx(s + x, o - 1.6, 0, 0.3, H, D - 3.4, brown);
    for (const x of [-W / 2 + 0.2, 0.6, W / 2 - 0.2]) bx(s + x, o + D / 2 - 0.2, 0, 0.4, H, 0.4, brown);
    flag(s, o - D / 2 + 0.35, 0.45, W - 0.7, H - 0.9, pic('barBack', barBack()));
    // counters along the front and the north end, a dark top on boards
    bx(s, o + D / 2 - 0.9, 0, W - 0.8, 3.4, 0.25, wood); bx(s, o + D / 2 - 0.95, 3.4, W - 0.6, 0.18, 1.7, plain(0x1f1a17, 0.5)); for (const x of [-6, -2.5, 4, 7.2]) tube(s + x, o + D / 2 - 1.1, 3.58, 0.32, 0.36, 0.75, plain(x > 3 ? 0xb8bcbd : 0x222324, 0.4), 12);
    // the long side folded up as an awning, small lamps strung along its edges; the end panel folded back to the north
    const A = 4.6; { const g = new THREE.BoxGeometry(W * 0.92, 0.16, A); g.rotateX(-0.06); put(g, brown, s, o + D / 2 + A / 2, H - 0.45); }
    const lamp = glowM('string', 0xffd9a0, 1.1); for (let i = 0; i <= 22; i++) put(new THREE.IcosahedronGeometry(0.13, 0), lamp, s + (i / 22 - 0.5) * W * 0.92, o + D / 2 + A, H - 0.55 - 0.16 * (i % 2)); for (const x of [-1, 1]) for (let i = 1; i < 6; i++) put(new THREE.IcosahedronGeometry(0.13, 0), lamp, s + x * W * 0.46, o + D / 2 + A * i / 6, H - 0.62);
    bx(s - W / 2 - 0.2, o + D / 2 + 1.6, 0.3, 0.2, H - 1.2, 3.6, wood);
    for (const x of [-W / 2 + 0.6, W / 2 - 0.6]) bx(s + x, o + D / 2 + A - 0.3, 0, 0.14, H - 0.5, 0.14, black);
    // the name standing on the roof, a grey machine behind it
    const word = pic('drinks', drinks(), true); for (const d of [0, 0.12, 0.24]) flag(s - 3.2, o + D / 2 - 0.4 - d, H + 0.12, 7.4, 1.85, word); bx(s - 3.2, o + D / 2 - 0.55, H, 7.4, 0.14, 0.3, black); bx(s + 5.4, o - 0.5, H, 3.4, 2, 2.8, plain(0xb9bbb8));
    railing(s - W / 2 + 1, o + D / 2 + 5.4, s + W / 2 - 7, o + D / 2 + 5.4, 3.2);
  };
  if (year >= 2018) {
    bar(15.75 * bw, 7.3); bar(S(8.6), 12);
    { const s0 = 15.75 * bw + 10, s1 = 18 * bw - 10.2; bx((s0 + s1) / 2, 7.3, 0, s1 - s0, 9.6, 8, plain(0x3b2d25)); } // shut boards on from the bar to Toyota's container (42488180875)
    // bins between the bar and the stair's brick: a blue one on wheels, two grey (2018; held)
    const s = 15.27 * bw + 1.8; bx(s, 17.6, 0.5, 4.6, 3.1, 2.7, plain(0x2348a0, 0.6)); bx(s, 17.6, 3.6, 4.8, 0.2, 2.9, plain(0x1c3a86, 0.6)); for (const x of [-1.9, 1.9]) for (const d of [-1, 1]) tube(s + x, 17.6 + d, 0, 0.22, 0.22, 0.45, black, 8);
    for (const d of [20.4, 17.9]) { bx(s - 4.2, d, 0, 2.1, 3.5, 1.9, plain(0x6d7377, 0.7)); bx(s - 4.2, d, 3.5, 2.2, 0.2, 2, plain(0x595f63, 0.7)); }
  }
  // ---- café tables and folding chairs before the second bar and the deck's stair, slatted wood on black iron (2018; to 2021 by assumption) ----
  if (year >= 2018 && year <= 2021) {
    const wood = plain(0x9a6a3e), thin = black;
    for (let i = 0; i < 11; i++) {
      const s = S(8.4 + i * 0.36 + (rnd(i) - 0.5) * 0.12), o = 33 + (i % 2) * 6 + rnd(i + 5) * 2, t = rnd(i + 9) * 1.2;
      for (let j = -2; j <= 2; j++) { const g = new THREE.BoxGeometry(2.3, 0.08, 0.42); g.translate(0, 0, j * 0.46); put(g, wood, s, o, 2.4, t); } for (const x of [-0.8, 0.8]) for (const r of [-0.55, 0.55]) { const g = new THREE.BoxGeometry(0.08, 2.75, 0.08); g.rotateX(r); g.translate(x, 1.2, 0); put(g, thin, s, o, 0, t); }
      for (let q = 0; q < 3; q++) {
        const a = t + q * 2.1 + 0.3, C = (g: THREE.BufferGeometry, m: THREE.Material) => { g.translate(0, 0, 2.1); put(g, m, s, o, 0, a); };
        for (let j = 0; j < 3; j++) { const g = new THREE.BoxGeometry(1.35, 0.07, 0.36); g.translate(0, 1.5, (j - 1) * 0.42); C(g, wood); const b = new THREE.BoxGeometry(1.35, 0.26, 0.07); b.translate(0, 2.05 + j * 0.34, 0.72); C(b, wood); }
        for (const x of [-0.62, 0.62]) for (const r of [-0.42, 0.42]) { const g = new THREE.BoxGeometry(0.07, r > 0 ? 1.7 : 3.1, 0.07); g.rotateX(r * 0.8); g.translate(x, r > 0 ? 0.8 : 1.42, 0.05); C(g, thin); }
      }
    }
  }
}
