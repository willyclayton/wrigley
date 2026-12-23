import * as THREE from 'three';
import type { Engine } from '../scene/engine';
import type { Frame } from '../scene/plays';
import { standStations, streetLines } from '../scene/park';
import * as early from '../scene/parkEarly';
import { V, fromEarly, type P2, type Station } from '../scene/geom';

// The sound of a day at the park, on a switch, off until it is asked for. What is heard goes by where the visitor stands:
// in the seats the crowd, the bat, vendors and the organ; under them the same through concrete; outside, cars, the 'L' and the
// peanut sellers, with the park over the wall. The crowd answers the game being played. scripts/ballpark-sound.py makes the
// files: field recordings in the public domain (none of Wrigley itself), a synthetic organ, and vendors spoken by a computer voice.
const DIR = 'public/data/sound/';
type Clip = [number, number];
interface Cues { murmur: Clip; street: Clip; passes: Record<string, Clip>; calls: Record<string, Clip>; organ: Record<string, Clip>; bat: Record<string, Clip> }

// ---- by year (research/LEARNINGS.md, "The sound of the park") -----------------------------------------------------------
const EMPTY = 2020;       // no fans were admitted (features.ts, CROWD)
const ORGAN = 1967;       // organ music came back for good; the first, in 1941, lasted a few games that April
const BEER = 1934;        // Prohibition ended in 1933; no source has the first year beer was carried through the seats (assumption)
const MOTOR = 1930;       // before this the old car and the horses, after it the newer cars (assumption)
const STREETCAR = 1957;   // the last on Clark Street (features.ts, streetcar)
/** What is cried in the stands, and by the gates, that year: a vendor, and the ways he has of saying it. */
export const cries = (y: number, inside: boolean): string[][] => y === EMPTY ? [] : inside
  ? [['peanuts1', 'peanuts2', 'peanuts3'], ['hotdogs1', 'hotdogs2'], ['hotdogs2', 'hotdogs1'], ...(y >= BEER ? [['beer1', 'beer2'], ['beer2', 'beer1']] : []), ['pop1'], ['score1', 'program1']]
  : [['peanuts1', 'peanuts3'], ['peanuts3', 'peanuts1'], ['peanuts2', 'peanuts1'], ['program1', 'score1']];
export const passing = (y: number): string[] => [...(y < MOTOR ? ['oldcar', 'hooves', 'oldcar'] : ['car1', 'car2', 'car3']), ...(y <= STREETCAR ? ['tram'] : [])];

