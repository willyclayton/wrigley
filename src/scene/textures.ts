import { backdrop, boardClub, eyelets, inningWords, liveTexture, ops, rate, type Now, type Pair } from './boards';
import * as THREE from 'three';
import { P2, hash } from './geom';
import { registerCache } from './cache';
import { empty, painted, renew } from './canvas';

const cache = registerCache(new Map<string, THREE.Texture>());
export function canvasTex(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, repeat = true, keep = true): THREE.CanvasTexture {
  const hit = cache.get(key); if (hit) { renew(hit, draw); return hit as THREE.CanvasTexture; }
  const t = painted(w, h, draw);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  if (keep) cache.set(key, t); return t;
}
export function speckle(c: CanvasRenderingContext2D, w: number, h: number, n: number, alpha: number, seed = 1) {
  for (let i = 0; i < n; i++) {
    const x = hash(i * 3 + seed) * w, y = hash(i * 7 + seed + 5) * h, d = hash(i * 13 + seed);
    c.fillStyle = d > 0.5 ? `rgba(255,255,255,${alpha * d})` : `rgba(0,0,0,${alpha * (1 - d)})`;
    c.fillRect(x, y, 1 + d * 2, 1 + d * 2);
  }
}

export const FIELD_MIN = -100, FIELD_SPAN = 560;

/** Dirt and grass colours by era (shared with the mound and bullpen geometry). */
/** Grass and dirt by era. The grass is matched to the turf in colour photographs, measured over the green pixels of each
 *  (research/LEARNINGS.md, S6): on screen it is a yellow-green, hue 80-95 degrees with red at 0.8-0.9 of green (c.1954
 *  postcard 0.75; sandberg-at-bat-1988 0.89; outfield-from-home-1995 0.90; junipers-2005 0.80; first-base-grandstand-2012
 *  0.76; upper-deck-panorama-2018 0.88; rooftop-view-sheffield-2024 0.83), where the model drew it a blue-green (hue
 *  100-120). From 2015 the dirt is redder and the grass deeper: the middle of upper-deck-panorama-2018, the 2022 aerial,
 *  video-board-and-ivy-2024 and grandstand-after-game-2025 (dirt: green 0.71 of red, blue 0.51; first-base-grandstand-2012
 *  is still tan). Before 2015 the grass was still drawn too light beside the dirt: green of the grass over green of the dirt is
 *  0.57 to 0.74 in the 1995 and 1997 photographs, 0.64 to 0.92 in 1988 (hazy), 0.55 in 2012, where the model gave 0.93; darkened in
 *  December 2026, the hue kept. No colour photograph shows the turf before 1937: drawn like 1937-69 a little drier, an assumption. */
export function fieldColors(year: number) {
  if (year < 1937) return { dirt: '#a78b68', grass: '#6a743b', grass2: '#606a35' };
  if (year < 1970) return { dirt: '#b79a72', grass: '#60703a', grass2: '#576734' };
  if (year < 1990) return { dirt: '#c2a57c', grass: '#637040', grass2: '#5a673a' };
  if (year < 2008) return { dirt: '#b07d57', grass: '#5b6639', grass2: '#525d33' }; // browner in outfield-from-home-1995 and grandstand-from-right-1997; placed at 1990
  if (year < 2015) return { dirt: '#b3845c', grass: '#596835', grass2: '#505e2f' };
  // 2015-: set against the two 2022 aerials put into plan (Wrigley_Field_in_line_with_home_plate.jpg, Wrigley_Field_S.jpg:
  // dirt 171,117,85 and grass 109,132,58 in the pictures, where the model gave 200,151,108 and 119,141,82)
  return { dirt: '#a2673f', grass: '#5a6e27', grass2: '#506223' };
}

/** Top-down painting of the playing surface, drawn directly in field feet. Chalk lines are geometry (see `diamond`),
 *  so the sheet can stay at 2048 px. Mowing by era: hand-kept and patchy before the war; plain with faint mower passes
 *  through the 1980s (c.1954 postcard, 1970 and 1988 photographs: public/photos/cubs-reds-1970.jpg, sandberg-at-bat-1988.jpg);
 *  straight bands by 1995 (public/photos/outfield-from-home-1995.jpg), placed at 1990; a crossed pattern from 2008, an
 *  assumption. 2018-21: broad bands along and across the line to centre field with a large check on the infield (public/photos/
 *  upper-deck-panorama-2018.jpg). 2022-: broad light and dark stripes along that line, 14 ft each, a fine check on the
 *  infield (three aerials of 2022, put into plan; the same bright and dark bands seen edge on in video-board-and-ivy-2024.jpg). */
export function fieldTexture(year: number, outline: P2[]): THREE.CanvasTexture {
  const era = year < 1937 ? 0 : year < 1990 ? 1 : year < 2008 ? 3 : year < 2018 ? 4 : year < 2022 ? 5 : 6;
  const sig = outline.length + ':' + outline.reduce((a, p) => a + p[0] * 3 + p[1], 0).toFixed(0);
  // 23 April and 1 May 1914 (federal-league-park-panorama-1914.jpg, weeghman-left-field-1914.jpg): turf over the whole square of the bases
  // and all the foul ground up to the stand; bare earth only in the band behind the bases. Held to the 1923 rebuilding, an assumption
  const turf14 = year < 1923;
  const pens = year >= 1937 && year < 2017, keyhole = year >= 1923 && year < 1950, track = turf14 ? 0 : year < 1937 ? 5 : year < 1982 ? 0 : year < 1990 ? 11 : year < 2015 ? 15 : 11, bare = year >= 1990 && year < 2004; // 2022 aerials: about 10-11 ft
  // 1937-81: grass to the foot of the outfield wall and of the stands (outfield-postcard-1954.jpg, cubs-reds-1970.jpg, left-field-
  // rooftops-1978.jpg; back to 1937 an assumption). The dirt track is first seen in 1988 (sandberg-at-bat-1988.jpg); 1982 is an assumption.
  return canvasTex('field12' + (turf14 ? 'w' : '') + (year < 1990 ? 'c' : '') + (year < 2004 ? 'd' : '') + era + (pens ? 'b' : '') + (keyhole ? 'k' : '') + track + (year >= 2015 ? 'p' : year >= 1990 ? 'r' : '') + sig, 2048, 2048, (c, w) => {
    const s = w / FIELD_SPAN, { dirt, grass, grass2 } = fieldColors(year);
    c.fillStyle = dirt; c.fillRect(0, 0, w, w);
    c.setTransform(s, 0, 0, -s, -FIELD_MIN * s, (FIELD_MIN + FIELD_SPAN) * s);
    const poly = () => { c.beginPath(); outline.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
    // a patch of drier or lusher grass fades out at its edge; a hard-edged one reads as a disc from the upper deck
    const patch = (x: number, y: number, rx: number, ry: number, rot: number, rgb: string, a: number) => {
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1.25); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.5, `rgba(${rgb},${a * 0.8})`); g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g; c.fillRect(-1.25, -1.25, 2.5, 2.5); c.restore();
    };
    const mow = (inner: boolean) => {
      if (era === 0) { // patchy, hand-kept turf with worn ground where the fielders stand
        for (let i = 0; i < 420; i++) patch(hash(i * 3) * 480 - 70, hash(i * 5) * 480 - 70, 8 + hash(i * 7) * 30, 6 + hash(i * 11) * 18, hash(i) * 3, hash(i) > 0.5 ? '160,150,80' : '30,60,20', hash(i) > 0.5 ? 0.08 : 0.09);
        if (!inner) for (const [x, y, r] of [[60, 290, 16], [215, 215, 18], [290, 60, 16], [118, 62, 9], [62, 118, 9]]) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(150,125,85,0.5)'); g.addColorStop(1, 'rgba(150,125,85,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
      } else if (era === 1) { // reel-mower passes, barely visible
        c.save(); c.rotate(Math.PI / 4);
        for (let i = -60; i < 60; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,210,0.022)' : 'rgba(0,30,0,0.03)'; c.fillRect(-700, i * 9, 1400, 9); }
        c.restore();
        for (let i = 0; i < 200; i++) patch(hash(i * 3) * 480 - 70, hash(i * 5) * 480 - 70, 10 + hash(i * 7) * 34, 8 + hash(i * 11) * 20, hash(i) * 3, hash(i) > 0.5 ? '170,160,90' : '20,60,20', hash(i) > 0.5 ? 0.06 : 0.07);
      } else if (era === 3) { // straight bands across the line from the plate to centre field: 10 ft from light to light and only 2-3% of contrast, measured in outfield-from-home-1995.jpg (junipers-2005.jpg has the same narrow bands, with a fainter second set not drawn)
        c.save(); c.rotate(Math.PI / 4);
        for (let i = -20; i < 110; i++) { c.fillStyle = i & 1 ? 'rgba(255,255,210,0.035)' : 'rgba(0,30,0,0.045)'; c.fillRect(i * 5, -700, 5, 1400); }
        c.restore();
      } else if (era >= 5) {
        const LT = (a: number) => `rgba(214,236,150,${a})`, DK = (a: number) => `rgba(0,24,0,${a})`;
        const bands = (bw: number, along: boolean, a: number) => { for (let i = -52; i < 52; i++) { c.fillStyle = i & 1 ? LT(a) : DK(a * 1.15); if (along) c.fillRect(-700, i * bw, 1500, bw); else c.fillRect(i * bw, -700, bw, 1500); } };
        c.save(); c.rotate(Math.PI / 4);
        if (inner) { const bw = era === 5 ? 11 : 4.5; bands(bw, true, 0.065); bands(bw, false, 0.065); }
        else if (era === 5) { bands(14, true, 0.07); bands(14, false, 0.05); }
        else bands(14, true, 0.095); // June 2022 aerial: the bands differ less than they did
        c.restore();
      } else { // crossed bands parallel to the two foul lines
        const bw = inner ? 9 : 15;
        for (const horiz of [true, false]) for (let i = -8; i < 40; i++) {
          c.fillStyle = i % 2 ? 'rgba(235,255,190,0.06)' : 'rgba(0,28,0,0.06)';
          if (horiz) c.fillRect(-120, i * bw, 700, bw); else c.fillRect(i * bw, -120, bw, 700);
        }
      }
    };
    poly(); c.fillStyle = grass; c.fill();
    c.save(); poly(); c.clip();
    // large-scale tone drift so the lawn is never one flat colour
    for (let i = 0; i < 40; i++) { const x = hash(i * 3.3) * 480 - 70, y = hash(i * 7.7) * 480 - 70, r = 40 + hash(i * 1.3) * 90; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, grass2 + '66'); g.addColorStop(1, grass2 + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    mow(false);
    if (era === 6) for (const lf of [true, false]) { // the foul grass is cut in narrow passes along each line (2022 aerials)
      c.save(); c.beginPath(); if (lf) c.rect(-100, 12, 97, 400); else c.rect(12, -100, 400, 97); c.clip();
      c.fillStyle = grass; c.fillRect(-100, -100, 560, 560);
      for (let i = 0; i < 24; i++) { c.fillStyle = i & 1 ? 'rgba(214,236,150,0.07)' : 'rgba(0,24,0,0.08)'; if (lf) c.fillRect(-3 - (i + 1) * 3, 0, 3, 460); else c.fillRect(0, -3 - (i + 1) * 3, 460, 3); }
      c.restore();
    }
    c.restore();
    poly(); c.strokeStyle = year >= 2015 ? '#a4765f' : year >= 1990 ? '#a06853' : dirt; c.lineWidth = track * 2; // tan dirt in 1988, red-brown by April 1994 (opening-day-1994.jpg, junipers-2005.jpg), placed at 1990
    c.lineJoin = 'round'; // warning track / cinder path
    if (track) { c.save();
      // in 1997 the grass runs to the foot of the wall down the first-base side (grandstand-from-right-1997.jpg); by 2004 there is dirt there
      // (night-from-rooftop-2004.jpg). Held for both sides, 1990 to 2003, an assumption; behind the plate the dirt stays.
      if (bare) { c.beginPath(); c.rect(-120, -120, 135, 135); c.rect(0, 0, 420, 420); c.rect(330, -80, 80, 80); c.rect(-80, 330, 80, 80); c.clip(); }
      c.stroke(); c.restore(); }
    // infield skin
    c.save(); c.beginPath(); if (turf14) c.rect(0, 0, 300, 300); else c.rect(-3, -3, 300, 300); c.clip();
    c.fillStyle = dirt; c.beginPath(); c.arc(42.78, 42.78, 95, 0, 7); c.fill(); c.restore();
    // foul-territory grass between the skin and the stands keeps its dirt cut-outs: plate circle and base cut-outs
    const g0 = turf14 ? -0.5 : 3, g1 = turf14 ? 89.5 : 84;
    c.fillStyle = grass; c.fillRect(g0, g0, g1, g1);
    c.save(); c.beginPath(); c.rect(g0, g0, g1, g1); c.clip(); mow(true); c.restore();
    c.fillStyle = dirt;
    if (!turf14) {
    // the circle round the plate: 16.5 to 17 ft in 1970, 1988 and 1995, 14.3 ft in 2018 (fitted cameras); the change is placed at 2015
    c.beginPath(); c.arc(0, 0, year >= 2015 ? 14.3 : 16.5, 0, 7); c.fill();
    if (year < 2004) for (const [x, y] of [[-12.5, 24.5], [24.5, -12.5]]) { c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill(); } // worn circles either side of the plate: 1970, 1988, 1995, 1997; gone by 2004
    if (year < 1990) for (const lf of [true, false]) { c.beginPath(); if (lf) c.rect(-23, 69, 6.5, 21); else c.rect(69, -23, 21, 6.5); c.fill(); } // the coaches' boxes on dirt in 1970, on grass by 1997
    // Dirt outside the foul lines: 3 ft at first. In 2018 and 2022 (fitted cameras) 5.4 ft from the plate circle to 66 ft, then 7.6 ft past the
    // bag, tapering to a corner at 125 ft. 1997, 2004 and 2012 show the same strip with its step, placed at 1990; before, an assumption.
    if (year >= 1990) for (const lf of [true, false]) { c.beginPath(); [[11, 0], [11, -5.4], [66, -5.4], [66, -7.6], [108, -7.6], [125.2, -4.9], [127, 0]].forEach(([x, y], i) => { const q: [number, number] = lf ? [y, x] : [x, y]; if (i) c.lineTo(...q); else c.moveTo(...q); }); c.closePath(); c.fill(); }
    c.save(); c.beginPath(); c.rect(-3, -3, 300, 300); c.clip();
    for (const [x, y, r] of [[90, 0, year >= 2015 ? 16.5 : 13], [0, 90, year >= 2015 ? 16.5 : 13], [90, 90, year >= 2015 ? 16.5 : 13], [41.7, 41.7, 9]] as number[][]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.restore();
    // Before 2015 the grass comes to within 1 to 2 ft of the chalk on the fair side (cubs-reds-1970.jpg, outfield-from-home-1995.jpg;
    // outfield-postcard-1954.jpg looks the same). The change is placed at 2015, an assumption: 2022 shows 3 ft on each side.
    const inside = year >= 2015 ? 6 : 4.8;
    c.fillStyle = year >= 2015 ? '#b58259' : dirt; c.fillRect(-3, 11, inside, 95); c.fillRect(11, -3, 95, inside); c.fillStyle = dirt;
    }
    if (keyhole) { c.save(); c.rotate(Math.PI / 4); c.fillRect(8, -2.2, 45, 4.4); c.restore(); } // worn path from plate to mound
    if (pens) for (const lf of [true, false]) {                                                   // bullpens along the foul lines (see park.ts PEN)
      const P = (d: number, o: number): [number, number] => lf ? [-o, d] : [d, -o];
      const [mx, my] = P(190, 8.3); c.beginPath(); c.ellipse(mx, my, lf ? 8 : 9, lf ? 9 : 8, 0, 0, 7); c.fill();
      const [x0, y0] = P(125.5, 0.8), [x1, y1] = P(133.5, 15.8); c.beginPath(); c.roundRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0), 2.5); c.fill();
    }
    // Worn landing areas and arc-shaped rake marks. These are surface variation,
    // not a reconstruction of any particular grounds crew's passes.
    c.save();
    for (const [x,y,r] of turf14 ? [] : [[0,0,12],[90,0,10],[0,90,10],[90,90,10],[41.7,41.7,8]]) {
      const worn = c.createRadialGradient(x,y,0,x,y,r);
      worn.addColorStop(0,'rgba(73,40,20,.30)'); worn.addColorStop(1,'rgba(73,40,20,0)');
      c.fillStyle = worn; c.fillRect(x-r,y-r,2*r,2*r);
      for (let i=0; i<110; i++) {
        const a = hash(i*9.8)*Math.PI*2, d = hash(i*3.1)*r;
        c.fillStyle = i%2 ? 'rgba(255,220,169,.16)' : 'rgba(78,40,14,.14)';
        c.beginPath(); c.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d,0.55,0.19,a*3,0,7); c.fill();
      }
    }
    for (let r=66; r<95; r+=0.68) {
      c.strokeStyle = 'rgba(105,65,34,.09)'; c.lineWidth = 0.22;
      c.beginPath(); c.arc(42.78,42.78,r,0.16,1.4); c.stroke();
    }
    c.restore();
    // dirt is never one colour either: raked, damp near the plate, scuffed at the bases
    c.save(); c.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 90; i++) { const x = hash(i * 2.9) * 300 - 60, y = hash(i * 6.1) * 300 - 60, r = 6 + hash(i * 1.1) * 22; const g = c.createRadialGradient(x, y, 0, x, y, r); const d = hash(i * 4.7) > 0.5; g.addColorStop(0, d ? 'rgba(60,40,20,0.10)' : 'rgba(255,240,210,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    c.restore();
    c.setTransform(1, 0, 0, 1, 0, 0);
    speckle(c, w, w, 70000, 0.045, 3);
  }, false);
}

export function brickTexture(tone: 'red' | 'old' = 'red'): THREE.CanvasTexture {
  return canvasTex('brick' + tone, 256, 256, (c, w, h) => {
    c.fillStyle = tone === 'red' ? '#6e5a50' : '#77685c'; c.fillRect(0, 0, w, h);
    const bw = 32, bh = 12;
    for (let r = 0; r < h / bh + 1; r++) for (let q = -1; q < w / bw + 1; q++) {
      const k = hash(r * 31 + q * 7);
      const base = tone === 'red' ? [150 + k * 30, 62 + k * 22, 46 + k * 16] : [140 + k * 28, 80 + k * 22, 60 + k * 18];
      c.fillStyle = `rgb(${base.map(v => v | 0).join(',')})`;
      c.fillRect(q * bw + (r % 2 ? bw / 2 : 0) + 1, r * bh + 1, bw - 2, bh - 2);
    }
    speckle(c, w, h, 2500, 0.08);
  });
}

