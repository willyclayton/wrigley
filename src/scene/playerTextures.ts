import * as THREE from 'three';
import { hash } from './geom';
import type { Style } from './uniforms';
import type { Mark } from '../data/uniforms';
import { registerCache } from './cache';

// Canvas textures for the figures on the field. All body parts are lofted tubes whose u runs around the
// limb with the front at u = 0.25 and the back at u = 0.75 (the seam sits under one arm), and whose v runs
// from the bottom (0) to the top (1), so the top of each canvas is the top of the garment.

const cache = registerCache(new Map<string, THREE.CanvasTexture>());
type Ctx = CanvasRenderingContext2D;
function tex(key: string, w: number, h: number, draw: (c: Ctx, w: number, h: number) => void, logo?: string): THREE.CanvasTexture {
  const hit = cache.get(key); if (hit) return hit;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!; draw(c, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
  if (logo) {
    // a club logo over the player's left chest (a public-domain file in public/logos), added when it loads
    const img = new Image();
    img.onload = () => { const s = 70, k = Math.min(s / img.width, s / img.height), iw = img.width * k, ih = img.height * k; c.drawImage(img, w * 0.352 - iw / 2, 94 - ih / 2, iw, ih); t.needsUpdate = true; };
    img.src = 'public/' + logo;
  }
  cache.set(key, t); return t;
}
function grain(c: Ctx, w: number, h: number, n: number, alpha: number, seed = 1, size = 1.4) {
  for (let i = 0; i < n; i++) {
    const x = hash(i * 3.1 + seed) * w, y = hash(i * 7.3 + seed + 5) * h, d = hash(i * 13.7 + seed);
    c.fillStyle = d > 0.5 ? `rgba(255,255,255,${alpha * d})` : `rgba(0,0,0,${alpha * (1 - d)})`;
    c.fillRect(x, y, size * (0.6 + d), size * (0.6 + d));
  }
}
const weave = (f: Style['fabric']) => (f === 'flannel' ? 0.1 : f === 'knit' ? 0.05 : 0.04);
const face = (serif: boolean, px: number) => serif ? `bold ${px}px Georgia, "Times New Roman", "Liberation Serif", "DejaVu Serif", serif` : `900 ${px}px "Arial Black", "Helvetica Neue", "Liberation Sans", "DejaVu Sans", Arial, sans-serif`;
function label(c: Ctx, text: string, x: number, y: number, px: number, serif: boolean, color: string, edge: string | null, edgeW = 5) {
  c.font = face(serif, px); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (edge) { c.strokeStyle = edge; c.lineWidth = edgeW; c.strokeText(text, x, y); }
  c.fillStyle = color; c.fillText(text, x, y);
  if (!serif) { c.strokeStyle = color; c.lineWidth = 1; c.strokeText(text, x, y); }
}

export const JERSEY_STRIPES = 30;

/** The shirt body: cloth, pinstripes, placket or zipper or pullover neck, neck trim and a plain initial over the heart. */
export function jerseyTexture(s: Style): THREE.CanvasTexture {
  return tex('jersey' + s.key, 512, 256, (c, w, h) => {
    c.fillStyle = s.base; c.fillRect(0, 0, w, h);
    // soft shading under the arms and where the shirt tucks in
    for (const x of [0, w / 2, w]) { const g = c.createLinearGradient(x - 46, 0, x + 46, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.13)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - 46, 0, 92, h); }
    const g = c.createLinearGradient(0, h * 0.78, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.16)'); c.fillStyle = g; c.fillRect(0, h * 0.78, w, h * 0.22);
    if (s.pin) { c.fillStyle = s.pin; for (let i = 0; i < JERSEY_STRIPES; i++) c.fillRect((i + 0.5) * w / JERSEY_STRIPES - 0.9, 0, 1.8, h); }
    grain(c, w, h, 5200, weave(s.fabric), 3, s.fabric === 'flannel' ? 1.8 : 1.2);
    if (s.fabric === 'flannel') { c.strokeStyle = 'rgba(0,0,0,0.05)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = hash(i * 5.1) * w, y = 60 + hash(i * 9.7) * 150; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y + 24, x + 4, y + 60); c.stroke(); } }
    const cx = w * 0.25;
    if (s.front === 'button') {
      c.fillStyle = s.base; c.fillRect(cx - 8, 14, 16, h);
      c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(cx - 9, 14, 1.3, h); c.fillRect(cx + 8, 14, 1.3, h);
      for (let y = 34; y < h - 20; y += 40) { c.fillStyle = 'rgba(40,40,44,0.55)'; c.beginPath(); c.arc(cx, y, 3.1, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(cx, y, 1.9, 0, 7); c.fill(); }
    } else if (s.front === 'zip') {
      c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(cx - 5, 14, 10, h);
      c.fillStyle = 'rgba(60,62,70,0.75)'; c.fillRect(cx - 1, 14, 2, h); c.fillStyle = 'rgba(190,190,196,0.9)'; c.fillRect(cx - 2.5, 16, 5, 7);
    }
    // neck: pullovers get a knit V collar, flannels a line of piping
    if (s.front === 'pullover') {
      c.fillStyle = s.trim; c.fillRect(0, 0, w, 12); c.fillStyle = '#f2f1ec'; c.fillRect(0, 4, w, 3.5);
      c.beginPath(); c.moveTo(cx - 30, 0); c.lineTo(cx, 40); c.lineTo(cx + 30, 0); c.closePath(); c.fillStyle = s.under; c.fill();
      c.lineWidth = 9; c.strokeStyle = s.trim; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#f2f1ec'; c.stroke();
    } else {
      c.fillStyle = s.year < 1920 ? s.base : s.trim; c.fillRect(0, 0, w, s.year < 1920 ? 0 : 5);
      c.beginPath(); c.moveTo(cx - 20, 0); c.lineTo(cx, 20); c.lineTo(cx + 20, 0); c.closePath(); c.fillStyle = s.vest ? s.under : 'rgba(40,40,48,0.5)'; c.fill();
      if (s.year >= 1920) { c.lineWidth = 3; c.strokeStyle = s.trim; c.stroke(); }
    }
    if (s.vest) for (const x of [0, w / 2, w]) { c.fillStyle = s.trim; c.fillRect(x - 40, 0, 80, 3); }
    if (s.chest) chestMark(c, s.chest, w);
    else if (s.letter) label(c, s.letter, w * 0.352, 92, s.serif ? 62 : 56, s.serif, s.letterColor, s.letterEdge, 7);
  }, s.chest?.kind === 'logo' ? s.chest.logo : undefined);
}

const MARK_FONT: Record<NonNullable<Mark['font']>, (px: number) => string> = {
  block: px => `900 ${px}px "Arial Black", "Helvetica Neue", "Liberation Sans", "DejaVu Sans", Arial, sans-serif`,
  serif: px => `bold ${px}px Georgia, "Times New Roman", "Liberation Serif", "DejaVu Serif", serif`,
  script: px => `italic bold ${px}px "Brush Script MT", "Segoe Script", "URW Chancery L", cursive`,
  slab: px => `bold ${px}px Rockwell, "Roboto Slab", "Courier New", serif`,
};
/**
 * The documented chest mark on the shirt canvas: the front is at x = w/4 and the player's left chest at about
 * x = 0.35w. Lettering across the chest is fitted to about a third of the way round the body; an arched word
 * is set letter by letter on a circle.
 */
function chestMark(c: Ctx, m: Mark, w: number) {
  if (m.kind === 'logo') return; // drawn once the image has loaded (see tex)
  if (m.kind === 'badge') { c.beginPath(); c.arc(w * (m.side === 'right' ? 0.148 : 0.352), 94, 24, 0, 7); c.fillStyle = m.color ?? '#f4f3ee'; c.fill(); c.lineWidth = 6; c.strokeStyle = m.edge ?? '#0e3386'; c.stroke(); return; }
  const text = m.text ?? '', wide = m.side === 'center' || !m.side;
  const cx = wide ? w * 0.25 : m.side === 'left' ? w * 0.352 : w * 0.148, cy = 96, span = wide ? w * 0.27 : w * 0.1;
  const px = m.font === 'script' ? 70 : wide ? 50 : 56;
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.font = MARK_FONT[m.font ?? 'block'](px);
  const tw = c.measureText(text).width, sx = Math.min(1, span / tw);
  const paint = (t: string, x: number, y: number) => {
    if (m.edge) { c.strokeStyle = m.edge; c.lineWidth = 7; c.strokeText(t, x, y); }
    c.fillStyle = m.color ?? '#0e3386'; c.fillText(t, x, y);
  };
  if (m.shape === 'arch' && text.length > 1) {
    // letters on an arc whose chord is the span, rising about a sixth of the span at the middle
    const rise = span / 6, R = (span * span / 4 + rise * rise) / (2 * rise), oy = cy + 8 + R - rise;
    if (m.underline) { c.strokeStyle = m.underline; c.lineWidth = 5; c.beginPath(); c.arc(cx, oy, R - px * 0.62, -Math.PI / 2 - span / 2 / R, -Math.PI / 2 + span / 2 / R); c.stroke(); }
    const widths = [...text].map(ch => c.measureText(ch).width * sx), total = widths.reduce((a, b) => a + b, 0);
    let a = -total / 2;
    [...text].forEach((ch, i) => {
      const mid = a + widths[i] / 2, th = mid / R;
      c.save(); c.translate(cx + Math.sin(th) * R, oy - Math.cos(th) * R); c.rotate(th); c.scale(sx, 1); paint(ch, 0, 0); c.restore();
      a += widths[i];
    });
  } else {
    c.translate(cx, cy); if (m.shape === 'diagonal') c.rotate(-0.24);
    if (m.underline) { c.fillStyle = m.underline; c.fillRect(-span / 2, px * 0.5, span, 5); }
    c.scale(sx, 1); paint(text, 0, 0);
  }
  c.restore();
}

/** Repeating cloth for sleeves and trousers; four pinstripes to the tile. */
export function fabricTexture(s: Style): THREE.CanvasTexture {
  return tex('fabric' + s.key, 64, 64, (c, w, h) => {
    c.fillStyle = s.base; c.fillRect(0, 0, w, h);
    if (s.pin) { c.fillStyle = s.pin; for (let i = 0; i < 4; i++) c.fillRect(i * 16 + 7.2, 0, 1.7, h); }
    grain(c, w, h, 420, weave(s.fabric), 11, 1.6);
  });
}

/** Trousers that differ from the shirt: their own colour, pinstripes, and a stripe down the outer seam (u = 0.5). */
export function pantsTexture(s: Style): THREE.CanvasTexture {
  const p = s.pants!;
  return tex('pants' + s.key, 128, 64, (c, w, h) => {
    c.fillStyle = p.color; c.fillRect(0, 0, w, h);
    if (p.pin) { c.fillStyle = p.pin; for (let i = 0; i < 8; i++) c.fillRect(i * 16 + 7.2, 0, 1.7, h); }
    p.stripe.forEach((col, i) => { c.fillStyle = col; c.fillRect(w * 0.5 - 3 - i * 7, 0, 5, h); c.fillRect(w * 0.5 + 3 + i * 7 - 5, 0, 5, h); });
    grain(c, w, h, 700, weave(s.fabric), 13, 1.6);
  });
}

/** Stockings from the knee (top) to the ankle: solid with bands, or a coloured stirrup over a white sanitary sock. */
export function sockTexture(s: Style, solid = false): THREE.CanvasTexture {
  const stirrup = s.sock === 'stirrup' && !solid;
  return tex(`sock${s.key}${stirrup}`, 64, 128, (c, w, h) => {
    c.fillStyle = s.trim; c.fillRect(0, 0, w, h);
    const n = s.stripes.length;
    for (let i = 0; i < n; i++) { c.fillStyle = s.stripes[i]; c.fillRect(0, h * 0.4 + i * 9, w, 5); }
    if (stirrup) {
      const top = h * (1 - Math.max(0.06, s.cut)), rx = w * (0.13 + 0.08 * Math.min(1, s.cut * 1.6));
      c.fillStyle = '#eeece4';
      for (const x of [w * 0.25, w * 0.75]) { c.beginPath(); c.ellipse(x, h, rx, h - top, 0, Math.PI, 2 * Math.PI); c.fill(); }
    }
    grain(c, w, h, 300, 0.06, 21);
  });
}

/** Cap crown: panel seams and a plain initial on the front. */
export function capTexture(crown: string, letter: string, color: string, serif: boolean, panels: number, edge: string | null = null): THREE.CanvasTexture {
  return tex(`cap${crown}${letter}${color}${serif}${panels}${edge}`, 256, 64, (c, w, h) => {
    c.fillStyle = crown; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,0.22)'; for (let i = 0; i < panels; i++) c.fillRect((w * 0.25 + (i + 0.5) * w / panels) % w, 0, 1.2, h);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0.12)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    grain(c, w, h, 500, 0.05, 31);
    if (letter) label(c, letter, w * 0.25, h * 0.6, serif ? 30 : 27, serif, color, edge, 4);
  });
}

/** Back number on a transparent patch. */
export function numberTexture(n: number, color: string, edge: string | null, serif: boolean): THREE.CanvasTexture {
  return tex(`num${n}${color}${edge}${serif}`, 128, 96, (c, w, h) => { label(c, String(n), w / 2, h / 2 + 3, n > 9 ? 76 : 80, serif, color, edge, 9); });
}

export interface Face { tone: string; hair: string; long: boolean; facial: 0 | 1 | 2 | 3; v: number }
/** Head wrap: face at u = 0.25, hair round the sides and back below the cap. */
export function headTexture(f: Face): THREE.CanvasTexture {
  return tex(`head${f.tone}${f.hair}${f.long}${f.facial}${f.v}`, 256, 256, (c, w, h) => {
    const cx = w * 0.25, V = (v: number) => h * (1 - v);
    c.fillStyle = f.tone; c.fillRect(0, 0, w, h);
    const shade = (x: number, y: number, rx: number, ry: number, col: string) => { const g = c.createRadialGradient(x, y, 0, x, y, 1); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.translate(x, y); c.scale(rx, ry); c.translate(-x, -y); c.fillStyle = g; c.fillRect(x - 1, y - 1, 2, 2); c.restore(); };
    // modelling: cheek hollows, eye sockets under the cap's shadow, warmth on the cheeks and nose
    shade(cx - 30, V(0.36), 16, 34, 'rgba(60,25,10,0.2)'); shade(cx + 30, V(0.36), 16, 34, 'rgba(60,25,10,0.2)');
    shade(cx - 15, V(0.56), 13, 9, 'rgba(40,20,10,0.32)'); shade(cx + 15, V(0.56), 13, 9, 'rgba(40,20,10,0.32)');
    shade(cx - 20, V(0.43), 12, 10, 'rgba(190,70,50,0.14)'); shade(cx + 20, V(0.43), 12, 10, 'rgba(190,70,50,0.14)');
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(0, 0, w, V(0.64));
    shade(cx, V(0.16), 20, 14, 'rgba(40,20,10,0.25)');
    // hair: sides and back, with sideburns
    const low = f.long ? 0.2 : 0.33, burn = f.long ? 0.36 : 0.47;
    c.fillStyle = f.hair;
    c.beginPath(); c.moveTo(w * 0.455, 0); c.lineTo(w * 0.455, V(burn)); c.quadraticCurveTo(w * 0.5, V(burn - 0.02), w * 0.54, V(low + 0.06)); c.quadraticCurveTo(w * 0.75, V(low - 0.05), w * 0.96, V(low + 0.06));
    c.quadraticCurveTo(w, V(burn - 0.02), w * 1.045, V(burn)); c.lineTo(w * 1.045, 0); c.closePath(); c.fill();
    c.fillRect(0, 0, w * 0.045, V(burn));
    c.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 160; i++) { const x = w * (0.46 + hash(i * 2.3 + f.v) * 0.58) % w, y = hash(i * 5.9) * V(low); c.fillRect(x, y, 1, 3 + hash(i) * 4); }
    // facial hair: 1 moustache, 2 stubble, 3 beard
    if (f.facial >= 2) { c.fillStyle = f.hair; c.globalAlpha = f.facial === 3 ? 0.85 : 0.28; c.beginPath(); c.moveTo(cx - 40, V(0.5)); c.quadraticCurveTo(cx - 44, V(0.12), cx, V(0.0)); c.quadraticCurveTo(cx + 44, V(0.12), cx + 40, V(0.5)); c.quadraticCurveTo(cx + 26, V(0.34), cx + 13, V(0.345)); c.lineTo(cx - 13, V(0.345)); c.quadraticCurveTo(cx - 26, V(0.34), cx - 40, V(0.5)); c.fill(); c.globalAlpha = 1; }
    // brows, eyes, nose, mouth
    c.strokeStyle = f.hair; c.lineCap = 'round'; c.lineWidth = 3.2;
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(cx + sx * 8, V(0.605)); c.quadraticCurveTo(cx + sx * 15, V(0.625), cx + sx * 23, V(0.6)); c.stroke(); }
    for (const sx of [-1, 1]) {
      c.fillStyle = 'rgba(245,240,232,0.9)'; c.beginPath(); c.ellipse(cx + sx * 15, V(0.555), 5.6, 2.6, 0, 0, 7); c.fill();
      c.fillStyle = '#1f1612'; c.beginPath(); c.arc(cx + sx * 15, V(0.555), 2.7, 0, 7); c.fill();
      c.strokeStyle = 'rgba(30,16,10,0.75)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx + sx * 9, V(0.558)); c.quadraticCurveTo(cx + sx * 15, V(0.578), cx + sx * 21, V(0.558)); c.stroke();
    }
    c.strokeStyle = 'rgba(70,30,15,0.38)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - 6, V(0.42)); c.quadraticCurveTo(cx, V(0.395), cx + 6, V(0.42)); c.stroke();
    c.strokeStyle = 'rgba(95,35,30,0.8)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(cx - 10, V(0.3)); c.quadraticCurveTo(cx, V(0.288 + (f.v % 2) * 0.012), cx + 10, V(0.3)); c.stroke();
    shade(cx, V(0.255), 9, 4, 'rgba(60,25,15,0.25)');
    if (f.facial === 1 || f.facial === 3) { c.strokeStyle = f.hair; c.lineWidth = 5; c.beginPath(); c.moveTo(cx - 12, V(0.33)); c.quadraticCurveTo(cx, V(0.36), cx + 12, V(0.33)); c.stroke(); }
    grain(c, w, h, 500, 0.03, 41);
  });
}

