import * as THREE from 'three';
import type { Engine } from '../scene/engine';
import type { Frame } from '../scene/plays';
import { standStations, streetLines } from '../scene/park';
import * as early from '../scene/parkEarly';
import { V, fromEarly, type P2, type Station } from '../scene/geom';

// The sound of a day at the park, on a switch, off until it is asked for. What is heard goes by where the visitor stands:
// in the seats the crowd, the bat, the announcer and the organ; under them the same through concrete; outside, cars and the 'L',
// with the park over the wall. The crowd and the announcer follow the game being played. scripts/ballpark-sound.py makes the
// files (field recordings in the public domain, none of Wrigley itself, and a synthetic organ) and scripts/announcer.py the
// announcer, a computer voice that says who is batting.
const DIR = 'public/data/sound/';
type Clip = [number, number];
interface Cues { murmur: Clip; near: Clip; calls: Record<string, Clip>; street: Clip; passes: Record<string, Clip>; organ: Record<string, Clip>; bat: Record<string, Clip> }

// ---- by year (research/LEARNINGS.md, "The sound of the park") -----------------------------------------------------------
const EMPTY = 2020;       // no fans were admitted (features.ts, CROWD)
const ORGAN = 1967;       // organ music came back for good; the first, in 1941, lasted a few games that April
const MOTOR = 1930;       // before this the old car and the horses, after it the newer cars (assumption)
const STREETCAR = 1957;   // the last on Clark Street (features.ts, streetcar)
export const passing = (y: number): string[] => [...(y < MOTOR ? ['oldcar', 'hooves', 'oldcar'] : ['car1', 'car2', 'car3']), ...(y <= STREETCAR ? ['tram'] : [])];

/** The announcer. Pat Pieper called the lineups and each batter at Cubs games from 1916 to 1974, through a 14-pound megaphone from the
 *  field until loudspeakers came in 1932 (en.wikipedia.org/wiki/Pat_Pieper). No recording of him, or of any later one, is used or
 *  imitated: two computer voices stand for his years and the ones after. How the loudspeakers of each time sounded is an assumption. */
const HORNS = 1932, AFTER_PIEPER = 1975;
interface Speakers { /** what gets through, Hz */ low: number; high: number; /** the boom of a horn, dB at 1100 Hz */ horn: number; /** how hard it is pushed */ drive: number; /** the park's echo */ echo: number; level: number }
export const speakers = (y: number): Speakers => y < HORNS ? { low: 285, high: 2700, horn: 7, drive: 1, echo: 0.05, level: 0.55 } : y < 1950 ? { low: 255, high: 3500, horn: 6, drive: 2.4, echo: 0.1, level: 0.42 } : y < 1982 ? { low: 175, high: 5000, horn: 4, drive: 1.8, echo: 0.09, level: 0.48 } : y < 2015 ? { low: 110, high: 7500, horn: 2, drive: 1.3, echo: 0.08, level: 0.62 } : { low: 75, high: 11000, horn: 0, drive: 1, echo: 0.06, level: 0.8 };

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
export interface Mix { place: 'seats' | 'concourse' | 'street' | 'above'; /** the bowl: how loud, and what gets through (Hz) */ bowl: number; tone: number; /** the street */ street: number; outside: number }
/** What reaches a listener at (u, v), `y` feet up. */
export function mixAt(u: number, v: number, y: number, year: number): Mix {
  const { d } = toWall(u, v, year), inn = (1 - smooth(-6, 24, d)) * (1 - smooth(110, 170, y)), low = inn > 0.5 && under(u, v, y, year);
  const open = smooth(16, 95, y), r = Math.max(0, Math.hypot(u - 120, v - 120, y) - 260), far = (0.24 + 0.66 * open) / (1 + r / 900);
  const near = low ? 0.55 : 1, bowl = inn * near + (1 - inn) * far, tone = Math.exp(inn * Math.log(low ? 1100 : 14000) + (1 - inn) * Math.log(620 + 6400 * open));
  const st = (1 - inn) * (1 - 0.8 * smooth(50, 480, y)) / (1 + Math.max(0, d - 500) / 500) + inn * 0.05;
  return { place: inn > 0.5 ? (low ? 'concourse' : 'seats') : y > 100 ? 'above' : 'street', bowl, tone, street: st, outside: (1 - inn) * (1 - smooth(25, 110, y)) * (1 - smooth(120, 420, d)) };
}