/** Ivy over brick. `cover` 0..1 — how much of the wall the vines hide. */
export function ivyTexture(cover: number): THREE.CanvasTexture {
  return canvasTex('ivy' + cover.toFixed(2), 512, 256, (c, w, h) => {
    const b = brickTexture('red').image as HTMLCanvasElement;
    c.drawImage(b, 0, 0, 256, 256); c.drawImage(b, 256, 0, 256, 256);
    const n = Math.floor(9000 * cover * cover + 500 * cover);
    for (let i = 0; i < n; i++) {
      const x = hash(i * 3.1) * w;
      // young vines climb from the base, mature vines cover everything
      const top = cover > 0.8 ? 0 : h * (1 - cover * (0.55 + 0.6 * hash(Math.floor(x / 22))));
      const y = top + hash(i * 5.7) * (h - top);
      const g = hash(i * 9.3);
      c.fillStyle = `rgb(${(28 + g * 40) | 0},${(82 + g * 70) | 0},${(22 + g * 28) | 0})`;
      c.beginPath(); c.ellipse(x, y, 4 + g * 5, 3 + g * 4, g * 6, 0, 7); c.fill();
    }
    if (cover > 0.8) { c.fillStyle = 'rgba(0,25,0,0.18)'; for (let i = 0; i < 400; i++) { c.beginPath(); c.arc(hash(i) * w, hash(i * 2) * h, 6, 0, 7); c.fill(); } }
  });
}

export function seatTexture(color: string, tread: string): THREE.CanvasTexture {
  return canvasTex('seat' + color + tread, 256, 64, (c, w, h) => {
    c.fillStyle = tread; c.fillRect(0, 0, w, h);
    const n = 12, sw = (w - 22) / n;
    for (let i = 0; i < n; i++) {
      c.fillStyle = color; c.fillRect(22 + i * sw + 1.5, 6, sw - 3, h - 26);
      c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(22 + i * sw + 1.5, h - 24, sw - 3, 6);
      c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(22 + i * sw + 1.5, 6, sw - 3, 4);
    }
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, h - 5, w, 5);
  });
}

export function benchTexture(color: string, tread: string): THREE.CanvasTexture {
  return canvasTex('bench' + color + tread, 128, 64, (c, w, h) => {
    c.fillStyle = tread; c.fillRect(0, 0, w, h);
    c.fillStyle = color; c.fillRect(0, 10, w, 22);
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(0, 32, w, 5);
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(0, h - 4, w, 4);
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(w - 3, 0, 3, h);
  });
}

export function concreteTexture(key: string, base: string): THREE.CanvasTexture {
  return canvasTex('conc' + key, 256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); speckle(c, w, h, 5000, 0.07); });
}

/** One facade bay: used for the park exterior. */
/** One 19.5-ft bay of the street wall, 45.5 ft tall: ground storey to 10 ft, mezzanine to 25, upper band to 42, fascia.
 *  Bands measured from a 2007 photograph; skins by era from Pathy's year-by-year notes and the 1923, 1951 and later photos. */
export const facadeEra = (year: number) => (year >= 2016 ? 'r' : year >= 1959 ? 'p' : year >= 1938 ? 'g' : year >= 1927 ? 'c' : 'o');
export function facadeTexture(year: number): THREE.CanvasTexture {
  const era = facadeEra(year);
  return canvasTex('facade3' + era, 512, 1192, (c, W, Hh) => {
    c.scale(2, 2); const w = W / 2, h = Hh / 2;
    const Y = (ft: number) => h - ft / 45.5 * h; // feet above the sidewalk -> canvas y
    const band = (a: number, b: number, col: string) => { c.fillStyle = col; c.fillRect(0, Y(b), w, Y(a) - Y(b)); };
    const green = era === 'o' ? '#2f4a3c' : era === 'g' ? '#3a4a44' : '#1f3a2c';
    if (era === 'o') { // 1923-26: open steel frame, a white one-storey office block set under it
      band(0, 45.5, '#22272a'); band(0, 11, '#d9d6cc');
      c.fillStyle = '#39413f'; for (let i = 0; i < 4; i++) c.fillRect(20 + i * 60, Y(9), 34, Y(4.5) - Y(9));
      c.strokeStyle = '#51605a'; c.lineWidth = 5; for (const f of [14, 26, 38]) { c.beginPath(); c.moveTo(0, Y(f)); c.lineTo(w, Y(f)); c.stroke(); }
      c.lineWidth = 3; c.beginPath(); c.moveTo(0, Y(14)); c.lineTo(w, Y(38)); c.stroke(); // ramp
    } else if (era === 'c' || era === 'g') { // stucco mezzanine, open third level, tile-roofed booths at the sidewalk
      const wall = era === 'c' ? '#e9dfc2' : '#d9d6cc', trim = era === 'c' ? '#2f5a40' : '#c8502e';
      band(0, 25, wall); band(25, 42, '#20262a'); band(42, 45.5, wall);
      c.strokeStyle = '#59635f'; c.lineWidth = 2; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(i * w / 6, Y(42)); c.lineTo(i * w / 6, Y(25)); c.stroke(); }
      c.beginPath(); c.moveTo(0, Y(29)); c.lineTo(w, Y(29)); c.stroke();
      c.fillStyle = '#3b4444'; for (const x of [60, 150]) c.fillRect(x, Y(19), 34, Y(14) - Y(19));
      c.fillStyle = '#14181a'; c.fillRect(150, Y(9), 90, Y(0) - Y(9)); // gate
      c.fillStyle = wall; c.fillRect(22, Y(9), 96, Y(0) - Y(9)); c.fillStyle = '#2a3030'; c.fillRect(46, Y(7), 48, Y(3.4) - Y(7)); // ticket booth
      c.fillStyle = era === 'c' ? '#9c4a2e' : '#8f4a34'; c.fillRect(0, Y(11.5), w, Y(9) - Y(11.5)); // pent roof
      c.fillStyle = trim; c.fillRect(0, Y(25.6), w, 5); c.fillRect(0, Y(42.4), w, 4);
    } else if (era === 'p') { // 1959-2015: precast panels and stucco, dark green steel
      band(0, 10, '#a9a69e'); band(10, 25, '#bbb8b4'); band(25, 42, '#b3b0a8'); band(42, 45.5, '#d1d1d4');
      c.fillStyle = '#a5a29a'; c.fillRect(12, Y(41), w - 24, Y(26) - Y(41));
      c.fillStyle = '#5a6468'; for (const x of [58, 160]) c.fillRect(x, Y(19), 30, Y(14) - Y(19));
      c.fillStyle = '#14181a'; c.fillRect(140, Y(8), 96, Y(0) - Y(8));
      c.fillStyle = '#2a3030'; for (const x of [22, 78]) c.fillRect(x, Y(7.2), 40, Y(3.2) - Y(7.2));
      c.fillStyle = green; c.fillRect(0, Y(10), w, 8); c.fillRect(0, Y(25), w, 6); c.fillRect(0, Y(42), w, 4);
    } else { // 2016-: cream stucco, green steel and gates, clay-tile pent roof, brick course, open concourse
      band(0, 10, '#d9d2bc'); band(10, 23, '#d9d2bc'); band(23, 25, '#a8563a'); band(25, 42, '#1b2422'); band(42, 45.5, '#d1d1d4');
      c.strokeStyle = green; c.lineWidth = 3; for (let i = 0; i <= 6; i++) { c.beginPath(); c.moveTo(i * w / 6, Y(42)); c.lineTo(i * w / 6, Y(25)); c.stroke(); }
      for (const f of [29, 42]) { c.beginPath(); c.moveTo(0, Y(f)); c.lineTo(w, Y(f)); c.stroke(); }
      c.fillStyle = '#22382e'; for (const x of [54, 156]) c.fillRect(x, Y(20), 40, Y(14) - Y(20));
      c.fillStyle = '#14201a'; c.fillRect(36, Y(8.6), w - 72, Y(0) - Y(8.6));
      c.strokeStyle = '#2f5b43'; c.lineWidth = 2.5; for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(36 + i * (w - 72) / 10, Y(8.6)); c.lineTo(36 + i * (w - 72) / 10, Y(0)); c.stroke(); }
      c.fillStyle = '#b4502f'; c.fillRect(0, Y(12), w, Y(9) - Y(12));
    }
    // the open level: steel bracing and the ramp behind it, catching a little light
    if (era !== 'p') {
      const y0 = Y(era === 'o' ? 38 : 42), y1 = Y(era === 'o' ? 14 : 25);
      const g2 = c.createLinearGradient(0, y0, 0, y1); g2.addColorStop(0, 'rgba(0,0,0,0.45)'); g2.addColorStop(0.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(120,130,120,0.16)'); c.fillStyle = g2; c.fillRect(0, y0, w, y1 - y0);
      c.strokeStyle = era === 'r' ? '#2c5a41' : '#56665e'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(0, y1); c.lineTo(w / 2, y0); c.lineTo(w, y1); c.stroke();
      c.lineWidth = 1.2; c.strokeStyle = 'rgba(170,175,165,0.5)'; c.beginPath(); c.moveTo(0, y1 - 14); c.lineTo(w, y1 - 14); c.moveTo(0, y1 - 26); c.lineTo(w, y1 - 26); c.stroke(); // ramp rails
    }
    // windows: frames, sash bars and a sky reflection
    if (era !== 'o') for (const x of era === 'r' ? [54, 156] : era === 'p' ? [58, 160] : [60, 150]) {
      const ww = era === 'r' ? 40 : era === 'p' ? 30 : 34, yT = Y(era === 'r' ? 20 : 19), hh = Y(14) - yT;
      const g3 = c.createLinearGradient(0, yT, 0, yT + hh); g3.addColorStop(0, 'rgba(150,180,200,0.35)'); g3.addColorStop(1, 'rgba(20,30,40,0.1)'); c.fillStyle = g3; c.fillRect(x, yT, ww, hh);
      c.strokeStyle = era === 'r' ? '#22382e' : '#e6e2d6'; c.lineWidth = 2; c.strokeRect(x, yT, ww, hh); c.beginPath(); c.moveTo(x + ww / 2, yT); c.lineTo(x + ww / 2, yT + hh); c.moveTo(x, yT + hh / 2); c.lineTo(x + ww, yT + hh / 2); c.stroke();
      c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x - 2, yT + hh, ww + 4, 3);
    }
    if (era === 'r') { // brick base course under the stucco
      for (let r = 0; r < 4; r++) for (let q = 0; q < 16; q++) { const k = hash(r * 7 + q * 3); c.fillStyle = `rgb(${(150 + k * 30) | 0},${(70 + k * 20) | 0},${(52 + k * 14) | 0})`; c.fillRect(q * 16 + (r % 2 ? 8 : 0) - 8, Y(3) + r * 10, 15, 9); }
      c.fillStyle = '#14201a'; c.fillRect(36, Y(8.6), w - 72, Y(0) - Y(8.6));
      c.strokeStyle = '#2f5b43'; c.lineWidth = 2; for (let i = 0; i <= 14; i++) { c.beginPath(); c.moveTo(36 + i * (w - 72) / 14, Y(8.6)); c.lineTo(36 + i * (w - 72) / 14, Y(0)); c.stroke(); }
      c.lineWidth = 3; for (const f of [8.4, 4.4, 0.6]) { c.beginPath(); c.moveTo(36, Y(f)); c.lineTo(w - 36, Y(f)); c.stroke(); }
    }
    // weathering: streaks under the ledges, grime at the sidewalk, shade under the top
    for (let i = 0; i < 26; i++) { const x = hash(i * 3.1) * w, y = [Y(42), Y(25), Y(10)][i % 3], l = 14 + hash(i * 5.3) * 46; const g4 = c.createLinearGradient(0, y, 0, y + l); g4.addColorStop(0, 'rgba(50,44,36,0.16)'); g4.addColorStop(1, 'rgba(50,44,36,0)'); c.fillStyle = g4; c.fillRect(x, y, 2 + hash(i) * 5, l); }
    const g5 = c.createLinearGradient(0, Y(3.5), 0, h); g5.addColorStop(0, 'rgba(40,36,30,0)'); g5.addColorStop(1, 'rgba(40,36,30,0.28)'); c.fillStyle = g5; c.fillRect(0, Y(3.5), w, h);
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, 0, w, 5);
    speckle(c, w, h, 9000, 0.05);
  });
}

/** Rear wall of the upper deck: light, with a blind segmental arch in each bay. */
export const archWallKey = (year: number) => (year >= 2016 ? '#c9c5b5' : year >= 1959 ? '#c4c1ba' : year >= 1938 ? '#d9d6cc' : '#e9dfc2');
/** Which finish the upper deck's rear wall has: 'b' blind arches under a window strip as in 2007 (from 2016 and before 1988 see upperRear.ts),
 *  'a' the open arches of 1951. The 'a'-'b' change is put at the 1988 roof works, an assumption. */
/** The 1923-33 roof sign: open capitals standing on a light frame of two rails, with the sky between the letters
 *  (1923 photograph research/img/p2/facade-old/1923_relocation_clark_addison_popmech.jpg). The canvas is 10:1; the
 *  letters fill about 70% of its height. The letter face is not legible in the photograph: plain block capitals are an
 *  assumption. */
export function openSignTexture(text: string): THREE.CanvasTexture {
  return canvasTex('opensign' + text, 1024, 102, (c, w, h) => {
    c.fillStyle = '#3b3e3a'; for (const y of [h * 0.3, h * 0.72]) c.fillRect(0, y, w, 3);
    c.fillStyle = '#efebdf'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 96px Arial, sans-serif';
    c.fillText(text, w / 2, h / 2 + 4, w - 16);
  }, false);
}

/** The field-level board of 1923-36: a count panel and a line-score grid. It is not documented in detail, so the layout is the 1914
 *  board's (an assumption), live, with the day's other National League games under the Cubs' own. */
export function oldBoardTexture(home: string, vis: string): THREE.CanvasTexture {
  const face = backdrop(800, 560, c => {
    const w = 800, h = 560; c.fillStyle = '#1c3a2c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8e4d6'; c.lineWidth = 4; c.strokeRect(8, 8, w - 16, h - 16);
    c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '700 30px Arial, sans-serif'; ['BATTER', 'BALL', 'STRIKE', 'OUT', 'UMPIRE'].forEach((t, i) => { c.fillStyle = '#e8e4d6'; c.fillText(t, 30, 70 + i * 96); c.fillStyle = '#0b1410'; c.fillRect(190, 46 + i * 96, 70, 48); });
    for (let r = 0; r < 8; r++) for (let i = 0; i < 9; i++) { c.fillStyle = '#0b1410'; c.fillRect(462 + i * 35, 40 + r * 60, 28, 40); }
    speckle(c, w, h, 3000, 0.05);
  });
  return liveTexture(800, 560, (c, w, h, now) => {
    c.drawImage(face, 0, 0, w, h); c.textBaseline = 'middle'; const ink = '#e8e4d6';
    lineRows(c, now, home, vis, 4, { name: (t, r) => { c.fillStyle = ink; c.textAlign = 'left'; c.font = '700 22px Arial, sans-serif'; c.fillText(t, 300, 60 + r * 60, 150); }, run: (n, i, r) => { c.fillStyle = ink; c.textAlign = 'center'; c.font = '700 24px Arial, sans-serif'; c.fillText(n, 476 + i * 35, 61 + r * 60, 26); } });
    if (now) { c.fillStyle = ink; c.textAlign = 'center'; c.font = '700 36px Arial, sans-serif'; [now.bat ? now.year < 1932 ? now.bat.order : now.bat.num ?? 0 : 0, now.balls, now.strikes, now.outs].forEach((n, i) => { if (n) c.fillText(String(n), 225, 71 + i * 96); }); }
  });
}
/** The plain line-score rows of the early boards: the game here on the first two, then others of the same league, `pairs` in all. A half
 *  inning goes up once it is over; one with runs in shows them as they score. */
export function lineRows(c: CanvasRenderingContext2D, now: Now | null, home: string, vis: string, pairs: number, d: { name: (t: string, r: number) => void; run: (n: string, i: number, r: number) => void }) {
  if (!now) { d.name(vis.toUpperCase(), 0); d.name(home.toUpperCase(), 1); return; }
  const lg = now.home === 'CHF' ? 2 : 0, open = now.phase === 'game' && !now.between;
  d.name(boardClub(now.vis, now.year), 0); d.name('CHICAGO', 1); if (now.phase !== 'pre') now.line.forEach((l, r) => l.slice(0, 9).forEach((n, i) => { if (!(open && r === now.half && i === now.inning - 1) || n) d.run(String(n), i, r); }));
  now.pairs.filter(p => p.lg === lg && p.say !== 'none').slice(0, pairs - 1).forEach((p, k) => { d.name(boardClub(p.vis, now.year), 2 + k * 2); d.name(boardClub(p.home, now.year), 3 + k * 2); p.line.forEach((l, r) => l.slice(0, 9).forEach((n, i) => d.run(String(n), i, 2 + k * 2 + r))); if (p.hot) d.run(String(p.hot[1]), p.line[p.hot[0]].length, 2 + k * 2 + p.hot[0]); });
}

export function windowTexture(era: 'old' | 'new'): THREE.CanvasTexture {
  return canvasTex('win' + era, 64, 64, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,0.10)'; c.fillRect(0, h - 5, w, 5);
    c.fillStyle = era === 'old' ? '#2b3138' : '#31404d'; c.fillRect(18, 12, 28, 36);
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(16, 46, 32, 4);
    c.strokeStyle = 'rgba(220,220,210,0.8)'; c.lineWidth = 2; c.strokeRect(18, 12, 28, 36); c.beginPath(); c.moveTo(18, 30); c.lineTo(46, 30); c.stroke();
  });
}

export function roofTexture(base: string): THREE.CanvasTexture {
  return canvasTex('roof' + base, 256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h); speckle(c, w, h, 4000, 0.05);
    c.fillStyle = 'rgba(0,0,0,0.16)'; for (let i = 0; i < 4; i++) c.fillRect(0, i * 64, w, 2);
    c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(0, 0, 3, h);
    c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(3, 0, 3, h);
  });
}

export function glassTexture(): THREE.CanvasTexture {
  return canvasTex('glass', 64, 64, (c, w, h) => {
    c.fillStyle = '#b9c2c6'; c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5d7f96'); g.addColorStop(1, '#2c4254');
    c.fillStyle = g; c.fillRect(4, 5, w - 8, h - 10);
  });
}

/** Suite and press-box glazing: dark tinted glass in dark mullions, with the warm lights of the rooms behind (2021, 2024
 *  photographs; lit at night in 2016). One tile is one bay, 10 ft wide by 8 ft. */