/** Wire mask: bars on a transparent ground. */
export function maskTexture(): THREE.CanvasTexture {
  return tex('mask', 64, 64, (c, w, h) => {
    c.strokeStyle = '#17181a'; c.lineWidth = 3.4;
    for (const y of [7, 21, 34, 47, 59]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (const x of [3, 18, 32, 46, 61]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.fillStyle = '#3a2c20'; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 5, w, 5);
  });
}

/** Ribbed padding for chest protectors and shin guards. */
export function ribTexture(color: string): THREE.CanvasTexture {
  return tex('rib' + color, 64, 64, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) { c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(0, y, w, 1.6); c.fillStyle = 'rgba(255,255,255,0.1)'; c.fillRect(0, y + 2.2, w, 1.4); }
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(w / 2 - 1, 0, 2, h);
    grain(c, w, h, 200, 0.06, 51);
  });
}

/** Umpire's top: a dark suit coat with shirt front and tie, or a short-sleeved uniform shirt. */
/** An umpire's coat or shirt. `tie`: a tie under the blazer (ties went in 1979; the suit always has one). */
export function umpireTexture(kind: 'suit' | 'blazer' | 'blue' | 'polo' | 'black', color: string, tie = true): THREE.CanvasTexture {
  return tex('ump' + kind + color + tie, 512, 256, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    for (const x of [0, w / 2, w]) { const g = c.createLinearGradient(x - 46, 0, x + 46, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - 46, 0, 92, h); }
    grain(c, w, h, 4000, 0.06, 61);
    const cx = w * 0.25;
    if (kind === 'suit' || kind === 'blazer') {
      c.beginPath(); c.moveTo(cx - 26, 0); c.lineTo(cx, kind === 'suit' ? 84 : 104); c.lineTo(cx + 26, 0); c.closePath(); c.fillStyle = kind === 'suit' ? '#e9e6dd' : '#b9cfe6'; c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#14161c';
      if (kind === 'suit') { c.beginPath(); c.moveTo(cx - 13, 12); c.lineTo(cx, 19); c.lineTo(cx - 13, 27); c.closePath(); c.fill(); c.beginPath(); c.moveTo(cx + 13, 12); c.lineTo(cx, 19); c.lineTo(cx + 13, 27); c.closePath(); c.fill(); }
      else if (tie) { c.beginPath(); c.moveTo(cx - 5, 14); c.lineTo(cx + 5, 14); c.lineTo(cx + 7, 80); c.lineTo(cx, 96); c.lineTo(cx - 7, 80); c.closePath(); c.fill(); }
      else { c.fillStyle = '#e8e8e4'; c.beginPath(); c.moveTo(cx - 9, 0); c.lineTo(cx, 22); c.lineTo(cx + 9, 0); c.closePath(); c.fill(); }
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(cx - 1, kind === 'suit' ? 84 : 104, 2, h);
      for (let y = kind === 'suit' ? 110 : 130; y < h - 30; y += 46) { c.fillStyle = 'rgba(8,9,12,0.9)'; c.beginPath(); c.arc(cx + 7, y, 3.4, 0, 7); c.fill(); }
    } else {
      c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(cx - 7, 20, 1.4, 96); c.fillRect(cx + 6, 20, 1.4, 96);
      c.beginPath(); c.moveTo(cx - 22, 0); c.lineTo(cx, 26); c.lineTo(cx + 22, 0); c.closePath(); c.fillStyle = kind === 'blue' ? '#e8e8e4' : '#101114'; c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2.5; c.stroke();
      // the 1996 polo: red and white trim round the collar and the sleeve ends (the sleeves are plain cloth here)
      if (kind === 'polo') { c.lineWidth = 3; c.strokeStyle = '#c8202f'; c.stroke(); c.fillStyle = '#c8202f'; c.fillRect(0, 0, w, 3); c.fillStyle = '#eeece6'; c.fillRect(0, 3, w, 2); }
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(w * 0.335, 70, 34, 2); c.fillRect(w * 0.335, 70, 2, 30); c.fillRect(w * 0.335 + 32, 70, 2, 30);
    }
  });
}
