import * as THREE from 'three';
import { registerCache } from './cache';

// Time of day. The sun is placed for Wrigley Field (41.948 N, 87.656 W) on the date of the year's featured game (setSunDate),
// on Chicago's clock of that date; with no game, a late-August afternoon in Central Daylight Time. The sky, the haze, the
// far city and the lights all follow its height. Night games began on 8 August 1988: before that the park has no lights, and
// after sunset the field goes dark with the city.

const LAT = THREE.MathUtils.degToRad(41.948);
let DEC = THREE.MathUtils.degToRad(11.8);
/** Solar noon, minutes after midnight on the local clock. Late August: 12:00 + 4 min per degree west of 75 W + 3.3 min. */
let NOON = 720 + (87.656 - 75) * 4 + 3.3;

/** Daylight saving time in Chicago on a date, from the tz database's rules for America/Chicago: the city's own summer time
 *  1920-66 (from the last Sunday in April; to the last Sunday in September to 1954, October after), war time from 9 February
 *  1942 to 30 September 1945, then the federal rules (the 1974-75 energy-crisis dates included). Games are April to October. */
export function chicagoDST(y: number, m: number, d: number): boolean {
  const day = (mm: number, dd: number) => mm * 100 + dd, md = day(m, d);
  const lastSun = (mm: number) => { const n = new Date(Date.UTC(y, mm, 0)).getUTCDate(); for (let dd = n; ; dd--) if (new Date(Date.UTC(y, mm - 1, dd)).getUTCDay() === 0) return day(mm, dd); };
  const nthSun = (mm: number, k: number) => { let c = 0; for (let dd = 1; ; dd++) if (new Date(Date.UTC(y, mm - 1, dd)).getUTCDay() === 0 && ++c === k) return day(mm, dd); };
  if (y >= 1942 && y <= 1945) return y > 1942 && y < 1945 || (y === 1942 ? md >= day(2, 9) : md < day(9, 30));
  if (y < 1918) return false;
  if (y <= 1919) return md >= lastSun(3) && md < lastSun(10);
  if (y === 1920) return md >= day(6, 13) && md < lastSun(10);
  if (y === 1921) return md >= lastSun(3) && md < lastSun(10);
  if (y <= 1966) return md >= lastSun(4) && md < (y <= 1954 ? lastSun(9) : lastSun(10));
  if (y === 1974) return md >= day(1, 6) && md < lastSun(10);
  if (y === 1975) return md >= day(2, 23) && md < lastSun(10);
  if (y <= 1986) return md >= lastSun(4) && md < lastSun(10);
  if (y <= 2006) return md >= nthSun(4, 1) && md < lastSun(10);
  return md >= nthSun(3, 2) && md < nthSun(11, 1);
}
/** Put the sun on a date (YYYYMMDD): its declination, and solar noon on that day's clock (equation of time; 4 min per degree
 *  east of 90 W; an hour later in summer time). Without a date, back to late August. */
export function setSunDate(date: string | null | undefined) { ({ dec: DEC, noon: NOON } = sunOn(date)); }
function sunOn(date: string | null | undefined): { dec: number; noon: number } {
  if (!date || !/^\d{8}$/.test(date)) return { dec: THREE.MathUtils.degToRad(11.8), noon: 720 + (87.656 - 75) * 4 + 3.3 };
  const y = +date.slice(0, 4), m = +date.slice(4, 6), d = +date.slice(6, 8);
  const doy = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 864e5), B = 2 * Math.PI * (doy - 81) / 364;
  const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  return { dec: THREE.MathUtils.degToRad(23.44) * Math.sin(2 * Math.PI * (284 + doy) / 365), noon: 720 - (90 - 87.656) * 4 - eot + (chicagoDST(y, m, d) ? 60 : 0) };
}
const GE = [0.9964, -0.0842], GN = [0.0842, 0.9964];

/** Sunset on the clock (minutes after midnight) on a date (YYYYMMDD), or for the date set by setSunDate. A world is built
 *  before the engine moves the sun to its year, so anything read while building it passes the date. */
