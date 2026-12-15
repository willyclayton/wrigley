import * as THREE from 'three';
import { P2, hash } from './geom';

const cache = new Map<string, THREE.Texture>();
function canvasTex(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, repeat = true): THREE.CanvasTexture {
  const hit = cache.get(key); if (hit) return hit as THREE.CanvasTexture;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!; draw(c, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  cache.set(key, t); return t;
}
function speckle(c: CanvasRenderingContext2D, w: number, h: number, n: number, alpha: number, seed = 1) {
  for (let i = 0; i < n; i++) {
    const x = hash(i * 3 + seed) * w, y = hash(i * 7 + seed + 5) * h, d = hash(i * 13 + seed);
    c.fillStyle = d > 0.5 ? `rgba(255,255,255,${alpha * d})` : `rgba(0,0,0,${alpha * (1 - d)})`;
    c.fillRect(x, y, 1 + d * 2, 1 + d * 2);
  }
}

export const FIELD_MIN = -100, FIELD_SPAN = 560;

/** Top-down painting of the playing surface, drawn directly in field feet. */
export function fieldTexture(year: number, outline: P2[]): THREE.CanvasTexture {
  const modern = year >= 1990;
  const sig = outline.length + ':' + outline.reduce((a, p) => a + p[0] * 3 + p[1], 0).toFixed(0);
  const pens = year >= 1937 && year < 2017;
  return canvasTex('field' + (modern ? 'm' : 'o') + (pens ? 'b' : '') + sig, 4096, 4096, (c, w) => {
    const s = w / FIELD_SPAN;
    const dirt = modern ? '#a8744b' : '#9a7350', grass = modern ? '#3f7d34' : '#5b8140';
    c.fillStyle = dirt; c.fillRect(0, 0, w, w);
    c.setTransform(s, 0, 0, -s, -FIELD_MIN * s, (FIELD_MIN + FIELD_SPAN) * s);
    const poly = () => { c.beginPath(); outline.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
    poly(); c.fillStyle = grass; c.fill();
    c.save(); poly(); c.clip();
    if (modern) { // mowing pattern
      for (const ang of [Math.PI / 4, -Math.PI / 4]) {
        c.save(); c.rotate(ang);
        for (let i = -40; i < 40; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,220,0.055)' : 'rgba(0,30,0,0.06)'; c.fillRect(i * 18, -700, 18, 1400); }
        c.restore();
      }
    } else { // patchy, hand-kept turf
      for (let i = 0; i < 260; i++) {
        c.fillStyle = hash(i) > 0.5 ? 'rgba(150,150,70,0.08)' : 'rgba(30,70,20,0.08)';
        c.beginPath(); c.ellipse(hash(i * 3) * 460 - 60, hash(i * 5) * 460 - 60, 12 + hash(i * 7) * 30, 8 + hash(i * 11) * 18, hash(i) * 3, 0, 7); c.fill();
      }
    }
    c.restore();
    poly(); c.strokeStyle = dirt; c.lineWidth = modern ? 30 : 14; c.lineJoin = 'round'; c.stroke(); // warning track
    // infield skin
    c.save(); c.beginPath(); c.rect(-3, -3, 300, 300); c.clip();
    c.fillStyle = dirt; c.beginPath(); c.arc(42.78, 42.78, 95, 0, 7); c.fill(); c.restore();
    c.fillStyle = grass; c.fillRect(3, 3, 84, 84);
    if (modern) { c.save(); c.beginPath(); c.rect(3, 3, 84, 84); c.clip(); c.rotate(Math.PI / 4); for (let i = -6; i < 12; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,220,0.06)' : 'rgba(0,30,0,0.06)'; c.fillRect(i * 10, -100, 10, 300); } c.restore(); }
    c.fillStyle = dirt;
    for (const [x, y, r] of [[0, 0, 13], [90, 0, 13], [0, 90, 13], [90, 90, 13], [41.7, 41.7, 9]] as number[][]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    if (!modern) { c.save(); c.rotate(Math.PI / 4); c.fillRect(8, -2, 45, 4); c.restore(); } // worn path from plate to mound
    // bullpens along the foul lines until 2017
    if (pens) { c.fillRect(-11, 190, 9, 70); c.fillRect(190, -11, 70, 9); }
    for (const [x, y] of [[37, -22], [-22, 37]]) { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); }
    // chalk
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 0.35; c.lineCap = 'butt';
    c.save(); poly(); c.clip(); c.beginPath(); c.moveTo(0, 0); c.lineTo(470, 0); c.moveTo(0, 0); c.lineTo(0, 470); c.stroke(); c.restore();
    c.save(); c.rotate(Math.PI / 4); c.lineWidth = 0.25;
    c.strokeRect(-3.5, 1.2, 6, 4); c.strokeRect(-3.5, -5.2, 6, 4); // batter's boxes (plate centred near x≈0.7)
    c.strokeRect(-9, -3.6, 5.5, 7.2); // catcher's box
    c.restore();
    c.lineWidth = 0.3; c.strokeRect(75, -23, 20, 8); c.strokeRect(-23, 75, 8, 20); // coaches' boxes
    c.setTransform(1, 0, 0, 1, 0, 0);
    speckle(c, w, w, 60000, 0.05, 3);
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
export function facadeTexture(year: number): THREE.CanvasTexture {
  const era = year >= 2016 ? 'r' : year >= 1959 ? 'p' : year >= 1938 ? 'g' : year >= 1927 ? 'c' : 'o';
  return canvasTex('facade2' + era, 256, 596, (c, w, h) => {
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
    c.fillStyle = green; c.fillRect(0, 0, 7, h); // column line on the face of the wall
    speckle(c, w, h, 3000, 0.05);
  });
}

/** Rear wall of the upper deck: light, with a blind segmental arch in each bay. */
export function archWallTexture(year: number): THREE.CanvasTexture {
  const wall = year >= 2016 ? '#d9d2bc' : year >= 1959 ? '#c4c1ba' : year >= 1938 ? '#d9d6cc' : '#e9dfc2';
  return canvasTex('arch' + wall, 256, 256, (c, w, h) => {
    c.fillStyle = wall; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(40,48,46,0.82)'; c.beginPath(); c.moveTo(48, h - 30); c.lineTo(48, 110); c.quadraticCurveTo(w / 2, 40, w - 48, 110); c.lineTo(w - 48, h - 30); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, 0, w, 14); c.fillRect(0, 0, 5, h);
    speckle(c, w, h, 2000, 0.05);
  });
}

/** White capitals on a dark board, for the pre-1934 roof-edge sign. */
export function signTexture(text: string): THREE.CanvasTexture {
  return canvasTex('sign' + text, 1024, 64, (c, w, h) => {
    c.fillStyle = '#20302a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f2efe4'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 34px Arial, sans-serif'; c.fillText(text, w / 2, h / 2 + 2, w - 30);
  }, false);
}

/** Field-level scoreboards before 1937: a dark count panel and a line-score grid. Layout read from the 1914 panorama;
 *  the 1923-36 board is not documented in detail and reuses it. */
export function oldBoardTexture(home: string, vis: string): THREE.CanvasTexture {
  return canvasTex('oldboard' + home + vis, 800, 560, (c, w, h) => {
    c.fillStyle = '#1c3a2c'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e8e4d6'; c.lineWidth = 4; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#e8e4d6'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '700 30px Arial, sans-serif';
    ['BATTER', 'BALL', 'STRIKE', 'OUT', 'UMPIRE'].forEach((t, i) => { c.fillText(t, 30, 70 + i * 96); c.fillStyle = '#0b1410'; c.fillRect(190, 46 + i * 96, 70, 48); c.fillStyle = '#e8e4d6'; });
    c.font = '700 22px Arial, sans-serif';
    const rows = [vis.toUpperCase(), home.toUpperCase(), 'ST. LOUIS', 'KANSAS CITY', 'BROOKLYN', 'BUFFALO', 'PITTSBURGH', 'BALTIMORE'];
    rows.forEach((t, r) => {
      const y = 60 + r * 60; c.fillStyle = '#e8e4d6'; c.fillText(t, 300, y, 150);
      for (let i = 0; i < 9; i++) { c.fillStyle = '#0b1410'; c.fillRect(462 + i * 35, y - 20, 28, 40); if (r < 2 && i < 6) { c.fillStyle = '#e8e4d6'; c.fillText(String(Math.floor(hash(r * 7 + i) * 2.2)), 470 + i * 35, y); } }
    });
    speckle(c, w, h, 3000, 0.05);
  }, false);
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

export function scoreboardTexture(year: number, home: string, vis: string): THREE.CanvasTexture {
  const green = year >= 1944;
  return canvasTex('sb' + year + home + vis, 1500, 540, (c, w, h) => {
    c.fillStyle = green ? '#1f4a36' : '#6a3b2b'; c.fillRect(0, 0, w, h);
    speckle(c, w, h, 5000, 0.05);
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 4; c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = '#f2efe4'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '600 34px Georgia, serif';
    c.fillText('NATIONAL', 330, 44); c.fillText('AMERICAN', w - 330, 44);
    c.font = '600 20px Georgia, serif';
    const nl = year < 1958 ? ['PITTSBURGH', 'CHICAGO', 'NEW YORK', 'BOSTON', 'ST. LOUIS', 'CINCINNATI', 'BROOKLYN', 'PHILADELPHIA'] : ['VISITOR', 'CHICAGO', 'ST. LOUIS', 'MILWAUKEE', 'CINCINNATI', 'PITTSBURGH', 'NEW YORK', 'ATLANTA'];
    const al = year < 1954 ? ['NEW YORK', 'BOSTON', 'CLEVELAND', 'DETROIT', 'WASHINGTON', 'CHICAGO', 'ST. LOUIS', 'PHILADELPHIA'] : ['NEW YORK', 'BOSTON', 'CLEVELAND', 'DETROIT', 'MINNESOTA', 'CHICAGO', 'KANSAS CITY', 'BALTIMORE'];
    nl[0] = vis.toUpperCase(); nl[1] = home.toUpperCase();
    const col = (x0: number, names: string[], linescore: boolean) => {
      c.font = '600 17px Georgia, serif'; c.fillStyle = '#f2efe4';
      for (let i = 1; i <= 10; i++) c.fillText(String(i), x0 + 210 + i * 34, 82);
      for (let r = 0; r < names.length; r++) {
        const y = 112 + r * 40;
        if (r % 2 === 0) { c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.strokeRect(x0, y - 18, 600, 80); }
        c.fillStyle = '#f2efe4'; c.textAlign = 'left'; c.font = '600 19px Georgia, serif'; c.fillText(names[r], x0 + 12, y + 2); c.textAlign = 'center';
        for (let i = 1; i <= 10; i++) {
          c.fillStyle = '#0d1512'; c.fillRect(x0 + 198 + i * 34, y - 14, 26, 30);
          if (linescore && r < 2 && i <= 8) { c.fillStyle = '#f5f2e6'; c.font = '600 20px Georgia, serif'; c.fillText(String(Math.floor(hash(r * 17 + i * 3 + year) * 2.4)), x0 + 211 + i * 34, y + 2); }
        }
      }
    };
    col(30, nl, true); col(w - 630, al, false);
    // centre column: batter, ball/strike/out, umpires
    c.fillStyle = '#0d1512'; c.fillRect(660, 26, 180, 60);
    c.fillStyle = '#f2efe4'; c.font = '600 22px Georgia, serif'; c.fillText('BATTER', 750, 108);
    for (const [i, lab] of ['BALL', 'STRIKE', 'OUT'].entries()) { c.fillText(lab, 750, 170 + i * 96); c.fillStyle = '#0d1512'; c.fillRect(715, 188 + i * 96, 70, 44); c.fillStyle = '#f2efe4'; }
    c.font = '600 18px Georgia, serif'; c.fillText('UMPIRES', 750, h - 60);
    c.fillStyle = '#0d1512'; c.fillRect(660, h - 46, 180, 28);
  }, false);
}

/** Face of the Clark and Addison sign, drawn at 40 px per foot on a 36 x 22.9 ft field (see `marquee()` for the outline).
 *  1934: green with gold trim, "Home of the Cubs"; about 1938: dark blue; 1960: red; 1982: lamp message board and a panel
 *  below; 2016: brighter red, LED board. Body colours are estimates from black-and-white and later colour photographs. */
export function marqueeTexture(year: number): THREE.CanvasTexture {
  const era = year >= 2016 ? 5 : year >= 1982 ? 4 : year >= 1960 ? 3 : year >= 1938 ? 2 : 1;
  return canvasTex('marquee3' + era, 1440, 916, (c, w, h) => {
    const F = 40, Y = (ft: number) => h - ft * F, X = (ft: number) => w / 2 + ft * F;
    const body = ['', '#44724f', '#2b3a55', '#b01525', '#b01525', '#d8352a'][era], ink = era === 1 ? '#e6cf8a' : '#f5f4f7';
    c.fillStyle = body; c.fillRect(0, 0, w, h);
    // speed-line stripes on the stepped shoulders
    c.fillStyle = ink; for (const side of [-1, 1]) for (let i = 0; i < 3; i++) for (const [x0, y] of [[15.3, 14.2], [16.5, 12.8]] as number[][]) c.fillRect(X(side * x0) - (side < 0 ? 44 : 0), Y(y + i * 0.45), 44, 5);
    // outline tube, a few inches inside the edge
    c.strokeStyle = ink; c.lineWidth = 5; c.beginPath();
    const half: [number, number][] = [[17.5, 11.9], [16.9, 12.9], [15.9, 14.3], [14.7, 16.5], [14.7, 20.5], [13.2, 20.5], [12.6, 19.5], [11, 20.1], [8, 21.1], [4, 22.1], [0, 22.4]];
    half.slice().reverse().forEach((p, i) => i ? c.lineTo(X(-p[0]), Y(p[1])) : c.moveTo(X(-p[0]), Y(p[1]))); half.slice(0, -1).forEach(p => c.lineTo(X(p[0]), Y(p[1]))); c.stroke();
    // lettering: hand-drawn bold sans capitals; the top line follows the arch
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    const top = 'WRIGLEY FIELD'; c.font = '900 128px "Arial Black", Arial, sans-serif';
    const R = 74 * F, cy = Y(19.3) + R; // circle the top line sits on
    const adv = top.split('').map(ch => c.measureText(ch).width * 0.93), tot = adv.reduce((a, b) => a + b, 0) * (27 * F / (adv.reduce((a, b) => a + b, 0)));
    let x = -tot / 2; const k = tot / adv.reduce((a, b) => a + b, 0);
    top.split('').forEach((ch, i) => { const ww = adv[i] * k, ang = (x + ww / 2) / R; c.save(); c.translate(w / 2 + Math.sin(ang) * R, cy - Math.cos(ang) * R); c.rotate(ang); c.scale(k * 0.93, 1); c.fillText(ch, 0, 0); c.restore(); x += ww; });
    c.font = '900 64px "Arial Black", Arial, sans-serif'; c.fillText('H O M E   O F', w / 2, Y(16.2), 12 * F);
    c.font = '900 120px "Arial Black", Arial, sans-serif'; c.fillText(era === 1 ? 'THE CUBS' : 'CHICAGO CUBS', w / 2, Y(13.3), (era === 1 ? 19 : 28) * F);
    // message board, 31.2 x 6.6 ft
    c.fillStyle = era >= 4 ? '#111216' : '#1a1d22'; c.fillRect(X(-15.6), Y(11.4), 31.2 * F, 6.6 * F);
    if (era >= 4) {
      c.fillStyle = era === 5 ? '#f3f1ea' : '#e8a030'; c.font = era === 5 ? '700 96px Georgia, serif' : '700 92px "Courier New", monospace';
      c.fillText('WELCOME TO', w / 2, Y(9.7)); c.fillText('WRIGLEY FIELD', w / 2, Y(6.6));
      if (era === 4) { c.fillStyle = 'rgba(17,18,22,0.35)'; for (let i = 0; i < 80; i++) c.fillRect(X(-15.6) + i * 15.6, Y(11.4), 4, 6.6 * F); for (let j = 0; j < 17; j++) c.fillRect(X(-15.6), Y(11.4) + j * 15.6, 31.2 * F, 4); }
      c.fillStyle = ink; c.fillRect(X(-18), Y(4.7), 36 * F, 6); c.fillRect(X(-18), Y(4.3), 36 * F, 6); // two neon tubes
    } else {
      c.strokeStyle = 'rgba(245,244,247,0.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(X(-15.6), Y(8.1)); c.lineTo(X(15.6), Y(8.1)); c.stroke();
      c.fillStyle = '#f5f4f7'; c.font = '700 96px Arial, sans-serif'; c.fillText('BUY YOUR TICKETS EARLY', w / 2, Y(9.7), 29 * F); c.fillText('PLAYING HERE TODAY', w / 2, Y(6.5), 29 * F);
    }
    speckle(c, w, h, 3000, 0.03);
  }, false);
}

export function videoBoardTexture(kind: 'lf' | 'rf', home: string, vis: string): THREE.CanvasTexture {
  return canvasTex('vb' + kind + home + vis, 1024, 448, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0d2a6b'); g.addColorStop(1, '#06163a');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 12; i++) c.fillRect(0, i * 40, w, 2);
    c.fillStyle = '#fff'; c.textBaseline = 'middle';
    if (kind === 'lf') {
      c.font = '700 54px Arial'; c.textAlign = 'left'; c.fillText(vis.toUpperCase(), 60, 90); c.fillText(home.toUpperCase(), 60, 170);
      c.textAlign = 'right'; c.fillText('2', w - 60, 90); c.fillText('3', w - 60, 170);
      c.fillStyle = '#c8102e'; c.fillRect(60, 220, w - 120, 6);
      c.fillStyle = '#fff'; c.font = '600 34px Arial'; c.textAlign = 'left';
      ['1  CF', '2  SS', '3  LF', '4  RF', '5  1B'].forEach((t, i) => c.fillText(t, 60, 270 + i * 36));
      c.textAlign = 'right'; c.fillText('BOTTOM 5TH', w - 60, 270); c.fillText('1 OUT', w - 60, 310);
    } else {
      c.font = '700 70px Arial'; c.textAlign = 'center'; c.fillText('NOW BATTING', w / 2, 130);
      c.font = '600 46px Arial'; c.fillText('AVG .281   HR 14   RBI 52', w / 2, 260);
      c.fillStyle = '#c8102e'; c.fillRect(120, 320, w - 240, 8);
    }
  }, false);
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