export function suiteGlassTexture(): THREE.CanvasTexture {
  return canvasTex('suiteglass', 128, 96, (c, w, h) => {
    c.fillStyle = '#1b2124'; c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a3832'); g.addColorStop(0.35, '#1f2a30'); g.addColorStop(1, '#16202a');
    c.fillStyle = g; c.fillRect(4, 4, w - 8, h - 8);
    c.fillStyle = 'rgba(255,214,150,0.85)'; for (const x of [0.25, 0.7]) { c.beginPath(); c.ellipse(x * w, 13, 7, 3, 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgba(255,200,140,0.18)'; c.fillRect(8, 18, w - 16, 26);
    c.fillStyle = 'rgba(160,190,205,0.10)'; c.beginPath(); c.moveTo(10, h - 6); c.lineTo(50, 6); c.lineTo(66, 6); c.lineTo(26, h - 6); c.fill();
    c.fillStyle = '#121618'; c.fillRect(0, 0, 4, h); c.fillRect(w / 2 - 1, 0, 3, h); c.fillRect(0, h * 0.62, w, 3);
  });
}

/** One bay of the wall behind the mezzanine boxes, 9.2 ft high from their floor: 1997 a dark doorway in a cream wall (19.2 ft),
 *  2012 three small dark windows between cream piers (9.6 ft), 2025 one wide pane in a dark frame (about 12.8 ft). */
export function mezzWallTexture(look: number): THREE.CanvasTexture {
  return canvasTex('mezzWall' + look, 256, 184, (c, w, h) => {
    const y = (ft: number) => h - (ft - 41.4) / 9.2 * h, wall = look === 25 ? '#4b4539' : '#c6c1b1';
    c.fillStyle = wall; c.fillRect(0, 0, w, h);
    if (look === 97) { c.fillStyle = '#23211f'; c.fillRect(w * 0.3, y(48.6), w * 0.34, h); c.fillStyle = '#a9a493'; c.fillRect(0, y(50.2), w, 4); c.fillRect(0, 0, 5, h); return; }
    if (look === 12) {
      const a = w * 0.13, ww = (w - a * 1.25) / 3; c.fillStyle = '#d8d4c6'; c.fillRect(0, 0, a, h);
      for (let i = 0; i < 3; i++) { const x = a + i * ww + 5; c.fillStyle = '#1b2327'; c.fillRect(x, y(49), ww - 7, y(46.4) - y(49)); c.fillStyle = 'rgba(140,165,180,0.35)'; c.fillRect(x, y(47.2), ww - 7, y(46.4) - y(47.2)); }
      c.fillStyle = '#8f8c80'; c.fillRect(a, y(46.3), w, 3); return;
    }
    const x = w * 0.13; c.fillStyle = '#6a6151'; c.fillRect(x - 6, y(49.2), w * 0.74 + 12, y(46) - y(49.2));
    const g = c.createLinearGradient(0, y(49), 0, y(46.2)); g.addColorStop(0, '#7d95a8'); g.addColorStop(1, '#a9bccb'); c.fillStyle = g; c.fillRect(x, y(49), w * 0.74, y(46.2) - y(49));
  });
}

/** A roof flag: a pennant or championship year since 2016 (light blue, red with white figures, white with blue figures,
 *  blue with white), plain colours before. */
export function roofFlagTexture(key: string): THREE.CanvasTexture {
  return canvasTex('roofflag' + key, 160, 112, (c, w, h) => {
    const yr = key.length === 4, k = yr ? +key % 4 : +key;
    const sch = yr ? [['#8fb8de', '#0e3386'], ['#c62a2f', '#ffffff'], ['#f6f5ef', '#0e3386'], ['#0e3386', '#ffffff']][k] : [['#c62a2f', ''], ['#f6f5ef', '#c62a2f'], ['#2f6a4c', ''], ['#0e3386', ''], ['#e3b93a', ''], ['#f6f5ef', '#0e3386']][k];
    c.fillStyle = sch[0]; c.fillRect(0, 0, w, h);
    if (yr) { c.fillStyle = sch[1]; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 66px Arial, Helvetica, sans-serif'; c.fillText(key, w / 2, h / 2 + 4, w - 16); }
    else if (sch[1]) { c.fillStyle = sch[1]; c.fillRect(0, h / 3, w, h / 3); }
    weave(c, w, h);
  }, false);
}

/** Boards on the front of the upper deck toward right field in 2012, read in public/photos/first-base-grandstand-2012.jpg: 130 by 4 ft. */
export function rightDeckSigns12(): THREE.CanvasTexture {
  return canvasTex('deckRight12', 2600, 80, (c, w, h) => {
    const f = w / 130; c.fillStyle = '#12171c'; c.fillRect(0, 0, w, h); c.textBaseline = 'middle'; c.textAlign = 'left';
    c.fillStyle = '#eef0f2'; c.fillRect(0, 0, 31.8 * f, h); c.fillStyle = '#2c4f9e'; c.font = '700 32px Arial, sans-serif'; c.fillText('Where do you', 2.2 * f, h * 0.3, 11.5 * f); c.fillText('want to sit?', 2.6 * f, h * 0.7, 10.5 * f);
    c.font = '900 62px Arial Narrow, Arial, sans-serif'; c.fillText('Stub', 15.6 * f, h * 0.52, 6.6 * f); c.fillStyle = '#d8322e'; c.fillText('Hub!', 22.3 * f, h * 0.52, 7.4 * f);
    for (const x0 of [36.5, 90.5]) for (let i = 0; i < 4; i++) cubsRoundel(c, (x0 + i * 3.4) * f, h / 2, 1.45 * f);
    c.fillStyle = '#f2f2ee'; c.textAlign = 'center'; c.font = '700 40px Arial, sans-serif'; c.fillText('FINAL SCORE', 69 * f, h * 0.36);
    c.fillStyle = '#2f4fae'; c.fillRect(103.4 * f, 0, w, h); c.fillStyle = '#ffffff'; c.font = '700 40px Georgia, serif'; c.fillText('Liberty Mutual', 110 * f, h * 0.4, 9 * f); c.font = '700 17px Arial, sans-serif'; c.fillText('INSURANCE', 110 * f, h * 0.76);
    c.font = '700 44px Arial, sans-serif'; c.fillText('Auto. Home. Life.', 122.3 * f, h * 0.46, 13 * f);
  }, false);
}
/** The sign on the rim of the mezzanine in 2012 (same photograph): four rings, red letters, a small blue panel whose upper line cannot be read. */
export function mezzSign12(): THREE.CanvasTexture {
  return canvasTex('mezzSign12', 588, 64, (c, w, h) => {
    c.fillStyle = '#4b6a56'; c.fillRect(0, 0, w, h); c.lineWidth = 7; c.strokeStyle = '#f4f6fa'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(32 + i * 37, h / 2, 23, 0, 7); c.stroke(); }
    c.fillStyle = '#d3123a'; c.textBaseline = 'middle'; c.font = '900 66px Arial, sans-serif'; c.fillText('Audi', 205, h / 2 + 2, 215);
    c.fillStyle = '#2d5f83'; c.fillRect(440, 2, w - 442, h - 4); c.fillStyle = '#eef3f6'; c.textAlign = 'center'; c.font = '800 34px Arial, sans-serif'; c.fillText('Suite', 512, h * 0.68);
  }, false);
}
/** The cover of the rolled infield tarp in 2012 (same photograph): four wordmarks, each with a small white peak beside it. */
export function tarpCover12(): THREE.CanvasTexture {
  return canvasTex('tarpCover12', 1664, 86, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4560b4'); g.addColorStop(0.35, '#33499a'); g.addColorStop(1, '#222f6c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e9ecf4'; c.textBaseline = 'middle'; c.font = '700 54px Arial, sans-serif';
    for (let i = 0; i < 4; i++) { const x = 70 + i * 400; c.beginPath(); c.moveTo(x, 62); c.lineTo(x + 30, 20); c.lineTo(x + 40, 38); c.lineTo(x + 54, 26); c.lineTo(x + 74, 62); c.lineTo(x + 40, 52); c.fill(); c.fillText('Invesco', x + 88, h / 2 + 3, 180); }
  }, false);
}

/** The stars and stripes: 48 stars in six even rows from 1912, 50 in nine staggered rows from July 1960 (the 49 of the year between is not drawn). */
export function usFlagTexture(stars: 48 | 50): THREE.CanvasTexture {
  return canvasTex('usflag' + stars, 760, 400, (c, w, h) => {
    for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f1eee4' : '#a81f31'; c.fillRect(0, (i * h) / 13, w, h / 13 + 1); }
    const W = w * 0.4, H = (h * 7) / 13, star = (x: number, y: number, r: number) => { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.382 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
    c.fillStyle = '#26305f'; c.fillRect(0, 0, W, H); c.fillStyle = '#f1eee4';
    if (stars === 48) for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) star(W * (k + 0.75) / 8.5, H * (r + 0.75) / 6.5, 13);
    else for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) star(W * (1 + 2 * k + r % 2) / 12, H * (r + 1) / 10, 12.5);
    weave(c, w, h);
  }, false);
}
/** Cloth close to: the threads, seams along the edges, and the heading at the hoist with its two grommets. */
function weave(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = 'rgba(0,0,0,0.035)'; for (let x = 0; x < w; x += 3) c.fillRect(x, 0, 1, h); for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
  c.fillStyle = 'rgba(0,0,0,0.10)'; c.fillRect(0, h * 0.022, w, 1.5); c.fillRect(0, h * 0.978, w, 1.5); c.fillRect(w * 0.985, 0, 1.5, h);
  c.fillStyle = '#ded9c8'; c.fillRect(0, 0, w * 0.014, h);
}
/** The flag run up over the scoreboard after a win: white with a blue W since the early 1980s, before that blue with a white W
 *  (1977 photograph, research/img/p2/scoreboard/1977_end_sheffield_wall_winflag.jpg; Nov 2016, 2016_back_from_redline_W.jpg). */
export function winFlagTexture(white: boolean): THREE.CanvasTexture {
  return canvasTex('winflag' + white, 600, 400, (c, w, h) => {
    const [bg, ink] = white ? ['#f4f2ea', '#0e2f78'] : ['#1b2f66', '#f1eee4']; c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.strokeStyle = ink; c.lineWidth = 50; c.lineJoin = 'miter'; c.miterLimit = 6; c.beginPath(); c.save(); c.rect(0, h * 0.17, w, h * 0.66); c.clip(); c.beginPath();
    [[0.24, 0.08], [0.375, 0.86], [0.5, 0.26], [0.625, 0.86], [0.76, 0.08]].forEach(([x, y], k) => (k ? c.lineTo(x * w, y * h) : c.moveTo(x * w, y * h))); c.stroke(); c.restore();
    weave(c, w, h);
  }, false);
}

/** Face of the 1937 centre-field scoreboard, 75 x 27 ft, laid out from a 2025 photograph: league headings and UMPIRES across the
 *  top, six games a side as pairs of rows with pitchers' numbers and ten inning slots, the BATTER / BALL / STRIKE / OUT figures down
 *  the middle, and the inning numbers along the bottom. Fewer games are shown for the years with fewer clubs (4 a side to 1960, 5 to
 *  1968). Reddish brown until it was painted green in 1944. It is live (boards.ts), and works as its photographs show:
 *  - a half inning's runs go up when it is over; before that its slot is empty until a run scores, then a yellow figure (the MLB
 *    club's guide and NPR, 12 August 2017; the slot of the inning under way is bare in the 2007 and 2025 photographs). Yellow before
 *    2017 is an assumption.
 *  - a finished game has its total in the tenth column (1997: New York 3, Cubs 8; 7 September 2025: Seattle 18, Atlanta 2).
 *  - a game still to come at night reads NITE GAME and an idle pair NO GAME, over the two rows (1983, 1995, 2013).
 *  - a count of nothing is left dark (1988, 2025). BATTER is a uniform number: 22 is Buckner in 1983, 23 Sandberg in 1988.
 *  - the Cubs' rows are the fourth pair in 1983 and the last from 1988 on, between red lines. The white rules are missing in 1983 and
 *    there in 1988; the red lines are held back to 1969 from 1977. Between those dates each is an assumption.
 *  Umpires' and other clubs' pitchers' numbers are not known and stay blank. */