// ---- by place -----------------------------------------------------------------------------------------------------------
const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const outlines = new Map<number, P2[]>(), turn = (q: P2): P2 => { const p = fromEarly(V(q[0], q[1], 0)); return [p.x, -p.z]; };
/** The stands, front edge and back, in today's field coordinates; to 1922 the first ones, square to the streets and shorter. */
let first: Station[] | null = null, later: Station[] | null = null;
const stands = (year: number) => year < 1923 ? first ??= early.standStations().map(s => ({ ...s, a: turn(s.a), b: turn(s.b) })) : later ??= standStations();
/** The property, corner to corner: the backs of the stands, then Sheffield and Waveland. */
function outline(year: number): P2[] {
  const { W0, S0 } = streetLines(year), key = year < 1923 ? 0 : W0; let o = outlines.get(key); if (o) return o; const v = W0 - 0.084 * S0;
  o = key ? [...stands(year).map(s => s.b), [S0 - 10.6, -151], [S0 + 0.07 * v, v], [-150, W0 + 12.6]] : [...stands(year).map(s => s.b), ...([[early.SHEFF, -158], [early.SHEFF, early.WAVE], [-158, early.WAVE]] as P2[]).map(turn)];
  outlines.set(key, o); return o;
}
/** How far outside the walls (inside: negative), and the nearest piece of them: a point on it and the way it runs. */
export function toWall(u: number, v: number, year: number): { d: number; at: P2; along: P2 } {
  const o = outline(year); let best = Infinity, at: P2 = [0, 0], along: P2 = [1, 0], inside = false;
  for (let i = 0, j = o.length - 1; i < o.length; j = i++) {
    const [ax, ay] = o[j], [bx, by] = o[i], ex = bx - ax, ey = by - ay, L = ex * ex + ey * ey || 1, k = Math.min(1, Math.max(0, ((u - ax) * ex + (v - ay) * ey) / L)), p: P2 = [ax + k * ex, ay + k * ey], d = Math.hypot(u - p[0], v - p[1]);
    if (d < best) { best = d; at = p; along = [ex / Math.sqrt(L), ey / Math.sqrt(L)]; }
    if (ay > v !== by > v && u < ax + (ex * (v - ay)) / ey) inside = !inside;
  }
  return { d: inside ? -best : best, at, along };
}
/** Under the seats: more than a third of the way back through the stand, and lower than the rows are there. */
function under(u: number, v: number, y: number, year: number): boolean {
  if (y > 22) return false; let best = Infinity, f = 0;
  for (const s of stands(year)) { const ex = s.b[0] - s.a[0], ey = s.b[1] - s.a[1], L = ex * ex + ey * ey, k = ((u - s.a[0]) * ex + (v - s.a[1]) * ey) / L, d = Math.hypot(u - s.a[0] - k * ex, v - s.a[1] - k * ey); if (d < best) { best = d; f = k; } }
  return f > 0.3 && f < 1.2 && y < 2 + f * 20;   // the gates too, which are just behind the last row
}
export interface Mix { place: 'seats' | 'concourse' | 'street' | 'above'; /** the bowl: how loud, and what gets through (Hz) */ bowl: number; tone: number; /** the street */ street: number; inside: number; outside: number }
/** What reaches a listener at (u, v), `y` feet up. */
export function mixAt(u: number, v: number, y: number, year: number): Mix {
  const { d } = toWall(u, v, year), inn = (1 - smooth(-6, 24, d)) * (1 - smooth(110, 170, y)), low = inn > 0.5 && under(u, v, y, year);
  const open = smooth(16, 95, y), r = Math.max(0, Math.hypot(u - 120, v - 120, y) - 260), far = (0.24 + 0.66 * open) / (1 + r / 900);
  const near = low ? 0.55 : 1, bowl = inn * near + (1 - inn) * far, tone = Math.exp(inn * Math.log(low ? 1100 : 14000) + (1 - inn) * Math.log(620 + 6400 * open));
  const st = (1 - inn) * (1 - 0.8 * smooth(50, 480, y)) / (1 + Math.max(0, d - 500) / 500) + inn * 0.05;
  return { place: inn > 0.5 ? (low ? 'concourse' : 'seats') : y > 100 ? 'above' : 'street', bowl, tone, street: st, inside: inn * (low ? 0.8 : 1), outside: (1 - inn) * (1 - smooth(25, 110, y)) * (1 - smooth(120, 420, d)) };
}

export interface SoundDeps { engine: Engine; year: () => number; /** how full the park was at the featured game, 0 to 1 */ share: (y: number) => number; toast: (s: string, ms?: number) => void }
/** Set so that a vendor at 60 ft stands clear of the crowd, or of the street, round him. */
const LEVEL = { murmur: 0.4, roar: 0.9, organ: 0.33, street: 0.42, call: 1.3, pass: 0.5, train: 0.5, bat: 0.9, glove: 0.4 };
const STORE = 'wrigley-sound';

