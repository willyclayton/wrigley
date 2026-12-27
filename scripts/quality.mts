// The quality rule (src/scene/quality.ts) run on made-up devices: does it settle, and where?
//   node --experimental-strip-types scripts/quality.mts        (V=1 prints every change of step)
// A device is the work one drawn frame takes at each step, in ms, and the screen's refresh. The loop is the engine's: the
// scene tick draws about 30 a second, and every frame draws while the view moves. Two kinds of device:
//   - plain: a frame is shown at the first refresh after its work is done, and the next frame waits for it
//   - `piped`: the browser hands the frame to the graphics card and carries on; the card works behind, and the browser is
//     held back only when a second frame is already waiting (how a real browser behaves when the card is the limit)
// Each case says where the rule must end up, how many changes of step it may make, and that it spends at least 85% of the
// second half of the run there. Unless `late` is null, fewer than that share of the frames drawn in the second half may
// come round late (over 1.4 times the screen's beat, or 1.4 frames at 60 a second).
import assert from 'node:assert/strict';
const root = new URL('..', import.meta.url).pathname;
const { Governor, LEVELS, PHONE } = await import(root + 'src/scene/quality.ts');

type Cost = (level: number, t: number, frame: number) => number;
/** Work that grows with the pixels drawn: `base` ms that resolution does not touch plus `fill` ms at full resolution. */
const fill = (base: number, fillMs: number): Cost => l => base + fillMs * LEVELS[l].res ** 2;
/** The same on a phone's steps. */
const pfill = (base: number, fillMs: number): Cost => l => base + fillMs * PHONE[l].res ** 2;
interface Case { /** The phone's steps. */ phone?: boolean; name: string; cost: Cost; refresh?: number; seconds?: number; end: number[]; maxChanges: number; due?: [number, number];
  /** Frames with nothing drawn before the first drawn one (the page loading), from which the screen's beat is read. Default 12. */
  rests?: number; piped?: boolean;
  /** Whether the view is moving at time t ms (every frame draws). Default: always. */
  moving?: (t: number) => boolean;
  /** The share of drawn frames in the second half that may be late; null where lateness is not the device's to fix. */
  /** A new place every so many seconds. */ places?: number;
  late?: number | null; setup?: (g: any) => void; at?: [number, (g: any, t: number) => void] }