export function scoreboardTexture(year: number, home: string, vis: string): THREE.CanvasTexture {
  const green = year >= 1944, games = year < 1961 ? 4 : year < 1969 ? 5 : 6, own = year >= 1969 && year < 1988 ? 3 : games - 1, ruled = year >= 1988, red0 = year >= 1969;
  // Two layouts, both measured in feet from the top left corner of the 75 x 27 ft face. To 1968: league names at the outer ends, the
  // inning numbers over four pairs of rows (outfield-postcard-1954.jpg; its yellow bottom line at the sides is not legible and is left
  // out). From 1988 in sandberg-at-bat-1988.jpg, outfield-from-home-1995.jpg, scoreboard-2003.jpg and center-field-scoreboard-2025.jpg,
  // which agree within half a foot: league names toward the middle, up on the raised part of the top edge, inning numbers at the foot.
  // The change is put at 1969, when six games a side needed the room: an assumption. The canvas begins 2 ft above the ends of the face.
  const early = year < 1969, W = 2048, H = 792, F = W / 75, X = (ft: number) => ft * F, S = X, Y = (ft: number) => (ft + 2) * F, ink = '#f4f2ea', slot = '#0b130f', hot = '#ffd23c', top = early ? 8.6 : 2.7, bot = early ? 24 : 24.9, rh = (bot - top) / (games * 2), px = Math.min(41, rh * F * 0.8);
  const L = early ? 1.5 : 1.9, R = early ? 45.6 : 45.8, xi = (x0: number, i: number) => x0 + 12.54 + i * 1.51; // centre of inning slot i (1..10)
  const sans = (p: number, wt = 800) => `${wt} ${p}px "Arial Narrow", "Helvetica Neue", Arial, sans-serif`;
  const text = (c: CanvasRenderingContext2D, t: string, x: number, y: number, p: number, align: CanvasTextAlign = 'center', col = ink, squeeze = 0.82, max?: number) => { c.save(); c.translate(X(x), Y(y)); c.scale(squeeze, 1); c.font = sans(p); c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, 0, 0, max && X(max) / squeeze); c.restore(); };
  const face = backdrop(W, H, c => {
    const line = (x0: number, y0: number, x1: number, y1: number, col = ink, wd = 0.22) => { c.strokeStyle = col; c.lineWidth = wd * F; c.beginPath(); c.moveTo(X(x0), Y(y0)); c.lineTo(X(x1), Y(y1)); c.stroke(); };
    // green face: a lighter olive before the 2010 repaint (1977 and 1997 photographs), a darker blue-green after (2013 and
    // 2025 photographs; research/catalog/scoreboard.md 3.2)
    c.fillStyle = green ? (year >= 2010 ? '#243833' /* reads 41,58,57 in center-field-scoreboard-2025.jpg */ : year >= 1988 ? '#35483f' /* dark blue-green in 1988, 1995 and 1997 */ : '#4a5a45') : '#6a3b2b'; c.fillRect(0, 0, W, H); speckle(c, W, H, 6000, 0.04);
    // the league names are set to their measured widths: 14.9 and 14.4 ft from 1988, about 14 and 15 in 1954
    const wide = (t: string, x: number, y: number, cap: number, w: number) => { c.save(); c.translate(X(x), Y(y)); c.font = `800 ${cap * F / 0.72}px "Helvetica Neue", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ink; c.scale(S(w) / c.measureText(t).width, 1); c.fillText(t, 0, S(cap * 0.04)); c.restore(); };
    if (early) { wide('NATIONAL', 11.9, 3.4, 2.4, 14); wide('AMERICAN', 62.5, 3.4, 2.4, 15); wide('UMPIRES', 37.9, 1.1, 1.3, 8); } else { wide('NATIONAL', 22.5, 0.5, 2.7, 14.9); wide('AMERICAN', 53, 0.5, 2.7, 14.4); wide('UMPIRES', 37.9, 0.8, 1.5, 7.8); }
    for (const x0 of [L, R]) {
      if (early) for (let g = 1; g < games; g++) line(x0, top + g * 2 * rh, x0 + 28.6, top + g * 2 * rh, '#b9cfc4', 0.3);
      if (ruled) { for (let g = 0; g <= games; g++) line(x0, top + g * 2 * rh, x0 + 28.3, top + g * 2 * rh); for (const i of [3.5, 6.5, 9.5, 10.5]) line(xi(x0, i), top, xi(x0, i), bot); }
      if (red0 && (x0 === L || !ruled)) for (const g of [own, own + 1]) line(x0, top + g * 2 * rh, x0 + 28.3, top + g * 2 * rh, '#d8352a', 0.3);
      const yl = early ? 7.5 : 25.9; text(c, 'SP', x0 + 1.2, yl, 36); text(c, 'RP', x0 + 4.1, yl, 36); if (early) text(c, 'INNINGS', x0 + 21.5, 5.4, 40); else text(c, 'INNING', x0 + 5.7, yl, 36, 'left');
      for (let i = 1; i <= 10; i++) text(c, String(i), xi(x0, i), yl, 38);
    }
    for (const [i, lab] of ['PLATE', '1ST', '2ND', '3RD'].entries()) text(c, lab, 32.5 + i * 3.6, early ? 2.7 : 2.35, 24);
    wide('BATTER', 37.8, early ? 6.2 : 5.5, 1.5, 6.4); text(c, 'BALL', 33.5, 12.6, 36); text(c, 'STRIKE', 42.4, 12.6, 36); text(c, 'OUT', 38, 18.3, 36);
    for (const [x, y, w, h] of [[36.5, 8.5, 1.9, 2.8], [39.0, 8.5, 1.9, 2.8], [33.5, 14.8, 1.9, 3], [38, 14.8, 1.9, 3], [42.4, 14.8, 1.9, 3], [38, 20.8, 1.9, 3]]) { c.fillStyle = slot; c.globalAlpha = 0.4; c.fillRect(X(x - w / 2), Y(y - h / 2), X(w), S(h)); c.globalAlpha = 1; }
    // the yellow hits line: read in the 1983, 1997 and 2025 photographs, there but not legible in the 1951 aerial, held back to 1944
    if (green) { text(c, 'VIS', 32.9, 24, 44, 'center', '#f0c93a'); text(c, 'HITS', 38, 24, 40, 'center', '#f0c93a'); text(c, 'CUBS', 43.2, 24, 44, 'center', '#f0c93a'); }
  });
  return liveTexture(W, H, (c, _w, _h, now) => {
    c.drawImage(face, 0, 0, W, H);
    const rows = (x0: number, at: number, p: Pair, sp?: (number | null)[][]) => {
      const y = (r: number) => top + (at * 2 + r + 0.5) * rh, put = (t: string, i: number, r: number, col = ink) => text(c, t, xi(x0, i), y(r), px, 'center', col), dark = (i: number, r: number) => { c.fillStyle = slot; c.fillRect(X(xi(x0, i) - 0.55), Y(y(r) - rh * 0.36), X(1.1), S(rh * 0.72)); };
      for (const r of [0, 1]) { text(c, boardClub(r ? p.home : p.vis, year), x0 + 5.7, y(r), px, 'left', ink, 0.82, 7.5); (sp?.[r] ?? []).forEach((n, k) => { if (n !== null) text(c, String(n), x0 + (k ? 4.1 : 1.2), y(r), px); }); }
      if (p.say === 'nite' || p.say === 'none') { [...(p.say === 'nite' ? 'NITE' : 'NO')].forEach((l, k) => put(l, k + (p.say === 'nite' ? 1 : 1.4), 0)); [...'GAME'].forEach((l, k) => put(l, k + 5, 1)); return; }
      if (p.say !== 'line') return;
      for (const r of [0, 1]) { const l = p.line[r], from = Math.max(0, l.length - (p.final ? 9 : 10)); l.slice(from).forEach((n, k) => put(String(n), k + 1, r)); if (p.final) put(String(p.final[r]), 10, r); else if (p.hot?.[0] === r) put(String(p.hot[1]), Math.min(10, l.length + 1 - from), r, hot); }
      if (!p.final) dark(Math.min(10, p.line[p.done % 2].length + 1), p.done % 2 ? 1 : 0), p.hot && put(String(p.hot[1]), Math.min(10, p.line[p.hot[0]].length + 1), p.hot[0], hot);
    };
    if (!now) { text(c, vis.replace(/ \(.*/, '').toUpperCase(), L + 5.7, top + (own * 2 + 0.5) * rh, px, 'left'); text(c, year >= 1969 ? 'CUBS' : home.toUpperCase(), L + 5.7, top + (own * 2 + 1.5) * rh, px, 'left'); return; }
    // the Cubs' own rows, then the other games of the date, each on its home club's side while there is room there
    const open = now.phase === 'game' && !now.between, all = now.line[0].length + now.line[1].length, l = now.line.map((x, h) => open && h === now.half ? x.slice(0, now.inning - 1) : x) as [number[], number[]];
    const run = open ? now.line[now.half][now.inning - 1] ?? 0 : 0;
    rows(L, own, { lg: 0, vis: now.vis, home: now.home, say: now.phase === 'pre' ? 'blank' : 'line', line: l, done: open ? (now.inning - 1) * 2 + now.half : all, hot: run ? [now.half, run] : null, final: now.phase === 'post' ? now.score : null }, now.pitchers);
    const free = [[...Array(games).keys()].filter(g => g !== own), [...Array(games).keys()]], sox = now.pairs.findIndex(p => p.vis === 'CHA' || p.home === 'CHA'), rank = { line: 0, blank: 1, nite: 2, none: 3 };
    if (!ruled && red0 && sox >= 0) { rows(R, own, now.pairs[sox]); free[1] = free[1].filter(g => g !== own); }   // the White Sox had the bracketed rows on the other side (1983)
    const rest = now.pairs.filter((_, i) => ruled || !red0 || i !== sox).map((p, i) => ({ p, i })).sort((a, b) => rank[a.p.say] - rank[b.p.say] || a.i - b.i).map(x => x.p), late: Pair[] = [];
    const take = [0, 1].map(s => rest.filter(p => (p.lg === 1 ? 1 : 0) === s)); [0, 1].forEach(s => { late.push(...take[s].splice(free[s].length)); }); [0, 1].forEach(s => { while (take[s].length < free[s].length && late.length) take[s].push(late.shift()!); });
    [0, 1].forEach(s => take[s].forEach((p, k) => rows(s ? R : L, free[s][k], p)));
    // the middle: the man at bat, the count, the outs, the hits
    const n = now.bat?.num; if (n != null) { if (n > 9) eyelets(c, String(n)[0], X(36.5), Y(8.5), S(2.5)); eyelets(c, String(n).slice(-1), X(39.0), Y(8.5), S(2.5)); }
    if (now.balls) eyelets(c, String(now.balls), X(33.5), Y(14.8), S(2.5)); if (now.strikes) eyelets(c, String(now.strikes), X(42.4), Y(14.8), S(2.5)); if (now.outs) eyelets(c, String(now.outs), X(38), Y(20.8), S(2.5));
    if (green && now.phase !== 'pre') { text(c, String(now.hits[0]), 35.3, 24, 44, 'center', '#f0a53a'); text(c, String(now.hits[1]), 40.7, 24, 44, 'center', '#f0a53a'); }
  }, false);
}

type BoardMsg = { ink: string; font: string; rows: [string, number, number, number, number][] };
const LAMP = '700 #px "Courier New", monospace', SANS = '700 #px Arial, sans-serif', SERIF = '400 #px Georgia, serif', AMBER = '#e8a030';
/** The electric message board, 1982 on, as read in dated photographs. Rows: text, centre x and y in feet (x from the middle, y up
 *  from the sign's foot; the board spans x +-15.6, y 4.8-11.4), font size in px at 40 px per foot, greatest width in feet. Positions
 *  and sizes are measured off the photographs. A message shows only in its photograph's year. Every other year shows "WELCOME TO /
 *  WRIGLEY FIELD" as photographed in 2007 (lamps) and November 2025 (LED). This is an assumption: the message changed daily. */
const BOARD_MSG: Record<number, BoardMsg> = {
  // research/img/p2/flickr/30124670243.jpg (1987): one amber line in the upper half
  1987: { ink: AMBER, font: LAMP, rows: [['JUVENILE DIABETES', 0, 9.5, 100, 25.4]] },
  // research/img/exterior/1997_marquee_19970905.jpg and p2/facade-old/1997_marquee_close_6027355407.jpg: lamp letters the
  // board's full height. Retrosheet: Cubs 8, Mets 3 on 5 Sept. 1997.
  1997: { ink: AMBER, font: '700 #px "Arial Narrow", Arial, sans-serif', rows: [['CUBS WIN!!', 0, 8.1, 290, 30]] },
  // p2/facade-old/2003_marquee_night_commons.jpg: a line score in three columns, pale letters. No 2003 regular-season Marlins game
  // in Retrosheet fits it (they scored in the first on 7 July, the only night game), so probably the October playoffs.
  2003: { ink: '#f0e2b6', font: SANS, rows: [['MARLINS', -10.5, 9.6, 80, 6], ['0', -10.5, 6.9, 80, 2], ['5TH INNING', 0, 8.3, 80, 10], ['CUBS', 10, 9.6, 80, 5], ['1', 10, 6.9, 80, 2]] },
  // p2/facade-old/2005_marquee_commons.jpg (the same image as 2005_marquee_tickets_19753731.jpg). Retrosheet: 15 June 2005,
  // a day game, Marlins 15 Cubs 5, the Cubs' five runs in the seventh.
  2005: { ink: '#f2f2ee', font: SANS, rows: [['MARLINS', -11, 9.9, 56, 5], ['15', -11, 7.3, 56, 2], ['BOTTOM 8TH', 0, 8.5, 56, 8], ['CUBS', 9, 9.9, 56, 4], ['5', 9, 7.3, 56, 2]] },
  // p2/facade-old/2008_marquee_addison_2705598522.jpg: three amber lines
  2008: { ink: AMBER, font: LAMP, rows: [['LOG ON TO AAA.COM', 0, 9.5, 72, 20], ['FOR MORE INFORMATION OR', 0, 7.8, 72, 24], ['CALL 866-968-7222', 0, 6.1, 72, 20]] },
  // p2/facade-old/2010_marquee_night_neon_4784636571.jpg: heavy gold letters about 80% of the board's height, no punctuation
  2010: { ink: '#e9bf6a', font: '900 #px Arial, sans-serif', rows: [['CUBS WIN', 0, 8.1, 285, 27]] },
  // p2/facade-old/2012_marquee_6949200756.jpg: gold serif letters
  2012: { ink: '#d9a640', font: SERIF.replace('400', '700'), rows: [['WRIGLEY FIELD TOURS', 0, 9.4, 88, 25.6], ['CUBS.COM/TOURS', 0, 7.0, 70, 15]] },
  // p2/facade-old/2014_marquee_100years_14667520656.jpg: dim gold serif letters
  2014: { ink: '#b48a48', font: SERIF, rows: [['FOLLOW THE CUBS ON', 0, 9.6, 72, 23], ['TWITTER: @CUBS', 0, 7.3, 72, 17.5]] },
  // research/img/exterior/2017_marquee_grandstand_IMG_2339.jpg (August 2016). Retrosheet: Angels at Wrigley 9 and 10 Aug. 2016,
  // night games. (In October 2016 it read "MADE IN CHICAGO SINCE 1893": exterior/2016_marquee_1022.jpg.)
  2016: { ink: '#f4f4f0', font: SANS, rows: [['ANGELS VS. CUBS', 0, 9.6, 120, 25], ['7:05 P.M.', 0, 6.9, 120, 25]] },
  // p2/facade-new/2019_marquee-corner-from-clark_47996783347.jpg: three lines of white serif capitals
  2019: { ink: '#f3f1ea', font: '400 #px "Times New Roman", Times, serif', rows: [['CHOOSE MITEL AND CONVERGED TECHNOLOGY PROFESSIONALS', 0, 9.9, 58, 29], ['FOR YOUR BUSINESS COMMUNICATIONS', 0, 8.1, 58, 19.5], ['VISIT WWW.VOIPSWAMI.COM', 0, 6.3, 58, 14.5]] },
  // research/img/exterior/2024_marquee_july4_8461A.jpg. Retrosheet: Phillies at Wrigley 4 July 2024, a day game.
  // (Another 2024 photograph reads "CUBS WIN!": p2/facade-new/2024_marquee-cubs-win_54300316640.jpg.)
  2024: { ink: '#f4f4f0', font: SANS, rows: [['PHILLIES VS. CUBS', 0, 9.6, 120, 25], ['1:20 P.M.', 0, 6.9, 120, 25]] },
};
// research/img/exterior/loc_2007_highsmith_crop_marquee.jpg (LoC, Highsmith, 2007): small "WELCOME TO", larger "WRIGLEY FIELD"
// (large, widely spaced lamps, red-orange in that photograph)
const WELCOME_LAMP: BoardMsg = { ink: '#e2583a', font: LAMP, rows: [['WELCOME TO', 0, 9.6, 80, 12], ['WRIGLEY FIELD', 0, 6.9, 118, 23]] };
// research/img/p2/facade-new/2025_marquee-corner-front_nov25.jpg: white serif letters
const WELCOME_LED: BoardMsg = { ink: '#f3f1ea', font: '400 #px "Times New Roman", Times, serif', rows: [['WELCOME TO', 0, 9.5, 87, 10.8], ['WRIGLEY FIELD', 0, 6.9, 130, 20]] };

// ---- the Clark and Addison sign's outline and lettering, measured off straightened photographs ----
// November 2025 (research/img/p2/facade-new/2025_marquee-corner-front_nov25.jpg) and 1939 (p2/facade-old/1939_marquee_corner_52358841455.jpg),
// checked against 2008 (2008_marquee_addison_2705598522.jpg) and 2019 (2019_marquee-corner-from-clark_47996783347.jpg). Heights below are as
// read off the 2025 rectification and are stretched by MQ to the 22.9 ft crown.
const MQ = 22.9 / 20.5;
/** Rounded steps with scrolls are seen from 2005 to 2025; 1939 has square steps filled with short stripes, on the same arch. The year it
 *  changed is not known: placed with the repainting in red, 1960 (an assumption). */
export const marqueeScrolls = (year: number) => year >= 1960;
const MQ_ARCH: [number, number][] = [[14.4, 17.4], [13.2, 17.25], [12, 17.5], [10, 18.1], [8, 18.9], [6, 19.6], [4, 20.1], [2, 20.4], [0, 20.5]];
/** Half the outline in feet, from the foot at the edge up to the crown. */
export function marqueeOutline(year: number, y0: number): [number, number][] {
  const step: [number, number][] = marqueeScrolls(year)
    ? [[18, 11.6], [17, 11.6], [17, 12.9], [16.9, 13.35], [16.6, 13.7], [16, 13.9], [16, 14.8], [15.9, 15.2], [15.7, 15.5], [15.3, 15.7], [15.3, 17.6]]
    : [[18, 11.6], [17, 11.6], [17, 13.4], [16.2, 13.4], [16.2, 15.7], [15.3, 15.7], [15.3, 17.6]];
  return [[18, y0], ...[...step, ...MQ_ARCH].map(([x, y]) => [x, y * MQ] as [number, number])];
}
type Pt = [number, number];
const arcPts = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 16): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
/** The sign's own sans capitals as single strokes in a unit box, y up (no installed typeface matches them). */
const STROKES: Record<string, Pt[][]> = {
  W: [[[0, 1], [0.24, 0], [0.5, 0.86], [0.76, 0], [1, 1]]], I: [[[0.5, 0], [0.5, 1]]], L: [[[0, 1], [0, 0], [1, 0]]],
  E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.52], [0.85, 0.52]]], F: [[[1, 1], [0, 1], [0, 0]], [[0, 0.48], [0.85, 0.48]]],
  Y: [[[0, 1], [0.5, 0.45], [1, 1]], [[0.5, 0.5], [0.5, 0]]], H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]],
  T: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]], M: [[[0, 0], [0, 1], [0.5, 0.3], [1, 1], [1, 0]]], A: [[[0, 0], [0.5, 1], [1, 0]], [[0.2, 0.3], [0.8, 0.3]]],
  R: [[[0, 0], [0, 1], ...arcPts(0.55, 0.72, 0.42, 0.28, 90, -90), [0, 0.44]], [[0.5, 0.44], [1, 0]]],
  B: [[[0, 0.5], [0, 1], ...arcPts(0.55, 0.76, 0.38, 0.24, 90, -90), [0, 0.52], [0, 0], ...arcPts(0.58, 0.26, 0.42, 0.26, -90, 90)]],
  D: [[[0, 0], [0, 1], ...arcPts(0.4, 0.5, 0.6, 0.5, 90, -90), [0, 0]]], O: [arcPts(0.5, 0.5, 0.5, 0.5, 90, 460, 32)],
  C: [arcPts(0.52, 0.5, 0.52, 0.5, 42, 318, 26)], G: [[...arcPts(0.5, 0.5, 0.5, 0.5, 42, 360, 28), [1, 0.44], [0.58, 0.44]]],
  U: [[[0, 1], ...arcPts(0.5, 0.4, 0.5, 0.4, 180, 360), [1, 1]]], S: [[...arcPts(0.5, 0.75, 0.47, 0.25, 35, 270), ...arcPts(0.5, 0.25, 0.5, 0.25, 90, -145)]],
};
/** Each letter's left and right edge in feet, as straightened from the 2025 photograph (1939's fall in the same places). */
const MQ_TOP: [string, number, number][] = [['W', -13.85, -10.9], ['R', -10.5, -8.45], ['I', -8, -7.2], ['G', -6.8, -4.75], ['L', -4.2, -2.6], ['E', -2.25, -0.4], ['Y', -0.1, 2.25], ['F', 4, 5.75], ['I', 6.1, 6.9], ['E', 7.6, 9.3], ['L', 9.9, 11.55], ['D', 12.05, 14.05]];
const MQ_HOME: [string, number, number][] = [['H', -6, -4.7], ['O', -4.35, -2.7], ['M', -2.35, -0.4], ['E', 0, 1.2], ['O', 3.1, 4.8], ['F', 5.2, 6.5]];
const MQ_CUBS: [string, number, number][] = [['C', -14, -11.95], ['H', -11.35, -9.5], ['I', -8.7, -7.95], ['C', -7.55, -5.5], ['A', -5.25, -2.8], ['G', -2.65, -0.6], ['O', 0.05, 2.2], ['C', 4.1, 6.1], ['U', 6.7, 8.6], ['B', 9.45, 11.45], ['S', 12, 14.05]];
// 1934's "THE CUBS" (Pathy): the same letters centred, no photograph
const MQ_THE: [string, number, number][] = [['T', -9.2, -7.2], ['H', -6.7, -4.8], ['E', -4.2, -2.5], ['C', -0.6, 1.45], ['U', 2.05, 3.95], ['B', 4.75, 6.75], ['S', 7.2, 9.25]];
const along1 = (t: Pt[]) => (x: number) => { let i = 0; while (i < t.length - 2 && t[i + 1][0] < x) i++; const [p, q] = [t[i], t[i + 1]]; return p[1] + (q[1] - p[1]) * Math.min(1.2, Math.max(-0.2, (x - p[0]) / (q[0] - p[0]))); };
const TOP_HI = along1([[-13.9, 16.0], [-12, 16.4], [-10, 17.0], [-7, 18.05], [-4, 18.8], [-1, 19.15], [2, 19.15], [5, 18.75], [8, 17.85], [11, 16.8], [14, 15.95]]);
const TOP_LO = along1([[-13.9, 13.6], [-12, 13.95], [-10, 14.55], [-7, 15.6], [-4, 16.45], [-1, 16.85], [2, 16.85], [5, 16.4], [8, 15.4], [11, 14.45], [14, 13.7]]);

/** Face of the Clark and Addison sign, drawn at 40 px per foot on a 36 x 22.9 ft field (see `marquee()` for the outline).
 *  1934: light green, "Home of the Cubs"; about 1938: dark blue; 1960: red; 1982: lamp message board and a panel
 *  below; 2016: brighter red, LED board. Body colours are estimates from black-and-white and later colour photographs.
 *  1934-37: "originally light green" (Pathy, research/catalog/early.md 4.5); #8fb79a is an estimate, no photograph before
 *  1939 was found. The letters are held white as in the 1939 photograph (assumption). */
/** What it says after a win: 1997's letters on the lamp board, 2024's on the LED one ("CUBS WIN!": 2024_marquee-cubs-win_54300316640.jpg). */
const WIN_LED: BoardMsg = { ink: '#f4f4f0', font: '900 #px Arial, sans-serif', rows: [['CUBS WIN!', 0, 8.1, 205, 26]] };
export function marqueeTexture(year: number, glow = false, win = false): THREE.CanvasTexture {
  const era = year >= 2016 ? 5 : year >= 1982 ? 4 : year >= 1960 ? 3 : year >= 1938 ? 2 : 1;
  // The changeable-letter board before 1982 carries words only in the two years a photograph reads it:
  //  1939 "PLAYING HERE / CINCINNATI SEPT. 9-10" (public/photos/marquee-snapshot-1939.jpg; Retrosheet has the Reds at Wrigley
  //  on 9 and 10 Sept. 1939);
  //  1951 "BUY YOUR TICKETS EARLY / PITTSBURGH APRIL 23-24" (LoC Grogan aerial, research/img/p2/facade-old/
  //  1951_marquee_corner_booths_crop_grogan.jpg). The first date's second digit is blurred in the scan (2 or 3; the LoC master
  //  TIFF is no sharper). Retrosheet has the Pirates at Wrigley on 23 and 24 April 1951 and no game on the 22nd, so 23 is used.
  // Every other year before 1982 the board is left empty: no photograph reads it.
  const msg: [string, string] | null = year === 1939 ? ['PLAYING HERE', 'CINCINNATI SEPT. 9-10'] : year === 1951 ? ['BUY YOUR TICKETS EARLY', 'PITTSBURGH APRIL 23-24'] : null;
  const board = win ? (era === 5 ? WIN_LED : BOARD_MSG[1997]) : era >= 4 ? BOARD_MSG[year] ?? (era === 5 ? WELCOME_LED : WELCOME_LAMP) : null;
  // glow: the night map, black but for what is lit. From 1982 the letters, stripes and border are red-orange neon tubes and the
  // board burns in its own colour (2010 night photograph, research/img/p2/facade-old/2010_marquee_night_neon_4784636571.jpg).
  // The sign went back up in 2016 with its tubes; no night photograph after 2010 was found, so the neon is held (an assumption) with the
  // new board burning in its middle and the panel under it dark
  const neon = glow && era >= 4, c100 = year === 2014;
  // a neon tube along the path or letter that `draw` strokes: the wide red spill on the painted sign, the red glow close to the tube, and
  // the tube itself, near yellow where the camera burns out. Each letter is outlined, not filled (2010 and 2003 night photographs)
  const v5 = era === 5 ? (year >= 2024 ? 'c' : year >= 2019 ? 'b' : 'a') : '';
  const scrolls = marqueeScrolls(year);
  return canvasTex('marquee6' + era + v5 + (scrolls ? '' : 's') + (msg || BOARD_MSG[year] || c100 ? '-' + year : '') + (neon ? 'N' : '') + (win ? 'W' : ''), 1440, 916, (c, w, h) => {
    const F = 40, Y = (ft: number) => h - ft * F, X = (ft: number) => w / 2 + ft * F, Q = (y: number) => Y(y * MQ);
    // 2024-25 the red has faded to a salmon (2024 and November 2025 photographs, research/img/p2/facade-new/
    // 2024_marquee-cubs-win_54300316640.jpg, 2025_marquee-corner-front_nov25.jpg)
    const body = neon ? '#000000' : era === 5 && year >= 2024 ? '#e8605c' : ['', '#8fb79a', '#2b3a55', '#b01525', '#b01525', '#d8352a'][era], ink = neon ? '#ff4f24' : '#f5f4f7';
    c.fillStyle = body; c.fillRect(0, 0, w, h);
    const tube = (draw: () => void) => { c.lineJoin = c.lineCap = 'round'; for (const [lw, col] of [[34, 'rgba(120,6,2,0.16)'], [20, 'rgba(190,14,4,0.30)'], [11, 'rgba(255,34,10,0.75)'], [4.5, '#ffa444']] as [number, string][]) { c.lineWidth = lw; c.strokeStyle = col; draw(); } };
    const path = (g: CanvasRenderingContext2D, pts: Pt[]) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
    const run = (pts: Pt[]) => { const q = pts.map(([x, y]) => [X(x), Q(y)] as Pt); if (neon) tube(() => { path(c, q); c.stroke(); }); else { c.lineJoin = 'round'; c.lineCap = 'butt'; c.strokeStyle = ink; c.lineWidth = 8; path(c, q); c.stroke(); } };
    const line = (y: number) => { if (neon) tube(() => { path(c, [[X(-17.8), Y(y)], [X(17.8), Y(y)]]); c.stroke(); }); else c.fillRect(X(-18), Y(y) - 4, 36 * F, 8); };
    // the white line inside the edge: over the arch, down both sides of the head to the shoulder. In 2010 the arch shows only a dull red at night
    const arch = MQ_ARCH.map(([x, y]) => [x * 0.985, y - 0.42] as Pt), top: Pt[] = [[-14.8, 17.05], ...arch.map(([x, y]) => [-x, y] as Pt), ...arch.slice(0, -1).reverse(), [14.8, 17.05]];
    if (neon) { c.strokeStyle = 'rgba(200,16,6,0.55)'; c.lineWidth = 6; path(c, top.map(([x, y]) => [X(x), Q(y)] as Pt)); c.stroke(); } else run(top);
    for (const k of [-1, 1]) {
      const m = (pts: Pt[]) => run(pts.map(([x, y]) => [k * x, y] as Pt));
      if (scrolls) {
        m([[14.8, 17.05], [14.8, 10.75], [18, 10.75]]); m([[14.8, 10], [18, 10]]);
        // a crook over each step, its end curled in on itself
        const curl = (cx: number, cy: number, r: number): Pt[] => Array.from({ length: 31 }, (_, i) => { const a = i / 30 * 2.9 * Math.PI, q = r * (1 - 0.72 * i / 30); return [cx + q * Math.cos(a), cy + q * Math.sin(a) / MQ]; });
        m([[15.65, 13.75], ...curl(15, 15.05, 0.65)]); m([[16.6, 11.4], ...curl(15.9, 13.05, 0.7)]); m([[15.7, 12.65], [15.7, 11.4], [18, 11.4]]);
      } else {
        // stacks of stripes, each as wide as the step it crosses (1939)
        m([[14.8, 17.05], [14.8, 15.9]]);
        for (const [y, x] of [[15.4, 16], [14.85, 16], [14.3, 16], [13.75, 16], [13.05, 16.8], [12.35, 16.8], [11.45, 17.8], [10.95, 17.8], [10.45, 17.8], [9.9, 17.8]] as Pt[]) m([[14.9, y], [x, y]]);
      }
    }
    // lettering: each stroke set in its measured box; at night only the letters' edges burn, a tube round each (2010 and 2003 photographs)
    const word = (g: CanvasRenderingContext2D, ls: [string, number, number][], lo: (x: number) => number, hi: (x: number) => number, sw: number) => {
      g.lineJoin = 'miter'; g.miterLimit = 2.2; g.lineCap = 'square'; g.lineWidth = sw * F; const s = sw / 2, sy = s / MQ;
      for (const [ch, x0, x1] of ls) for (const st of STROKES[ch]) { path(g, st.map(([px, py]) => { const x = x0 + s + (x1 - x0 - sw) * px, a = lo(x) + sy, b = hi(x) - sy; return [X(x), Q(a + (b - a) * py)] as Pt; })); g.stroke(); }
    };
    const words = (g: CanvasRenderingContext2D) => { word(g, MQ_TOP, TOP_LO, TOP_HI, 0.58); word(g, MQ_HOME, () => 13.8, () => 15.25, 0.42); word(g, era === 1 ? MQ_THE : MQ_CUBS, () => 10.15, () => 12.5, 0.58); };
    if (!neon) { c.strokeStyle = ink; words(c); }
    else {
      const layer = () => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv.getContext('2d')!; };
      const full = layer(), inner = layer(); full.strokeStyle = '#ffa444'; words(full);
      inner.drawImage(full.canvas, 0, 0); inner.globalCompositeOperation = 'destination-in';
      for (let i = 0; i < 8; i++) inner.drawImage(full.canvas, Math.round(5 * Math.cos(i * Math.PI / 4)), Math.round(5 * Math.sin(i * Math.PI / 4)));
      full.globalCompositeOperation = 'destination-out'; full.drawImage(inner.canvas, 0, 0);
      c.save(); for (const [blur, col] of [[30, 'rgba(190,14,4,0.8)'], [12, 'rgba(255,34,10,0.95)'], [4, '#ff5a20']] as [number, string][]) { c.shadowBlur = blur; c.shadowColor = col; c.drawImage(full.canvas, 0, 0); } c.restore();
    }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ink;
    // the message board, 31 x 5.1 ft. Before 1982 the lower face is the sign's own colour, with no separate board (1939)
    const B0 = 5.3, B1 = 10.45;
    if (era >= 4) { c.fillStyle = neon ? '#000000' : era === 5 ? '#1b1a1d' : '#111216'; c.fillRect(X(-15.55), Y(B1), 31.1 * F, (B1 - B0) * F); }
    // 2014: the panel under the board reads "CELEBRATING 100 YEARS" in white capitals (research/img/p2/facade-old/
    // 2014_marquee_100years_14667520656.jpg and 2014_marquee_wraps_wide_14503890848.jpg); unlit at night (no photograph)
    // 2016 on, the panel under the board carries Toyota: the oval emblem in white line and "TOYOTA" in white capitals in August
    // 2016 (research/img/exterior/2017_marquee_grandstand_IMG_2339.jpg); the emblem red on a white square from 2019 (handoff 3C.9;
    // 2024 and 2025 photographs). 2017-18 held as 2016 (an assumption).
    if (era >= 4 && !neon) { c.fillStyle = 'rgba(40,0,4,0.45)'; c.fillRect(0, Y(4.18), w, 4); }
    if (era === 5 && !neon) {
      const ex = X(-4.55), ey = Y(2.02), sq = year >= 2019;
      if (sq) { c.fillStyle = '#f7f6f2'; c.fillRect(ex - 1.73 * F, ey - 1.7 * F, 3.46 * F, 3.4 * F); }
      c.strokeStyle = sq ? '#c8323a' : ink; c.lineWidth = 0.15 * F;
      for (const [rx, ry, oy] of [[1.12, 0.74, 0], [0.38, 0.7, 0], [0.8, 0.28, -0.4]]) { c.beginPath(); c.ellipse(ex, ey + oy * F, rx * F, ry * F, 0, 0, Math.PI * 2); c.stroke(); }
      c.save(); c.fillStyle = ink; c.font = '700 74px Arial, sans-serif'; c.translate(X(2.05), Y(1.98)); c.scale(8.1 * F / c.measureText('TOYOTA').width, 1); c.fillText('TOYOTA', 0, 0); c.restore();
    }
    if (c100 && !neon) { c.font = '800 92px "Arial Narrow", Arial, sans-serif'; c.fillStyle = ink; c.fillText('CELEBRATING 100 YEARS', w / 2, Y(2.05), 30 * F); }
    if (board) {
      // the rows are laid out on a 6.6 ft board centred at 8.1 ft: fitted here to the board as measured
      c.save(); c.translate(0, Y((B0 + B1) / 2)); c.scale(1, (B1 - B0) / 6.6); c.fillStyle = board.ink;
      for (const [s, x, y, px, mw] of board.rows) { c.font = board.font.replace('#', String(px)); c.fillText(s, X(x), (8.1 - y) * F, mw * F); }
      c.restore();
      if (era === 4) { c.fillStyle = 'rgba(17,18,22,0.35)'; for (let i = 0; i < 80; i++) c.fillRect(X(-15.55) + i * 15.6, Y(B1), 4, (B1 - B0) * F); for (let j = 0; j < 14; j++) c.fillRect(X(-15.55), Y(B1) + j * 15.6, 31.1 * F, 4); }
      c.fillStyle = ink; line(4.85); line(4.35); // two neon tubes
      if (neon && era === 4) { line(0.5); line(0.9); } // and two more along the foot (2010 night)
    } else if (msg) {
      c.fillStyle = '#f5f4f7'; c.font = '700 110px Arial, sans-serif'; c.fillText(msg[0], X(-0.1), Y(8.95), 19.4 * F);
      c.font = '700 92px Arial, sans-serif'; c.fillText(msg[1], X(-0.5), Y(6), 21.8 * F);
    }
    if (!neon) speckle(c, w, h, 3000, 0.03);
  }, false);
}

/** Scoreboard abbreviations for Retrosheet team codes. */
const ABBR: Record<string, string> = { CHN: 'CHC', SDN: 'SD', SLN: 'STL', LAN: 'LAD', SFN: 'SF', NYN: 'NYM', NYA: 'NYY', CHA: 'CWS', KCA: 'KC', TBA: 'TB', ANA: 'LAA', FLO: 'FLA', WAS: 'WSH', ARI: 'ARI', MON: 'MON' };
const abbr = (code: string) => ABBR[code] ?? code.slice(0, 3);
/** A club's three-letter abbreviation as the boards show it. */
export const teamAbbr = abbr;

/** The LED ribbon on the bleacher front over the outfield corners (2012 on). The August 2012 and 2023 photographs show it giving the
 *  batter's season line in lit blocks with a sponsor panel between: here whoever is up in the game on the field, with his real line for
 *  the season so far; the sponsor panel is plain green (its wording changed by season and is not invented). */
export function wallRibbonTexture(year: number, sponsor: '' | 'State Farm' | 'Jim Beam' = ''): THREE.CanvasTexture {
  return liveTexture(2048, 160, (c, w, h, now) => {
    c.fillStyle = '#06100b'; c.fillRect(0, 0, w, h);
    const third = w / 3;
    for (const x of [0, 2 * third]) { c.fillStyle = '#0d2a1c'; c.fillRect(x + 8, 10, third - 16, h - 20); }
    c.fillStyle = '#2c6e43'; c.fillRect(third + 8, 10, third - 16, h - 20);
    c.strokeStyle = '#4f9a66'; c.lineWidth = 4; c.strokeRect(third + 20, 22, third - 40, h - 44);
    // the sponsor panel where a photograph reads it (left field only): "State Farm" in 2016, white on green beside the batter
    // (research/img/p2/interior/2016_lf-board-wintrust_img2431.jpg); "Jim Beam" in white on black on 28 Sep 2024
    // (research/img/measure/c27_3b_stand_lf_corner_3840.jpg, c36_3b_stand_side_1280.jpg)
    if (sponsor) {
      c.textAlign = 'center'; c.textBaseline = 'middle';
      if (sponsor === 'Jim Beam') { c.fillStyle = '#0b0b0b'; c.fillRect(third + 8, 10, third - 16, h - 20); c.fillStyle = '#f4f1e8'; c.font = '700 74px Georgia, serif'; c.fillText('Jim Beam', w / 2, h / 2 + 4, third - 80); }
      else { c.fillStyle = '#f4f1e8'; c.font = '700 68px Arial, sans-serif'; c.fillText('State Farm', w / 2, h / 2 + 2, third - 80); }
    }
    if (!now || now.phase === 'pre') return;
    c.textBaseline = 'middle'; const sans = (wt: number, px: number) => `${wt} ${px}px "Arial Narrow", Arial, sans-serif`;
    if (!now.bat?.season) {   // between innings: the score
      const b = (x: number, t: string) => { c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.font = sans(800, 64); c.fillText(t, x, h / 2 + 2, third - 60); };
      b(third / 2, `${teamAbbr(now.vis)} ${now.score[0]}   ${teamAbbr(now.home)} ${now.score[1]}`); b(2.5 * third, now.phase === 'post' ? 'FINAL' : `${now.half ? 'END' : 'MIDDLE'} ${inningWords(now)}`); return;
    }
    const block = (x0: number, title: string, sub: string, cols: [string, string | number][]) => {
      c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.font = sans(800, 50); c.fillText(title, x0 + 34, h * 0.32, 250); c.fillStyle = '#f2c14e'; c.font = sans(700, 34); c.fillText(sub, x0 + 34, h * 0.72, 250);
      const cw = (third - 330) / cols.length; c.textAlign = 'center';
      cols.forEach(([k, v], i) => { const x = x0 + 300 + cw * (i + 0.5); c.fillStyle = '#9fd6b0'; c.font = sans(700, 32); c.fillText(k, x, h * 0.3); c.fillStyle = '#ffffff'; c.font = sans(800, 48); c.fillText(String(v), x, h * 0.68, cw - 10); });
    };
    const b = now.bat, s = b.season!, last = b.name.split(' ').slice(1).join(' ').toUpperCase() || b.name.toUpperCase();
    block(0, (b.num !== null ? b.num + '  ' : '') + last, year + ' SEASON', [['AVG', rate(s[1], s[0])], ['HR', s[2]], ['RBI', s[3]]]);
    block(2 * third, last, `TODAY ${b.h}-${b.ab}`, [['OBP', rate(s[1] + s[4] + s[5], s[0] + s[4] + s[5] + s[6])], ['SLG', rate(s[7], s[0])], ['OPS', ops(s)]]);
  });
}

/** The 2015 video boards, live. Left (WINTRUST): the line score and the order of the side at bat, the man up marked. Right (Budweiser):
 *  the batter's card, with his day and his season so far (Retrosheet); between innings, the score. No photograph of the boards fixes a
 *  particular screen: these are the boards' usual in-game screens. */
export function videoBoardTexture(kind: 'lf' | 'rf', year = 2025): THREE.CanvasTexture {
  const POS = ['', 'P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF', 'DH', 'PH', 'PR'], cond = (wt: number, px: number) => `${wt} ${px}px "Arial Narrow", "Roboto Condensed", Arial, sans-serif`;
  const back = backdrop(1024, 448, c => {
    const w = 1024, h = 448, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0f2f78'); g.addColorStop(1, '#061638'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.05; c.fillStyle = '#ffffff'; for (let x = -h; x < w; x += 22) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + h, 0); c.lineTo(x + h + 8, 0); c.lineTo(x + 8, h); c.fill(); }
  });
  return liveTexture(1024, 448, (c, w, h, now) => {
    c.drawImage(back, 0, 0, w, h); c.textBaseline = 'middle';
    if (!now || (kind === 'rf' && now.phase === 'pre')) { cubsRoundel(c, w / 2, h / 2 - 30, 110); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = cond(700, 52); c.fillText('WRIGLEY FIELD', w / 2, h - 60); return; }
    if (kind === 'lf') {
      // line score: team, innings, runs, hits; the half inning under way in gold
      const inn = Math.max(9, now.line[0].length, now.line[1].length), x0 = 200, cw = Math.min(62, (w - x0 - 190) / inn), xr = x0 + inn * cw + 46;
      c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(30, 30, w - 60, 172); c.fillStyle = '#9cc3ff'; c.font = cond(700, 30); c.textAlign = 'center';
      for (let k = 0; k < inn; k++) c.fillText(String(k + 1), x0 + k * cw + cw / 2, 58); c.fillText('R', xr, 58); c.fillText('H', xr + 74, 58);
      for (const r of [0, 1] as const) { const y = r ? 166 : 108; c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.font = cond(700, 56); c.fillText(teamAbbr(r ? now.home : now.vis), 52, y); if (r) { c.fillStyle = '#cc3433'; c.fillRect(36, y - 26, 6, 52); }
        c.textAlign = 'center'; c.font = cond(700, 50); now.line[r].forEach((n, k) => { c.fillStyle = now.phase === 'game' && !now.between && r === now.half && k === now.inning - 1 ? '#ffd34a' : '#ffffff'; c.fillText(String(n), x0 + k * cw + cw / 2, y); });
        c.fillStyle = '#ffd34a'; c.font = cond(800, 58); c.fillText(String(now.score[r]), xr, y); c.fillStyle = '#ffffff'; c.font = cond(700, 50); c.fillText(String(now.hits[r]), xr + 74, y); }
      c.fillStyle = '#cc3433'; c.fillRect(30, 214, w - 60, 5);
      const side = now.phase === 'game' && now.between ? 1 - now.half : now.half; c.font = cond(600, 30);
      (now.order[side] ?? []).forEach(([nm, ps, on], k) => { const col = k < 5 ? 0 : 1, x = 52 + col * 480, y = 252 + (k < 5 ? k : k - 5) * 40; if (on) { c.fillStyle = 'rgba(204,52,51,0.9)'; c.fillRect(x - 12, y - 19, 454, 38); }
        c.textAlign = 'left'; c.fillStyle = on ? '#ffffff' : '#9cc3ff'; c.fillText(String(k + 1), x, y); c.fillStyle = '#ffffff'; c.fillText(nm.toUpperCase(), x + 34, y, 330); c.fillStyle = on ? '#ffffff' : '#9cc3ff'; c.textAlign = 'right'; c.fillText(POS[ps] ?? '', x + 430, y); });
      if (now.phase === 'game' && !now.between) { c.textAlign = 'right'; c.fillStyle = '#ffd34a'; c.font = cond(700, 32); c.fillText(`${now.balls}-${now.strikes}   ${now.outs} OUT`, 1000, 414); }
      return;
    }
    const b = now.bat;
    if (!b) { // between innings and after the game: the score
      c.textAlign = 'center'; c.fillStyle = '#9cc3ff'; c.font = cond(700, 44); c.fillText(now.phase === 'post' ? 'FINAL' : `${now.half ? 'END' : 'MIDDLE'} OF THE ${inningWords(now)}`, w / 2, 70);
      for (const r of [0, 1]) { const x = w * (r ? 0.72 : 0.28); c.fillStyle = '#ffffff'; c.font = cond(700, 72); c.fillText(teamAbbr(r ? now.home : now.vis), x, 160); c.font = cond(800, 200); c.fillText(String(now.score[r]), x, 305); } return;
    }
    // the number in a roundel where the headshot goes
    const cubs = b.team === 1; c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(0, 0, 330, h);
    c.beginPath(); c.arc(165, 190, 128, 0, 7); c.fillStyle = '#f6f5ef'; c.fill(); c.beginPath(); c.arc(165, 190, 116, 0, 7); c.fillStyle = cubs ? '#0e3386' : '#39424f'; c.fill(); c.textAlign = 'center'; c.lineJoin = 'round';
    if (b.num !== null) { c.font = `900 ${b.num > 9 ? 130 : 150}px "Arial Black", Arial, sans-serif`; c.lineWidth = 10; c.strokeStyle = cubs ? '#cc3433' : '#20262e'; c.strokeText(String(b.num), 165, 198); c.fillStyle = '#ffffff'; c.fillText(String(b.num), 165, 198); }
    else if (cubs) cubsRoundel(c, 165, 190, 100); else { c.fillStyle = '#ffffff'; c.font = cond(800, 96); c.fillText(teamAbbr(now.vis), 165, 194, 190); }
    if (POS[b.pos]) { c.fillStyle = cubs ? '#cc3433' : '#5b6675'; c.beginPath(); c.roundRect(115, 340, 100, 50, 12); c.fill(); c.fillStyle = '#ffffff'; c.font = cond(800, 36); c.fillText(POS[b.pos], 165, 366); }
    c.textAlign = 'left'; c.fillStyle = '#9cc3ff'; c.font = cond(700, 28); c.fillText(`NOW BATTING   ·   ${year} SEASON`, 370, 62); c.fillStyle = '#ffffff'; c.font = cond(800, 74); c.fillText(b.name.toUpperCase(), 366, 128, 620); c.fillStyle = '#cc3433'; c.fillRect(370, 172, 620, 6);
    const s = b.season; if (s) ([['AVG', rate(s[1], s[0])], ['HR', s[2]], ['RBI', s[3]], ['OPS', ops(s)]] as [string, string | number][]).forEach(([lab, v], k) => { const x = 370 + k * 155 + 77; c.textAlign = 'center'; c.fillStyle = '#9cc3ff'; c.font = cond(700, 30); c.fillText(lab, x, 218); c.fillStyle = '#ffffff'; c.font = cond(800, 76); c.fillText(String(v), x, 288); });
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(330, 352, w - 330, 64); c.textAlign = 'center'; c.font = cond(700, 34); c.fillStyle = '#e8eefc'; c.fillText(`TODAY  ${b.h}-${b.ab}      COUNT  ${now.balls}-${now.strikes}      ${now.outs} OUT`, 330 + (w - 330) / 2, 385);
  });
}

export function lampTexture(): THREE.CanvasTexture {
  return canvasTex('lamps', 256, 128, (c, w, h) => {
    c.fillStyle = '#2a2d2f'; c.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let q = 0; q < 10; q++) {
      const g = c.createRadialGradient(13 + q * 25.6, 16 + r * 32, 1, 13 + q * 25.6, 16 + r * 32, 11);
      g.addColorStop(0, '#fffbe8'); g.addColorStop(0.6, '#cfd3d2'); g.addColorStop(1, '#3a3d3f');
      c.fillStyle = g; c.beginPath(); c.arc(13 + q * 25.6, 16 + r * 32, 11, 0, 7); c.fill();
    }
  }, false);
}

export function pinstripeTexture(base: string, stripe: string): THREE.CanvasTexture {
  return canvasTex('pin' + base + stripe, 32, 32, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); c.fillStyle = stripe; c.fillRect(0, 0, 2.5, h); c.fillRect(16, 0, 2.5, h); });
}

export function labelSprite(text: string, sub = ''): THREE.Sprite {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
  const c = cv.getContext('2d')!;
  c.font = '600 44px Inter Variable, Arial'; const tw = Math.min(480, c.measureText(text).width + 40);
  c.fillStyle = 'rgba(12,16,20,0.78)'; c.beginPath(); c.roundRect(256 - tw / 2, 14, tw, sub ? 100 : 64, 16); c.fill();
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 256, 47, 460);
  if (sub) { c.font = '500 28px Inter Variable, Arial'; c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillText(sub, 256, 90, 460); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  sp.scale.set(14, 3.5, 1); sp.renderOrder = 10;
  return sp;
}

// ---------------------------------------------------------------------------------------------
// Detail textures added for the realism pass. Everything is cached by key, like the rest.
// ---------------------------------------------------------------------------------------------

/** Grey-scale height map -> tangent-space normal map (tiling). */
export function normalFrom(key: string, w: number, h: number, strength: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const hit = cache.get(key); if (hit) return hit as THREE.CanvasTexture;
  const t = painted(w, h, oc => {
  const src = document.createElement('canvas'); src.width = w; src.height = h;
  const sc = src.getContext('2d')!; draw(sc, w, h);
  const d = sc.getImageData(0, 0, w, h).data, img = oc.createImageData(w, h); empty(src);
  const H = (x: number, y: number) => d[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x - 1, y) - H(x + 1, y)) * strength, dy = (H(x, y - 1) - H(x, y + 1)) * strength;
    const l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    img.data[i] = (dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (-dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  oc.putImageData(img, 0, 0);
  }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  cache.set(key, t); return t;
}
const rgb = (r: number, g: number, b: number) => `rgb(${r | 0},${g | 0},${b | 0})`;
export function blotches(c: CanvasRenderingContext2D, w: number, h: number, n: number, alpha: number, seed: number, rMin = 10, rMax = 50) {
  for (let i = 0; i < n; i++) {
    const x = hash(i * 3.3 + seed) * w, y = hash(i * 7.1 + seed) * h, r = rMin + hash(i * 1.7 + seed) * (rMax - rMin);
    const g = c.createRadialGradient(x, y, 0, x, y, r), dark = hash(i * 5.3 + seed) > 0.5;
    g.addColorStop(0, dark ? `rgba(0,0,0,${alpha})` : `rgba(255,255,255,${alpha})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { c.setTransform(1, 0, 0, 1, ox, oy); c.fillRect(x - r, y - r, r * 2, r * 2); }
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
}

/** Common brick, 512 px = 8 ft x 8 ft (bricks 8 x 2.67 in. with joints). Use `rep(tex, feetAlong / 8, feetUp / 8)` or ribbon uvScale [8, 8]. */
export function brickDetail(tone: 'wall' | 'red' | 'old' | 'new'): THREE.CanvasTexture {
  return canvasTex('brickD' + tone, 512, 512, (c, w, h) => {
    const mortar = tone === 'new' ? '#b9aea0' : tone === 'wall' ? '#8d8073' : '#9a8d80';
    c.fillStyle = mortar; c.fillRect(0, 0, w, h);
    const bw = 512 / 12, bh = 512 / 36;
    for (let r = 0; r < 36; r++) for (let q = -1; q < 13; q++) {
      const k = hash(r * 31.7 + ((q + 13) % 12) * 7.3 + (r % 2) * 3), k2 = hash(r * 11.1 + ((q + 13) % 12) * 3.7);
      let col: number[];
      if (tone === 'wall') col = [118 + k * 38, 62 + k * 22, 46 + k * 16];           // brownish-red common brick (Shea)
      else if (tone === 'old') col = [132 + k * 34, 80 + k * 24, 60 + k * 18];
      else if (tone === 'new') col = [150 + k * 30, 70 + k * 18, 52 + k * 14];
      else col = [140 + k * 32, 64 + k * 20, 48 + k * 16];
      if (k2 > 0.9) col = col.map(v => v * 0.72); else if (k2 < 0.06) col = col.map(v => v * 1.16 + 8);
      c.fillStyle = rgb(col[0], col[1], col[2]);
      c.fillRect(q * bw + (r % 2 ? bw / 2 : 0) + 1, r * bh + 1, bw - 2, bh - 2);
    }
    blotches(c, w, h, 26, 0.05, 4, 30, 110);
    speckle(c, w, h, 9000, 0.07, 9);
  });
}
export function brickNormal(): THREE.CanvasTexture {
  return normalFrom('brickN', 512, 512, 2.2, (c, w, h) => {
    c.fillStyle = '#404040'; c.fillRect(0, 0, w, h);
    const bw = 512 / 12, bh = 512 / 36;
    for (let r = 0; r < 36; r++) for (let q = -1; q < 13; q++) {
      const k = hash(r * 31.7 + ((q + 13) % 12) * 7.3 + (r % 2) * 3);
      const v = 170 + k * 60; c.fillStyle = rgb(v, v, v);
      c.fillRect(q * bw + (r % 2 ? bw / 2 : 0) + 1.5, r * bh + 1.5, bw - 3, bh - 3);
    }
    speckle(c, w, h, 6000, 0.12, 2);
  });
}

/** Leaf colour of ivy that is turning, at a place on a tiling canvas: patches of red and of yellow among the green, as on
 *  30 September 1988 (research/img/p2/interior/1988_cf-wall-door-basket_reagan1.jpg: about a quarter of the wall red or
 *  yellow, in patches a few feet across). Returns null for a leaf that is still green. */
function turnedLeaf(x: number, y: number, w: number, h: number, g: number, lum: number): string | null {
  const u = x / w * Math.PI * 2, v = y / h * Math.PI * 2;
  const n = 0.5 + 0.25 * (Math.sin(u * 3 + 1.3) * Math.sin(v * 2 + 0.4) + Math.sin(u * 5 + v * 3 + 2.1) * 0.6 + Math.sin(u * 2 - v * 4 + 4.0) * 0.4) + (g - 0.5) * 0.3;
  // dull, as the print shows them: its red patches sample #8a6e5a and its yellow #7c7856 against a green of #6e7852
  if (n > 0.66) return rgb((104 + g * 30) * lum, (50 + g * 18) * lum, (34 + g * 12) * lum); // red-brown
  if (n > 0.58) return rgb((112 + g * 26) * lum, (108 + g * 24) * lum, (42 + g * 16) * lum); // olive yellow
  return null;
}
/** Boston ivy: overlapping three-lobed leaves, lit from above, dark gaps. 1024 px = 16 ft along, 512 px = 12 ft up.
 *  `turning`: late September, some of it red and yellow (turnedLeaf). */
export function ivyLeafTexture(turning = false): THREE.CanvasTexture {
  return canvasTex(turning ? 'ivyLeafTurn2' : 'ivyLeaf2', 1024, 512, (c, w, h) => {
    c.fillStyle = '#0f2410'; c.fillRect(0, 0, w, h);
    const leaf = (x: number, y: number, s: number, a: number, col: string, hi: string) => {
      c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col;
      c.beginPath(); c.moveTo(0, s); c.quadraticCurveTo(-s * 0.9, s * 0.5, -s, -s * 0.2); c.lineTo(-s * 0.45, -s * 0.25); c.lineTo(0, -s); c.lineTo(s * 0.45, -s * 0.25); c.lineTo(s, -s * 0.2); c.quadraticCurveTo(s * 0.9, s * 0.5, 0, s); c.fill();
      c.strokeStyle = hi; c.lineWidth = 1; c.beginPath(); c.moveTo(0, s * 0.8); c.lineTo(0, -s * 0.8); c.stroke();
      c.restore();
    };
    for (let i = 0; i < 5200; i++) {
      const layer = i / 5200, x = hash(i * 3.17) * w, y = hash(i * 5.71) * h, g = hash(i * 9.3), s = 7 + hash(i * 2.3) * 7;
      const lum = 0.5 + layer * 0.55 + (g - 0.5) * 0.25; // later leaves sit on top and catch more light
      const col = (turning && turnedLeaf(x, y, w, h, g, lum)) || rgb(38 * lum + g * 22, 76 * lum + g * 24, 18 * lum + g * 10) /* a dark olive: outfield-from-home-1995, video-board-and-ivy-2024 */, hi = `rgba(190,220,130,${0.10 + layer * 0.12})`;
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) if (x + ox > -20 && x + ox < w + 20 && y + oy > -20 && y + oy < h + 20) leaf(x + ox, y + oy, s, Math.PI + (g - 0.5) * 1.6, col, hi);
    }
    blotches(c, w, h, 40, 0.16, 12, 30, 90);
  });
}
export function ivyNormal(): THREE.CanvasTexture {
  return normalFrom('ivyN', 512, 256, 3.2, (c, w, h) => {
    c.fillStyle = '#202020'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const x = hash(i * 3.17) * w, y = hash(i * 5.71) * h, s = 4 + hash(i * 2.3) * 4, v = 90 + (i / 2600) * 150;
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s); g.addColorStop(0, rgb(v, v, v)); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x + ox - s, y + oy - s, s * 2, s * 2); }
    }
  });
}
/** Young ivy on brick: alpha map of vines climbing from the base. `cover` 0..1. Tiles along; one wall tall. */
export function ivyYoungTexture(cover: number, turning = false): THREE.CanvasTexture {
  return canvasTex('ivyYoung' + cover.toFixed(2) + (turning ? 'T' : ''), 1024, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const n = Math.floor(5200 * cover);
    for (let i = 0; i < n; i++) {
      const col = Math.floor(hash(i * 1.3) * 46), cx = (col + 0.5) / 46 * w + (hash(i * 4.4) - 0.5) * 34;
      const reach = h * Math.min(1, cover * (0.5 + 1.0 * hash(col * 7.7)));     // each strand climbs to its own height
      const y = h - Math.pow(hash(i * 5.7), 1.25) * reach, g = hash(i * 9.3), s = 5 + g * 6;
      c.fillStyle = (turning && turnedLeaf(cx, y, w, h, g, 0.95)) || rgb(34 + g * 40, 88 + g * 62, 24 + g * 24);
      for (const ox of [-w, 0, w]) { c.beginPath(); c.ellipse(cx + ox, y, s, s * 0.8, g * 6, 0, 7); c.fill(); }
    }
    // bittersweet strung top to bottom (Sept 1937): thin stems
    c.strokeStyle = 'rgba(70,58,40,0.8)'; c.lineWidth = 1.5;
    for (let i = 0; i < 46; i++) { const x = (i + 0.5) / 46 * w; c.beginPath(); c.moveTo(x, h); c.bezierCurveTo(x + 8, h * 0.66, x - 8, h * 0.33, x + (hash(i) - 0.5) * 16, h * (1 - Math.min(1, cover * 1.6 + 0.3))); c.stroke(); }
  });
}

