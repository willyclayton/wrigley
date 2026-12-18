import * as THREE from 'three';
import { blotches, canvasTex, normalFrom, speckle } from './textures';
import { hash } from './geom';

// Textures for the street side of the park: brick by bond and colour, signs, gates and doors.

type RGB = [number, number, number];
const hexRgb = (h: string): RGB => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const css = (c: number[]) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);

export interface BrickSpec {
  /** Darkest and lightest ordinary brick. */
  lo: string; hi: string; mortar: string;
  /** running: all stretchers. common: a header course every sixth. flemish: headers and stretchers alternate in every course. */
  bond?: 'running' | 'common' | 'flemish';
  /** Share of over-burnt dark bricks and of pale ones. */
  dark?: number; pale?: number;
  /** Soot and weather, 0..1. */
  grime?: number;
}
/** Brick at true size: 512 px = 8 ft x 8 ft, 36 courses of 2.67 in., bricks 8 in. long. Use with uv scale [8, 8]. */
export function brickBond(key: string, s: BrickSpec): THREE.CanvasTexture {
  return canvasTex('bond' + key, 1024, 1024, (c, w, h) => {
    const lo = hexRgb(s.lo), hi = hexRgb(s.hi), bond = s.bond ?? 'common';
    c.fillStyle = s.mortar; c.fillRect(0, 0, w, h);
    const bw = w / 12, bh = h / 36, j = 2.6;
    for (let r = 0; r < 36; r++) {
      const header = bond === 'common' && r % 6 === 5;
      const unit = header ? bw / 2 : bond === 'flemish' ? bw * 0.75 : bw, n = Math.round(w / unit);
      const off = header ? bw / 4 : bond === 'flemish' ? (r % 2 ? bw * 0.75 : 0) : (r % 2 ? bw / 2 : 0);
      for (let q = -2; q <= n + 1; q++) {
        const qq = (q + 2 * n) % n, k = hash(r * 31.7 + qq * 7.3 + (header ? 5 : 0)), k2 = hash(r * 11.1 + qq * 3.7 + 2);
        let ww = unit, x = q * unit + off;
        if (bond === 'flemish') { const isH = qq % 2 === 1; ww = isH ? bw / 2 : bw; x = Math.floor(q / 2) * 1.5 * bw + (isH ? bw : 0) + off; }
        let col = mix(lo, hi, k);
        if (k2 > 1 - (s.dark ?? 0.08)) col = col.map(v => v * 0.68); else if (k2 < (s.pale ?? 0.05)) col = col.map(v => Math.min(255, v * 1.14 + 10));
        c.fillStyle = css(col); c.fillRect(x + j / 2, r * bh + j / 2, ww - j, bh - j);
        // a little shading inside each brick so the face is not flat
        c.fillStyle = `rgba(0,0,0,${0.05 + hash(r * 3.1 + qq) * 0.08})`; c.fillRect(x + j / 2, r * bh + bh * 0.6, ww - j, bh * 0.4 - j / 2);
      }
    }
    blotches(c, w, h, 30, 0.05 + (s.grime ?? 0.2) * 0.12, 4, 40, 200);
    speckle(c, w, h, 16000, 0.06, 9);
  });
}
export function brickBondNormal(bond: 'running' | 'common' = 'common'): THREE.CanvasTexture {
  return normalFrom('bondN' + bond, 512, 512, 2.4, (c, w, h) => {
    c.fillStyle = '#3a3a3a'; c.fillRect(0, 0, w, h);
    const bw = w / 12, bh = h / 36;
    for (let r = 0; r < 36; r++) {
      const header = bond === 'common' && r % 6 === 5, unit = header ? bw / 2 : bw, n = Math.round(w / unit), off = header ? bw / 4 : (r % 2 ? bw / 2 : 0);
      for (let q = -1; q <= n; q++) { const v = 170 + hash(r * 31.7 + ((q + n) % n) * 7.3) * 60; c.fillStyle = css([v, v, v]); c.fillRect(q * unit + off + 1.4, r * bh + 1.4, unit - 2.8, bh - 2.8); }
    }
    speckle(c, w, h, 6000, 0.12, 2);
  });
}