function run(c: Case) {
  const R = c.refresh ?? 1000 / 60, seconds = c.seconds ?? 60, dueTrue = Math.max(1000 / 60, R) * 1.4;
  const changes: [number, number][] = []; let t = 0, n = 0, seed = 7, inEnd = 0, counted = 0, fired = false, lastAnim = -1e9;
  let handed: number[] = [], cardFree = 0, lastDraw = -1, between = 0, drawn = 0, lateN = 0;
  const noise = () => { seed = (seed * 16807) % 2147483647; return 0.94 + 0.12 * (seed / 2147483647); };
  const steps = c.phone ? PHONE : LEVELS, g = new Governor((l: number) => { changes.push([Math.round(t / 100) / 10, l]); }, steps);
  c.setup?.(g);
  for (let i = 0; i < (c.rests ?? 12); i++) { g.frame(t, false); t += R; }
  const t0 = t, end = t0 + seconds * 1000, half = t0 + seconds * 500;
  // the card may have one frame waiting: the browser's next frame comes at the first refresh by which all but one are done
  const held = (at: number) => { handed = handed.filter(d => d > at - R); while (handed.filter(d => d > at).length > 1) at += R; return at; };
  let place = 1;
  while (t < end) {
    if (c.places && t - t0 >= c.places * 1000 * place) { place++; g.scene(t); }
    if (c.at && !fired && t - t0 >= c.at[0] * 1000) { fired = true; c.at[1](g, t); }
    const view = c.moving ? c.moving(t - t0) : true; let draws = view;
    if (t - lastAnim > steps[g.level].animMs) { lastAnim = t; draws = true; }
    g.frame(t, draws, view);
    let next = t + R;
    if (draws) {
      if (lastDraw >= 0 && t > half) { drawn++; if ((t - lastDraw) / (between + 1) > dueTrue) lateN++; }
      lastDraw = t; between = 0;
      const work = c.cost(g.level, t - t0, n++) * noise();
      if (c.piped) { cardFree = Math.max(cardFree, t + 1) + work; handed.push(cardFree); next = held(next); }
      else next = t + Math.max(1, Math.ceil(work / R)) * R;
    } else { between++; if (c.piped) next = held(next); }
    if (t > half) { counted += next - t; if (c.end.includes(g.level)) inEnd += next - t; } // the second half: has it settled?
    t = next;
  }
  return { g, changes, share: inEnd / counted, late: drawn ? lateN / drawn : 0 };
}
const heavy30: Cost = (l, t) => (t > 5000 && t < 35000 ? fill(6, 16)(l, 0, 0) : 6);
const turns = (t: number) => Math.floor(t / 10000) % 2 === 1; // ten seconds at rest, ten moving
const cases: Case[] = [
  { name: 'fast device, 60 Hz', cost: () => 6, end: [0], maxChanges: 0 },
  { name: 'fast device, 120 Hz', cost: () => 6, refresh: 1000 / 120, end: [0], maxChanges: 0 },
  { name: 'fast device, 50 Hz screen', cost: () => 6, refresh: 20, end: [0], maxChanges: 0 },
  { name: 'fast device, 50 Hz, beat not read', cost: () => 6, refresh: 20, rests: 0, end: [0], maxChanges: 0 },
  { name: 'a little slow: on time from Medium', cost: fill(6, 16), end: [2], maxChanges: 14 },
  { name: 'the same on a 50 Hz screen', cost: fill(6, 16), refresh: 20, end: [0, 1], maxChanges: 14 },
  // every step from High to Low shows 30 a second and Lowest is no steadier, so High is the best picture at that pace
  { name: 'slow phone: 30 a second from High down', cost: fill(8, 30), end: [1], maxChanges: 16, due: [32, 35], late: null },
  { name: 'every other frame heavy (the scene tick)', cost: (l, _t, n) => (n % 2 ? fill(6, 22)(l, 0, 0) : 7), end: [3], maxChanges: 14 },
  { name: 'low-power mode: 30 a second, beat read', cost: () => 6, refresh: 1000 / 30, end: [0], maxChanges: 0, due: [32, 35] },
  { name: 'low-power mode, beat not read', cost: () => 6, refresh: 1000 / 30, rests: 0, end: [0], maxChanges: 5, due: [32, 35] },
  { name: 'script-bound: 45 ms at every step', cost: () => 45, end: [0], maxChanges: 5, due: [45, 52], late: null },
  { name: '30 a second, and Full takes two beats', cost: l => [50, 40, 28, 24, 20][l], refresh: 1000 / 30, end: [2], maxChanges: 14, due: [32, 35] },
  { name: 'software rendering: seconds a frame', cost: fill(300, 2000), seconds: 240, end: [4], maxChanges: 3, late: null },
  { name: 'heavy for 30 s, then light again', cost: heavy30, seconds: 150, end: [0], maxChanges: 14 },
  { name: 'the same, and the view changes at 35 s', cost: heavy30, seconds: 90, end: [0], maxChanges: 14, at: [35, (g, t) => g.scene(t)] },
  { name: 'card behind: fast', cost: () => 6, piped: true, end: [0], maxChanges: 0 },
  // Medium takes a refresh on average, and the card evens that out where a plain device cannot
  { name: 'card behind: slow, view moving', cost: fill(4, 22), piped: true, end: [2, 3], maxChanges: 14 },
  { name: 'card behind: 48 ms a frame, view at rest', cost: fill(8, 40), piped: true, moving: () => false, end: [2, 3], maxChanges: 14 },
  { name: 'card behind: fits the tick, view at rest', cost: fill(4, 22), piped: true, moving: () => false, end: [0], maxChanges: 0 },
  // at rest the full picture fits between scene ticks, in motion Medium does: three changes each turn, none of them late
  { name: 'card behind: rests and moves by turns', cost: fill(4, 22), piped: true, moving: turns, seconds: 240, end: [0, 1, 2], maxChanges: 48, late: 0.05 },
  // a plain device has no room at rest either: a tick frame that misses its refresh holds up the next
  { name: 'the same on a plain device', cost: fill(4, 22), moving: turns, seconds: 240, end: [3], maxChanges: 30, late: 0.08 },
  { name: '120 Hz, card behind: slow, view moving', cost: fill(6, 26), piped: true, refresh: 1000 / 120, end: [3], maxChanges: 14, due: [16, 17.5] },
  { name: '120 Hz, card behind: at rest', cost: fill(6, 26), piped: true, refresh: 1000 / 120, moving: () => false, end: [0], maxChanges: 0, due: [16, 17.5] },
  // the celebration on a telephone (slow): 30 frames a second will do, so the picture keeps its sharpness; without it this one ends at Low
  { name: 'a slow turn: 30 a second will do', cost: fill(6, 24), piped: true, end: [0], maxChanges: 2, late: null, setup: g => { g.slow = 1000 / 30; } },
  { name: 'a slow turn, on a device too slow for that', cost: fill(12, 75), piped: true, end: [3, 4], maxChanges: 14, late: null, setup: g => { g.slow = 1000 / 30; } },
  // a phone (PHONE): a quicker picture is worth a little sharpness, not a blur
  { phone: true, name: 'phone: fast', cost: () => 9, piped: true, end: [0], maxChanges: 0 },
  { phone: true, name: 'phone: 60 a second from High', cost: pfill(5, 19), piped: true, end: [1, 2], maxChanges: 14, late: 0.25 },
  { phone: true, name: 'phone: 60 only from Low, so 30, sharp', cost: pfill(8, 22), end: [0, 1, 2], maxChanges: 14, late: null },
  { phone: true, name: 'phone: drawings set the pace, 28 ms', cost: () => 28, end: [0], maxChanges: 5, late: null, due: [31, 35] },
  { phone: true, name: 'phone: 30 a second only from Low', cost: pfill(12, 48), end: [3], maxChanges: 14, late: null },
  { phone: true, name: 'phone: too slow for any step', cost: pfill(60, 60), end: [3, 4], maxChanges: 14, late: null },
  { phone: true, name: 'phone: saving power, 30 a second', cost: () => 9, refresh: 1000 / 30, end: [0], maxChanges: 0, due: [32, 35] },
  { phone: true, name: 'phone: heavy for 30 s, then light', cost: (l, t) => (t > 5000 && t < 35000 ? pfill(14, 50)(l, 0, 0) : 8), seconds: 150, end: [0], maxChanges: 14 },
  // a tour: a new place every 9 s. All alike, and none to be had at the step above; and one dear place, then light ones
  { phone: true, name: 'phone: a tour, High at every stop', cost: pfill(3, 22), piped: true, seconds: 120, places: 9, end: [1, 2], maxChanges: 20, late: 0.25 },
  { phone: true, name: 'phone: a tour, dear stops then light ones', cost: (l, t) => (t < 27000 ? pfill(3, 26)(l, 0, 0) : 8), piped: true, seconds: 90, places: 9, end: [0], maxChanges: 14 },
  { name: 'held at Low from the link', cost: () => 6, end: [3], maxChanges: 1, setup: g => g.fix(3, 0) },
  { name: 'not choosing (an automated browser)', cost: fill(8, 30), end: [0], maxChanges: 0, late: null, setup: g => { g.auto = false; } },
];
let bad = 0;
for (const c of cases) {
  const r = run(c), lateMax = c.late === undefined ? 0.15 : c.late;
  const ok = c.end.includes(r.g.level) && r.changes.length <= c.maxChanges && r.share >= 0.85 && (lateMax === null || r.late <= lateMax) && (!c.due || (r.g.due >= c.due[0] && r.g.due <= c.due[1]));
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${c.name.padEnd(42)} ends ${(c.phone ? PHONE : LEVELS)[r.g.level].name.padEnd(6)} changes ${String(r.changes.length).padStart(2)}  settled ${(r.share * 100).toFixed(0).padStart(3)}%  late ${(r.late * 100).toFixed(0).padStart(3)}%  due ${r.g.due.toFixed(1)} ms  ${r.g.stats.fps.toFixed(0)} fps`);
  if (process.env.V) console.log('     ', r.changes.map(([t, l]) => `${t}s→${l}`).join(' '));
}
assert.equal(bad, 0, `${bad} case(s) failed`);
console.log('all cases hold');