/** Seat atlas, four seats wide. Bands top to bottom: tread, seat-back front (or bench top), seat-back rear (or bench front), riser. */
export function seatAtlas(kind: 'chair' | 'bench', color: string, tread: string): THREE.CanvasTexture {
  return canvasTex('seatAtlas' + kind + color + tread, 256, 256, (c, w) => {
    const B = 64;
    // tread
    c.fillStyle = tread; c.fillRect(0, 0, w, B);
    c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(0, 0, w, 10);                    // shade under the row behind
    c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(0, B - 6, w, 6);
    if (kind === 'chair') for (let i = 0; i < 4; i++) { // folded seat pans and arm standards seen from above
      c.fillStyle = 'rgba(0,0,0,0.30)'; c.fillRect(i * 64 + 5, 2, 54, 22);
      c.fillStyle = color; c.fillRect(i * 64 + 7, 0, 50, 16);
      c.fillStyle = 'rgba(20,24,22,0.85)'; c.fillRect(i * 64, 0, 4, 30);
    }
    // seat-back front / bench top
    c.fillStyle = kind === 'chair' ? '#1a1d1b' : color; c.fillRect(0, B, w, B);
    if (kind === 'chair') for (let i = 0; i < 4; i++) {
      c.fillStyle = color; c.fillRect(i * 64 + 6, B + 3, 52, 38);
      c.fillStyle = 'rgba(0,0,0,0.22)'; for (let k = 1; k < 4; k++) c.fillRect(i * 64 + 6, B + 3 + k * 9.5, 52, 1.5); // slats
      c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(i * 64 + 6, B + 3, 52, 3);
      c.fillStyle = color; c.fillRect(i * 64 + 8, B + 44, 48, 12); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(i * 64 + 8, B + 44, 48, 12); // folded pan
      c.fillStyle = '#23302a'; c.fillRect(i * 64, B + 22, 5, 42);                // standard
    } else {
      c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, B + 30, w, 2); c.fillRect(0, B, w, 3);
      c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(0, B + 58, w, 6);
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(0,0,0,${0.03 + hash(i) * 0.06})`; c.fillRect(0, B + hash(i * 3) * 64, w, 1); }
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(126, B, 2, B);                 // plank joint
    }
    // The closed centre-field benches: nobody on them, the light reaching the step behind, so they read as even stripes, grey-green
    // in 1982-96 (outfield-from-home-1995.jpg) and olive over dark brown in 1952-66 (outfield-postcard-1954.jpg).
    const closed = color === '#87918a' ? '#5f695f' : color === '#7d8a55' ? '#4b4630' : null;
    // seat-back rear / bench front
    if (kind === 'chair') {
      c.fillStyle = '#161917'; c.fillRect(0, 2 * B, w, B);
      for (let i = 0; i < 4; i++) { c.fillStyle = color; c.fillRect(i * 64 + 6, 2 * B + 2, 52, 44); c.fillStyle = 'rgba(0,0,0,0.38)'; c.fillRect(i * 64 + 6, 2 * B + 2, 52, 44); c.fillStyle = 'rgba(0,0,0,0.2)'; for (let k = 1; k < 4; k++) c.fillRect(i * 64 + 6, 2 * B + 2 + k * 11, 52, 1.5); }
    } else {
      c.fillStyle = closed ?? '#15181a'; c.fillRect(0, 2 * B, w, B);
      c.fillStyle = color; c.fillRect(0, 2 * B, w, closed ? 22 : 9); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 2 * B + (closed ? 19 : 6), w, 3);
      c.fillStyle = '#4c4f4c'; for (const x of [30, 158]) c.fillRect(x, 2 * B + 9, 6, B - 9); // supports
    }
    // riser
    c.fillStyle = kind === 'bench' && color === '#343f39' ? '#39423d' : tread; c.fillRect(0, 3 * B, w, B); // 2015-: the bleachers read dark green from the field (2024)
    c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(0, 3 * B, w, B);
    c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(0, 3 * B, w, 5);
    speckle(c, w, w, 2600, 0.06, 21);
  });
}

/** Wire or netting: square mesh, transparent between the wires. */
export function meshTexture(key: string, color: string, cells: number, wire: number, alpha = 1): THREE.CanvasTexture {
  return canvasTex('mesh' + key + color + cells + wire + alpha, 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.globalAlpha = alpha; c.fillStyle = color; const s = w / cells;
    for (let i = 0; i < cells; i++) { c.fillRect(i * s, 0, wire, h); c.fillRect(0, i * s, w, wire); }
    c.globalAlpha = 1;
  });
}
/** Diamond chain-link / expanded metal. */
export function chainLinkTexture(color: string, alpha = 1): THREE.CanvasTexture {
  return canvasTex('chain' + color + alpha, 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.globalAlpha = alpha; c.strokeStyle = color; c.lineWidth = 2.4;
    for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(i * 16, 0); c.lineTo(i * 16 + h, h); c.stroke(); c.beginPath(); c.moveTo(i * 16, 0); c.lineTo(i * 16 - h, h); c.stroke(); }
    c.globalAlpha = 1;
  });
}
/** Pipe rail: top rail, mid rail and a post per tile, transparent elsewhere. Tile = 6 ft x rail height. */
export function railTexture(color: string): THREE.CanvasTexture {
  return canvasTex('rail' + color, 128, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = color;
    c.fillRect(0, 0, w, 7); c.fillRect(0, 30, w, 5); c.fillRect(0, 0, 6, h);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(0, 0, w, 2);
  });
}
/** A guard rail with a woven steel mesh infill: top and bottom rails and a post per tile, the mesh a fine diagonal weave,
 *  half see-through. One tile = one panel. */
export function meshRailTexture(color: string): THREE.CanvasTexture {
  return canvasTex('meshRail' + color, 256, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = color; c.globalAlpha = 0.5; c.lineWidth = 1.6;
    for (let k = -h; k < w + h; k += 9) { c.beginPath(); c.moveTo(k, 12); c.lineTo(k + (h - 20), h - 8); c.stroke(); c.beginPath(); c.moveTo(k, h - 8); c.lineTo(k + (h - 20), 12); c.stroke(); }
    c.globalAlpha = 1; c.fillStyle = color;
    c.fillRect(0, 0, w, 12); c.fillRect(0, h - 9, w, 9); c.fillRect(0, 0, 9, h);
    c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(0, 0, w, 3);
  });
}
/** Open steel truss seen from the side: chords, posts and diagonals on a transparent ground. One tile = one panel. */
export function trussTexture(color: string): THREE.CanvasTexture {
  return canvasTex('truss' + color, 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = color; c.fillStyle = color;
    c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14); c.fillRect(0, 0, 9, h);
    c.lineWidth = 9; c.beginPath(); c.moveTo(4, h - 8); c.lineTo(w / 2, 8); c.lineTo(w, h - 8); c.stroke();
  });
}

/** A distance marker: digits about 1.3 ft high on a 2.5 x 1.5 ft patch, optionally on a dark board (to 1981), or stacked one
 * above another on a 1.4 x 5.6 ft strip (the foul-line markers). */
export function markerTexture(text: string, color: string, board: string | null, stacked: boolean): THREE.CanvasTexture {
  const w = stacked ? 96 : 256, h = stacked ? 384 : 154;
  return canvasTex('mark' + text + color + board + stacked, w, h, (c) => {
    c.clearRect(0, 0, w, h);
    if (board) { c.fillStyle = board; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4); }
    c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (stacked) { c.font = '900 118px "Arial Narrow", Arial, sans-serif'; [...text].forEach((d, i) => c.fillText(d, w / 2, h * (i + 0.5) / text.length + 5, w - 10)); }
    else { c.font = '900 184px "Arial Narrow", Arial, sans-serif'; c.fillText(text, w / 2, h / 2 + 8, w - 22); }
  }, false);
}

/** Vertical board fence / plank cladding. 256 px = 8 ft along. */
export function plankTexture(base: string, key = ''): THREE.CanvasTexture {
  return canvasTex('plank' + base + key, 256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      const k = hash(i * 3.3 + 1); c.fillStyle = k > 0.5 ? `rgba(255,255,255,${(k - 0.5) * 0.14})` : `rgba(0,0,0,${(0.5 - k) * 0.3})`;
      c.fillRect(i * 16, 0, 16, h); c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(i * 16, 0, 1.5, h);
    }
    for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(0,0,0,${hash(i) * 0.08})`; c.fillRect(hash(i * 3) * w, hash(i * 7) * h, 1, 8 + hash(i * 5) * 40); }
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.22)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
}