export interface SoundDeps { engine: Engine; year: () => number; /** how full the park was at the featured game, 0 to 1 */ share: (y: number) => number; toast: (s: string, ms?: number) => void }
const LEVEL = { murmur: 0.4, near: 0.17, call: 0.3, roar: 0.9, organ: 0.36, street: 0.42, said: 1, pass: 0.5, train: 0.5, bat: 0.9, glove: 0.4, mitt: 0.26 };
const STORE = 'wrigley-sound';

export function setupSound(d: SoundDeps) {
  const { engine } = d, buttons = [...document.querySelectorAll<HTMLElement>('.sound')];
  let on = false, ctx: AudioContext | null = null, timer = 0, bus: Record<'master' | 'bowl' | 'murmur' | 'near' | 'roar' | 'organ' | 'street' | 'outside' | 'field' | 'said', GainNode>, wall: BiquadFilterNode, road: BiquadFilterNode, out: AudioNode | null = null, cues: Cues | null = null, mix: Mix = mixAt(0, 0, 0, 2025);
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
    const bowl = gain(wall), street = gain(road); road.connect(master); bus = { master, bowl, murmur: gain(bowl), near: gain(bowl), roar: gain(bowl), organ: gain(bowl), field: gain(bowl, 1), street, outside: gain(master), said: gain(bowl, 1) };
  }
  const bed = (name: 'murmur' | 'near' | 'street', to: AudioNode) => {
    if (beds.has(name) || !cues) return; const b = have(name); if (!b || !ctx) return;
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; [s.loopStart, s.loopEnd] = cues[name]; s.connect(to); s.start(0, s.loopStart + Math.random() * 20); beds.set(name, s);
  };
  const shift = () => 0.96 + 0.08 * Math.random();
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
  // ---- the announcer: "Now batting, the second baseman, Ryne Sandberg", put together from pieces, before the first pitch to him --
  type Said = { b: AudioBuffer; at: Record<string, Clip> };
  const spoken = new Map<string, Said | null>(); let horn: { year: number; to: AudioNode } | null = null, told = '', speaking = 0;
  /** The words, or a year's batters: asked for when first wanted, and only one year kept. */
  function said(name: string): Said | undefined {
    const s = spoken.get(name); if (s) return s; if (s === null) return; spoken.set(name, null);
    if (+name) for (const k of [...spoken.keys()]) if (+k && k !== name) { spoken.delete(k); files.delete('said/' + k); ready.delete('said/' + k); }
    Promise.all([file('said/' + name), fetch(`${DIR}said/${name}.json`).then(r => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.json() as Promise<Record<string, Clip>>; })])
      .then(([b, at]) => { if (spoken.has(name)) spoken.set(name, { b, at }); }).catch(() => setTimeout(() => spoken.delete(name), 30000));
  }
  /** The megaphone, or the loudspeakers, of a year. */
  function pipe(year: number): AudioNode {
    if (horn?.year === year) return horn.to; const c = ctx!, k = speakers(year), old = horn; if (old) setTimeout(() => old.to.disconnect(), 6000);
    const hp = c.createBiquadFilter(), hp2 = c.createBiquadFilter(), pk = c.createBiquadFilter(), sh = c.createWaveShaper(), lp = c.createBiquadFilter(), lp2 = c.createBiquadFilter(), g = c.createGain();
    hp.type = hp2.type = 'highpass'; hp.frequency.value = hp2.frequency.value = k.low; pk.type = 'peaking'; pk.frequency.value = 1100; pk.Q.value = 0.9; pk.gain.value = k.horn; lp.type = lp2.type = 'lowpass'; lp.frequency.value = lp2.frequency.value = k.high; g.gain.value = LEVEL.said * k.level;
    const n = 513, w = new Float32Array(n), top = Math.tanh(k.drive); for (let i = 0; i < n; i++) w[i] = Math.tanh((i / 256 - 1) * k.drive) / top; sh.curve = w;
    hp.connect(hp2).connect(pk).connect(sh).connect(lp).connect(lp2).connect(g); g.connect(bus.said);
    // off the far stands and back: kept low, for with more of it the words are lost (measured with a speech recognizer, LEARNINGS)
    [[0.13, 1], [0.31, 0.7], [0.52, 0.4]].forEach(([s, v]) => { const d = c.createDelay(1), f = c.createBiquadFilter(), e = c.createGain(); d.delayTime.value = s; f.type = 'lowpass'; f.frequency.value = Math.min(2200, k.high); e.gain.value = k.echo * v; g.connect(d).connect(f).connect(e).connect(bus.said); });
    horn = { year, to: hp }; return hp;
  }
  function announce(now: number, year: number) {
    const words = said(year < AFTER_PIEPER ? 'a' : 'b'), who = said(String(year)), h = frame?.hud; if (!words || !who || !h || now < speaking || performance.now() - frameAt > 1500) return;
    const say = (l: [Said, Clip][], gap: number, name: string) => { const to = pipe(year); let t = 0.02; for (const [s, c] of l) { play(s.b, c, to, { level: 1, delay: t }); t += c[1] + gap; } speaking = now + t + 0.3; heard(name); };
    const line = h.phase === 'pre' && year >= 1916 && words.at.lineup; // his own words before the lineups, once
    if (line) { if (told !== 'lineup') { told = 'lineup'; say([[words, line]], 0, 'pa:lineup'); } return; }
    const b = h.turn, name = b && who.at[`${b.id}.${b.role}`]; if (!b || !name) return; const key = `${year}|${b.n}|${h.reel?.i ?? ''}`; if (key === told) return;
    // "Now batting for the Cubs," a breath, "the second baseman, Ryne Sandberg." The man's own part was said in one go (announcer.py)
    const left = b.next - (performance.now() - frameAt) / 1000; if (left === Infinity) return; const long = (l: [Said, Clip][], gap: number) => l.reduce((a, [, c]) => a + c[1] + gap, 0.1);
    const start = (k: string): [Said, Clip][] => { const c = words.at[b.role === 11 ? 'pinch' : k]; return c ? [[words, c], [who, name]] : [[who, name]]; }, full = start(h.half ? (year < 1916 ? 'chicago' : 'cubs') : 'now'), short = start('now');
    if (left > long(full, 0.26) + 1.2) say(full, 0.26, 'pa:' + b.id); else if (left > long(short, 0.14)) say(short, 0.14, 'pa:' + b.id); else if (left < 1.5) { told = key; return; } else return; // too late for this one
    told = key;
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
  // ---- the organ, in the years that had one: tunes before the game and between innings, and between pitches a few bars that
  //      end before the next one, more of them when the Cubs are up ------------------------------------------------------------
  let nextOrgan = 0, tune = 0, frame: Frame | null = null, frameAt = 0, lastRiff = '';
  const TUNES = ['ballgame', 'camptown', 'daisy', 'fellow', 'rag'], pickOne = (l: string[]) => { const k = l.filter(x => x !== lastRiff), n = k[Math.floor(Math.random() * k.length)]; return lastRiff = n; };
  function organ(now: number, year: number) {
    if (year < ORGAN || now < nextOrgan) return; const b = have('organ'); if (!b || !cues) return; const h = frame?.hud, idle = !h || h.phase !== 'game' || /^(Middle|End) of/.test(h.text), start = (name: string, rest: number) => { const c = cues!.organ[name]; if (!c) return; play(b, c, bus.organ, { level: 1 }); heard(name); nextOrgan = now + c[1] + rest; };
    if ((frame && frame.rel >= 0 && frame.rel < 3) || (frame && frame.cheer > 0.3)) return;
    if (idle) { start(h && /Middle of the 7th/.test(h.text) ? 'ballgame' : TUNES[tune++ % TUNES.length], 5 + 6 * Math.random()); return; }
    if (now < speaking) return; const cubs = h!.half === 1, left = (h!.turn?.next ?? Infinity) - (performance.now() - frameAt) / 1000, fits = (l: string[]) => l.filter(k => cues!.organ[k] && cues!.organ[k][1] - 1.4 < left); // the last second and more is only the park ringing
    // the highlights leave the breaks between innings out, so there a tune comes in under the plays now and then
    if (h!.reel && (tune === 0 || Math.random() < 0.2)) { start(TUNES[tune++ % TUNES.length], 7 + 7 * Math.random()); return; }
    if (Math.random() > (cubs ? 0.85 : 0.4)) { nextOrgan = now + 4; return; }
    const full = h!.balls === 3 && h!.strikes === 2, men = cubs && (h!.bases[2] || h!.bases[3]), l = fits(full ? ['riff3'] : men ? ['rally1', 'rally2', 'riff2', 'riff1'] : ['riff1', 'riff2', 'riff4', 'riff5']); if (!l.length) return; start(pickOne(l), 5 + 9 * Math.random());
  }
  // ---- between pitches: the ball thrown back and round the infield, the players calling to each other, a mitt popping in the pen --
  let nextCall = 0, nextPop = 0, lastIn = 9;
  function chatter(now: number, year: number) {
    const f = frame, h = f?.hud; if (!f || !h || h.phase === 'post' || performance.now() - frameAt > 1500 || mix.place === 'street') return; const quiet = !(f.rel > -1.2 && f.rel < 1.5) && f.cheer < 0.3;
    if (quiet && now > nextCall) {
      nextCall = now + 3.5 + 7 * Math.random(); const b = have('calls'), who = f.actors.filter(a => a.pos !== undefined && a.pos >= 2 && a.pos <= 9), a = who[Math.floor(Math.random() * who.length)], names = cues?.calls && Object.keys(cues.calls);
      if (b && a && names?.length) { play(b, cues!.calls[names[Math.floor(Math.random() * names.length)]], bus.field, { level: LEVEL.call * (0.6 + 0.4 * Math.random()), at: [a.u, a.v, 5.5], near: 110, rate: 0.9 + 0.12 * Math.random() }); heard('call'); }
    }
    // someone throws in the bullpen from the sixth on: down the lines until 2016, since then under the bleachers, where it is not heard
    if (now > nextPop) { nextPop = now + 6 + 5 * Math.random(); const b = h.inning >= 6 && year < 2016 && quiet && have('bat', 44100); if (b && cues) { play(b, cues.bat.glove, bus.field, { level: LEVEL.mitt, at: Math.random() < 0.5 ? [-24, 235, 2] : [235, -24, 2], near: 70, rate: shift() }); heard('pen'); } }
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
    // the ball into any other glove: back to the mound after each pitch, round the infield, across to first
    const go = f.to?.left ?? 9; if (go < 0.3 && lastIn >= 0.3 && !(f.rel < 1) && f.to) { const b = !engine.celebrating && have('bat', 44100), [x, y, z] = f.to.at, c = engine.camera.position, ft = Math.hypot(c.x - x, c.z + y, c.y - z); if (b && cues && ft < 330) { play(b, cues.bat.glove, bus.field, { level: LEVEL.mitt * (f.by && f.by.of < 0.9 ? 1 : 0.7), at: [x, y, z], near: 80, delay: go + ft / 1125, rate: 1.02 * shift() }); heard('mitt'); } } lastIn = go;
    lastRel = f.rel;
  }
  function crowd(now: number, year: number) {
    const live = frame && performance.now() - frameAt < 1500 && year !== EMPTY ? frame.cheer : 0, up = live > cheer + 0.06 && live > 0.15; cheer = live;
    if (up && !roar) { const b = have('crowd', 32000); if (b) { roar = ctx!.createBufferSource(); roar.buffer = b; roar.loop = true; roar.loopStart = 14; roar.loopEnd = 40; roar.connect(bus.roar); roar.start(0, 0.2); const r = roar; r.onended = () => { if (roar === r) roar = null; }; heard('roar'); } }
    ease(bus.roar.gain, LEVEL.roar * (live > 0.05 ? live : 0), up ? 0.4 : 0.6); if (roar && live < 0.03) { roar.stop(ctx!.currentTime + 2.5); roar.onended = null; roar = null; }
    // a full house is louder than a thin one. The murmur is never level: it comes and goes, drops as the pitcher sets, lets go after the pitch,
    // and lifts a little with two strikes or men on. Nearer by, the talk of the seats around
    const h = frame?.hud, tense = h && h.phase === 'game' ? 0.1 * +(h.strikes === 2) + 0.12 * +!!(h.bases[2] || h.bases[3]) : 0, rel = frame?.rel ?? NaN;
    const swell = 0.1 * Math.sin(now * 0.31) + 0.07 * Math.sin(now * 0.83 + 1.7) + (rel > -1.4 && rel < 0.45 ? -0.18 : rel >= 0.45 && rel < 3 ? 0.26 * Math.exp(-(rel - 0.45) / 1.1) : 0);
    ease(bus.murmur.gain, year === EMPTY ? 0 : LEVEL.murmur * (0.55 + 0.45 * d.share(year)) * (1 + tense + swell + 0.35 * live) * (now < speaking ? 0.7 : 1), now < speaking ? 0.25 : 0.6);
    ease(bus.near.gain, year === EMPTY || mix.place !== 'seats' ? 0 : LEVEL.near * Math.min(1, 0.35 + d.share(year)) * (1 + 1.6 * swell) * (now < speaking ? 0.6 : 1), 0.7);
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
    ease(bus.master.gain, quiet ? 0 : 1, 0.4); ease(bus.bowl.gain, mix.bowl); ease(wall.frequency, mix.tone); ease(road.frequency, old ? 1300 : 9000); ease(bus.street.gain, LEVEL.street * city * (old ? 0.65 : 1)); ease(bus.outside.gain, mix.outside);
    if (!cues || quiet) return; bed('murmur', bus.murmur); if (year !== EMPTY && mix.place === 'seats') bed('near', bus.near); if (mix.street > 0.06 || year === EMPTY) bed('street', bus.street);
    ease(bus.organ.gain, LEVEL.organ * (now < speaking ? 0.25 : frame && frame.cheer > 0.3 ? 0.4 : frame && frame.rel > -0.6 && frame.rel < 1.5 ? 0.55 : 1) * (year >= ORGAN ? 1 : 0), 0.5); crowd(now, year); announce(now, year); traffic(now, u, v, year); organ(now, year); chatter(now, year);
    if (year !== EMPTY) have('crowd', 32000); have('bat', 44100); // so that they are there when something happens
  }
  // ---- the switch ----------------------------------------------------------------------------------------------------------
  const show = () => { for (const b of buttons) b.setAttribute('aria-checked', String(on)); };
  const keep = () => { try { localStorage.setItem(STORE, on ? '1' : '0'); } catch { /* private window */ } };
  async function begin() {
    try {
      if (!ctx) build(); await Promise.race([ctx!.resume(), new Promise(r => setTimeout(r, 1500))]); if (!on) return; const t = ctx!.currentTime; told = ''; speaking = t + 0.8; nextPass = t + 1.5; nextOrgan = Math.max(nextOrgan, t + 3); trainsTo = -1;
      await list(); clearInterval(timer); if (!on) return; timer = window.setInterval(step, 250); step(); await file(d.year() === EMPTY ? 'street' : 'murmur');
    } catch (e) { if (!on) return; console.info('no sound', e); set(false); d.toast('The sounds did not load. Try the switch again.'); }
  }
  function set(to: boolean, say = false) {
    if (on === to) return; on = to; show(); keep(); waiting = false;
    if (on) { void begin(); if (say) d.toast(d.year() === EMPTY ? 'Sound on. No fans were let in during 2020, so the stands are silent' : 'Sound on. It changes with where you stand', 4000); }
    else if (ctx) { clearInterval(timer); ease(bus.master.gain, 0, 0.12); setTimeout(() => { if (!on) { stop(); void ctx?.suspend(); } }, 700); }
  }
  /** Everything that is sounding ends with the switch; the next time starts afresh. */
  function stop() { void ctx?.close(); ctx = null; beds.clear(); horn = null; roar = null; cheer = 0; nextOrgan = nextCall = nextPop = 0; }
  // the choice is remembered, but a browser only lets a page make a sound once it has been touched
  let waiting = false; try { waiting = localStorage.getItem(STORE) === '1'; } catch { /* private window */ }
  if (waiting) { on = true; show(); const go = (e: Event) => { if (!waiting || (e.target as Element | null)?.closest?.('.sound')) return; waiting = false; void begin(); }; for (const e of ['pointerup', 'keydown']) document.addEventListener(e, go, true); }
  for (const b of buttons) b.addEventListener('click', () => set(!on, true));
  document.addEventListener('visibilitychange', () => { if (ctx && on) void (document.hidden ? ctx.suspend() : ctx.resume()); });
  return { game, toggle: () => set(!on, true), get on() { return on; }, /** for the checks */ get state() { return { mix, heard: heardLog, running: ctx?.state ?? 'none', ready: [...ready.keys()], beds: [...beds.keys()], bus: ctx && Object.fromEntries(Object.entries(bus).map(([k, g]) => [k, g.gain.value])), ctx, out, at: mixAt, speakers, speaking: !!ctx && ctx.currentTime < speaking, passing }; } };
}