export interface SignLine { t: string; size: number; y: number; font?: string; color?: string; spacing?: number; maxW?: number; stroke?: string; italic?: boolean }
export interface SignSpec { w: number; h: number; bg?: string; fg?: string; border?: string; borderW?: number; font?: string; lines: SignLine[]; radius?: number; extra?: (c: CanvasRenderingContext2D, w: number, h: number) => void }
/** Lettered sign. Sizes and positions are fractions of the height (y from the top); without `bg` the ground is transparent. */
export function signTex(key: string, s: SignSpec): THREE.CanvasTexture {
  return canvasTex('signx' + key, s.w, s.h, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    if (s.bg) { c.fillStyle = s.bg; if (s.radius) { c.beginPath(); c.roundRect(0, 0, w, h, s.radius); c.fill(); } else c.fillRect(0, 0, w, h); }
    if (s.border) { const b = s.borderW ?? Math.max(3, h * 0.04); c.strokeStyle = s.border; c.lineWidth = b; c.strokeRect(b, b, w - 2 * b, h - 2 * b); }
    if (s.extra) s.extra(c, w, h);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const l of s.lines) {
      c.font = `${l.italic ? 'italic ' : ''}${l.font ?? s.font ?? '700'} ${Math.round(l.size * h)}px ${/serif|sans|mono|Arial|Georgia|Times|Impact|Courier/.test(l.font ?? s.font ?? '') ? '' : 'Arial, Helvetica, sans-serif'}`.trim();
      if (l.font && /px/.test(l.font)) c.font = l.font;
      const txt = l.spacing ? l.t.split('').join(' '.repeat(l.spacing)) : l.t;
      if (l.stroke) { c.strokeStyle = l.stroke; c.lineWidth = Math.max(2, l.size * h * 0.12); c.lineJoin = 'round'; c.strokeText(txt, w / 2, l.y * h, (l.maxW ?? 0.92) * w); }
      c.fillStyle = l.color ?? s.fg ?? '#f4f2ea'; c.fillText(txt, w / 2, l.y * h, (l.maxW ?? 0.92) * w);
    }
    if (s.bg) speckle(c, w, h, Math.round(w * h / 260), 0.035, 3);
  }, false);
}

/** Steel roll-up shutter: horizontal slats, guides at the sides. One tile is one door. */
export function rollDoorTex(color: string): THREE.CanvasTexture {
  return canvasTex('rolldoor' + color, 256, 256, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) { c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(0, y, w, 2); c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(0, y + 6, w, 2); }
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, 6, h); c.fillRect(w - 6, 0, 6, h); c.fillRect(0, 0, w, 10);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0.25)'); g.addColorStop(0.25, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,26,20,0.22)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    speckle(c, w, h, 1500, 0.05, 4);
  }, false);
}