/** Concrete with form lines, stains and pores. 256 px = 10 ft. */
export function concreteDetail(base: string, key = ''): THREE.CanvasTexture {
  return canvasTex('concD' + base + key, 256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    blotches(c, w, h, 30, 0.07, 5, 20, 80);
    for (let i = 0; i < 26; i++) { const x = hash(i * 3.1) * w, l = 30 + hash(i * 5.3) * 120; const g = c.createLinearGradient(0, 0, 0, l); g.addColorStop(0, 'rgba(40,36,30,0.14)'); g.addColorStop(1, 'rgba(40,36,30,0)'); c.fillStyle = g; c.fillRect(x, 0, 3 + hash(i) * 5, l); }
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, 0, w, 1.5); c.fillRect(0, 0, 1.5, h);
    speckle(c, w, h, 7000, 0.07, 6);
  });
}
/** Raked infield dirt to lay over its color, one tile about 9 ft: damp and dry patches, crumbs, and the faint wavering lines of a rake. */
export function dirtDetail(): THREE.CanvasTexture {
  return canvasTex('dirtD', 512, 512, (c, w, h) => {
    c.fillStyle = '#f1eee8'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) { // each patch once per neighboring tile, so that the tile meets itself without a seam
      const x = hash(i * 3.7) * w, y = hash(i * 9.1) * h, r = 30 + hash(i * 5.3) * 90, k = hash(i) > 0.5 ? '70,48,30' : '255,250,240';
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); g.addColorStop(0, `rgba(${k},0.11)`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r); }
    }
    c.lineWidth = 1.4; for (let i = 0; i < 64; i++) { const y = i * 8 + 3; c.strokeStyle = hash(i * 2.1) > 0.4 ? `rgba(60,38,22,${0.05 + hash(i) * 0.05})` : 'rgba(255,248,236,0.07)'; c.beginPath(); for (let x = 0; x <= w; x += 16) { const q = y + 3 * Math.sin(x / w * Math.PI * 2 + i * 0.05) + 1.2 * Math.sin(x / w * Math.PI * 6 + i); if (x) c.lineTo(x, q); else c.moveTo(x, q); } c.stroke(); }
    speckle(c, w, h, 16000, 0.09, 9);
  });
}
export function grainNormal(): THREE.CanvasTexture {
  return normalFrom('grainN', 256, 256, 1.6, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); speckle(c, w, h, 16000, 0.5, 8); blotches(c, w, h, 60, 0.2, 3, 6, 26); });
}
/** Standing-seam / rolled roofing with patches and streaks. 256 px = one 28 x 40 ft bay as the roof ribbons map it. */
export function roofDetail(base: string): THREE.CanvasTexture {
  return canvasTex('roofD' + base, 512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    if (base === '#40413f') { // the newer sheet over the club: one smooth membrane with a few thin seams (June 2022 aerial)
      blotches(c, w, h, 24, 0.02, 30, 90, 120); c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(0, h * 0.5, w, 1.2); c.fillRect(w * 0.22, 0, 1.2, h); c.fillRect(w * 0.72, 0, 1.2, h); speckle(c, w, h, 5000, 0.03, 3); return;
    }
    blotches(c, w, h, 50, 0.035, 8, 20, 120);
    for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(0,0,0,0.20)'; c.fillRect(0, i * 32, w, 1.5); c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(0, i * 32 + 2, w, 1.5); }
    for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(hash(i * 7) * w, 0, 2, h); }
    for (let i = 0; i < 14; i++) { c.fillStyle = hash(i) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.09)'; c.fillRect(hash(i * 3) * w, hash(i * 5) * h, 30 + hash(i * 9) * 60, 20 + hash(i * 11) * 40); }
    speckle(c, w, h, 9000, 0.05, 4);
  });
}
/** Juniper / shrub foliage. */
export function shrubTexture(): THREE.CanvasTexture {
  return canvasTex('shrub', 256, 256, (c, w, h) => {
    c.fillStyle = '#16301c'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const g = hash(i * 9.3); c.strokeStyle = rgb(26 + g * 40, 60 + g * 60, 34 + g * 30); c.lineWidth = 1.5; const x = hash(i * 3.1) * w, y = hash(i * 5.7) * h, a = hash(i * 1.9) * 6.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); c.stroke(); }
  });
}
/** A bank of floodlights seen from the front: rows of round lamps in a steel rack. */
export function lampBankTexture(cols: number, rows: number): THREE.CanvasTexture {
  return canvasTex('lampBank' + cols + 'x' + rows, 1024, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const sx = w / cols, sy = h / rows, r = Math.min(sx, sy) * 0.42;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = (i + 0.5) * sx, y = (j + 0.5) * sy;
      c.fillStyle = '#2c3032'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      const g = c.createRadialGradient(x - r * 0.15, y - r * 0.15, 1, x, y, r * 0.86);
      g.addColorStop(0, '#fbfaf2'); g.addColorStop(0.55, '#c9cfd0'); g.addColorStop(1, '#7c8588');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 0.86, 0, 7); c.fill();
    }
  }, false);
}