export function sunsetMinute(date?: string): number {
  const { dec, noon } = date ? sunOn(date) : { dec: DEC, noon: NOON };
  return noon + THREE.MathUtils.radToDeg(Math.acos(-Math.tan(LAT) * Math.tan(dec))) * 4;
}
/** Unit vector toward the sun (three.js frame) and its height in degrees, at `min` minutes after midnight. */
export function sunAt(min: number): { dir: THREE.Vector3; elev: number } {
  const H = THREE.MathUtils.degToRad((min - NOON) / 4);
  const sa = Math.sin(LAT) * Math.sin(DEC) + Math.cos(LAT) * Math.cos(DEC) * Math.cos(H), alt = Math.asin(sa);
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(LAT) - Math.tan(DEC) * Math.cos(LAT)) + Math.PI; // from north, clockwise
  const e = Math.sin(az) * Math.cos(alt), n = Math.cos(az) * Math.cos(alt);
  const u = e * GE[0] + n * GN[0], v = e * GE[1] + n * GN[1];
  return { dir: new THREE.Vector3(u, Math.sin(alt), -v).normalize(), elev: THREE.MathUtils.radToDeg(alt) };
}
/** The moon, high in the south-south-east: dim blue light for the night. */
export const MOON = (() => { const alt = THREE.MathUtils.degToRad(40), az = THREE.MathUtils.degToRad(155); const e = Math.sin(az) * Math.cos(alt), n = Math.cos(az) * Math.cos(alt); return new THREE.Vector3(e * GE[0] + n * GN[0], Math.sin(alt), -(e * GE[1] + n * GN[1])).normalize(); })();

type Key = [number, number, number, number];
/** Interpolate a colour table keyed by sun height (degrees), highest first. */
function kf(e: number, t: Key[], out = new THREE.Color()): THREE.Color {
  if (e >= t[0][0]) return out.setRGB(t[0][1], t[0][2], t[0][3]);
  for (let i = 1; i < t.length; i++) if (e >= t[i][0]) { const a = t[i - 1], b = t[i], f = (e - b[0]) / (a[0] - b[0]); return out.setRGB(b[1] + (a[1] - b[1]) * f, b[2] + (a[2] - b[2]) * f, b[3] + (a[3] - b[3]) * f); }
  const z = t[t.length - 1]; return out.setRGB(z[1], z[2], z[3]);
}
function kn(e: number, t: [number, number][]): number {
  if (e >= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) if (e >= t[i][0]) { const a = t[i - 1], b = t[i]; return b[1] + (a[1] - b[1]) * (e - b[0]) / (a[0] - b[0]); }
  return t[t.length - 1][1];
}
const ss = (a: number, b: number, x: number) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Sky colours as they reach the screen, by sun height. By day, from the photographs: high up #4971c6 (bleacher-gate-2012.jpg) and
// #326299 (2007_marquee_gameday_1325528894.jpg); just over the horizon #8fbede down to #afcada (aerial-clark-addison-2022.jpg). About
// sunset, blue all the way down away from the sun, #5781b4 to #8eb4db (bleacher-gate-dusk-2021.jpg); under the floodlights nearly
// black, #090a0c (night-from-rooftop-2004.jpg).
const ZEN: Key[] = [[30, 0.11, 0.31, 0.66], [8, 0.13, 0.31, 0.63], [0, 0.12, 0.27, 0.54], [-4, 0.07, 0.15, 0.34], [-9, 0.028, 0.05, 0.12], [-16, 0.010, 0.014, 0.036]];
const LOW: Key[] = [[30, 0.64, 0.79, 0.91], [8, 0.74, 0.80, 0.86], [0, 0.57, 0.65, 0.77], [-4, 0.34, 0.39, 0.54], [-9, 0.11, 0.11, 0.17], [-16, 0.036, 0.037, 0.048]];
const HZ: Key[] = [[30, 0.72, 0.82, 0.88], [8, 0.86, 0.84, 0.80], [0, 0.82, 0.66, 0.55], [-4, 0.52, 0.39, 0.38], [-9, 0.17, 0.135, 0.15], [-16, 0.085, 0.07, 0.068]];
const SUNSKY: Key[] = [[30, 1.0, 0.86, 0.62], [8, 1.0, 0.78, 0.50], [0, 1.0, 0.52, 0.25], [-4, 0.86, 0.36, 0.20], [-9, 0.30, 0.14, 0.10], [-16, 0.085, 0.07, 0.068]];
const CLOUD: Key[] = [[30, 1.0, 0.99, 0.96], [8, 1.0, 0.90, 0.78], [1, 1.0, 0.70, 0.55], [-4, 0.62, 0.42, 0.45], [-9, 0.15, 0.12, 0.14], [-16, 0.046, 0.041, 0.047]];
const SUNCOL: Key[] = [[30, 1.0, 0.945, 0.863], [12, 1.0, 0.87, 0.72], [4, 1.0, 0.72, 0.48], [-1, 1.0, 0.55, 0.32]];
// Shade under a clear high sun is lit by blue sky: shaded against sunlit paving in 2018_plaza-office-banks-statue_42488187655.jpg.
// The fill stays well under what that one picture asks for, because the shade in the 2022 aerials is darker than the model's.
const HEMI_SKY: Key[] = [[20, 0.56, 0.72, 1.0], [2, 0.86, 0.84, 0.92], [-6, 0.55, 0.60, 0.85], [-14, 0.42, 0.48, 0.80]];
const HEMI_GND: Key[] = [[20, 0.478, 0.455, 0.40], [0, 0.48, 0.40, 0.33], [-10, 0.42, 0.32, 0.24]];

