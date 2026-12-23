import * as THREE from 'three';
import { hash } from './geom';
import { registerCache } from './cache';

// Canvas textures used only by the 1914-1922 park (parkEarly.ts). Everything is drawn; no photograph pixels.

const cache = registerCache(new Map<string, THREE.CanvasTexture>());
function tex(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, repeat = true): THREE.CanvasTexture {
  const hit = cache.get(key); if (hit) return hit;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!; draw(c, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  cache.set(key, t); return t;
}
function grime(c: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, seed = 1) {
  for (let i = 0; i < n; i++) { const d = hash(i * 13 + seed); c.fillStyle = d > 0.5 ? `rgba(255,255,255,${a * d})` : `rgba(0,0,0,${a * (1 - d)})`; c.fillRect(hash(i * 3 + seed) * w, hash(i * 7 + seed + 5) * h, 1 + d * 2, 1 + d * 2); }
}
const PAINT = '#e6e2d2', BOARD = '#16211b';

/** 1914 scoreboard as rebuilt about 1 May, about 100 ft x 25 ft: batter / ball-strike / out / umpire block at the left,
 *  a long blank dark field, then the out-of-town column and a lighter inning grid in the right third (Rigot panorama,
 *  23 April 1914, for the lettering; May 1914 photograph 1914_leftfield-may_wplfm.jpg for the length and the layout). */
export function board1914Texture(): THREE.CanvasTexture {
  return tex('early-board14b', 2000, 500, (c, w, h) => {
    c.fillStyle = BOARD; c.fillRect(0, 0, w, h);
    c.fillStyle = PAINT; c.textAlign = 'center'; c.textBaseline = 'middle';
    const L = 150; // centre of the left block
    c.font = '700 46px Arial, sans-serif'; c.fillText('BATTER', L, 52);
    c.font = '700 40px Arial, sans-serif'; c.fillText('BALL', L - 62, 232); c.fillText('STRIKE', L + 72, 232); c.fillText('OUT', L + 10, 360);
    c.font = '700 26px Arial, sans-serif'; c.fillText('UMPIRE', L + 6, 440); c.font = '700 16px Arial, sans-serif'; c.fillText('PLATE', L - 100, 418); c.fillText('BASES', L + 112, 418);
    c.font = '700 26px Arial, sans-serif';
    for (let i = 0; i < 7; i++) { c.fillStyle = '#0a0f0c'; c.fillRect(L - 126 + i * 36, 100, 30, 36); c.fillRect(L - 126 + i * 36, 146, 30, 36); c.fillStyle = PAINT; c.fillText(String(1 + (i * 3) % 9), L - 111 + i * 36, 119); }
    for (let i = 0; i < 3; i++) { c.fillStyle = '#0a0f0c'; c.fillRect(L - 120 + i * 38, 268, 30, 40); c.fillStyle = PAINT; c.fillText(String(i + 1), L - 105 + i * 38, 289); }
    c.fillStyle = '#0a0f0c'; c.fillRect(L + 40, 268, 30, 40); c.fillRect(L + 82, 268, 30, 40); c.fillRect(L - 60, 340, 30, 40);
    // out-of-town section: pitcher / catcher column, club list, inning grid
    const X = w - 700; c.fillStyle = PAINT; c.font = '700 22px Arial, sans-serif'; c.fillText('P', X + 18, 30); c.fillText('C', X + 52, 30);
    const clubs = ['CHICAGO', 'KAN. CITY', "IND'PLIS", 'ST. LOUIS', 'BALTIMORE', 'BUFFALO', 'BROOKLYN', 'PITTSBURG', 'CUBS', 'CINCINNATI', 'SOX', 'CLEVELAND']; // read from the Rigot panorama, 23 April 1914
    c.textAlign = 'left'; c.font = '700 20px Arial, sans-serif';
    clubs.forEach((t, r) => { const y = 70 + r * 35; c.font = `700 ${t === 'CUBS' || t === 'SOX' ? 26 : 19}px Arial, sans-serif`; c.fillStyle = '#0a0f0c'; c.fillRect(X, y - 14, 30, 28); c.fillRect(X + 36, y - 14, 30, 28); c.fillStyle = PAINT; c.fillText(t, X + 76, y, 132); });
    c.fillStyle = '#8f948c'; c.fillRect(X + 216, 12, w - X - 228, h - 60);
    c.strokeStyle = '#1b231e'; c.lineWidth = 3;
    for (let i = 0; i <= 12; i++) { const x = X + 216 + i * (w - X - 228) / 12; c.beginPath(); c.moveTo(x, 12); c.lineTo(x, h - 48); c.stroke(); }
    for (let r = 0; r <= 12; r++) { const y = 52 + r * 35; c.beginPath(); c.moveTo(X + 216, y); c.lineTo(w - 12, y); c.stroke(); }
    c.fillStyle = '#1b231e'; c.textAlign = 'center'; c.font = '700 20px Arial, sans-serif';
    for (let i = 0; i < 12; i++) c.fillText(String(i + 1), X + 216 + (i + 0.5) * (w - X - 228) / 12, 32);
    grime(c, w, h, 5000, 0.05);
  }, false);
}

/** 1915-1922 centre-field board, 66 ft x 26 ft: three flat panels, dark - light - dark (c.1920 Daily News photograph). */
export function board1915Texture(home: string, vis: string): THREE.CanvasTexture {
  return tex('early-board15' + home + vis, 1216, 448, (c, w, h) => {
    c.fillStyle = BOARD; c.fillRect(0, 0, w, h);
    c.fillStyle = PAINT; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 30px Arial, sans-serif';
    ['BATTER', 'BALL', 'STRIKE', 'OUT', 'UMPIRE'].forEach((t, i) => { const y = 60 + i * 82; c.fillStyle = PAINT; c.fillText(t, 22, y, 150); c.fillStyle = '#0a0f0c'; c.fillRect(190, y - 24, 56, 48); });
    // middle panel: a light painted advertising board (kept generic)
    c.fillStyle = '#d8d2bd'; c.fillRect(280, 0, 520, h); c.strokeStyle = '#3b3a32'; c.lineWidth = 6; c.strokeRect(296, 16, 488, h - 32);
    c.fillStyle = '#4a4a40'; c.fillRect(350, 70, 380, 34); c.fillRect(400, 150, 280, 22); c.fillRect(380, 210, 320, 22); c.fillRect(350, 320, 380, 44);
    // right panel: line scores
    c.font = '700 20px Arial, sans-serif';
    // the two clubs of the day, then seven out-of-town rows left blank: no photograph reads the 1915-22 board (research/catalog/
    // early.md, open question 3), and in 1915 the home club, the Chi-Feds, played in the Federal League, not the National.
    const rows = [vis.toUpperCase(), home.toUpperCase(), '', '', '', '', '', '', ''];
    rows.forEach((t, r) => { const y = 34 + r * 47; c.fillStyle = PAINT; c.fillText(t, 818, y, 120); for (let i = 0; i < 9; i++) { c.fillStyle = '#0a0f0c'; c.fillRect(948 + i * 29, y - 17, 23, 34); if (r < 2 && i < 5) { c.fillStyle = PAINT; c.fillText(String(Math.floor(hash(r * 7 + i) * 2.2)), 953 + i * 29, y); } } });
    c.fillStyle = '#0a0f0c'; c.fillRect(276, 0, 6, h); c.fillRect(798, 0, 6, h);
    grime(c, w, h, 5000, 0.05);
  }, false);
}

/** Street face of the north part of the Sheffield wall, 1914-22, one bay (about 14 ft between pilasters) by 14.5 ft: three
 *  segmental-arched openings about 3 ft wide by 4 ft high, sills about 5 ft up, dark, under a corbelled brick band
 *  (research/catalog/early.md 1.4; research/img/p2/early/1914_panorama-rigot_crop-sheffield-wall.jpg). `gate`: the one bay
 *  with an arched gate about 8 ft wide, its plank doors X-braced, in place of the openings. */
export function archedWallTexture(gate = false): THREE.CanvasTexture {
  return tex('early-archwall2' + (gate ? 'g' : ''), 256, 266, (c, w, h) => {
    const F = w / 14, Y = (ft: number) => h - ft * F; // feet up from the foot of the wall
    c.fillStyle = '#7d5a48'; c.fillRect(0, 0, w, h);
    for (let r = 0; r < 34; r++) for (let k = 0; k < 9; k++) { const d = hash(r * 31 + k * 7); c.fillStyle = `rgba(${d > 0.5 ? '150,100,80' : '60,40,32'},${0.22 + 0.3 * Math.abs(d - 0.5)})`; c.fillRect(k * 30 + (r % 2) * 15 - 15, r * 8, 29, 7); }
    c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(0, 0, 14, h); c.fillRect(w - 14, 0, 14, h); // shadow beside the pilasters
    // the corbelled band: three stepped courses near the top
    for (let k = 0; k < 3; k++) { c.fillStyle = k === 1 ? '#8e6853' : '#6a4a3b'; c.fillRect(0, Y(12.2 + k * 0.45), w, 0.4 * F); }
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, Y(12.1), w, 3);
    const X = (ft: number) => ft * F;
    const arch = (x0: number, x1: number, y0: number, y1: number, rise: number) => { c.beginPath(); c.moveTo(X(x0), Y(y0)); c.lineTo(X(x0), Y(y1)); c.quadraticCurveTo(X((x0 + x1) / 2), Y(y1 + rise * 2), X(x1), Y(y1)); c.lineTo(X(x1), Y(y0)); c.closePath(); };
    if (!gate) for (const cx of [3.5, 7, 10.5]) {
      // a header of soldier bricks over each opening, then the dark opening
      c.fillStyle = '#6b4636'; arch(cx - 1.85, cx + 1.85, 4.8, 9, 0.55); c.fill();
      c.fillStyle = '#211c19'; arch(cx - 1.5, cx + 1.5, 5, 9, 0.45); c.fill();
      c.fillStyle = '#a79b88'; c.fillRect(X(cx - 1.75), Y(5), 3.5 * F, 0.3 * F); // sill
    } else {
      c.fillStyle = '#6b4636'; arch(2.6, 11.4, 0, 8.6, 0.9); c.fill();
      c.fillStyle = '#3b3328'; arch(3, 11, 0, 8.4, 0.8); c.fill();
      // two plank leaves, each X-braced inside a frame
      c.strokeStyle = '#5c5242'; c.lineWidth = 0.35 * F;
      for (const [a, b] of [[3, 7], [7, 11]]) {
        c.strokeRect(X(a) + 3, Y(8.2), X(b) - X(a) - 6, 8.1 * F);
        c.beginPath(); c.moveTo(X(a) + 4, Y(0.2)); c.lineTo(X(b) - 4, Y(8.1)); c.moveTo(X(b) - 4, Y(0.2)); c.lineTo(X(a) + 4, Y(8.1)); c.stroke();
      }
      c.fillStyle = 'rgba(0,0,0,0.2)'; for (let x = X(3); x < X(11); x += 7) c.fillRect(x, Y(8.3), 1, 8.3 * F); // plank joints
    }
    c.fillStyle = '#8f8676'; c.fillRect(0, 0, w, 6);
    grime(c, w, h, 1800, 0.06, 4);
  });
}