/** One LED floodlight from the front: a black disc with a pale rim and a grey hub, as it looks by day (grandstand-after-game-2025.jpg). */
export function ledTexture(lit: boolean): THREE.CanvasTexture {
  return canvasTex('led' + lit, 64, 64, (c, w, h) => {
    c.fillStyle = lit ? '#000' : '#8d9294'; c.fillRect(0, 0, w, h); c.fillStyle = lit ? '#fff' : '#15181b'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.45, 0, 7); c.fill();
    if (!lit) { c.fillStyle = '#4d5458'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.12, 0, 7); c.fill(); }
  }, false);
}

/** Dark tinted glazing in frames (batter's-eye lounge). */
export function glassPanelTexture(): THREE.CanvasTexture {
  return canvasTex('glassPanel', 128, 128, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c8d6d0'); g.addColorStop(1, '#8a9a94'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3a4a44'; c.fillRect(0, 0, 4, h); c.fillRect(0, 0, w, 4);
  });
}
/** Stars and stripes, simplified. */
/** Clay-tile pent roof: courses of barrel tiles. 128 px = 4 ft along. */
export function tileTexture(base: string): THREE.CanvasTexture {
  return canvasTex('tile' + base, 128, 128, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let q = 0; q < 8; q++) {
      const k = hash(r * 9.1 + q * 3.3); c.fillStyle = k > 0.5 ? `rgba(255,220,180,${(k - 0.5) * 0.3})` : `rgba(40,10,0,${(0.5 - k) * 0.4})`; c.fillRect(q * 16, r * 32, 16, 32);
      const g = c.createLinearGradient(q * 16, 0, q * 16 + 16, 0); g.addColorStop(0, 'rgba(0,0,0,0.3)'); g.addColorStop(0.5, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.3)'); c.fillStyle = g; c.fillRect(q * 16, r * 32, 16, 32);
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(q * 16, r * 32 + 29, 16, 3);
    }
  });
}

/** Street end of a ramp dormer, 20 x 16 ft: stucco with a segmental-arched opening about 12 x 9 ft - dark and open, or
 *  (`wire`) filled with chain-link and three pipe rails as in 2007 - and a trim line at the foot and the corners. */
export function dormerTexture(wall: string, trim: string, wire = false, rail = '#9c9f9a', frame?: string): THREE.CanvasTexture {
  return canvasTex('dormer4' + wall + trim + wire + rail + frame, 320, 256, (c, w, h) => {
    const X = (ft: number) => (ft + 10) / 20 * w, Y = (ft: number) => h - ft / 16 * h;
    c.fillStyle = wall; c.fillRect(0, 0, w, h);
    const arch = () => { c.beginPath(); c.moveTo(X(-7.9), Y(1.6)); c.lineTo(X(-7.9), Y(8.6)); c.quadraticCurveTo(X(0), Y(14), X(7.9), Y(8.6)); c.lineTo(X(7.9), Y(1.6)); c.closePath(); };
    c.fillStyle = '#161c1b'; arch(); c.fill();
    if (wire) {
      c.save(); arch(); c.clip(); c.strokeStyle = 'rgba(150,156,150,0.4)'; c.lineWidth = 1;
      for (let x = -h; x < w; x += 6) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + h, 0); c.stroke(); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + h, h); c.stroke(); }
      c.fillStyle = rail; for (const ft of [3.6, 5.8, 8]) c.fillRect(X(-7.9), Y(ft), X(7.9) - X(-7.9), 3); for (const x of [-4, 0, 4]) c.fillRect(X(x) - 1.5, Y(8), 3, Y(1.6) - Y(8));
      c.restore();
    }
    c.strokeStyle = frame ?? 'rgba(0,0,0,0.25)'; c.lineWidth = frame ? 6 : 3; arch(); c.stroke();
    c.fillStyle = trim; c.fillRect(0, h - 6, w, 6);
    c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, 0, 6, h); c.fillRect(w - 6, 0, 6, h);
    speckle(c, w, h, 2200, 0.05);
  }, false);
}