/** A pair of framed, boarded or sheet-steel leaves. `panels` rows of framed panels per leaf. */
export function leafDoorTex(color: string, kind: 'board' | 'steel' | 'panel' = 'board', leaves = 2): THREE.CanvasTexture {
  return canvasTex('leafdoor' + color + kind + leaves, 256, 256, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    const lw = w / leaves;
    for (let l = 0; l < leaves; l++) {
      const x0 = l * lw;
      if (kind === 'board') for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(0,0,0,${0.18 + hash(i + l * 9) * 0.14})`; c.fillRect(x0 + i * lw / 6, 0, 1.6, h); c.fillStyle = `rgba(255,255,255,${hash(i * 3 + l) * 0.06})`; c.fillRect(x0 + i * lw / 6 + 2, 0, lw / 6 - 2, h); }
      c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 3; c.strokeRect(x0 + 2, 2, lw - 4, h - 4);
      if (kind === 'board') { c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 9; c.beginPath(); c.moveTo(x0 + 6, h * 0.12); c.lineTo(x0 + lw - 6, h * 0.12); c.moveTo(x0 + 6, h * 0.88); c.lineTo(x0 + lw - 6, h * 0.88); c.moveTo(x0 + 6, h * 0.88); c.lineTo(x0 + lw - 6, h * 0.12); c.stroke(); }
      if (kind === 'panel') { c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 2; for (const [a, b] of [[0.06, 0.46], [0.54, 0.94]]) c.strokeRect(x0 + lw * 0.14, h * a, lw * 0.72, h * (b - a)); }
      if (kind === 'steel') { c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(x0 + 6, 6, lw - 12, h - 12); c.fillStyle = 'rgba(0,0,0,0.35)'; for (const y of [0.15, 0.5, 0.85]) c.fillRect(x0 + (l % 2 ? lw - 10 : 4), h * y - 7, 6, 14); }
    }
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0.22)'); g.addColorStop(0.2, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,26,20,0.25)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    speckle(c, w, h, 1800, 0.05, 6);
  }, false);
}

/** Open ironwork with a transparent ground. One tile is one gate bay (two leaves).
 *  bars: plain pickets. lattice: diagonal strap lattice in framed panels (2016 restoration gates). picket: pickets with a mid rail and spear tops.
 *  gate3: one Gate 3 opening of four leaves (below). */
export function ironTex(color: string, kind: 'bars' | 'lattice' | 'picket' | 'turnstile' | 'gate3' = 'bars'): THREE.CanvasTexture {
  return canvasTex('iron' + color + kind, 512, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = color; c.fillStyle = color;
    const frame = (x: number, y: number, ww: number, hh: number, t: number) => { c.fillRect(x, y, ww, t); c.fillRect(x, y + hh - t, ww, t); c.fillRect(x, y, t, hh); c.fillRect(x + ww - t, y, t, hh); };
    if (kind === 'bars' || kind === 'picket') {
      const n = 24; for (let i = 0; i <= n; i++) c.fillRect(i * (w - 6) / n, kind === 'picket' ? 26 : 0, 6, h);
      c.fillRect(0, h - 26, w, 12); c.fillRect(0, kind === 'picket' ? 60 : 10, w, 12); c.fillRect(0, h * 0.52, w, 8);
      if (kind === 'picket') for (let i = 0; i <= n; i++) { const x = i * (w - 6) / n + 3; c.beginPath(); c.moveTo(x - 7, 30); c.lineTo(x, 2); c.lineTo(x + 7, 30); c.closePath(); c.fill(); }
      c.fillRect(w / 2 - 6, 0, 12, h);
    } else if (kind === 'lattice') {
      for (let l = 0; l < 2; l++) {
        const x0 = l * w / 2;
        frame(x0 + 2, 2, w / 2 - 4, h - 4, 12);
        // upper panel: diagonal lattice; middle band: rings; lower panel: close pickets
        c.save(); c.beginPath(); c.rect(x0 + 14, 14, w / 2 - 28, h * 0.5); c.clip(); c.lineWidth = 5;
        for (let i = -12; i < 16; i++) { c.beginPath(); c.moveTo(x0 + i * 26, 14); c.lineTo(x0 + i * 26 + h * 0.5, 14 + h * 0.5); c.stroke(); c.beginPath(); c.moveTo(x0 + i * 26, 14); c.lineTo(x0 + i * 26 - h * 0.5, 14 + h * 0.5); c.stroke(); }
        c.restore();
        c.fillRect(x0 + 2, h * 0.5 + 12, w / 2 - 4, 9); c.fillRect(x0 + 2, h * 0.6 + 12, w / 2 - 4, 9);
        c.lineWidth = 4; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x0 + 38 + i * (w / 2 - 76) / 4, h * 0.55 + 16, 17, 0, 6.3); c.stroke(); }
        for (let i = 0; i <= 12; i++) c.fillRect(x0 + 12 + i * (w / 2 - 30) / 12, h * 0.6 + 16, 5, h * 0.4 - 28);
      }
    } else if (kind === 'gate3') {
      // Gate 3 since 2016 (crops of the November 2025 photograph, research/img/p2/facade-new/2025_gate3-leaves-crop_nov25.jpg;
      // catalog facade-new.md 4): four hinged leaves about 3.6 x 8.5 ft, each a steel frame with a panel of two
      // star-and-ring squares at the top and at the foot and vertical pickets at about 4 in between with one mid rail;
      // a white roundel about 10 in across at about 3 ft on one leaf of the opening
      const lw = w / 4, py = h / 8.3, px = lw / 3.6, t = 0.2 * px;
      const unit = (x0: number, y0: number, s: number) => {
        c.lineWidth = 3; c.strokeRect(x0, y0, s, s); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + s, y0 + s); c.moveTo(x0 + s, y0); c.lineTo(x0, y0 + s);
        c.moveTo(x0 + s / 2, y0); c.lineTo(x0 + s, y0 + s / 2); c.lineTo(x0 + s / 2, y0 + s); c.lineTo(x0, y0 + s / 2); c.closePath(); c.stroke();
        c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath(); c.arc(x0 + s / 2, y0 + s / 2, s * 0.13, 0, 6.3); c.fill(); c.restore();
        c.lineWidth = 3.5; c.beginPath(); c.arc(x0 + s / 2, y0 + s / 2, s * 0.14, 0, 6.3); c.stroke();
      };
      for (let l = 0; l < 4; l++) {
        const x0 = l * lw + 2, ww = lw - 4, s = (ww - 2 * t) / 2, band = 1.4 * py;
        frame(x0, 2, ww, h - 4, t);
        for (const y of [t, h - t - band]) { unit(x0 + t, y, s); unit(x0 + t + s, y, s); c.fillRect(x0, y + (y === t ? band : -t * 0.6), ww, t * 0.6); }
        const n = Math.round(3.2 / (4 / 12)); for (let i = 1; i < n; i++) c.fillRect(x0 + t + i * (ww - 2 * t) / n - 1.5, t + band, 3, h - 2 * t - 2 * band);
        c.fillRect(x0, h * 0.5 - t * 0.3, ww, t * 0.6);
      }
      c.fillStyle = '#efece4'; c.beginPath(); c.arc(lw * 0.5, h - 3 * py, 0.42 * px, 0, 6.3); c.fill(); c.fillStyle = color;
      c.lineWidth = 3; c.beginPath(); c.arc(lw * 0.5, h - 3 * py, 0.3 * px, 0, 6.3); c.stroke();
    } else { // turnstile cage: a rotor of horizontal arms in a barred frame
      frame(2, 2, w - 4, h - 4, 10); for (let i = 1; i < 8; i++) c.fillRect(i * w / 8 - 3, 0, 6, h);
      for (let y = 40; y < h; y += 34) c.fillRect(w * 0.2, y, w * 0.6, 7);
    }
  });
}

/** Ornamental steel grille of the upper openings, remade 2016 (close-up research/img/p2/facade-new/2017_sunburst-grille-
 *  close_184827b.jpg; research/catalog/facade-new.md 3). A field 9 ft high of vertical bars at 5 in centres between a
 *  frieze of star-and-ring squares at the top and at the foot, divided by posts with square caps (one, two and one
 *  squares each side); at the middle a round-headed panel 6 ft wide rising to 12 ft, its head a double arch with about
 *  30 radials between the arches, 13 of them running on past the outer arch to square studs, and a fan of 17 rays on a
 *  half-rosette inside. One tile is one bay, `wFt` wide and `hFt` high from the top of the tile skirt. */
export function sunburstTex(color: string, wFt = 17.5, hFt = 14.4): THREE.CanvasTexture {
  return canvasTex('sunburst2' + color + wFt.toFixed(1) + hFt.toFixed(1), 640, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = color; c.fillStyle = color;
    // a bay lower than the 12 ft of the photographed grille (Addison, over its taller stucco wall) gets the design squeezed
    const sx = w / wFt, sy = h / hFt * Math.min(1, (hFt - 0.2) / 12.2), X = (ft: number) => w / 2 + ft * sx, Y = (ft: number) => h - ft * sy;
    const rail = (x0: number, x1: number, y: number, t: number) => c.fillRect(X(x0), Y(y + t / 2), (x1 - x0) * sx, t * sy);
    const post = (x: number, y0: number, y1: number, t: number) => c.fillRect(X(x) - t * sx / 2, Y(y1), t * sx, (y1 - y0) * sy);
    const line = (x0: number, y0: number, x1: number, y1: number, t: number) => { c.lineWidth = t * sx; c.beginPath(); c.moveTo(X(x0), Y(y0)); c.lineTo(X(x1), Y(y1)); c.stroke(); };
    const unit = (x0: number, x1: number, y0: number, y1: number) => { // square frame, both diagonals, a diamond and a ring
      const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2, t = 0.13;
      line(x0, y0, x1, y1, t); line(x0, y1, x1, y0, t);
      c.lineWidth = t * sx; c.beginPath(); c.moveTo(X(xm), Y(y0)); c.lineTo(X(x1), Y(ym)); c.lineTo(X(xm), Y(y1)); c.lineTo(X(x0), Y(ym)); c.closePath(); c.stroke();
      c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath(); c.ellipse(X(xm), Y(ym), 0.2 * sx, 0.2 * sy, 0, 0, 6.3); c.fill(); c.restore();
      c.fillStyle = color; c.lineWidth = 0.1 * sx; c.beginPath(); c.ellipse(X(xm), Y(ym), 0.21 * sx, 0.21 * sy, 0, 0, 6.3); c.stroke();
    };
    const F = wFt / 2 - 0.15, A = 3, Ai = 1.75, top = 8.9, uw = (F - A) / 4;
    // posts: the bay edges, the outer and inner arch legs, and between the squares (1-2-1 each side)
    for (const sg of [-1, 1]) {
      for (const x of [F, A + uw, A + 3 * uw]) { post(sg * x, 0, top + 0.67, 0.25); c.fillRect(X(sg * x) - 0.2 * sx, Y(top + 0.85), 0.4 * sx, 0.3 * sy); }
      post(sg * A, 0, 9, 0.25); post(sg * Ai, 0, 9, 0.2);
    }
    // rails and the two friezes; the bars between them
    for (const y of [0.1, 1.4, 7.6, top]) rail(-F, F, y, 0.2);
    const cells: [number, number][] = [[-F, -(A + 3 * uw)], [-(A + 3 * uw), -(A + 2 * uw)], [-(A + 2 * uw), -(A + uw)], [-(A + uw), -A], [-A, -Ai], [-Ai, 0], [0, Ai], [Ai, A], [A, A + uw], [A + uw, A + 2 * uw], [A + 2 * uw, A + 3 * uw], [A + 3 * uw, F]];
    for (const [x0, x1] of cells) { unit(x0, x1, 0.2, 1.3); unit(x0, x1, 7.7, top - 0.1); }
    for (let x = -F + 0.21; x < F; x += 5 / 12) post(x, 1.4, 7.6, 0.14); // a little over the 1 in bars, so they survive mipmapping
    // the head: transom, outer and inner arches, radials, studded rays, the inner fan on its half-rosette
    rail(-A, A, 9, 0.2);
    c.lineWidth = 0.25 * sx; c.beginPath(); c.ellipse(X(0), Y(9), A * sx, A * sy, 0, Math.PI, 0); c.stroke();
    c.lineWidth = 0.2 * sx; c.beginPath(); c.ellipse(X(0), Y(9), Ai * sx, Ai * sy, 0, Math.PI, 0); c.stroke();
    for (let i = 0; i < 30; i++) {
      const a = Math.PI * (i + 0.5) / 30, cx = Math.cos(a), cy = Math.sin(a), ray = i % 2 === 0 && i >= 2 && i <= 26, r1 = ray ? A + 1 : A;
      line(cx * Ai, 9 + cy * Ai, cx * r1, 9 + cy * r1, 0.12);
      if (ray) c.fillRect(X(cx * r1) - 0.12 * sx, Y(9 + cy * r1) - 0.12 * sy, 0.24 * sx, 0.24 * sy);
    }
    for (let i = 0; i < 17; i++) { const a = Math.PI * (i + 0.5) / 17; line(Math.cos(a) * 0.55, 9 + Math.sin(a) * 0.55, Math.cos(a) * (Ai - 0.1), 9 + Math.sin(a) * (Ai - 0.1), 0.09); }
    c.beginPath(); c.ellipse(X(0), Y(9), 0.5 * sx, 0.5 * sy, 0, Math.PI, 0); c.fill();
    for (let i = 0; i < 7; i++) { const a = Math.PI * (i + 0.5) / 7; c.beginPath(); c.ellipse(X(Math.cos(a) * 0.5), Y(9 + Math.sin(a) * 0.5), 0.1 * sx, 0.1 * sy, 0, 0, 6.3); c.fill(); }
  });
}

/** Corrugated or flat sheet-steel cladding with seams. 256 px = 8 ft. */
export function sheetTex(base: string, seamFt = 4, rib = false): THREE.CanvasTexture {
  return canvasTex('sheet' + base + seamFt + rib, 256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    if (rib) for (let x = 0; x < w; x += 8) { c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(x, 0, 3, h); c.fillStyle = 'rgba(0,0,0,0.13)'; c.fillRect(x + 5, 0, 3, h); }
    const s = seamFt * 32; for (let x = 0; x < w; x += s) { c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x, 0, 1.5, h); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x + 2, 0, 1, h); }
    for (let y = 0; y < h; y += s) { c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(0, y, w, 1.5); }
    for (let i = 0; i < 18; i++) { const x = hash(i * 3.1) * w, l = 30 + hash(i * 5.3) * 100; const g = c.createLinearGradient(0, 0, 0, l); g.addColorStop(0, 'rgba(60,40,24,0.16)'); g.addColorStop(1, 'rgba(60,40,24,0)'); c.fillStyle = g; c.fillRect(x, hash(i) * h, 2 + hash(i) * 3, l); }
    speckle(c, w, h, 5000, 0.05, 8);
  });
}

// ---- sign-painter's block capitals, drawn as strokes so they look the same on every device ----
// Each glyph is a list of polylines on a grid 4 wide and 6 tall (y down); bevelled joins give the chamfered corners.
const G: Record<string, number[][]> = {
  A: [[0, 6, 0, 1.2, 1.2, 0, 2.8, 0, 4, 1.2, 4, 6], [0, 3.6, 4, 3.6]], B: [[0, 0, 3.2, 0, 4, 0.8, 4, 2.3, 3.3, 3, 0, 3], [3.3, 3, 4, 3.7, 4, 5.2, 3.2, 6, 0, 6, 0, 0]],
  C: [[4, 1.4, 4, 0.9, 3.1, 0, 0.9, 0, 0, 0.9, 0, 5.1, 0.9, 6, 3.1, 6, 4, 5.1, 4, 4.6]], D: [[0, 0, 3, 0, 4, 1, 4, 5, 3, 6, 0, 6, 0, 0]],
  E: [[4, 0, 0, 0, 0, 6, 4, 6], [0, 3, 3, 3]], F: [[4, 0, 0, 0, 0, 6], [0, 3, 3, 3]],
  G: [[4, 1.4, 4, 0.9, 3.1, 0, 0.9, 0, 0, 0.9, 0, 5.1, 0.9, 6, 3.1, 6, 4, 5.1, 4, 3.2, 2.3, 3.2]], H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]],
  I: [[2, 0, 2, 6]], J: [[3.6, 0, 3.6, 5.1, 2.7, 6, 0.9, 6, 0, 5.1, 0, 4.4]], K: [[0, 0, 0, 6], [4, 0, 0.4, 3.4], [1.6, 2.4, 4, 6]], L: [[0, 0, 0, 6, 4, 6]],
  M: [[0, 6, 0, 0, 2, 3.2, 4, 0, 4, 6]], N: [[0, 6, 0, 0, 4, 6, 4, 0]], O: [[0.9, 0, 3.1, 0, 4, 0.9, 4, 5.1, 3.1, 6, 0.9, 6, 0, 5.1, 0, 0.9, 0.9, 0]],
  P: [[0, 6, 0, 0, 3.2, 0, 4, 0.8, 4, 2.6, 3.2, 3.4, 0, 3.4]], Q: [[0.9, 0, 3.1, 0, 4, 0.9, 4, 5.1, 3.1, 6, 0.9, 6, 0, 5.1, 0, 0.9, 0.9, 0], [2.4, 4.4, 4.2, 6.3]],
  R: [[0, 6, 0, 0, 3.2, 0, 4, 0.8, 4, 2.6, 3.2, 3.4, 0, 3.4], [2.2, 3.4, 4, 6]], S: [[4, 1.3, 4, 0.9, 3.1, 0, 0.9, 0, 0, 0.9, 0, 2.2, 0.8, 3, 3.2, 3, 4, 3.8, 4, 5.1, 3.1, 6, 0.9, 6, 0, 5.1, 0, 4.7]],
  T: [[0, 0, 4, 0], [2, 0, 2, 6]], U: [[0, 0, 0, 5.1, 0.9, 6, 3.1, 6, 4, 5.1, 4, 0]], V: [[0, 0, 2, 6, 4, 0]], W: [[0, 0, 1, 6, 2, 2.4, 3, 6, 4, 0]],
  X: [[0, 0, 4, 6], [4, 0, 0, 6]], Y: [[0, 0, 2, 3, 4, 0], [2, 3, 2, 6]], Z: [[0, 0, 4, 0, 0, 6, 4, 6]],
  '0': [[0.9, 0, 3.1, 0, 4, 0.9, 4, 5.1, 3.1, 6, 0.9, 6, 0, 5.1, 0, 0.9, 0.9, 0]], '1': [[1, 1, 2.2, 0, 2.2, 6], [0.8, 6, 3.6, 6]], '2': [[0, 1.2, 0, 0.9, 0.9, 0, 3.1, 0, 4, 0.9, 4, 2.4, 0, 6, 4, 6]],
  '3': [[0, 0.9, 0.9, 0, 3.1, 0, 4, 0.9, 4, 2.2, 3.2, 3, 1.6, 3], [3.2, 3, 4, 3.8, 4, 5.1, 3.1, 6, 0.9, 6, 0, 5.1]], '4': [[3, 6, 3, 0, 0, 4.2, 4, 4.2]],
  '5': [[4, 0, 0, 0, 0, 2.6, 3.1, 2.6, 4, 3.5, 4, 5.1, 3.1, 6, 0.9, 6, 0, 5.1]], '6': [[4, 0.9, 3.1, 0, 0.9, 0, 0, 0.9, 0, 5.1, 0.9, 6, 3.1, 6, 4, 5.1, 4, 3.6, 3.1, 2.8, 0, 2.8]],
  '7': [[0, 0, 4, 0, 1.6, 6]], '8': [[0.9, 0, 3.1, 0, 4, 0.9, 4, 2.2, 3.2, 3, 0.8, 3, 0, 2.2, 0, 0.9, 0.9, 0], [0.8, 3, 0, 3.8, 0, 5.1, 0.9, 6, 3.1, 6, 4, 5.1, 4, 3.8, 3.2, 3]],
  '9': [[0, 5.1, 0.9, 6, 3.1, 6, 4, 5.1, 4, 0.9, 3.1, 0, 0.9, 0, 0, 0.9, 0, 2.4, 0.9, 3.2, 4, 3.2]], '&': [[4, 6, 0.8, 1.6, 0.8, 0.8, 1.6, 0, 2.4, 0, 3, 0.8, 3, 1.6, 0, 4, 0, 5.2, 0.8, 6, 2.2, 6, 4, 3.6]],
  '.': [[1.6, 5.6, 2.4, 5.6]], '-': [[0.6, 3, 3.4, 3]], "'": [[2, 0, 2, 1.4]], '/': [[4, 0, 0, 6]], ':': [[1.6, 1.6, 2.4, 1.6], [1.6, 4.6, 2.4, 4.6]],
};
const NARROW: Record<string, number> = { I: 0.2, '.': 0.3, "'": 0.2, ':': 0.3, '1': 0.72, ' ': 0.5, '-': 0.75, M: 1.12, W: 1.12 };
export interface BlockOpts { color?: string; weight?: number; gap?: number; align?: 'center' | 'left' | 'right'; maxW?: number; slab?: boolean; aspect?: number; outline?: string; outlineW?: number }
/** Draw block capitals with cap height `capH` px, centred on (x, y). Returns the width drawn. */
export function blockText(c: CanvasRenderingContext2D, text: string, x: number, y: number, capH: number, o: BlockOpts = {}): number {
  const wt = o.weight ?? 0.17, st = capH * wt, sc = (capH - st) / 6, aspect = o.aspect ?? 1, cw = 4 * sc * aspect, gap = (o.gap ?? 0.3) * capH;
  const chars = text.toUpperCase().split(''), adv = chars.map(ch => (NARROW[ch] ?? 1) * cw + st + gap);
  let total = adv.reduce((a, b) => a + b, 0) - gap, k = 1;
  if (o.maxW && total > o.maxW) { k = o.maxW / total; total = o.maxW; }
  let cx = o.align === 'left' ? x : o.align === 'right' ? x - total : x - total / 2;
  const pass = (col: string, lw: number) => {
    let px = cx; c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'bevel'; c.lineCap = 'butt';
    chars.forEach((ch, i) => {
      const g = G[ch], n = NARROW[ch] ?? 1, w = n * cw * k;
      if (g) for (const line of g) {
        c.beginPath();
        for (let j = 0; j < line.length; j += 2) { const gx = px + st * k / 2 + (ch === 'I' || n < 0.4 ? w / 2 : (line[j] / 4) * w * (n < 1 && n > 0.4 ? 1 : 1)), gy = y - capH / 2 + st / 2 + line[j + 1] * sc; if (j) c.lineTo(gx, gy); else c.moveTo(gx, gy); }
        c.stroke();
        if (o.slab && (ch === 'I' || ch === 'H' || ch === 'U' || ch === 'N' || ch === 'M' || ch === 'K' || ch === 'T' || ch === 'A' || ch === 'R' || ch === 'P' || ch === 'F' || ch === 'L' || ch === 'D' || ch === 'B' || ch === 'E')) { /* slab serifs on stems */
          for (let j = 0; j < line.length - 2; j += 2) if (Math.abs(line[j] - line[j + 2]) < 0.01 && Math.abs(line[j + 1] - line[j + 3]) > 5.9) { const gx = px + st * k / 2 + (ch === 'I' ? w / 2 : (line[j] / 4) * w); for (const gy of [y - capH / 2 + st / 2, y + capH / 2 - st / 2]) { c.beginPath(); c.moveTo(gx - st * 0.95, gy); c.lineTo(gx + st * 0.95, gy); c.stroke(); } }
        }
      }
      px += adv[i] * k;
    });
  };
  if (o.outline) pass(o.outline, st * k + (o.outlineW ?? st * 0.5) * 2);
  pass(o.color ?? '#f4f2ea', st * Math.min(1, k * 1.1));
  return total;
}
