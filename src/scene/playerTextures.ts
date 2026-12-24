import * as THREE from 'three';
import { hash } from './geom';
import { painted, repaint } from './canvas';
import type { Style } from './uniforms';
import type { Mark } from '../data/uniforms';
import { registerCache } from './cache';
import { CELL, LITE, SWATCH, YOKE } from './playerCut';

// Canvas textures for the figures on the field. Round the body or a limb u has the front at 0.25 and the back at 0.75 (the
// seam sits under one arm), and v runs from the bottom (0) to the top (1), so the top of each canvas is the top of the garment.
// A uniform is one picture (uniformTexture): the shirt across the top, and under it the trousers, sleeves, stockings and cap.

const cache = registerCache(new Map<string, THREE.CanvasTexture>());
type Ctx = CanvasRenderingContext2D;
function tex(key: string, w: number, h: number, draw: (c: Ctx, w: number, h: number) => void, logo?: string): THREE.CanvasTexture {
  const hit = cache.get(key); if (hit) return hit;
  let badge: HTMLImageElement | null = null;
  const t = painted(w, h, c => {
    draw(c, w, h); if (!badge) return;
    const q = w / 512, s = 70 * q, k = Math.min(s / badge.width, s / badge.height), iw = badge.width * k, ih = badge.height * k; c.drawImage(badge, w * 0.352 - iw / 2, h * (YOKE + 94 / 256 * (512 - YOKE)) / 1024 - ih / 2, iw, ih);
  });
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
  if (logo) {
    // a club logo over the player's left chest (a public-domain file in public/logos), added when it loads
    const img = new Image();
    img.onload = () => { badge = img; repaint(t); };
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
function jersey(s: Style, c: Ctx, w: number, h: number) {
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
    if (s.chest) chestMark(c, s.chest, w);
    else if (s.letter) label(c, s.letter, w * 0.352, 92, s.serif ? 62 : 56, s.serif, s.letterColor, s.letterEdge, 7);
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

/** Cloth round a limb, `n` pinstripes to the turn, `turns` of them across the canvas. */
function cloth(s: Style, color: string, pin: string | null, n: number, c: Ctx, w: number, h: number, seed: number) {
  c.fillStyle = color; c.fillRect(0, 0, w, h);
  if (pin) { c.fillStyle = pin; const d = w / (1.3 * n); for (let x = d / 2; x < w; x += d) c.fillRect(x - 0.9, 0, 1.8, h); }
  grain(c, w, h, Math.round(w * h / 26), weave(s.fabric), seed, s.fabric === 'flannel' ? 1.8 : 1.2);
}
/** Stockings from the knee (top) to the ankle: solid with bands, or a coloured stirrup over a white sanitary sock. */
function sock(s: Style, solid: boolean, c: Ctx, w: number, h: number) {
  const stirrup = s.sock === 'stirrup' && !solid, y = (q: number) => (q - (CELL.sock.from - 1)) / (CELL.sock.to - CELL.sock.from) * h, tall = y(1) - y(0);   // q: 0 at the knee, 1 at the ankle
  c.fillStyle = s.trim; c.fillRect(0, 0, w, h);
  s.stripes.forEach((k, i) => { c.fillStyle = k; c.fillRect(0, y(0.4 + i * 0.07), w, tall * 0.04); });
  if (stirrup) {
    const up = tall * Math.max(0.06, s.cut), rx = w / 1.3 * (0.13 + 0.08 * Math.min(1, s.cut * 1.6)); c.fillStyle = '#eeece4';
    for (const u of [0.25, 0.75, 1.25]) { c.beginPath(); c.ellipse(u / 1.3 * w, y(1), rx, up, 0, Math.PI, 2 * Math.PI); c.fill(); } c.fillRect(0, y(1.02), w, h);
  }
  // ribbed, and in the shade where it goes into the shoe
  c.fillStyle = 'rgba(0,0,0,0.10)'; for (let x = 0; x < w; x += 5) c.fillRect(x, 0, 1.6, h);
  grain(c, w, h, 900, 0.06, 21);
}
export interface UniformArt { s: Style; /** high stockings with long trousers, worn plain */ plainSock: boolean; /** an umpire's coat or shirt in place of the jersey */ ump?: { kind: 'suit' | 'blazer' | 'blue' | 'polo' | 'black'; tie: boolean }; cap: { color: string; letter: string; letterColor: string; serif: boolean; panels: number; edge: string | null } }
/** The whole uniform in one picture; playerCut.ts's CELL says where each part lies. */
export function uniformTexture(key: string, a: UniformArt): THREE.CanvasTexture {
  const s = a.s, K = LITE ? 0.5 : 1;
  return tex('uni' + key + a.plainSock, 1024 * K, 1024 * K, c => {
    const part = (x: number, y: number, w: number, h: number, sc: number, f: (w: number, h: number) => void) => { c.save(); c.scale(K, K); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); c.scale(sc, sc); f(w / sc, h / sc); c.restore(); };
    const cell = (k: typeof CELL.leg, sc: number, f: (w: number, h: number) => void) => part(k.x, k.y, k.w, k.h, sc, f);
    // the shoulders, above the shirt's own picture: plain cloth and its stripes, running on up to the neck
    part(0, 0, 1024, YOKE, 1, (w, h) => { c.fillStyle = s.base; c.fillRect(0, 0, w, h); if (s.pin && !a.ump) { c.fillStyle = s.pin; for (let i = 0; i < JERSEY_STRIPES; i++) c.fillRect((i + 0.5) * w / JERSEY_STRIPES - 1.8, 0, 3.6, h); } grain(c, w, h, 2600, weave(s.fabric), 4, 1.6); });
    c.save(); c.scale(K, K); c.beginPath(); c.rect(0, YOKE, 1024, 512 - YOKE); c.clip(); c.translate(0, YOKE); c.scale(2, (512 - YOKE) / 256); if (a.ump) umpireTop(a.ump.kind, s.base, a.ump.tie, c, 512, 256); else jersey(s, c, 512, 256); c.restore();
    part(SWATCH.x, SWATCH.y, SWATCH.w, SWATCH.h, 1, (w, h) => { c.fillStyle = a.ump ? (a.ump.kind === 'polo' ? '#c8202f' : s.base) : s.trim; c.fillRect(0, 0, w, h); });
    const p = s.pants ?? { color: s.base, pin: s.pin, stripe: [] as string[] };
    cell(CELL.leg, 1, (w, h) => {
      cloth(s, p.color, p.pin, 17, c, w, h, 13); const x = 0.5 / 1.3 * w;
      p.stripe.forEach((k, i) => { c.fillStyle = k; c.fillRect(x - 5 - i * 11, 0, 9, h); c.fillRect(x + 5 + i * 11 - 9, 0, 9, h); });
      c.fillStyle = 'rgba(0,0,0,0.13)'; c.fillRect(x - 0.8, 0, 1.6, h);   // the outer seam
      // the knees and the seat take the dirt
      if (!a.ump) for (const [u, v, r, k] of [[0.25, 0.56, 34, 0.10], [0.62, 0.30, 40, 0.06]]) { const X = u / 1.3 * w, Y = v * h, g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(120,86,52,${k})`); g.addColorStop(1, 'rgba(120,86,52,0)'); c.fillStyle = g; c.fillRect(X - r, Y - r, 2 * r, 2 * r); }
    });
    cell(CELL.arm, 1, (w, h) => cloth(s, s.base, s.pin, 12, c, w, h, 11));
    cell(CELL.sock, 1, (w, h) => sock(s, a.plainSock, c, w, h));
    cell(CELL.cap, 1, (w, h) => cap(a.cap, c, w, h));
  }, s.chest?.kind === 'logo' ? s.chest.logo : undefined);
}

/** Cap crown: panel seams and a plain initial on the front. */
function cap({ color: crown, letter, letterColor: color, serif, panels, edge }: UniformArt['cap'], c: Ctx, w: number, h: number) {
    c.fillStyle = crown; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,0.22)'; for (let i = 0; i < panels; i++) c.fillRect((w * 0.25 + (i + 0.5) * w / panels) % w, 0, 1.2, h);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0.12)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    grain(c, w, h, 500, 0.05, 31);
    if (letter) label(c, letter, w * 0.25, h * 0.6, serif ? 30 : 27, serif, color, edge, 4);
}

/** Back number on a transparent patch. */
export function numberTexture(n: number, color: string, edge: string | null, serif: boolean): THREE.CanvasTexture {
  return tex(`num${n}${color}${edge}${serif}`, 128, 96, (c, w, h) => { label(c, String(n), w / 2, h / 2 + 3, n > 9 ? 76 : 80, serif, color, edge, 9); });
}

export interface Face { tone: string; hair: string; long: boolean; facial: 0 | 1 | 2 | 3; v: number }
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

/** An umpire's coat or shirt. `tie`: a tie under the blazer (ties went in 1979; the suit always has one). */
function umpireTop(kind: 'suit' | 'blazer' | 'blue' | 'polo' | 'black', color: string, tie: boolean, c: Ctx, w: number, h: number) {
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
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(w * 0.335, 70, 34, 2); c.fillRect(w * 0.335, 70, 2, 30); c.fillRect(w * 0.335 + 32, 70, 2, 30);
    }
}