/** Close-up grain for the playing surface: red channel grass blades, green channel dirt grain; tiles seamlessly. */
export function detailTexture(): THREE.CanvasTexture {
  const hit = cache.get('fieldDetail'); if (hit) return hit as THREE.CanvasTexture;
  const S = 256, t = painted(S, S, c => c.putImageData(detailImage(S, c), 0, 0)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace;
  cache.set('fieldDetail', t); return t;
}
function detailImage(S: number, to: CanvasRenderingContext2D): ImageData {
  const layer = (draw: (c: CanvasRenderingContext2D) => void) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d')!;
    c.fillStyle = 'rgb(128,128,128)'; c.fillRect(0, 0, S, S); draw(c); const d = c.getImageData(0, 0, S, S).data; empty(cv); return d;
  };
  const wrap = (c: CanvasRenderingContext2D, f: (dx: number, dy: number) => void) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) f(dx, dy); };
  const blades = layer(c => {
    c.lineCap = 'round';
    for (let i = 0; i < 1600; i++) { // tufts
      const x = hash(i * 9.1 + 4) * S, y = hash(i * 8.3 + 2) * S, r = 2 + hash(i * 7.3) * 7, v = (50 + hash(i * 6.9) * 160) | 0;
      c.fillStyle = `rgba(${v},${v},${v},0.55)`; wrap(c, (dx, dy) => { c.beginPath(); c.ellipse(x + dx, y + dy, r, r * (0.5 + hash(i) * 0.5), hash(i * 2) * 3, 0, 7); c.fill(); });
    }
    for (let i = 0; i < 5000; i++) {
      const x = hash(i * 1.7) * S, y = hash(i * 2.3 + 1) * S, a = hash(i * 3.1) * Math.PI, L = 4 + hash(i * 4.7) * 8, v = (30 + hash(i * 5.3) * 210) | 0;
      c.strokeStyle = `rgb(${v},${v},${v})`; c.lineWidth = 1 + hash(i * 6.1) * 1.4;
      wrap(c, (dx, dy) => { c.beginPath(); c.moveTo(x + dx, y + dy); c.lineTo(x + dx + Math.cos(a) * L, y + dy + Math.sin(a) * L); c.stroke(); });
    }
  });
  const grain = layer(c => {
    for (let i = 0; i < 9000; i++) {
      const x = hash(i * 1.3 + 7) * S, y = hash(i * 2.9 + 3) * S, r = 0.7 + Math.pow(hash(i * 3.7), 3) * 3.5, v = (50 + hash(i * 4.1) * 160) | 0;
      c.fillStyle = `rgb(${v},${v},${v})`; wrap(c, (dx, dy) => { c.beginPath(); c.arc(x + dx, y + dy, r, 0, 7); c.fill(); });
    }
  });
  // blue: soft clumps, a tileable value noise
  const clumps = layer(c => {
    for (let i = 0; i < 700; i++) {
      const x = hash(i * 5.3 + 2) * S, y = hash(i * 6.7 + 9) * S, r = 4 + hash(i * 7.9) * 14, v = hash(i * 8.3) > 0.5 ? 255 : 0;
      wrap(c, (dx, dy) => { const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); g.addColorStop(0, `rgba(${v},${v},${v},0.22)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = g; c.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); });
    }
  });
  const img = to.createImageData(S, S);
  for (let i = 0; i < S * S; i++) { img.data[i * 4] = blades[i * 4]; img.data[i * 4 + 1] = grain[i * 4]; img.data[i * 4 + 2] = clumps[i * 4]; img.data[i * 4 + 3] = 255; }
  return img;
}
/** GLSL: lean the normal by a height in feet, `reliefH`, worked out earlier in the shader. */
export const RELIEF = /* glsl */`{
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); float hx = dFdx(reliefH), hy = dFdy(reliefH);
  vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
  vec3 leant = abs(det) * normal - sign(det) * (hx * r1 + hy * r2); float ll = dot(leant, leant); if (ll > 1e-24) normal = leant / sqrt(ll);
}`;
/** Adds the close-up grain to a ground material: grass blades where the painted colour is green, grit where it is dirt,
 *  in world feet, fading out with distance so it never shimmers. */
export function withGroundDetail<M extends THREE.MeshStandardMaterial>(m: M): M {
  const tex = detailTexture();
  m.onBeforeCompile = sh => {
    sh.uniforms.detailMap = { value: tex };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDetailP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvDetailP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDetailP;\nuniform sampler2D detailMap;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          vec4 d1 = texture2D(detailMap, vDetailP.xz / 4.0), d2 = texture2D(detailMap, vDetailP.xz / 13.0 + 0.37), d3 = texture2D(detailMap, vDetailP.xz / 37.0 + 0.71);
          float grassy = smoothstep(0.0, 0.035, diffuseColor.g - diffuseColor.r);
          // Broad patches survive mip filtering at deck height. Keep the dated mowing
          // pattern, add the variation in shade lost when individual blades disappear.
          float patchValue = texture2D(detailMap, vDetailP.xz / 248.0).b - 0.5;
          diffuseColor.rgb *= 1.0 + (patchValue * 0.48 + (d3.b - 0.5) * 0.32) * (0.7 + 0.3 * grassy);
          float dd = mix(d1.g, d1.r, grassy) * 0.55 + mix(d2.g, d2.r, grassy) * 0.25 + d2.b * 0.1 + d3.b * 0.1;
          float fade = 1.0 - smoothstep(60.0, 300.0, length(vDetailP - cameraPosition));
          diffuseColor.rgb *= mix(1.0, 0.55 + 0.9 * dd, fade * mix(0.7, 1.0, grassy));
          // the hue of the photographs' turf, 80 to 95 degrees (LEARNINGS.md, Turf), under this sun
          diffuseColor.rgb *= mix(vec3(1.0), vec3(0.955, 1.0, 1.10), grassy);
          // sunlight comes through the blades as well as off them: yellower where they stand up into it
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.10, 1.06, 0.72), grassy * fade * smoothstep(0.45, 0.85, d1.r) * 0.6);
          reliefH = (mix(d1.g, d1.r, grassy) * mix(0.018, 0.07, grassy) + d2.b * mix(0.022, 0.05, grassy)) * (1.0 - smoothstep(20.0, 90.0, length(vDetailP - cameraPosition)));
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${RELIEF}`)
      .replace('void main() {', 'float reliefH = 0.0;\nvoid main() {');
  };
  m.customProgramCacheKey = () => 'groundDetail-v4';
  return m;
}

/** Top of a dugout roof by era, as seen from the field: colour, a white edge line and the lettering of the time
 *  (research/catalog/interior.md 3.3: green with a white edge by 2005, "WELCOME TO THE FRIENDLY CONFINES" 2005-11,
 *  navy-teal with "CHICAGO CUBS" 2012-15, green with "CHICAGO CUBS" since 2016). Drawn mirrored: the roof's u runs away
 *  from the viewer's left. */
/** The Cubs' round mark of 1979 on: a blue ring round a white disc, a red C, "UBS" in blue inside it. Drawn plain, as a
 *  painted roof mark reads from the stands, not as a reproduction of the artwork. */
export function cubsRoundel(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.save(); c.translate(x, y);
  c.fillStyle = '#0e3386'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.fillStyle = '#f6f5ef'; c.beginPath(); c.arc(0, 0, r * 0.84, 0, 7); c.fill();
  // the C: a thick ring open to the right
  c.strokeStyle = '#cc3433'; c.lineWidth = r * 0.25; c.lineCap = 'butt';
  c.beginPath(); c.arc(0, 0, r * 0.6, Math.PI * 0.2, Math.PI * 1.8); c.stroke();
  c.fillStyle = '#cc3433'; c.textAlign = 'center'; c.textBaseline = 'middle'; // red like the C (the container and the plaza board in 2018, 42488187655)
  c.font = `900 ${Math.round(r * 0.42)}px "Arial Black", Arial, sans-serif`; c.fillText('UBS', r * 0.12, r * 0.03, r * 0.95);
  c.restore();
}

export function dugoutRoofTexture(year: number, homeAt = 0, aspect = 6.3, cubs = true): THREE.CanvasTexture {
  // From dated photographs (research/catalog/details-2026.md section 1). The Cubs have the third-base dugout in every era seen.
  //  before 1978: a plain light-grey slab (May 1970); 1978-2004: plain, dark green (1981, 1996).
  //  Cubs roof: plain to 2007 (last seen plain 1996); "CHICAGO" and a roundel in 2008; "CHICAGO CUBS" with the roundel at the
  //  home-plate end from 2009 (2009, 2012, 2014, 2016; 2018-25 held from 2016 as an assumption).
  //  Visitors' roof: "WELCOME TO THE FRIENDLY CONFINES" in 2005; in two lines with "OF WRIGLEY FIELD" and a roundel by the home
  //  end from 2010 (2010, 2016, 2024). Sponsors' marks on the roofs are left off: their wording changes by season.
  // The lettering reads upright for the fans seated behind the dugout, so from the field it is upside down. `homeAt` 0 or 1:
  // which end of the tile is nearer home plate. `aspect`: the roof's length over its depth, so the letters are not stretched.
  const era = year < 1978 ? 'o' : cubs ? (year >= 2009 ? 'cc' : year === 2008 ? 'c08' : 'p') : (year >= 2010 ? 'w2' : year >= 2005 ? 'w1' : 'p');
  // 2008-14, the Cubs' roof only: along its front edge a thin red stripe and white "State Farm" and "cubs.com" in turn
  // (2008, 2012 and 2014 photographs, details-2026.md section 1; the visitors' roof shows none in 2010)
  const band = cubs && year >= 2008 && year <= 2014;
  const W = 2048, H = Math.max(160, Math.round(W / aspect));
  return canvasTex('dugRoof7' + era + homeAt + H + (year >= 2018 ? 'n' : '') + (band ? 'b' : ''), W, H, (c, w, h) => {
    c.fillStyle = era === 'o' ? '#9a9c97' : era === 'p' ? '#2c4a37' : cubs ? '#2f6b3f' : year >= 2018 ? '#26503b' : '#2e6656'; c.fillRect(0, 0, w, h);
    speckle(c, w, h, 6000, 0.06, 7);
    if (era === 'o' || era === 'p') return;
    // drawn as a fan seated behind the dugout sees it: turn the canvas half round
    c.save(); c.translate(w, h); c.rotate(Math.PI);
    const homeX = homeAt ? 0.1 : 0.9, r = h * 0.3;   // the home-plate end, in the fan's view
    c.fillStyle = '#f4f2ea'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const spaced = (px: number) => { if ('letterSpacing' in c) (c as any).letterSpacing = `${Math.round(px)}px`; };
    if (era === 'cc' || era === 'c08') {
      c.font = `800 ${Math.round(h * 0.42)}px Arial, Helvetica, sans-serif`; spaced(h * 0.06);
      c.fillText(era === 'cc' ? 'CHICAGO CUBS' : 'CHICAGO', w * (homeAt ? 0.56 : 0.44), h / 2 + h * 0.02, w * 0.62);
      cubsRoundel(c, w * homeX, h / 2, r);
    } else if (era === 'w1') {
      c.font = `800 ${Math.round(h * 0.36)}px Arial, Helvetica, sans-serif`; spaced(h * 0.04);
      c.fillText('WELCOME TO THE FRIENDLY CONFINES', w / 2, h / 2 + h * 0.02, w * 0.86);
    } else {
      c.font = `800 ${Math.round(h * 0.3)}px Arial, Helvetica, sans-serif`; spaced(h * 0.04);
      const cx = w * (homeAt ? 0.56 : 0.44);
      c.fillText('WELCOME TO THE FRIENDLY', cx, h * 0.31, w * 0.66); c.fillText('CONFINES OF WRIGLEY FIELD', cx, h * 0.69, w * 0.66);
      cubsRoundel(c, w * homeX, h / 2, r);
    }
    if (band) { // y = 0 is the front edge in this turned frame; the roof is about 11.6 ft deep
      const ft = h / 11.6;
      c.fillStyle = '#c8202e'; c.fillRect(0, 0, w, 0.18 * ft);
      c.fillStyle = '#f4f2ea'; c.font = `700 ${Math.round(0.42 * ft)}px Arial, Helvetica, sans-serif`; spaced(0);
      const n = Math.max(4, Math.round(aspect * 11.6 / 9));
      for (let i = 0; i < n; i++) c.fillText(i % 3 === 1 ? 'cubs.com' : 'State Farm', w * (i + 0.5) / n, 0.5 * ft, w / n * 0.8);
    }
    c.restore();
  });
}

/** The padded top rail along a dugout front, 2008+: green, with white "State Farm" every few feet on the Cubs' rail 2008-14
 *  (2008, 2012, 2014 photographs). One tile is 10 ft of the rail's field face, 0.65 ft high. */
export function dugoutPadTexture(color: string, stateFarm: boolean): THREE.CanvasTexture {
  return canvasTex('dugPad' + color + stateFarm, 512, 34, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h); speckle(c, w, h, 300, 0.05, 3);
    c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(0, 0, w, 3);
    if (!stateFarm) return;
    c.fillStyle = '#f4f2ea'; c.font = `700 ${Math.round(h * 0.62)}px Arial, Helvetica, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('State Farm', w / 2, h * 0.55, w * 0.4);
  });
}

/** The white fascia under the Cubs' dugout roof, 2008-14: red "State Farm" in two staggered rows (2008 and 2012 photographs).
 *  One tile is 12 ft by 1.5 ft. */
export function dugoutFasciaTexture(): THREE.CanvasTexture {
  return canvasTex('dugFascia', 512, 64, (c, w, h) => {
    c.fillStyle = '#e8e7e1'; c.fillRect(0, 0, w, h); speckle(c, w, h, 400, 0.04, 5);
    c.fillStyle = '#c8202e'; c.font = `700 ${Math.round(h * 0.26)}px Arial, Helvetica, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('State Farm', w * 0.25, h * 0.3, w * 0.32); c.fillText('State Farm', w * 0.75, h * 0.72, w * 0.32);
  });
}

/** The white parapet across the foot of the press box (1989+), L feet long, with the broadcasters' banners where a photograph
 *  shows them: 1997 "WGN SPORTS" (blue WGN box, red SPORTS) and "WGN 720 AM" (research/img/p2/interior/1997_upper-pressbox_19970905-09.jpg);
 *  2011 "comcast SPORTSNET / CSNCHICAGO.COM" and "WGN RADIO 720" (2011_pressbox_20110807-11.jpg). `state` picks the set; 'plain'
 *  leaves white panels where no photograph gives the wording. The banners sit either side of the middle, about 14 x 3 ft. */
export function pressFrontTexture(state: 'none' | 'wgn97' | 'csn11' | 'csn15' | 'plain', L: number): THREE.CanvasTexture {
  const F = 12, w0 = Math.min(2048, Math.round(L * F) & ~1);
  // the strip is 7.6 ft tall: the banners sit in its upper part, above the heads in the last rows
  return canvasTex('pressFront' + state + Math.round(L), w0, Math.round(7.6 * w0 / L), (c, w, h) => {
    const ft = w / L;
    c.fillStyle = '#e3e0d6'; c.fillRect(0, 0, w, h); speckle(c, w, h, 900, 0.05, 6);
    c.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < w; x += 10 * ft) c.fillRect(x, 0, 1.5, h); // panel joints
    if (state === 'none') return;
    const bw = 14 * ft, bh = 2.7 * ft, y0 = 0.4 * ft;
    const banner = (cx: number, draw: (x: number, y: number) => void) => {
      const x = cx - bw / 2; c.fillStyle = '#fbfbf8'; c.fillRect(x, y0, bw, bh); c.strokeStyle = '#c9c7c0'; c.lineWidth = 1; c.strokeRect(x + 0.5, y0 + 0.5, bw - 1, bh - 1);
      if (state !== 'plain') { c.save(); draw(x, y0); c.restore(); }
    };
    c.textBaseline = 'middle'; c.textAlign = 'center';
    const left = w * 0.36, right = w * 0.64;
    if (state === 'wgn97' || state === 'plain') {
      banner(left, (x, y) => { c.fillStyle = '#2f5fb3'; c.fillRect(x + bw * 0.04, y + bh * 0.18, bw * 0.4, bh * 0.64); c.fillStyle = '#ffffff'; c.font = `800 ${Math.round(bh * 0.5)}px Arial, sans-serif`; c.fillText('WGN', x + bw * 0.24, y + bh / 2, bw * 0.36);
        c.fillStyle = '#d6262e'; c.fillText('SPORTS', x + bw * 0.71, y + bh / 2, bw * 0.5); });
      banner(right, (x, y) => { c.fillStyle = '#1f3f8f'; c.font = `700 ${Math.round(bh * 0.62)}px "Arial Narrow", Arial, sans-serif`; c.fillText('WGN 720 AM', x + bw / 2, y + bh / 2, bw * 0.9); });
    } else {
      banner(left, (x, y) => { c.strokeStyle = '#2b5fb4'; c.lineWidth = bh * 0.07; c.beginPath(); c.ellipse(x + bw * 0.5, y + bh * 0.5, bw * 0.4, bh * 0.36, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
        c.fillStyle = '#2a2a2a'; c.font = `500 ${Math.round(bh * 0.34)}px Arial, sans-serif`; c.fillText('comcast', x + bw * 0.46, y + bh * 0.38, bw * 0.6);
        c.fillStyle = '#1c2f6b'; c.font = `italic 800 ${Math.round(bh * 0.24)}px Arial, sans-serif`; c.fillText('SPORTSNET', x + bw * 0.5, y + bh * 0.64, bw * 0.55);
        c.font = `700 ${Math.round(bh * 0.12)}px Arial, sans-serif`; c.fillText('CSNCHICAGO.COM', x + bw * 0.56, y + bh * 0.85, bw * 0.4); });
      // 2015-16: the radio rights left WGN after 2014, and no photograph shows what replaced the banner: a plain panel
      banner(right, state === 'csn15' ? () => undefined : (x, y) => { c.fillStyle = '#1f3270'; c.font = `700 ${Math.round(bh * 0.5)}px "Arial Narrow", Arial, sans-serif`; c.fillText('WGN RADIO 720', x + bw / 2, y + bh / 2, bw * 0.9); });
    }
  }); // repeat wrapping: the ribbon mirrors u (negative scale) so the text reads from the field
}

/** The auxiliary scoreboard hung under the upper deck for the back rows of the lower deck (2011 photograph,
 *  research/img/p2/interior/2011_aux-scoreboard_20110807-08.jpg): black, white headings, amber digits. */
export function auxScoreTexture(): THREE.CanvasTexture {
  return liveTexture(256, 128, (c, w, h, now) => {
    c.fillStyle = '#0c0c0d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a3b3d'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
    c.textBaseline = 'middle'; c.textAlign = 'center'; const amber = '#ffae2a', live = !!now && now.phase !== 'pre';
    c.fillStyle = '#e9e9e4'; c.font = '700 15px Arial, sans-serif'; ['AT BAT', 'BALL', 'STRIKE', 'OUT'].forEach((t, i) => c.fillText(t, w * (0.15 + i * 0.235), 20, w * 0.22));
    c.fillStyle = amber; c.font = '700 34px "Courier New", monospace'; if (now) [now.bat?.num ?? '', now.balls, now.strikes, now.outs].forEach((t, i) => c.fillText(String(t), w * (0.15 + i * 0.235), 50, w * 0.22));
    c.font = '700 17px Arial, sans-serif'; c.fillStyle = live && !now!.half ? amber : '#e9e9e4'; c.fillText('VISITORS', w * 0.3, 84); c.fillStyle = live && now!.half ? amber : '#e9e9e4'; c.fillText('CUBS', w * 0.3, 108); c.fillStyle = '#e9e9e4'; c.fillText('INNING', w * 0.82, 84);
    if (live) { c.fillStyle = amber; c.font = '700 22px "Courier New", monospace'; c.fillText(String(now!.score[0]), w * 0.6, 84); c.fillText(String(now!.score[1]), w * 0.6, 108); c.fillText(String(now!.inning), w * 0.82, 108); }
  });
}

/** A retired-number flag: white with blue pinstripes, the number in Cubs blue edged in red. */
export function retiredFlagTexture(num: string, name = ''): THREE.CanvasTexture {
  // white with thin blue pinstripes, the player's name in blue block capitals over the big blue number (2008 photograph)
  return canvasTex('retired' + num + name, 384, 256, (c, w, h) => {
    c.fillStyle = '#f6f5ef'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#7f95c4'; for (let x = 10; x < w; x += 22) c.fillRect(x, 0, 1.6, h);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0e3386';
    if (name) { c.font = '800 50px Arial, Helvetica, sans-serif'; c.fillText(name, w / 2, 44, w - 30); }
    c.font = '900 168px "Arial Black", Arial, sans-serif'; c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = '#c62a2f';
    const y = name ? h / 2 + 40 : h / 2 + 10; c.strokeText(num, w / 2, y); c.fillText(num, w / 2, y);
    weave(c, w, h);
  }, false);
}
/** One diamond of the foul-pole screen's yellow mesh (2006 photograph): blended, not cut out, so that far off it thins to a yellow veil. */
export function poleMeshTexture(): THREE.CanvasTexture {
  const t = canvasTex('polemesh2', 64, 64, (c, w, h) => {
    c.fillStyle = 'rgba(214,160,42,0.004)'; c.fillRect(0, 0, w, h); c.lineWidth = 3.2;
    for (const [a, b, col] of [[0, 1, '#d9a73a'], [1, 0, '#f0cb5a']] as [number, number, string][]) { c.strokeStyle = col; c.beginPath(); for (const o of [-1, 0, 1]) { c.moveTo((a + o) * w * 1 - (b - a) * 8, -8); c.lineTo((b + o) * w + (b - a) * 8, h + 8); } c.stroke(); }
  }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

/** A concession sign over a stand in the concourse: lettering on a dark green board with a thin border. */
export function concessionSignTexture(text: string, old: boolean): THREE.CanvasTexture {
  return canvasTex('conc' + text + old, 512, 96, (c, w, h) => {
    c.fillStyle = old ? '#1f2b25' : '#173a2a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = old ? '#d9cfa8' : '#e8e4d6'; c.lineWidth = 3; c.strokeRect(5, 5, w - 10, h - 10);
    c.fillStyle = old ? '#efe4bd' : '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `700 ${old ? 48 : 52}px ${old ? 'Georgia, serif' : 'Arial, sans-serif'}`; c.fillText(text, w / 2, h / 2 + 3, w - 40);
  });
}
/** The back of a concession stand: shelves, a menu board and the light of the stand. */
export function concessionBackTexture(): THREE.CanvasTexture {
  return canvasTex('concBack', 256, 128, (c, w, h) => {
    c.fillStyle = '#d8d2c2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#20262a'; c.fillRect(16, 10, w - 32, 46);
    c.fillStyle = '#f0e6c4'; for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) c.fillRect(26 + k * 112, 16 + r * 10, 60 + hash(r * 3 + k) * 30, 4);
    c.fillStyle = '#9a9384'; for (const y of [70, 96]) c.fillRect(8, y, w - 16, 4);
    for (let i = 0; i < 22; i++) { c.fillStyle = ['#c62a2f', '#e8c33a', '#2a5ea8', '#f2f2ee', '#3f7c33'][i % 5]; c.fillRect(12 + i * 11, 74 - 10 - (i % 3) * 3, 8, 10 + (i % 3) * 3); }
  }, false);
}