/** A 2-over-2 sash window about 3 x 5 ft in a white frame: two sashes, each of two upright panes (research/catalog/early.md
 *  1.2, the stuccoed building at the Sheffield end of the stand, 1914). */
export function sashWindowTexture(): THREE.CanvasTexture {
  return tex('early-sash22', 96, 160, (c, w, h) => {
    c.fillStyle = '#efece2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#26292a'; c.fillRect(9, 9, w - 18, h - 18);
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(200,210,215,0.28)'); g.addColorStop(0.6, 'rgba(200,210,215,0)'); c.fillStyle = g; c.fillRect(9, 9, w - 18, h - 18);
    c.fillStyle = '#efece2'; c.fillRect(0, h / 2 - 5, w, 10); c.fillRect(w / 2 - 3, 0, 6, h);
  }, false);
}

/** Field face of the right-field wall from 1916: painted advertising panels (generic - no real lettering). One tile = 40 ft x 12 ft. */
export function adWallTexture(): THREE.CanvasTexture {
  return tex('early-adwall', 640, 192, (c, w, h) => {
    c.fillStyle = '#1d2a22'; c.fillRect(0, 0, w, h);
    c.strokeStyle = PAINT; c.lineWidth = 4; c.strokeRect(10, 14, w - 20, h - 40);
    c.fillStyle = PAINT; c.fillRect(40, 50, 44, 60); c.fillRect(110, 46, 330, 40); c.fillRect(470, 50, 130, 34); c.fillRect(110, 104, 200, 18); c.fillRect(330, 104, 270, 18);
    c.fillStyle = '#141d18'; for (let i = 0; i < 9; i++) c.fillRect(118 + i * 36, 52, 8, 28);
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, h - 22, w, 22);
    grime(c, w, h, 2500, 0.06, 9);
  });
}