// An overcast deck as it reaches the screen, by sun height: its middle and its paler edge at the horizon. Matched to
// video-board-and-ivy-2024.jpg (an overcast April afternoon: the deck about #c4c8d2, no shadows); after dark the deck takes
// a little of the city's light.
const OVC: Key[] = [[30, 0.78, 0.795, 0.83], [8, 0.70, 0.71, 0.74], [0, 0.48, 0.47, 0.49], [-4, 0.25, 0.23, 0.25], [-9, 0.095, 0.085, 0.09], [-16, 0.055, 0.047, 0.045]];
const OVC_HZ: Key[] = [[30, 0.84, 0.85, 0.87], [8, 0.77, 0.77, 0.78], [0, 0.56, 0.53, 0.53], [-4, 0.30, 0.27, 0.28], [-9, 0.11, 0.10, 0.10], [-16, 0.062, 0.054, 0.05]];

/** Haze: light falls off exponentially with distance. On a fair day a tenth of the light at a mile is haze and two fifths at
 *  downtown's five miles, matched to the tones of the 2022 aerial (public/photos/aerial-from-center-field-2022.jpg: the shade
 *  between the houses a mile off is still nearly black, and the horizon only pale). Hazier days are on record too
 *  (outfield-from-home-1995.jpg); the sky multiplies it (WX). The haze is laid over the light itself, not the finished picture. */
export const FOG_DENSITY = 0.000019;

/** The sky over the game: Retrosheet's three words for it. Where the record has none, fair weather (`sunny`). */
export type Sky = 'sunny' | 'cloudy' | 'overcast';
/** cover: cloud from none to a full deck; sun: the share of direct sun that gets through; hemi, env: the extra skylight a
 *  bright cloud deck gives; fog: haze density against a fair day; pale: how far the blue sky pales toward the deck. */
const WX: Record<Sky, { cover: number; sun: number; hemi: number; env: number; fog: number; pale: number }> = {
  // Fair-weather haze: at 1 the shaded openings of the park, 500 ft off, came out twice as light as on the clear morning of 17 June 2022
  // (aerial-clark-addison-2022.jpg, darkest twentieth of the pixels 13 of 255 against 19; with no haze 15).
  sunny: { cover: 0, sun: 1, hemi: 1, env: 1, fog: 0.55, pale: 0 },
  cloudy: { cover: 0.5, sun: 0.8, hemi: 1.4, env: 1.3, fog: 1.35, pale: 0.25 },
  overcast: { cover: 1, sun: 0.05, hemi: 2.25, env: 1.65, fog: 2.1, pale: 1 },
};
let SKY: Sky = 'sunny';
/** Set the sky; the next dayLight() applies it. */
export function setSky(s: Sky) { SKY = WX[s] ? s : 'sunny'; }
export const skyNow = (): Sky => SKY;

/** Uniforms shared by every shader that draws its own light (sky, far city, land). The engine updates them. */
export const DAY = {
  sun: { value: sunAt(900).dir }, zen: { value: kf(99, ZEN) }, low: { value: kf(99, LOW) }, haze: { value: kf(99, HZ) },
  sunSky: { value: kf(99, SUNSKY) }, cloud: { value: kf(99, CLOUD) }, gnd: { value: new THREE.Color(0.50, 0.58, 0.67) },
  /** Ambient and direct-sun factors for the far city, the sun's colour, how dark it is (0 day, 1 night), the sunset band. */
  amb: { value: 1 }, sunK: { value: 1 }, sunCol: { value: kf(99, SUNCOL) }, night: { value: 0 }, dusk: { value: 0 },
  /** Cloud cover (0 clear, 1 a full deck), the deck's colour, and the haze density. */
  cover: { value: 0 }, ovc: { value: kf(99, OVC) }, fogD: { value: FOG_DENSITY },
  /** The haze as light (hazeLight), shared with three's own fog. */ hazeL: { value: new THREE.Color(1, 1.4, 2) },
};

