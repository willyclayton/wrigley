import * as THREE from 'three';
import { device } from './device';

/**
 * Pictures drawn in code and put on surfaces.
 *
 * A canvas that has been handed to the graphics card is a second copy of the picture, held in the page's own memory: about
 * 220 MB for each year of the park (measured on 2025, December 2026), three years of them during a change of year, which is
 * what made the page die on phones. So once the card has a picture its canvas is given back (`sweep`), and it is drawn again
 * in the rare case that it is wanted again: the card lost everything, or another picture is made from this one.
 *
 * Two rules follow for `draw`. It must give the same picture each time it is called (scripts/paint-check.cjs). And it is kept
 * for as long as the texture, with everything in reach of it: one written inside buildPark keeps that whole park, of a year long
 * gone, if a later year uses the same picture. So a cache that finds a picture already drawn gives it the new `draw` (`renew`),
 * and one inside a material that later years share is written outside the builder. scripts/flip-check.cjs watches for this.
 *
 * On a phone a large picture is kept at half its size each way.
 */
export type Ctx = CanvasRenderingContext2D;
export type Draw = (c: Ctx, w: number, h: number) => void;

/** How much a picture of this size is reduced, each way, to fit the device. */
export function shrink(w: number, h: number): number {
  const small = device.light ? 256 * 256 : device.phone ? 512 * 512 : Infinity, a = w * h;
  return a <= small ? 1 : Math.max(device.light ? 0.25 : 0.5, Math.sqrt(small / a));
}
/** A canvas's memory goes when the canvas is collected, which Safari may put off for long; a canvas with no size has none. */
export function empty(cv: HTMLCanvasElement | null) { if (cv) cv.width = cv.height = 0; }

/** Draw a picture and reduce it to fit the device. */
export function canvasOf(w: number, h: number, draw: Draw, read = false): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d', read ? { willReadFrequently: true } : undefined)!, w, h);
  const k = shrink(w, h); if (k === 1) return cv;
  const out = document.createElement('canvas'); out.width = Math.max(1, Math.round(w * k)); out.height = Math.max(1, Math.round(h * k));
  const c = out.getContext('2d')!; c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, out.width, out.height); empty(cv); return out;
}

interface Sheet { cv: HTMLCanvasElement | null; draw: Draw; sent: boolean; at: number }
const sheets = new WeakMap<object, Sheet>();
/** Pictures no larger than this keep their canvas: a quarter of a megabyte at most, and most are far less. */
const SMALL = 256 * 256;
/** Canvases the card has a copy of, to be given back. */
const done = new Set<Sheet>();
export const paper = { drawn: 0, redrawn: 0, held: () => { let n = 0; for (const s of all) { const v = s.deref(); if (v?.cv) n += v.cv.width * v.cv.height * 4; } return n / 1048576; } };
const all = new Set<WeakRef<Sheet>>();

/** A texture drawn in code, whose canvas is given back once the graphics card has it. */
export function painted(w: number, h: number, draw: Draw, read = false): THREE.CanvasTexture {
  if (w * h <= SMALL) return new THREE.CanvasTexture(canvasOf(w, h, draw, read));
  const s: Sheet = { cv: canvasOf(w, h, draw, read), draw, sent: false, at: 0 }, t = new THREE.CanvasTexture(s.cv!); all.add(new WeakRef(s)); sheets.set(t.source, s); paper.drawn++;
  Object.defineProperty(t.source, 'data', {
    configurable: true, enumerable: true,
    get: () => { if (!s.cv) { paper.redrawn++; s.cv = canvasOf(w, h, s.draw, read); } if (s.sent) { s.at = performance.now(); done.add(s); } return s.cv; },
    set: (v: HTMLCanvasElement | null) => { if (v !== s.cv) empty(s.cv); s.cv = v; },
  });
  t.userData.sheet = true;
  t.onUpdate = () => { s.sent = true; s.at = performance.now(); done.add(s); };
  return t;
}
/** This picture is wanted again, by a later builder: from now on it is the later one's `draw` that is kept. */
export function renew(t: THREE.Texture | null | undefined, draw: Draw) { const s = t && sheets.get(t.source); if (s) s.draw = draw; }
/** Draw it again with what has changed (a picture that has arrived). */
export function repaint(t: THREE.Texture) { if (sheets.has(t.source)) { drop(t); t.needsUpdate = true; } }
/** Give back a texture's canvas now. */
export function drop(t: THREE.Texture) { if (sheets.has(t.source)) t.source.data = null; }
/** The same picture laid differently (repeated, turned). three.js marks the picture itself as new when a texture is copied, and
 *  would send it to the card again. */
export function copyOf<T extends THREE.Texture>(t: T): T {
  const v = t.source.version, c = t.clone(); t.source.version = Math.max(1, v); c.onUpdate = t.onUpdate; return c as T;
}
/** Give back the canvases the card has had for `ms`. */
export function sweep(ms = 1200) { const t = performance.now() - ms; for (const s of done) if (s.at <= t) { empty(s.cv); s.cv = null; done.delete(s); } }
/** Whether the card has yet to be sent this picture. */
export function unsent(t: THREE.Texture) { const s = sheets.get(t.source); return !!s && !s.sent; }
