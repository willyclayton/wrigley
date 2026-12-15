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
  return canvasTex('field' + (modern ? 'm' : 'o') + (year >= 2017 ? 'b' : ''), 4096, 4096, (c, w) => {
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
    if (year < 2017) { c.fillRect(-11, 190, 9, 70); c.fillRect(190, -11, 70, 9); }
    for (const [x, y] of [[37, -22], [-22, 37]]) { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); }
    // chalk
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 0.35; c.lineCap = 'butt';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(353, 0); c.moveTo(0, 0); c.lineTo(0, 355); c.stroke();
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
export function facadeTexture(year: number): THREE.CanvasTexture {
  const restored = year >= 2016, mid = year >= 1960 && !restored;
  return canvasTex('facade' + (restored ? 'r' : mid ? 'm' : 'o'), 256, 512, (c, w, h) => {
    c.fillStyle = mid ? '#b9b4a6' : restored ? '#cfc6b2' : '#d8d0bc'; c.fillRect(0, 0, w, h);
    speckle(c, w, h, 4000, 0.06);
    // upper band: open steel work behind grille (restored + original), precast panels mid-century
    if (mid) { c.fillStyle = '#a9a496'; for (let i = 0; i < 4; i++) c.fillRect(8 + i * 62, 20, 54, 250); }
    else {
      c.fillStyle = '#1d3a2c'; c.fillRect(0, 30, w, 230);
      c.strokeStyle = restored ? '#2f6b4c' : '#35553f'; c.lineWidth = 3;
      for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 30); c.lineTo(i * 32, 260); c.stroke(); }
      for (let j = 0; j < 5; j++) { c.beginPath(); c.moveTo(0, 30 + j * 57); c.lineTo(w, 30 + j * 57); c.stroke(); }
      if (restored) { c.lineWidth = 1.5; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(i * 32 + 16, 58 + j * 57, 11, 0, 7); c.stroke(); } }
    }
    c.fillStyle = restored ? '#9c4a2e' : '#5a5a52'; c.fillRect(0, 262, w, restored ? 26 : 10); // canopy / terracotta roof line
    // ground floor: gate opening and brick/stucco piers
    c.fillStyle = restored ? '#8d4634' : mid ? '#9a958a' : '#c9c0aa'; c.fillRect(0, 290, w, 222);
    c.fillStyle = '#14181a'; c.fillRect(70, 340, 116, 172);
    c.strokeStyle = '#2f5b43'; c.lineWidth = 3; for (let i = 0; i <= 6; i++) { c.beginPath(); c.moveTo(70 + i * 19.3, 340); c.lineTo(70 + i * 19.3, 512); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 0, 4, h);
  });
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

export function marqueeTexture(year: number): THREE.CanvasTexture {
  const red = year >= 1965;
  return canvasTex('marquee' + (red ? 'r' : 'g') + (year >= 1982 ? 'e' : ''), 1024, 512, (c, w, h) => {
    c.fillStyle = red ? '#b3202a' : '#2f6f63'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#f4f0e4'; c.lineWidth = 10; c.strokeRect(18, 18, w - 36, h - 36);
    c.fillStyle = '#f4f0e4'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 120px Georgia, serif'; c.fillText('WRIGLEY FIELD', w / 2, 120);
    c.font = '700 56px Georgia, serif'; c.fillText('HOME OF', w / 2, 225);
    c.font = '700 84px Georgia, serif'; c.fillText('CHICAGO CUBS', w / 2, 305);
    if (year >= 1982) { c.fillStyle = '#16130f'; c.fillRect(70, 370, w - 140, 100); c.fillStyle = '#ffb53a'; c.font = '700 48px monospace'; c.fillText('WELCOME TO THE FRIENDLY CONFINES', w / 2, 422, w - 180); }
    else { c.fillStyle = '#f4f0e4'; c.fillRect(70, 370, w - 140, 100); c.fillStyle = '#1c1c1c'; c.font = '700 54px Georgia, serif'; c.fillText('GAME TODAY  3:00 P.M.', w / 2, 422); }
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