/** A material whose glow follows the dark: `key` goes from `day` to `night` as the lights come on. */
interface Glow { /** held loosely: this list outlives the years, and kept every material of every year shown, and its pictures */ m: WeakRef<THREE.Material>; day: number; night: number; key: 'emissiveIntensity' | 'opacity'; kind: 'flood' | 'street'; /** which bank of floodlights */ bank?: number }
const glows: Glow[] = [];
export function nightGlow(m: THREE.Material, day: number, night: number, key: Glow['key'] = 'emissiveIntensity', kind: Glow['kind'] = 'street', bank?: number) { glows.push({ m: new WeakRef(m), day, night, key, kind, bank }); setGlow(glows[glows.length - 1]); return m; }
let floodNow = 0, streetNow = 0, bankNow: number[] = [];
/** How bright each bank of floodlights burns, 0 to 1 (the light show after a win, win.ts); empty: all full. */
export function bankLevels(l: number[]) { bankNow = l; for (const g of glows) if (g.bank !== undefined) setGlow(g); }
function setGlow(g: Glow) { const m = g.m.deref(); if (!m) return; const k = (g.kind === 'flood' ? floodNow : streetNow) * (g.bank === undefined ? 1 : bankNow[g.bank] ?? 1); (m as unknown as Record<string, number>)[g.key] = g.day + (g.night - g.day) * k; if (g.key === 'opacity') m.visible = k > 0.01; }

/** Everything the engine needs for a time of day. */
export interface DayLight {
  elev: number; sunDir: THREE.Vector3; sunI: number; sunColor: THREE.Color; moonI: number;
  hemiI: number; hemiSky: THREE.Color; hemiGnd: THREE.Color; envI: number; exposure: number;
  /** 0 by day, 1 in full night. */ night: number;
  /** How far the floodlights (1988 on) and the street lamps are up, 0 to 1. */ flood: number; street: number;
}

export function dayLight(min: number): DayLight {
  const { dir, elev: e } = sunAt(min);
  const night = ss(-2, -14, e) ;
  const flood = 1 - ss(-5, 7, e), street = 1 - ss(-4, 4, e);
  const w = WX[SKY], day = 1 - night, wk = day * (0.3 + 0.7 * ss(0, 20, e)); // the deck matters most while the sun is high
  // Under a clear sky level ground gets five to six times as much light from the sun and sky together as from the sky alone.
  // Until 27 Dec 2026 it was three times, and every shade in the picture was pale: the darkest quarter of aerial-clark-addison-2022.jpg
  // lies below 55 of 255, the model's lay below 73.
  const out: DayLight = {
    elev: e, sunDir: dir, sunI: 5.8 * ss(-1, 14, e) * w.sun, sunColor: kf(e, SUNCOL), moonI: 0.2 * night * (1 - w.cover * 0.8),
    hemiI: kn(e, [[20, 0.84], [5, 0.60], [0, 0.56], [-4, 0.42], [-8, 0.30], [-14, 0.26]]) * (1 + (w.hemi - 1) * wk), hemiSky: kf(e, HEMI_SKY), hemiGnd: kf(e, HEMI_GND),
    envI: kn(e, [[20, 0.26], [0, 0.32], [-6, 0.30], [-14, 0.22]]) * (1 + (w.env - 1) * wk), exposure: 0.62 + 0.2 * Math.max(night, ss(16, 3, e)), night, flood, street,
  };
  // under a deck the skylight is grey, not blue
  out.hemiSky.lerp(new THREE.Color(0.90, 0.91, 0.93), w.pale * 0.85 * day);
  DAY.sun.value.copy(dir);
  kf(e, ZEN, DAY.zen.value); kf(e, LOW, DAY.low.value); kf(e, HZ, DAY.haze.value); kf(e, SUNSKY, DAY.sunSky.value); kf(e, CLOUD, DAY.cloud.value);
  kf(e, OVC, DAY.ovc.value); const ovcHz = kf(e, OVC_HZ);
  DAY.zen.value.lerp(DAY.ovc.value, w.pale); DAY.low.value.lerp(ovcHz, w.pale); DAY.haze.value.lerp(ovcHz, w.pale);
  DAY.gnd.value.copy(DAY.low.value).multiply(new THREE.Color(0.71, 0.71, 0.72));
  DAY.amb.value = kn(e, [[20, 1], [4, 0.82], [0, 0.6], [-4, 0.3], [-9, 0.1], [-16, 0.045]]) * (1 - 0.2 * ss(-1, 14, e) * w.sun); // the towers' shaded sides as dark as the park's
  DAY.sunK.value = ss(-1, 14, e) * w.sun; DAY.sunCol.value.copy(out.sunColor); DAY.night.value = night; DAY.dusk.value = Math.exp(-(((e - 1) / 8) ** 2));
  DAY.cover.value = w.cover; DAY.fogD.value = FOG_DENSITY * w.fog;
  floodNow = flood; streetNow = street; for (let i = glows.length; i--;) if (!glows[i].m.deref()) glows.splice(i, 1); glows.forEach(setGlow);
  return out;
}