export function setupSound(d: SoundDeps) {
  const { engine } = d, buttons = [...document.querySelectorAll<HTMLElement>('.sound')];
  let on = false, ctx: AudioContext | null = null, timer = 0, bus: Record<'master' | 'bowl' | 'murmur' | 'roar' | 'organ' | 'street' | 'inside' | 'outside' | 'field', GainNode>, wall: BiquadFilterNode, road: BiquadFilterNode, out: AudioNode | null = null, cues: Cues | null = null, mix: Mix = mixAt(0, 0, 0, 2025);
  const files = new Map<string, Promise<AudioBuffer>>(), ready = new Map<string, AudioBuffer>(), beds = new Map<string, AudioBufferSourceNode>();
  // ---- files: asked for when they are first needed, and kept at half the usual rate, which halves the memory -------------
  const file = (name: string, rate = 24000) => {
    let f = files.get(name); if (f) return f;
    f = (async () => {
      const r = await fetch(DIR + name + '.mp3', { signal: AbortSignal.timeout?.(60000) }); if (!r.ok) throw new Error(`${name}: ${r.status}`); const raw = await r.arrayBuffer(); let b: AudioBuffer;
      try { b = await new OfflineAudioContext(1, 1, rate).decodeAudioData(raw.slice(0)); } catch { b = await ctx!.decodeAudioData(raw); }
      ready.set(name, b); return b;
    })();
    files.set(name, f); f.catch(e => { files.delete(name); console.info('no sound', e); }); return f;
  };
  const list = async () => cues ??= await fetch(DIR + 'cues.json').then(r => { if (!r.ok) throw new Error('cues: ' + r.status); return r.json() as Promise<Cues>; });
  /** A file if it has come; asks for it if not. Asks again half a minute after a failure. */
  const tried = new Map<string, number>(), have = (name: string, rate?: number) => { const b = ready.get(name); if (!b && !files.has(name) && performance.now() - (tried.get(name) ?? -1e9) > 30000) { tried.set(name, performance.now()); file(name, rate).catch(() => {}); } return b; };
  // ---- playing ------------------------------------------------------------------------------------------------------------
  function build() {
    ctx = new AudioContext(); const c = ctx, gain = (to: AudioNode, v = 0) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; }, limit = out = c.createDynamicsCompressor();
    limit.threshold.value = -12; limit.ratio.value = 6; limit.connect(c.destination); const master = gain(limit); wall = c.createBiquadFilter(); wall.type = 'lowpass'; wall.Q.value = 0.4; wall.connect(master); road = c.createBiquadFilter(); road.type = 'lowpass'; road.Q.value = 0.4;
    const bowl = gain(wall), street = gain(road); road.connect(master); bus = { master, bowl, murmur: gain(bowl), roar: gain(bowl), organ: gain(bowl), field: gain(bowl, 1), street, inside: gain(master), outside: gain(master) };
  }
  const bed = (name: 'murmur' | 'street', to: AudioNode) => {
    if (beds.has(name) || !cues) return; const b = have(name); if (!b || !ctx) return;
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; [s.loopStart, s.loopEnd] = cues[name]; s.connect(to); s.start(0, s.loopStart + Math.random() * 20); beds.set(name, s);
  };
  /** One sound out of a file, from a place in the park or on the street, moving to another if given. `near` ft: full loudness. */
  function play(b: AudioBuffer, clip: Clip, to: AudioNode, o: { level: number; at?: [number, number, number]; end?: [number, number, number]; near?: number; rate?: number; delay?: number; dull?: number }) {
    const c = ctx!, s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + (o.delay ?? 0), rate = o.rate ?? 1, len = clip[1] / rate; s.buffer = b; s.playbackRate.value = rate; g.gain.value = o.level; let end: AudioNode = s;
    if (o.dull) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.dull; end.connect(f); end = f; }
    end.connect(g); if (o.at) {
      const p = c.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.near ?? 40; p.rolloffFactor = 1; const [x, y, z] = [o.at[0], o.at[2], -o.at[1]], put = (a: AudioParam, v: number, w?: number) => { a.setValueAtTime(v, t); if (w !== undefined) a.linearRampToValueAtTime(w, t + len); };
      put(p.positionX, x, o.end?.[0]); put(p.positionY, y, o.end?.[2]); put(p.positionZ, z, o.end && -o.end[1]); g.connect(p).connect(to);
    } else g.connect(to);
    s.start(t, clip[0], clip[1]);
  }
  // ---- the vendors: each makes his way along, calling two to four times, and then another is heard -------------------------
  let vendor: { say: string[]; left: number; next: number; at: P2; go: P2; y: number; inside: boolean; rate: number; n: number } | null = null, nextVendor = 0, lastCry = '';
  function hawk(now: number, u: number, v: number, y: number, year: number) {
    const inside = mix.inside > 0.4, outside = mix.outside > 0.3;
    if (vendor && (vendor.inside ? !inside : !outside)) { vendor = null; nextVendor = Math.min(nextVendor, now + 1.5); }
    if (!vendor) {
      if (now < nextVendor || (!inside && !outside)) return; const all = cries(year, inside).filter(c => c[0] !== lastCry); if (!all.length) return;
      const say = all[Math.floor(Math.random() * all.length)]; lastCry = say[0]; const a = Math.random() * 6.283, r = inside ? 28 + 75 * Math.random() : 22 + 40 * Math.random(), w = Math.random() * 6.283; let at: P2 = [u + r * Math.cos(a), v + r * Math.sin(a)];
      if (!inside) { const q = toWall(at[0], at[1], year); if (q.d < 6) at = [2 * u - at[0], 2 * v - at[1]]; }   // the seller by the gate is not inside the wall
      vendor = { say, left: 2 + Math.floor(Math.random() * 3), next: now, at, go: inside ? [4 * Math.cos(w), 4 * Math.sin(w)] : [0, 0], y: inside ? y + (Math.random() - 0.5) * 10 : 5.5, inside, rate: 0.95 + 0.1 * Math.random(), n: 0 };
    }
    if (now < vendor.next) return; const b = have('calls'); if (!b || !cues) return;
    const name = vendor.say[vendor.n++ % vendor.say.length], clip = cues.calls[name], far = Math.hypot(vendor.at[0] - u, vendor.at[1] - v);
    play(b, clip, vendor.inside ? bus.inside : bus.outside, { level: LEVEL.call, at: [vendor.at[0], vendor.at[1], vendor.y], near: 32, rate: vendor.rate, dull: 9000 / (1 + far / 60) }); heard(name);
    const gap = clip[1] / vendor.rate + 1.2 + 2.6 * Math.random(); vendor.next = now + gap; vendor.at = [vendor.at[0] + vendor.go[0] * gap, vendor.at[1] + vendor.go[1] * gap];
    if (--vendor.left <= 0) { nextVendor = now + gap + 2 + 7 * Math.random(); vendor = null; }
  }
  // ---- the street: something goes by every ten seconds or so, along the nearest side of the park; the 'L' when a train is due --
  let nextPass = 0, trainsTo = -1;
  function traffic(now: number, u: number, v: number, year: number) {
    const t = engine.cityT + 13; // the recording swells for about that long before the train is abreast
    if (trainsTo >= 0 && t > trainsTo && t - trainsTo < 3 && engine.trainsIn(trainsTo, t)) { const b = mix.street > 0.02 && have('passes'); if (b && cues) { const at = engine.station; play(b, cues.passes.train, bus.master, { level: LEVEL.train * (0.25 + 0.75 * Math.min(1, mix.street)), at: [at[0], at[1], 25], near: 150, dull: 5000 }); heard('train'); } }
    trainsTo = t; if (mix.outside < 0.25 || now < nextPass) return; const b = have('passes'); if (!b || !cues) return;
    const what = passing(year), name = what[Math.floor(Math.random() * what.length)], clip = cues.passes[name], w = toWall(u, v, year), s = Math.random() < 0.5 ? 1 : -1, L = Math.hypot(u - w.at[0], v - w.at[1]) || 1, out: P2 = [(u - w.at[0]) / L, (v - w.at[1]) / L];
    const mid: P2 = [w.at[0] + out[0] * 45, w.at[1] + out[1] * 45], run = name === 'hooves' ? 60 : 150, end = (k: number): [number, number, number] => [mid[0] + w.along[0] * run * k, mid[1] + w.along[1] * run * k, 3];
    play(b, clip, bus.outside, { level: LEVEL.pass, at: end(-s), end: end(s), near: 60, rate: 0.94 + 0.12 * Math.random() }); heard(name); nextPass = now + 5 + 8 * Math.random();
  }
  // ---- the organ, in the years that had one: a tune before the game and between innings, a few bars to stir up a Cubs rally ---
  let nextOrgan = 0, tune = 0, frame: Frame | null = null, frameAt = 0;
  function organ(now: number, year: number) {
    if (year < ORGAN || now < nextOrgan) return; const b = have('organ'); if (!b || !cues) return; const h = frame?.hud, idle = !h || h.phase !== 'game' || /^(Middle|End) of/.test(h.text), busy = !!frame && frame.rel >= 0 && frame.rel < 4;
    if (busy || (frame && frame.cheer > 0.3)) return;
    // the highlights leave the breaks between innings out, so there a tune comes in between plays
    const stretch = !!h && /Middle of the 7th/.test(h.text), rally = !idle && h!.half === 1 && tune > 0 && (!h!.reel || Math.random() < 0.5); if (!idle && !rally && !h!.reel && tune > 0) { nextOrgan = now + 4; return; }
    const name = rally ? (Math.random() < 0.5 ? 'rally1' : 'rally2') : stretch ? 'ballgame' : ['ballgame', 'daisy', 'rag'][tune++ % 3];
    play(b, cues.organ[name], bus.organ, { level: 1 }); heard(name); nextOrgan = now + cues.organ[name][1] + 22 + 30 * Math.random();
  }
  // ---- the game: bat on ball, ball in glove, and the crowd -----------------------------------------------------------------
  let lastRel = NaN, struck = true, cheer = 0, roar: AudioBufferSourceNode | null = null;
  function game(f: Frame | null) {
    frame = f; frameAt = performance.now(); if (!on || !ctx || !f) return;
    if (f.rel >= 0.45 && lastRel < 0.45 && f.rel - lastRel < 0.4) struck = false;
    if (!struck && f.rel >= 0.52) {
      const off = f.ball ? Math.hypot(f.ball[0], f.ball[1]) : 0, hit = off > 9; if (hit || f.rel > 0.62) {
        struck = true; const b = !engine.celebrating && have('bat', 44100), c = engine.camera.position, ft = Math.hypot(c.x, c.z, c.y); // sound takes a third of a second to the bleachers
        if (b && cues && (hit || ft < 260)) { play(b, cues.bat[hit ? 'bat' : 'glove'], bus.field, { level: hit ? LEVEL.bat : LEVEL.glove, at: [0, 0, 3], near: 90, delay: Math.max(0, ft / 1125 - 0.08) }); heard(hit ? 'bat' : 'glove'); }
      }
    }
    lastRel = f.rel;
  }
  function crowd(now: number, year: number) {
    const live = frame && performance.now() - frameAt < 1500 && year !== EMPTY ? frame.cheer : 0, up = live > cheer + 0.06 && live > 0.15; cheer = live;
    if (up && !roar) { const b = have('crowd', 32000); if (b) { roar = ctx!.createBufferSource(); roar.buffer = b; roar.loop = true; roar.loopStart = 14; roar.loopEnd = 40; roar.connect(bus.roar); roar.start(0, 0.2); const r = roar; r.onended = () => { if (roar === r) roar = null; }; heard('roar'); } }
    ease(bus.roar.gain, LEVEL.roar * (live > 0.05 ? live : 0), up ? 0.4 : 0.6); if (roar && live < 0.03) { roar.stop(ctx!.currentTime + 2.5); roar.onended = null; roar = null; }
    // a full house is louder than a thin one, and a tight count hushes nobody: the murmur lifts a little with two strikes or men on
    const h = frame?.hud, tense = h && h.phase === 'game' ? 0.1 * +(h.strikes === 2) + 0.12 * +!!(h.bases[2] || h.bases[3]) : 0;
    ease(bus.murmur.gain, year === EMPTY ? 0 : LEVEL.murmur * (0.55 + 0.45 * d.share(year)) * (1 + tense + 0.35 * live), 1);
  }
  const ease = (p: AudioParam, v: number, s = 0.35) => p.setTargetAtTime(v, ctx!.currentTime, s);
  const heardLog: [string, number][] = [], heard = (n: string) => { heardLog.push([n, ctx!.currentTime]); if (heardLog.length > 60) heardLog.shift(); };
  // ---- four times a second: where the visitor is, and what that lets through -------------------------------------------------
  const face = new THREE.Vector3();
  function step() {
    if (!ctx || !on || document.hidden) return; const c = engine.camera, p = c.position, year = d.year(), now = ctx.currentTime, u = p.x, v = -p.z, quiet = engine.celebrating; if (ctx.state !== 'running') return;
    mix = mixAt(u, v, p.y, year); const old = year < MOTOR, city = Math.max(mix.street, year === EMPTY ? 0.16 : 0), // with nobody in the seats the city carries in
      L = ctx.listener; c.getWorldDirection(face);
    if (L.positionX) { ease(L.positionX, p.x, 0.12); ease(L.positionY, p.y, 0.12); ease(L.positionZ, p.z, 0.12); ease(L.forwardX, face.x, 0.12); ease(L.forwardY, face.y, 0.12); ease(L.forwardZ, face.z, 0.12); } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(face.x, face.y, face.z, 0, 1, 0); }
    ease(bus.master.gain, quiet ? 0 : 1, 0.4); ease(bus.bowl.gain, mix.bowl); ease(wall.frequency, mix.tone); ease(road.frequency, old ? 1300 : 9000); ease(bus.street.gain, LEVEL.street * city * (old ? 0.65 : 1)); ease(bus.inside.gain, mix.inside); ease(bus.outside.gain, mix.outside);
    if (!cues || quiet) return; bed('murmur', bus.murmur); if (mix.street > 0.06 || year === EMPTY) bed('street', bus.street);
    ease(bus.organ.gain, LEVEL.organ * (frame && frame.cheer > 0.3 ? 0.4 : 1) * (year >= ORGAN ? 1 : 0), 0.5); crowd(now, year); hawk(now, u, v, p.y, year); traffic(now, u, v, year); organ(now, year);
    if (year !== EMPTY) have('crowd', 32000); have('bat', 44100); // so that they are there when something happens
  }
  // ---- the switch ----------------------------------------------------------------------------------------------------------
  const show = () => { for (const b of buttons) b.setAttribute('aria-checked', String(on)); };
  const keep = () => { try { localStorage.setItem(STORE, on ? '1' : '0'); } catch { /* private window */ } };
  async function begin() {
    try {
      if (!ctx) build(); await Promise.race([ctx!.resume(), new Promise(r => setTimeout(r, 1500))]); if (!on) return; const t = ctx!.currentTime; nextVendor = t + 2.5; nextPass = t + 1.5; nextOrgan = Math.max(nextOrgan, t + 6); trainsTo = -1;
      await list(); clearInterval(timer); if (!on) return; timer = window.setInterval(step, 250); step(); await file(d.year() === EMPTY ? 'street' : 'murmur');
    } catch (e) { if (!on) return; console.info('no sound', e); set(false); d.toast('The sounds did not load. Try the switch again.'); }
  }
  function set(to: boolean, say = false) {
    if (on === to) return; on = to; show(); keep(); waiting = false;
    if (on) { void begin(); if (say) d.toast(d.year() === EMPTY ? 'Sound on. No fans were let in during 2020, so the stands are silent' : 'Sound on. It changes with where you stand', 4000); }
    else if (ctx) { clearInterval(timer); ease(bus.master.gain, 0, 0.12); vendor = null; setTimeout(() => { if (!on) { stop(); void ctx?.suspend(); } }, 700); }
  }
  /** Everything that is sounding ends with the switch; the next time starts afresh. */
  function stop() { void ctx?.close(); ctx = null; beds.clear(); roar = null; cheer = 0; nextOrgan = 0; }
  // the choice is remembered, but a browser only lets a page make a sound once it has been touched
  let waiting = false; try { waiting = localStorage.getItem(STORE) === '1'; } catch { /* private window */ }
  if (waiting) { on = true; show(); const go = (e: Event) => { if (!waiting || (e.target as Element | null)?.closest?.('.sound')) return; waiting = false; void begin(); }; for (const e of ['pointerup', 'keydown']) document.addEventListener(e, go, true); }
  for (const b of buttons) b.addEventListener('click', () => set(!on, true));
  document.addEventListener('visibilitychange', () => { if (ctx && on) void (document.hidden ? ctx.suspend() : ctx.resume()); });
  return { game, toggle: () => set(!on, true), get on() { return on; }, /** for the checks */ get state() { return { mix, heard: heardLog, running: ctx?.state ?? 'none', ready: [...ready.keys()], beds: [...beds.keys()], bus: ctx && Object.fromEntries(Object.entries(bus).map(([k, g]) => [k, g.gain.value])), ctx, out, at: mixAt, cries, passing }; } };
}