/** White office block in the storey between the girt lines of the 1914 stand (January 1923 photograph): small upright
 *  windows, two to a bay. Tile = one window, 15.5 ft along x 14.2 ft high (the block's full height). */
export function officeTexture(): THREE.CanvasTexture {
  return tex('early-office2', 124, 114, (c, w, h) => {
    c.fillStyle = '#e4e0d2'; c.fillRect(0, 0, w, h);
    // window about 2.6 x 6.2 ft, sill 1.8 ft above the floor line (14.6-20.8 ft above the street in the photograph)
    const ww = 21, wh = 50, x = w / 2 - ww / 2, y = h - 15 - wh;
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x - 2, y - 2, ww + 4, wh + 4);
    c.fillStyle = '#23282b'; c.fillRect(x, y, ww, wh); c.strokeStyle = '#f2efe4'; c.lineWidth = 3; c.strokeRect(x, y, ww, wh);
    c.beginPath(); c.moveTo(x, y + wh / 2); c.lineTo(x + ww, y + wh / 2); c.stroke();
    c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(0, 0, w, 14);
    grime(c, w, h, 500, 0.05, 2);
  });
}

/** Pennant on the roof poles (alternating with the national flag in the 1914 photographs). */
export function pennantTexture(): THREE.CanvasTexture {
  return tex('early-pennant', 128, 64, (c, w, h) => {
    c.fillStyle = '#f0ece0'; c.fillRect(0, 0, w, h); c.fillStyle = '#23365c'; // the cloth itself comes to a point (cloth.ts), and the picture is drawn in with it
    for (let x = 0; x < w * 0.56; x++) { const k = 0.56 * (1 - x / w / 0.56) / (1 - x / w); c.fillRect(x, h / 2 * (1 - k), 1.5, h * k); }
  }, false);
}