// three's ACES filmic curve, to find the linear fog colour that lands on a given screen colour
const IN = [[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]];
const OUT = [[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]];
const fit = (v: number) => (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081);
const enc = (x: number) => x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
function aces(c: number[], exposure: number): number[] {
  const x = c.map(v => v * exposure / 0.6), a = IN.map(r => fit(r[0] * x[0] + r[1] * x[1] + r[2] * x[2]));
  return OUT.map(r => enc(THREE.MathUtils.clamp(r[0] * a[0] + r[1] * a[1] + r[2] * a[2], 0, 1)));
}
/** Haze as light: the horizon's screen colour turned back into light, some of its blue taken out, since a camera set for daylight
 *  shows distance pale rather than blue (outfield-from-home-1995.jpg). The air between here and a mile off is lit like the ground
 *  under it, so on a fair day it is darker than the horizon, which is lit through a hundred miles of it: at full strength it
 *  greyed everything past the park (aerial-clark-addison-2022.jpg keeps black shade a mile off). Under a deck, and after
 *  dark, it is as bright as the horizon. light.ts and far.ts mix it over distance. */
export function hazeLight(exposure: number, out = new THREE.Color()): THREE.Color {
  untone(DAY.haze.value, exposure, out); const l = out.r * 0.2126 + out.g * 0.7152 + out.b * 0.0722; return out.lerp(new THREE.Color(l, l, l), 0.35).multiplyScalar(1 - 0.5 * DAY.sunK.value);
}
/** The linear colour that tone-maps (ACES, `exposure`) to the screen colour `c`. */
export function untone(c: THREE.Color, exposure: number, out = new THREE.Color()): THREE.Color {
  const t = [c.r, c.g, c.b]; let x = t.map(v => Math.max(v, 0.002) * 0.9);
  for (let k = 0; k < 40; k++) { const y = aces(x, exposure); x = x.map((v, i) => Math.max(1e-5, v * Math.pow(Math.max(t[i], 1e-4) / Math.max(y[i], 1e-4), 1.4))); }
  return out.setRGB(x[0], x[1], x[2]);
}

/** A soft round glow for lamps seen at night. */
let glowTex: THREE.Texture | null = null;
export function glowTexture(): THREE.Texture {
  if (glowTex) return glowTex;
  // a bright core and a long, soft tail: it is added as light, where a straight ramp would show its rim
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d')!, img = c.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const r = Math.min(1, Math.hypot(x + 0.5 - S / 2, y + 0.5 - S / 2) / (S / 2)), a = (0.75 * Math.exp(-r * r * 60) + 0.25 / (1 + r * r * 40)) * (1 - r * r) ** 2, i = (y * S + x) * 4;
    img.data[i] = 255; img.data[i + 1] = 246; img.data[i + 2] = 226; img.data[i + 3] = Math.round(a * 255);
  }
  c.putImageData(img, 0, 0);
  glowTex = new THREE.CanvasTexture(cv); glowTex.colorSpace = THREE.SRGBColorSpace; return glowTex;
}
const glowMats = registerCache(new Map<string, THREE.PointsMaterial>());
/** Glows at the given lamp heads (three.js points), for street lamps after dark. */
export function lampGlows(heads: THREE.Vector3[], color: number, size: number): THREE.Points | null {
  if (!heads.length) return null;
  const g = new THREE.BufferGeometry().setFromPoints(heads), key = color + ':' + size;
  let m = glowMats.get(key);
  if (!m) { m = new THREE.PointsMaterial({ map: glowTexture(), color, size, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }); nightGlow(m, 0, 0.95, 'opacity', 'street'); glowMats.set(key, m); }
  const p = new THREE.Points(g, m); p.raycast = () => {}; p.frustumCulled = false; p.renderOrder = 5; p.userData.streetLamps = true; return p;
}
