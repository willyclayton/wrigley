/** The same hash as geom.ts, kept here so this file has no imports (node can run it for checks). */
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------------------------------------
// The featured game, play by play, from Retrosheet's event files (scripts/build-plays.mjs writes public/data/plays/<year>.json).
// The information used here was obtained free of charge from and is copyrighted by Retrosheet (www.retrosheet.org).
//
// The game is turned into a timeline on the game clock (seconds from the first pitch). Every pitch, batted ball, throw and
// runner is laid out in it: what Retrosheet records is kept (the batter, the result, the fielders who handled the ball, where
// it went when the scorer noted it, every runner's advance or out, and from 1988 or so the pitches), and what it does not
// record is filled in plainly: the pitches before about 1988 (only the count, or nothing, is known), the ball's exact path,
// the fielders' and runners' speeds. The idle time between pitches and between innings is stretched so the game lasts as long
// as it did (Retrosheet's time of game).
//
// `frame(t)` gives every figure's place and pose and the ball at time t. Field feet: home plate at the origin, +u along the
// first-base line, +v along the third-base line.
// ---------------------------------------------------------------------------------------------

export type P2 = [number, number];
type Rec = (string | number)[];
export interface PlaysFile { id: string; source: string; file: string; hands: Record<string, string>; rec: Rec[] }

/** Home, first, second, third, and home again. */
export const BASES: P2[] = [[0, 0], [90, 0], [90, 90], [0, 90], [0, 0]];
/** Where each fielder stands, by scoring number. */
export const SPOTS: Record<number, P2> = { 1: [42.3, 42.3], 2: [-3.3, -3.3], 3: [84, 19], 4: [116, 72], 5: [19, 84], 6: [68, 119], 7: [98, 258], 8: [222, 222], 9: [258, 98] };
const POS = ['', 'pitcher', 'catcher', 'first baseman', 'second baseman', 'third baseman', 'shortstop', 'left fielder', 'center fielder', 'right fielder'];
const FIELD: Record<string, string> = { 1: 'the mound', 2: 'the catcher', 3: 'first', 4: 'second', 5: 'third', 6: 'short', 7: 'left', 78: 'left-center', 8: 'center', 89: 'right-center', 9: 'right' };

export interface ActorState { id: string; team: 0 | 1; pose: string; u: number; v: number; face: number; lefty: boolean; y?: number; pos?: number }
export interface Hud { inning: number; half: 0 | 1; outs: number; balls: number; strikes: number; score: [number, number]; bases: (string | null)[]; batter: string; pitcher: string; text: string; reconstructed: boolean; phase: 'pre' | 'game' | 'post';
  /** In the highlights: which play of how many (set by the engine). */
  reel?: { i: number; n: number } }
/** One of the game's biggest plays: game seconds `g0` to `g1`, starting `r0` seconds into the highlights. `swing`: how far it
 *  moved the home side's chance of winning (0-1). */
export interface Clip { g0: number; g1: number; r0: number; text: string; swing: number }
/** `rel`: seconds since the current pitch left the hand (NaN between pitches), for the plate umpire and the crowd. */
export interface Frame { actors: ActorState[]; ball: [number, number, number] | null; hud: Hud; cheer: number; line: [number[], number[]]; rel: number }

const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const len = (a: P2) => Math.hypot(a[0], a[1]);
const dist = (a: P2, b: P2) => len(sub(a, b));
const lerp = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const polar = (deg: number, d: number): P2 => [Math.cos((deg * Math.PI) / 180) * d, Math.sin((deg * Math.PI) / 180) * d];
const angOf = (p: P2) => (Math.atan2(p[1], p[0]) * 180) / Math.PI;
/** rotation.y that turns a figure (facing +z) to face field direction d. */
export const faceDir = (d: P2) => Math.atan2(d[0], -d[1]);
const faceTo = (from: P2, to: P2) => faceDir(sub(to, from));
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// ---- parsing ------------------------------------------------------------------------------------

type Traj = 'G' | 'L' | 'F' | 'P';
interface Move { from: number; to: number; out: boolean; by: number[] }
interface Ev {
  raw: string; kind: string; pa: boolean; fielders: number[]; traj: Traj | null; bunt: boolean; loc: string;
  moves: Move[]; sf: boolean; sh: boolean; foul: boolean; errBy?: number;
  /** Retrosheet's "99": the out happened but how was not recorded. */
  unknown?: boolean;
}
const baseNo = (c: string) => (c === 'B' ? 0 : c === 'H' ? 4 : +c);
const LOC_ANG: Record<string, number> = { 1: 45, 13: 30, 15: 60, 2: 45, 23: 15, 25: 75, 3: 9, 34: 22, 4: 31, 46: 45, 6: 59, 56: 69, 5: 81, 7: 72, 78: 58, 8: 45, 89: 32, 9: 18, 36: 30, 14: 38, 16: 52 };

/** One Retrosheet event against the runners on base: what kind of play, who handled the ball, and where everyone went. */
export function parseEvent(raw0: string, onBase: boolean[]): Ev {
  const raw = raw0.replace(/[#!?]/g, '');   // the scorer's marks of doubt and emphasis
  const dot = raw.indexOf('.'), head = dot >= 0 ? raw.slice(0, dot) : raw, adv = dot >= 0 ? raw.slice(dot + 1) : '';
  const parts = head.split('/'), main = parts[0], mods = parts.slice(1);
  const ev: Ev = { raw, kind: 'other', pa: false, fielders: [], traj: null, bunt: false, loc: '', moves: [], sf: false, sh: false, foul: false };
  for (const m of mods) {
    const t = /^(BG|BP|BL|G|L|F|P)(\d*)([A-Z]*)$/.exec(m);
    if (t && !['GDP', 'DP', 'TP', 'FO', 'SF', 'SH', 'FL', 'BINT', 'BOOT', 'INT', 'GTP', 'LDP', 'LTP', 'FDP', 'BGDP', 'BPDP'].includes(m)) {
      ev.traj = (t[1].length === 2 ? t[1][1] : t[1]) as Traj; ev.bunt = t[1].startsWith('B'); if (t[2]) ev.loc = t[2] + t[3];
      if (t[3].includes('F') && !t[3].includes('D')) ev.foul = /F$/.test(t[3]);
    } else if (m === 'SF') ev.sf = true; else if (m === 'SH') ev.sh = true;
    else if (/^B$/.test(m)) ev.bunt = true;
    else if (/^(G|L|F|P|B[GP]?)?DP$|TP$/.test(m) && !ev.traj) ev.traj = m.startsWith('L') ? 'L' : m.startsWith('F') ? 'F' : m.startsWith('P') ? 'P' : 'G';
    else if (/^\d+[A-Z]*$/.test(m) && !ev.loc) ev.loc = m;
  }
  // where everyone stands to begin with: runners stay, the batter's fate decided below
  const dest = new Map<number, Move>();
  for (let r = 1; r <= 3; r++) if (onBase[r]) dest.set(r, { from: r, to: r, out: false, by: [] });
  const bat = (to: number, out = false, by: number[] = []) => dest.set(0, { from: 0, to, out, by });
  const outRunner = (r: number, at: number, by: number[]) => dest.set(r, { from: r, to: at, out: true, by });
  /** "64(1)3": fielders in order; a runner in brackets is put out by the fielder before; trailing fielders put out the batter. */
  const fielding = (s: string, air: boolean) => {
    const seq: number[] = []; let i = 0, tail: number[] = [], batterOut = false;
    while (i < s.length) {
      const c = s[i];
      if (/\d/.test(c)) { seq.push(+c); tail.push(+c); i++; continue; }
      if (c === '(') { const j = s.indexOf(')', i); const r = s.slice(i + 1, j); i = j + 1;
        if (r === 'B') { bat(air ? 0 : 1, true, tail.slice()); batterOut = true; }
        else if (/^[123]$/.test(r)) { const rn = +r; outRunner(rn, air ? rn : rn + 1, tail.slice()); }
        tail = []; continue; }
      i++;
    }
    ev.fielders = seq;
    if (tail.length && !batterOut) bat(air ? 0 : 1, true, tail);
    else if (!batterOut) bat(1);   // a force out with the batter safe at first
  };
  let m: RegExpExecArray | null;
  const sb = (s: string) => { for (const x of s.split(';')) { const q = /^SB([23H])/.exec(x); if (q) { const to = baseNo(q[1]); dest.set(to - 1, { from: to - 1, to, out: false, by: [] }); } } };
  const cs = (b: string, f: string, pickoff = false) => { const to = baseNo(b), r = to - 1, err = f.includes('E'); const by = (f.match(/\d/g) ?? []).map(Number);
    dest.set(r, err ? { from: r, to, out: false, by } : { from: r, to, out: true, by }); if (pickoff) ev.fielders = by; else ev.fielders = by; };
  const extra = (x: string) => { // the part after a '+' on a strikeout or walk
    if (/^SB/.test(x)) sb(x); else if ((m = /^CS([23H])\(([^)]*)\)/.exec(x))) cs(m[1], m[2]); else if ((m = /^POCS([23H])\(([^)]*)\)/.exec(x))) cs(m[1], m[2], true);
    else if ((m = /^PO([123])\(([^)]*)\)/.exec(x))) { if (!m[2].includes('E')) outRunner(+m[1], +m[1], (m[2].match(/\d/g) ?? []).map(Number)); }
  };
  if (/^(WP|PB|BK|DI|OA|NP)$/.test(main)) ev.kind = main;
  else if ((m = /^K(\d*)(?:\+(.*))?$/.exec(main))) { ev.kind = 'K'; ev.pa = true; bat(0, true, m[1] ? m[1].split('').map(Number) : [2]); if (m[2]) extra(m[2]); }
  else if ((m = /^(IW|I|W)(?:\+(.*))?$/.exec(main))) { ev.kind = m[1] === 'W' ? 'W' : 'IW'; ev.pa = true; bat(1); if (m[2]) extra(m[2]); }
  else if (main === 'HP') { ev.kind = 'HP'; ev.pa = true; bat(1); }
  else if (/^SB/.test(main)) { ev.kind = 'SB'; sb(main); }
  else if ((m = /^POCS([23H])\(([^)]*)\)/.exec(main))) { ev.kind = 'POCS'; cs(m[1], m[2], true); }
  else if ((m = /^CS([23H])\(([^)]*)\)/.exec(main))) { ev.kind = 'CS'; cs(m[1], m[2]); }
  else if ((m = /^PO([123])\(([^)]*)\)/.exec(main))) { ev.kind = 'PO'; const by = (m[2].match(/\d/g) ?? []).map(Number); ev.fielders = by; if (!m[2].includes('E')) outRunner(+m[1], +m[1], by); }
  else if ((m = /^(DGR|HR|H|S|D|T)(\d*)$/.exec(main))) {
    ev.kind = m[1] === 'H' ? 'HR' : m[1] === 'DGR' ? 'D' : m[1]; ev.pa = true; ev.fielders = m[2] ? m[2].split('').map(Number) : [];
    bat({ S: 1, D: 2, T: 3, HR: 4 }[ev.kind]!);
  }
  else if ((m = /^(\d*)E(\d)$/.exec(main))) { ev.kind = 'E'; ev.pa = true; ev.fielders = [...m[1].split('').map(Number), +m[2]]; ev.errBy = +m[2]; bat(1); }
  else if ((m = /^FC(\d*)$/.exec(main))) { ev.kind = 'FC'; ev.pa = true; ev.fielders = m[1] ? m[1].split('').map(Number) : []; bat(1); }
  else if (/^FLE/.test(main)) { ev.kind = 'FLE'; ev.foul = true; }
  else if (main === 'C' || /^C\/?E?\d?$/.test(main)) { ev.kind = 'C'; ev.pa = true; bat(1); }
  else if (/^\d/.test(main)) {
    // a fielded out: in the air (caught) or on the ground. With no trajectory written down, guess from who made it
    const f0 = +main[0], solo = /^\d$/.test(main), noRunnerOut = !main.includes('(');
    if (!ev.traj) ev.traj = solo ? (f0 >= 7 ? 'F' : f0 === 1 || f0 === 3 ? 'G' : 'P') : 'G';
    const air = ev.traj !== 'G' && !ev.bunt; ev.kind = 'out'; ev.pa = true;
    fielding(main, air && noRunnerOut ? true : air);
  }
  // advances written out override all of the above
  if (adv) for (const a of adv.split(';')) {
    const q = /^([B123])([-X])([123H])(.*)$/.exec(a.trim()); if (!q) continue;
    const from = baseNo(q[1]), to = baseNo(q[3]), notes = q[4], err = /\(\d*E/.test(notes);
    const by = ((/\(([\d/]+)/.exec(notes)?.[1] ?? '').match(/\d/g) ?? []).map(Number);
    dest.set(from, { from, to, out: q[2] === 'X' && !err, by });
  }
  // nobody shares a base: a runner not written down is pushed on by the one behind (a walk with the bases full, for example)
  const live = [...dest.values()].filter(x => !x.out && x.to < 4).sort((a, b) => b.from - a.from);
  for (let i = 0; i < live.length; i++) for (let j = 0; j < i; j++) if (live[j].to <= live[i].to && live[j].from > live[i].from) live[j].to = Math.min(4, live[i].to + 1);
  ev.moves = [...dest.values()].sort((a, b) => b.from - a.from);
  return ev;
}

// ---- the biggest plays -------------------------------------------------------------------------
/** Runs a side can expect from a base-out state to the end of its half inning, by bases (first, second, third as bits) and outs:
 *  the usual modern table (about 2010-15). It only ranks plays, so one table serves every era. */
const RUNS_AHEAD = [[0.48, 0.25, 0.10], [0.85, 0.51, 0.22], [1.10, 0.66, 0.32], [1.44, 0.88, 0.43], [1.35, 0.95, 0.35], [1.78, 1.13, 0.48], [1.96, 1.36, 0.57], [2.29, 1.54, 0.75]];
/** The standard normal distribution function (Abramowitz and Stegun 26.2.17). */
function phi(x: number): number {
  const k = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2);
  const p = d * k * (0.3193815 + k * (-0.3565638 + k * (1.781478 + k * (-1.821256 + k * 1.330274))));
  return x >= 0 ? 1 - p : p;
}
/** The home side's chance of winning from a moment of the game: the runs still to come taken as a normal spread (0.48 a
 *  half inning, variance 0.95, and the table above for the half being played), a tie counting half as it goes to extra
 *  innings. A rough model, the usual way of weighing plays ("win probability added"); it is used only to rank them. */
function winHome(inning: number, half: 0 | 1, s: State): number {
  if (s.outs >= 3) { if (half === 0) { half = 1; } else { inning++; half = 0; } s = { bases: [null, null, null, null], outs: 0, score: s.score }; }
  const diff = s.score[1] - s.score[0], last = Math.max(9, inning);
  if (inning >= 9 && half === 1 && diff > 0) return 1; // home ahead in the ninth or later: over (or not needed)
  const bits = (s.bases[1] ? 1 : 0) | (s.bases[2] ? 2 : 0) | (s.bases[3] ? 4 : 0), now = RUNS_AHEAD[bits][s.outs];
  const visLeft = last - inning, homeLeft = last - inning + (half === 0 ? 1 : 0);
  const mu = diff + 0.48 * (homeLeft - visLeft) + (half === 1 ? now : -now), sd = Math.sqrt(0.95 * (homeLeft + visLeft) + 2 * now + 0.02);
  return 0.5 * (phi((mu + 0.5) / sd) + phi((mu - 0.5) / sd));
}

// ---- the game ----------------------------------------------------------------------------------

interface Pitch { c: string; t: number; pickoff?: number }
interface State { bases: (string | null)[]; outs: number; score: [number, number] }
/** A scripted stretch of one figure's movement, in game seconds. */
interface Seg { t0: number; t1: number; a: P2; b: P2; mode: 'run' | 'jog' | 'stand' | 'walk'; pose?: string; face?: number }
interface BallSeg { t0: number; t1: number; a: [number, number, number]; b: [number, number, number]; apex: number; ground?: boolean; hide?: boolean; bounce?: number }
/** A ball in play, or runners going on a pitch: every figure's track and the ball's. `tKnown`: when a fan would know how it came out. */
interface Play { t0: number; t1: number; tKnown: number; actors: Map<string, Seg[]>; ball: BallSeg[]; exits: Set<string>; cheer: [number, number][] }
/** One Retrosheet record: what happened on a pitch (or a throw to a base), with the bases, outs and score either side of it. */
interface Event { ev: Ev; k: number; before: State; after: State; text: string; play?: Play; tKnown: number; tSettled: number }
interface PA { inning: number; half: 0 | 1; batter: string; pitches: Pitch[]; events: Event[]; recon: boolean; t0: number; t1: number; before: State; after: State }

const BASE_NAME = ['home', 'first', 'second', 'third', 'home'];
const RUN = ['runA', 'runB', 'runC', 'runD'];
/** The walking figure for a point `d` feet along the way: a step every 2.6 ft. */
const stroll = (d: P2) => (Math.floor(len(d) / 2.6) % 2 ? 'walkB' : 'walkA');
const EMPTY = (): State => ({ bases: [null, null, null, null], outs: 0, score: [0, 0] });

export class Game {
  readonly year: number;
  readonly names = new Map<string, string>();
  readonly hands: Record<string, string>;
  readonly pas: PA[] = [];
  /** Seconds from the first plate appearance to the last play, and a little after. */
  readonly length: number;
  /** Most pitches made up (before about 1988 Retrosheet has the result of each turn at bat, not its pitches). */
  readonly reconstructed: boolean;
  /** Advances from an empty base and the like: kept for checks, never shown. */
  readonly warnings: string[] = [];
  private team = new Map<string, 0 | 1>();
  private defense: Map<number, string>[] = [new Map(), new Map()];
  /** Changes in the field over time: [time, team, position, player]. */
  private defLog: [number, 0 | 1, number, string][] = [];
  private breaks: { t0: number; t1: number; field: 0 | 1 }[] = [];
  private end = 0;

  constructor(file: PlaysFile, year: number, minutes: number | null, dug?: { home: P2; vis: P2 }) {
    this.year = year; this.hands = file.hands ?? {}; if (dug) this.dug = dug;
    const recs = file.rec;
    for (const r of recs) if (r[0] === 's' || r[0] === 'u') { this.names.set(r[1] as string, r[2] as string); this.team.set(r[1] as string, r[3] as 0 | 1); }
    for (const r of recs) if (r[0] === 's' && +r[5] >= 1 && +r[5] <= 9) this.defense[r[3] as 0 | 1].set(+r[5], r[1] as string);
    const timeOfGame = +(recs.find(r => r[0] === 'i' && r[1] === 'timeofgame')?.[2] ?? 0) || minutes || (year < 1930 ? 105 : year < 1960 ? 140 : year < 2000 ? 165 : 180);
    // group the records into turns at bat
    let state = EMPTY(), lastHalf = -1;
    let cur: { inning: number; half: 0 | 1; batter: string; recs: Rec[] } | null = null;
    const pending: Rec[] = [], placed: [string, number][] = [], subsBefore = new Map<number, Rec[]>();
    const flush = () => {
      if (!cur) return;
      const pa = this.makePA(cur.inning, cur.half, cur.batter, cur.recs, state);
      if (pa) { state = pa.after; this.pas.push(pa); }
      cur = null;
    };
    recs.forEach((r, i) => {
      if (r[0] === 'u') { pending.push(r); return; }
      if (r[0] === 'r') { placed.push([r[1] as string, +r[2]]); return; }
      if (r[0] !== 'p') return;
      const inning = r[1] as number, half = r[2] as 0 | 1, batter = r[3] as string, ev = String(r[6]).replace(/[#!?]/g, '');
      if (ev === 'NP') return;   // a substitution: the 'u' records before it say who
      if (half !== lastHalf) { flush(); if (lastHalf !== -1) state = { ...EMPTY(), score: state.score }; lastHalf = half; }
      if (placed.length) { flush(); const b = state.bases.slice(); for (const [id, at] of placed.splice(0)) b[at] = id; state = { ...state, bases: b }; }
      if (cur && cur.batter !== batter) flush();
      if (pending.length) { const k = this.pas.length + (cur ? 1 : 0); subsBefore.set(k, [...(subsBefore.get(k) ?? []), ...pending.splice(0)]); }
      if (!cur) cur = { inning, half, batter, recs: [] };
      cur.recs.push(r);
      if (parseEvent(ev, [false, true, true, true]).pa || i === recs.length - 1) flush();
    });
    flush();
    this.reconstructed = this.pas.filter(p => p.recon).length > this.pas.length / 2;
    this.length = this.schedule(timeOfGame * 60, subsBefore);
  }

  private makePA(inning: number, half: 0 | 1, batter: string, recs: Rec[], st: State): PA | null {
    const pitches: Pitch[] = [], events: Event[] = []; let state = st, prevLen = 0, recon = false;
    const h = (k: number) => hash(inning * 31.7 + half * 7.3 + k * 3.31 + this.pas.length * 1.13 + batter.charCodeAt(0) * 0.07);
    for (const r of recs) {
      const pstr = String(r[5] ?? ''), cnt = String(r[4] ?? '??');
      // "99": an out whose play was not written down (390 of them, in 14 games of the 1910s-20s). Drawn as a common out, a
      // ground ball to an infielder or a fly to the outfield, picked per play (an assumption), and the caption says so.
      const unknown = /^99(?=$|[./])/.test(String(r[6])), raw = unknown ? String(r[6]).replace(/^99/, ['63', '43', '53', '8', '7', '9', '6/P', '31'][Math.floor(h(41 + events.length) * 8)]) : String(r[6]);
      const ev = parseEvent(raw, [false, !!state.bases[1], !!state.bases[2], !!state.bases[3]]); ev.unknown = unknown;
      let seq = pstr.slice(prevLen); prevLen = pstr.length;
      if (!pstr) {
        // pitches not recorded: make up a sequence that ends in this event and agrees with the count where the count is known
        recon = true;
        const sofar = countOf(pitches.map(p => p.c));
        if (ev.pa) {
          const known = /^\d\d$/.test(cnt), b = known ? +cnt[0] : Math.floor(h(1) * 3.2), s = known ? +cnt[1] : Math.floor(h(2) * 2.6);
          const nb = Math.max(0, (ev.kind === 'W' ? 3 : Math.min(3, b)) - sofar[0]), ns = Math.max(0, (ev.kind === 'K' ? 2 : Math.min(2, s)) - sofar[1]);
          const body: string[] = [];
          for (let k = 0; k < nb; k++) body.push('B');
          for (let k = 0; k < ns; k++) body.push(h(10 + k) < 0.45 ? 'C' : h(10 + k) < 0.75 ? 'F' : 'S');
          for (let k = body.length - 1; k > 0; k--) { const j = Math.floor(h(20 + k) * (k + 1)); [body[k], body[j]] = [body[j], body[k]]; }
          if (sofar[1] + ns === 2 && h(30) < 0.35) body.push('F');   // a foul with two strikes
          body.push(ev.kind === 'K' ? (h(31) < 0.5 ? 'S' : 'C') : ev.kind === 'W' ? 'B' : ev.kind === 'HP' ? 'H' : ev.kind === 'C' ? 'N' : 'X');
          seq = ev.kind === 'IW' ? 'IIII'.slice(sofar[0]) : body.join('');
        } else seq = ev.kind === 'PO' || ev.kind === 'POCS' ? String(ev.moves.find(m => m.from > 0 && (m.out || m.to !== m.from))?.from ?? 1) : ev.kind === 'BK' ? 'N' : h(40) < 0.5 ? 'B' : 'C';
      }
      // the pitches of this record: the event happens on the last one (a pickoff on a throw to a base)
      const chars = seq.split('').filter(c => /[BCSFTLMXHIPKUVQROYN123]/.test(c));
      for (const c of chars) pitches.push(/[123]/.test(c) ? { c: 'p', t: 0, pickoff: +c } : { c, t: 0 });
      if (!chars.length) pitches.push({ c: 'N', t: 0 });
      if (ev.kind === 'FLE') continue;   // an error on a foul fly: the pitch counts, nothing else changes
      const before = state; state = this.apply(state, ev, batter, half);
      events.push({ ev, k: pitches.length - 1, before, after: state, text: this.describe(ev, batter, before), tKnown: 0, tSettled: 0 });
    }
    if (!events.length) return null;
    return { inning, half, batter, pitches, events, recon, t0: 0, t1: 0, before: st, after: state };
  }

  private apply(st: State, ev: Ev, batter: string, half: 0 | 1): State {
    const bases = st.bases, next: (string | null)[] = [null, null, null, null]; let outs = st.outs; const score: [number, number] = [st.score[0], st.score[1]];
    const moved = new Set<number>();
    for (const m of ev.moves) {
      moved.add(m.from); const id = m.from === 0 ? batter : bases[m.from];
      if (!id) this.warnings.push(`${ev.raw}: nobody on ${m.from}`);
      if (m.out) { outs++; continue; }
      if (m.to >= 4) { score[half]++; continue; }
      if (id && m.to >= 1) next[m.to] = id;
    }
    for (let r = 1; r <= 3; r++) if (bases[r] && !moved.has(r) && !next[r]) next[r] = bases[r];
    return { bases: next, outs, score };
  }

  private describe(ev: Ev, batter: string, st: State): string {
    const n = this.short(batter), f = ev.fielders, where = this.whereTo(ev), runs = ev.moves.filter(m => m.to === 4 && !m.out).length;
    const scored = runs ? ` ${runs === 1 ? 'A run scores' : `${runs} runs score`}.` : '';
    const runner = (from: number) => this.short(st.bases[from] ?? '') || 'The runner';
    const ups = ev.moves.filter(m => m.from > 0 && !m.out && m.to > m.from && m.to < 4).map(m => `${runner(m.from)} to ${BASE_NAME[m.to]}`);
    const moveUp = scored || (ups.length ? ` ${ups.join(', ')}.` : '');
    const chain = f.join('-');
    if (ev.unknown) return `${n} is out (the play was not recorded).${moveUp}`;
    switch (ev.kind) {
      case 'K': return `${n} strikes out.`;
      case 'W': return `${n} walks.${scored}`;
      case 'IW': return `${n} is walked intentionally.`;
      case 'HP': return `${n} is hit by a pitch.${scored}`;
      case 'S': return `${n} singles${where}.${scored}`;
      case 'D': return `${n} doubles${where}.${scored}`;
      case 'T': return `${n} triples${where}.${scored}`;
      case 'HR': return runs >= 4 ? `${n} hits a grand slam${where}!` : `${n} homers${where}${runs > 1 ? `, ${runs} runs score` : ''}.`;
      case 'E': return `${n} reaches on an error by the ${POS[ev.errBy ?? f[0]] ?? 'fielder'}.${scored}`;
      case 'FC': return `${n} reaches on a fielder's choice.${scored}`;
      case 'C': return `${n} reaches on catcher's interference.`;
      case 'SB': return ev.moves.filter(m => m.from > 0 && m.to > m.from && !m.out).map(m => `${runner(m.from)} steals ${BASE_NAME[m.to]}.`).join(' ');
      case 'CS': case 'POCS': { const m = ev.moves.find(x => x.from > 0 && x.to > x.from); return !m ? '' : m.out ? `${runner(m.from)} is caught stealing ${BASE_NAME[m.to]}.` : `${runner(m.from)} takes ${BASE_NAME[m.to]} on an error.`; }
      case 'PO': { const m = ev.moves.find(x => x.out); return m ? `${runner(m.from)} is picked off ${BASE_NAME[m.from]}.` : 'A throw over to hold the runner.'; }
      case 'WP': return `Wild pitch.${moveUp}`;
      case 'PB': return `Passed ball.${moveUp}`;
      case 'BK': return `Balk.${moveUp}`;
      case 'DI': return `Defensive indifference.${moveUp}`;
      case 'OA': return `The runner moves up.${moveUp}`;
      case 'out': {
        const outs = ev.moves.filter(m => m.out).length;
        if (outs >= 3) return `${n} hits into a triple play, ${chain}!`;
        if (outs === 2) return `${n} hits into a double play, ${chain}.${scored}`;
        if (ev.sf) return `${n} hits a sacrifice fly to ${FIELD[f[0]] ?? 'the outfield'}.${scored}`;
        if (ev.sh) return `${n} sacrifices, ${chain}.${moveUp}`;
        if (ev.traj === 'G' || ev.bunt) return `${n} grounds out, ${f.length > 1 ? chain : `${FIELD[f[0]] ?? ''} unassisted`}.${moveUp}`;
        const verb = ev.traj === 'L' ? 'lines' : ev.traj === 'P' ? 'pops' : 'flies';
        return `${n} ${verb} out to ${FIELD[f[0]] ?? 'the field'}${ev.foul ? ' in foul ground' : ''}.${moveUp}`;
      }
      default: return '';
    }
  }
  private whereTo(ev: Ev): string {
    const d = ev.loc ? ev.loc.replace(/[A-Z]/g, '') : ev.fielders[0] ? String(ev.fielders[0]) : '';
    const k = d.length > 2 ? d.slice(0, 2) : d; return FIELD[k] ? ` to ${FIELD[k]}` : '';
  }
  /** A player's surname as the box score gives it. */
  short(id: string) { const n = this.names.get(id) ?? ''; const p = n.split(' '); return p.length > 1 ? p.slice(1).join(' ') : n; }
  side(id: string): 0 | 1 { return this.team.get(id) ?? 0; }
  /** Bats left against this pitcher (a switch hitter bats from the side away from the pitcher's arm). */
  batsLeft(id: string, pitcher: string) { const b = this.hands[id]?.[0] ?? 'R'; return b === 'B' ? !this.throwsLeft(pitcher) : b === 'L'; }
  throwsLeft(id: string) { return this.hands[id]?.[1] === 'L'; }
  /** Who plays `pos` for `team` at time t. */
  fielder(team: 0 | 1, pos: number, t: number): string {
    let id = this.defense[team].get(pos) ?? `${team}-${pos}`;
    for (const [tt, tm, p, who] of this.defLog) if (tt <= t && tm === team && p === pos) id = who;
    return id;
  }
  /** The first pitch's time on the game clock; the last turn at bat's last pitch. */
  get firstPitch() { return this.pas[0]?.pitches[0]?.t ?? 0; }
  get lastPitch() { const p = this.pas[this.pas.length - 1]; return p?.pitches[p.pitches.length - 1]?.t ?? 0; }
  get lastTurn() { return this.pas[this.pas.length - 1]?.t0 ?? 0; }

  /** The game's biggest plays, in the order they happened, as one loop of clips: the plays that moved the home side's chance
   *  of winning most (winHome), home runs and runs scoring a little ahead, walks and plays whose details were not recorded
   *  behind (nothing much to watch, or nothing real), and the last play always. Five to eight: past five, only plays that
   *  mattered (a swing of 8 points or more). Each clip runs from the windup of its pitch (5.5 s before the ball leaves the
   *  hand) until the runners and fielders have finished, and a second and a half more. */
  get reel(): { clips: Clip[]; length: number } {
    if (this._reel) return this._reel;
    const cand: { c: Clip; score: number }[] = [], lastPa = this.pas[this.pas.length - 1], lastEv = lastPa?.events[lastPa.events.length - 1];
    const won = (lastEv?.after.score[1] ?? 0) > (lastEv?.after.score[0] ?? 0) ? 1 : 0;
    for (const pa of this.pas) for (const e of pa.events) {
      const p = pa.pitches[e.k]; if (!p) continue;
      const before = winHome(pa.inning, pa.half, e.before), after = e === lastEv ? won : winHome(pa.inning, pa.half, e.after);
      const swing = Math.abs(after - before), runs = e.after.score[0] + e.after.score[1] - e.before.score[0] - e.before.score[1];
      const dull = ['W', 'IW', 'HP', 'C'].includes(e.ev.kind) ? 0.5 : e.ev.unknown ? 0.3 : 1;
      const score = swing * dull + (e.ev.kind === 'HR' ? 0.08 : 0) + 0.03 * runs + (e === lastEv ? 1 : 0);
      const g0 = p.t - 5.5, g1 = Math.min(g0 + 32, (e.play ? e.play.t1 : e.tSettled + 2.5) + 1.5);
      cand.push({ c: { g0, g1, r0: 0, text: e.text, swing }, score });
    }
    const pick = cand.sort((a, b) => b.score - a.score).filter((x, i) => i < 8 && (i < 5 || x.score >= 0.08)).map(x => x.c).sort((a, b) => a.g0 - b.g0);
    const clips: Clip[] = []; let r = 0;
    for (const c of pick) { // two picks in one turn at bat that overlap become one clip
      const prev = clips[clips.length - 1];
      if (prev && c.g0 < prev.g1) { r += Math.max(0, c.g1 - prev.g1); prev.g1 = Math.max(prev.g1, c.g1); prev.swing = Math.max(prev.swing, c.swing); continue; }
      clips.push({ ...c, r0: r }); r += c.g1 - c.g0;
    }
    return (this._reel = { clips, length: r });
  }
  private _reel?: { clips: Clip[]; length: number };
  /** Where on the game clock a moment `r` seconds into the highlights (looping) falls, and which clip it is in. */
  reelAt(r: number): { t: number; i: number } {
    const { clips, length } = this.reel; if (!clips.length || length <= 0) return { t: r, i: -1 };
    r = ((r % length) + length) % length;
    let i = clips.findIndex(c => r < c.r0 + (c.g1 - c.g0)); if (i < 0) i = clips.length - 1;
    return { t: clips[i].g0 + (r - clips[i].r0), i };
  }

  // ---- time ------------------------------------------------------------------------------------
  private schedule(total: number, subsBefore: Map<number, Rec[]>): number {
    // what takes its own time: each delivery and each ball in play (about 9 s). What is stretched to fill the game: the time
    // between pitches, between batters and between half innings (weights 1, 1.6, and 5 to 9 as the breaks grew longer).
    const PITCH = 4.2, PICK = 3.2, W_PA = 1.6, W_BREAK = this.year >= 1990 ? 9 : this.year >= 1960 ? 7 : 5;
    let fixed = 0, weight = 0;
    for (const [i, pa] of this.pas.entries()) {
      for (const p of pa.pitches) { fixed += p.pickoff ? PICK : PITCH + (p.c === 'X' ? 9 : 0); weight += p.pickoff ? 0.4 : 1; }
      weight += W_PA; if (i > 0 && this.pas[i - 1].half !== pa.half) weight += W_BREAK;
    }
    const g = clamp((total - fixed) / Math.max(1, weight), 3, 30);
    let t = 0, half = -1;
    for (const [i, pa] of this.pas.entries()) {
      if (pa.half !== half) {
        if (half !== -1) { const b0 = t; t += g * W_BREAK; this.breaks.push({ t0: b0, t1: t, field: pa.half === 0 ? 1 : 0 }); }
        half = pa.half;
      }
      for (const r of subsBefore.get(i) ?? []) { const pos = +r[5]; if (pos >= 1 && pos <= 9) this.defLog.push([t, r[3] as 0 | 1, pos, r[1] as string]); }
      pa.t0 = t; t += g * W_PA;
      pa.pitches.forEach((p, k) => {
        t += g * (p.pickoff ? 0.4 : 1); p.t = t; t += p.pickoff ? PICK : PITCH;
        for (const e of pa.events) if (e.k === k) {
          const kind = e.ev.kind, batted = e.ev.pa && (p.c === 'X' || (p.c === 'N' && !['K', 'W', 'IW', 'HP', 'C'].includes(kind)));
          const runners = e.ev.moves.some(m => (m.from > 0 && (m.to !== m.from || m.out)) || (m.from === 0 && !m.out && !batted && !['W', 'IW', 'HP', 'C'].includes(kind)));
          if (batted || runners) {
            e.play = this.script(pa, e, p.t, batted); t = Math.max(t, e.play.t1 + 1.5);
            e.tKnown = e.play.tKnown; e.tSettled = Math.max(e.tKnown, Math.min(e.play.t1 - 0.5, e.tKnown + 1.2));
          } else { e.tKnown = p.t + (p.pickoff ? 0.8 : 0.9); e.tSettled = e.tKnown; }
        }
      });
      pa.t1 = t;
    }
    this.end = t;
    return t + 60;
  }

  // ---- a ball in play, or runners going on a pitch ---------------------------------------------
  private script(pa: PA, e: Event, tRel: number, batted: boolean): Play {
    const ev = e.ev, field = (pa.half === 0 ? 1 : 0) as 0 | 1, offense = pa.half, h = (k: number) => hash(tRel * 0.013 + k * 7.77 + pa.inning);
    const play: Play = { t0: tRel - 1, t1: tRel + 2, tKnown: tRel + 1, actors: new Map(), ball: [], exits: new Set(), cheer: [] };
    const tc = tRel + 0.45;   // the ball reaches the plate
    const seg = (key: string, s: Seg) => { const l = play.actors.get(key) ?? []; l.push(s); play.actors.set(key, l); };
    const F = (pos: number) => `F${field}${pos}`, spot = (pos: number): P2 => SPOTS[pos];
    const ballSeg = (b: BallSeg) => { play.ball.push(b); play.t1 = Math.max(play.t1, b.t1); };
    const runTime = (a: P2, b: P2, v = 24) => dist(a, b) / v;
    const throwT = (a: P2, b: P2) => 0.45 + dist(a, b) / (dist(a, b) > 150 ? 125 : 105);
    const H = (p: P2, z: number): [number, number, number] => [p[0], p[1], z];
    const thrower = (pos: number) => this.throwsLeft(this.fielder(field, pos, tRel));
    const before = e.before.bases, wall = wallDistance(this.year), outs = ev.moves.filter(m => m.out);
    let hold: P2 = [-3.3, -3.3], tHold = tc + 0.1, holder = 2, air = false;
    if (batted) {
      const f0 = ev.fielders[0] ?? 0, locDigits = ev.loc.replace(/[A-Z]/g, ''), key = locDigits.length > 2 ? locDigits.slice(0, 2) : locDigits || (f0 ? String(f0) : '');
      let ang = LOC_ANG[key] ?? (['HR', 'D', 'T'].includes(ev.kind) ? 20 + h(1) * 50 : 10 + h(1) * 70);
      if (/L/.test(ev.loc.replace(/^\d+/, ''))) ang = ang > 45 ? 86 : 4;
      ang += (h(2) - 0.5) * 8; if (ev.foul) ang = ang > 45 ? 95 + h(3) * 8 : -5 - h(3) * 8;
      const deep = /XD/.test(ev.loc) ? 1.12 : /D/.test(ev.loc) ? 1.05 : /S/.test(ev.loc) ? 0.8 : 1;
      let traj: Traj = ev.traj ?? (ev.kind === 'HR' ? 'F' : ev.kind === 'S' ? (f0 >= 7 || !f0 ? (h(4) < 0.5 ? 'G' : 'L') : 'G') : ev.kind === 'D' || ev.kind === 'T' ? (h(4) < 0.5 ? 'L' : 'F') : 'G');
      if (ev.bunt) traj = ev.traj === 'P' ? 'P' : 'G';
      const W = wall(ang), ofFor = (a: number) => (a > 58 ? 7 : a < 32 ? 9 : 8);
      const nearest = (p: P2): number => { let best = 8, bd = 1e9; for (let k = 3; k <= 9; k++) { const d = dist(SPOTS[k], p); if (d < bd) { bd = d; best = k; } } return best; };
      const batterOutInAir = outs.some(m => m.from === 0 && m.to === 0);
      if (ev.kind === 'HR') {
        const land = polar(ang, W + 25 + h(5) * 50), tf = tc + 4.2 + h(6);
        ballSeg({ t0: tc, t1: tf, a: [0.5, 0.5, 3], b: H(land, 18), apex: 75 + h(7) * 40 });
        ballSeg({ t0: tf, t1: tf + 0.4, a: H(land, 18), b: H(land, 18), apex: 0, hide: true });
        const of = f0 >= 7 ? f0 : ofFor(ang), to = polar(ang, W - 6), ta = tc + 0.3 + runTime(spot(of), to, 22);
        seg(F(of), { t0: tc + 0.3, t1: ta, a: spot(of), b: to, mode: 'run' });
        seg(F(of), { t0: ta, t1: tf + 2.5, a: to, b: to, mode: 'stand', pose: 'outfield', face: faceTo(to, land) });
        hold = [42, 42]; tHold = tf + 2.5; holder = 1; play.tKnown = tf - 0.4;
        play.cheer.push([tc + 1.2, offense === 1 ? 0.5 : 0.1], [tf, offense === 1 ? 1 : 0.12]);
      } else if (ev.kind === 'out' && traj !== 'G' && !ev.bunt && batterOutInAir) {
        // caught in the air
        const f = f0 || nearest(polar(ang, 200)), base = spot(f);
        const d = f === 2 ? 25 + h(8) * 25 : traj === 'L' ? len(base) * (0.85 + h(8) * 0.2) : len(base) * (0.88 + h(8) * 0.22) * deep;
        const at: P2 = f === 2 ? polar(ev.foul || h(9) < 0.6 ? (h(9) < 0.3 ? -25 - h(9) * 60 : 115 + h(9) * 60) : 45, d) : polar(f >= 7 ? ang : angOf(base) + (ang - angOf(base)) * 0.5, Math.min(d, W - 8));
        const hang = traj === 'L' ? 0.6 + dist([0, 0], at) / 120 : traj === 'P' ? 3.8 + h(10) * 1.4 : 3.2 + dist([0, 0], at) / 250 + h(10) * 0.8;
        const tf = tc + hang, arrive = Math.min(tf - 0.25, tc + 0.2 + runTime(base, at, f >= 7 ? 24 : 18));
        ballSeg({ t0: tc, t1: tf, a: [0.5, 0.5, 3], b: H(at, 5.5), apex: traj === 'L' ? 4 : traj === 'P' ? 70 + h(11) * 40 : 55 + dist([0, 0], at) / 6 });
        seg(F(f), { t0: tc + 0.2, t1: Math.max(tc + 0.3, arrive), a: base, b: at, mode: 'run' });
        seg(F(f), { t0: Math.max(tc + 0.3, arrive), t1: tf + 0.6, a: at, b: at, mode: 'stand', pose: 'catchUp', face: faceTo(at, [0, 0]) });
        hold = at; tHold = tf + 0.3; holder = f; air = true; play.tKnown = tf;
        play.cheer.push([tf, offense === 0 ? 0.55 : 0.08]);
      } else {
        const hit = ['S', 'D', 'T'].includes(ev.kind), infieldHit = hit && f0 >= 1 && f0 <= 6;
        if (hit && !infieldHit) {
          // a hit through to the outfield: it lands or rolls through, and an outfielder runs it down
          const isS = ev.kind === 'S', landD = isS ? 150 + h(12) * 70 : Math.min(W - 15, (ev.kind === 'T' ? 300 : 270) + h(12) * 70);
          const land = polar(ang, landD), tl = tc + (traj === 'G' ? landD / 95 : traj === 'L' ? landD / 115 : 2.8 + landD / 220);
          if (traj === 'G') ballSeg({ t0: tc, t1: tl, a: [0.5, 0.5, 2], b: H(land, 0.3), apex: 2, ground: true, bounce: 3 });
          else ballSeg({ t0: tc, t1: tl, a: [0.5, 0.5, 3], b: H(land, 0.3), apex: traj === 'L' ? 10 + landD / 30 : 50 + landD / 8 });
          const of = f0 >= 7 ? f0 : ofFor(ang), ofb = spot(of);
          const rest = isS ? lerp(land, ofb, 0.55) : polar(ang + (h(13) - 0.5) * 6, W - 4);
          const tr = tl + dist(land, rest) / (isS ? 45 : 40);
          ballSeg({ t0: tl, t1: tr, a: H(land, 0.3), b: H(rest, 0.25), apex: 0.6, ground: true, bounce: isS ? 2 : 3 });
          const reach = tc + 0.25 + runTime(ofb, rest, 24), tg = Math.max(tr + 0.15, reach);
          seg(F(of), { t0: tc + 0.25, t1: tg - 0.2, a: ofb, b: rest, mode: 'run' });
          seg(F(of), { t0: tg - 0.2, t1: tg + 0.35, a: rest, b: rest, mode: 'stand', pose: 'scoop', face: faceTo(rest, [0, 0]) });
          hold = rest; tHold = tg + 0.35; holder = of; play.tKnown = tl;
          play.cheer.push([tl, offense === 1 ? (isS ? 0.7 : 0.9) : 0.1]);
        } else {
          // on the ground to a fielder: a ground out, an infield hit, an error, a fielder's choice
          const f = f0 || nearest(polar(ang, 110)), base = spot(f);
          let at: P2 = f === 1 ? [36 + h(14) * 8, 36 + h(14) * 8] : f === 2 ? polar(ang, 8 + h(14) * 10) : polar(angOf(base) + (ang - angOf(base)) * 0.4, len(base) * (0.92 + h(14) * 0.1));
          if (ev.bunt) at = polar(ang, f === 2 ? 10 + h(15) * 8 : 30 + h(15) * 22);
          if (traj !== 'G' && !ev.bunt) at = polar(angOf(base), len(base) * 0.97);   // a liner or a pop that was not caught
          const tf = tc + (ev.bunt ? len(at) / 35 + 0.3 : traj === 'G' ? len(at) / 88 + 0.1 : traj === 'L' ? len(at) / 110 : 3.5), arrive = Math.min(tf - 0.05, tc + 0.15 + runTime(base, at, 16));
          ballSeg(traj === 'G' || ev.bunt ? { t0: tc, t1: tf, a: [0.5, 0.5, 2], b: H(at, 0.6), apex: ev.bunt ? 0.8 : 3, ground: true, bounce: ev.bunt ? 1 : 3 } : { t0: tc, t1: tf, a: [0.5, 0.5, 3], b: H(at, 4), apex: traj === 'L' ? 3 : 60 });
          seg(F(f), { t0: tc + 0.12, t1: Math.max(tc + 0.2, arrive), a: base, b: at, mode: 'run' });
          const bobble = ev.kind === 'E' ? 0.9 : 0;
          seg(F(f), { t0: Math.max(tc + 0.2, arrive), t1: tf + 0.35 + bobble, a: at, b: at, mode: 'stand', pose: traj === 'G' || ev.bunt ? 'scoop' : 'catchUp', face: faceTo(at, [0, 0]) });
          hold = at; tHold = tf + 0.3 + bobble; holder = f; play.tKnown = tf + 1.6;
          if (infieldHit || ev.kind === 'E') play.cheer.push([tf + 1.6, offense === 1 ? 0.55 : 0.08]);
        }
      }
    } else if (ev.kind === 'WP' || ev.kind === 'PB') {
      // it gets by the catcher, who chases it to the backstop
      const to: P2 = [-30 - h(16) * 20, -30 - h(16) * 20];
      ballSeg({ t0: tc, t1: tc + 1.6, a: [-2, -2, 1.5], b: H(to, 0.3), apex: 1.2, ground: true, bounce: 2 });
      seg(F(2), { t0: tc + 0.3, t1: tc + 1.9, a: spot(2), b: to, mode: 'run' });
      seg(F(2), { t0: tc + 1.9, t1: tc + 2.4, a: to, b: to, mode: 'stand', pose: 'scoop', face: faceTo(to, [0, 0]) });
      hold = to; tHold = tc + 2.4; play.tKnown = tc + 0.8;
    } else if (ev.kind === 'PO' || ev.kind === 'POCS') { hold = [40.5, 40.5]; tHold = tRel + 0.35; holder = 1; play.tKnown = tRel + 1.2; }
    else play.tKnown = tc + 2.5;
    // ---- throws: to put each runner out, through the fielders who handled the ball, in the order Retrosheet gives them
    const order = outs.filter(m => !(m.from === 0 && m.to === 0)).sort((a, b) => (a.from === 0 ? 1 : 0) - (b.from === 0 ? 1 : 0));
    const arriveBall = new Map<number, number>();
    const coverFor = (base: number, avoid: number) => base === 1 ? (avoid === 3 ? 1 : 3) : base === 2 ? (avoid === 6 || avoid === 5 ? 4 : 6) : base === 3 ? 5 : 2;
    let cur = holder, ballAt = hold, tBall = tHold, firstOut = Infinity;
    for (const m of order) {
      const at = Math.min(4, m.to), bp = BASES[at === 0 ? 1 : at];
      const chain = m.by.length ? m.by : [coverFor(at, cur)];
      chain.forEach((f, ci) => {
        if (f === cur) {   // the man with the ball: he takes it to the bag himself if he is the last in the chain
          if (ci === chain.length - 1 && dist(ballAt, bp) > 3) { const tt = tBall + runTime(ballAt, bp, 18); seg(F(f), { t0: tBall, t1: tt, a: ballAt, b: bp, mode: 'run' }); ballAt = bp; tBall = tt; }
          return;
        }
        const tt = tBall + throwT(ballAt, bp), from = spot(f), tr = Math.max(tc + 0.5, Math.min(tt - 0.4, tc + 0.4 + runTime(from, bp, 20)));
        seg(F(f), { t0: Math.max(tc + 0.3, tr - runTime(from, bp, 20)), t1: tr, a: from, b: bp, mode: 'run' });
        seg(F(f), { t0: tr, t1: tt + 0.5, a: bp, b: bp, mode: 'stand', pose: 'catchUp', face: faceTo(bp, ballAt) });
        seg(F(cur), { t0: tBall - 0.05, t1: tBall + 0.45, a: ballAt, b: ballAt, mode: 'stand', pose: 'throw', face: faceDir(throwFace(sub(bp, ballAt), thrower(cur))) });
        ballSeg({ t0: tBall + 0.3, t1: tt, a: H(ballAt, 5.5), b: H(bp, 4.5), apex: dist(ballAt, bp) / 25 });
        cur = f; ballAt = bp; tBall = tt;
      });
      arriveBall.set(m.from, tBall + 0.25); firstOut = Math.min(firstOut, tBall);
      play.cheer.push([tBall, offense === 0 ? 0.35 : 0.04]);
    }
    if (batted && !air && order.length && ev.kind === 'out') play.tKnown = firstOut;
    // ---- runners: round the bases, out where the throw beat them
    const hr = ev.kind === 'HR';
    for (const m of ev.moves) {
      const id = m.from === 0 ? pa.batter : before[m.from]; if (!id) continue;
      const key = `R${id}`, walkLike = !batted && m.from === 0;
      const start = m.from === 0 ? (walkLike ? tc + 1.2 : tc + (hr ? 1.0 : 0.55))
        : batted ? (air ? tHold + 0.1 : traj0(ev) === 'F' ? tc + 0.6 : tc + 0.15) : tRel - 0.4;
      if (m.out && m.to === m.from && m.from > 0) {   // doubled off or picked off: back to the bag too late
        const off = lerp(BASES[m.from], BASES[m.from + 1], 0.14), ta = arriveBall.get(m.from) ?? tHold + 0.5;
        seg(key, { t0: start - 0.6, t1: start, a: BASES[m.from], b: off, mode: 'run' });
        seg(key, { t0: Math.max(start, ta - 0.9), t1: ta, a: off, b: BASES[m.from], mode: 'run' });
        play.exits.add(key); seg(key, { t0: ta + 0.8, t1: ta + 8, a: BASES[m.from], b: this.dugout(offense), mode: 'jog' });
        continue;
      }
      const end = m.out ? Math.max(m.from + 1, Math.min(4, m.to)) : m.to, path: P2[] = [m.from === 0 ? [0.7, 0.7] : BASES[m.from]];
      for (let b = m.from + 1; b <= end; b++) path.push(BASES[b]);
      if (path.length < 2) continue;
      let total = 0; for (let k = 1; k < path.length; k++) total += dist(path[k - 1], path[k]);
      const speed = hr ? 17 : walkLike ? 13 : m.from === 0 ? 23 : 24;
      let tEnd = start + total / speed;
      if (m.out) { const tb = arriveBall.get(m.from); if (tb !== undefined) tEnd = Math.max(tEnd, tb + 0.15); }
      let t = start;
      for (let k = 1; k < path.length; k++) { const dt = (tEnd - start) * (dist(path[k - 1], path[k]) / total); seg(key, { t0: t, t1: t + dt, a: path[k - 1], b: path[k], mode: hr || walkLike ? 'jog' : 'run' }); t += dt; }
      const last = path[path.length - 1];
      if (m.out || m.to >= 4) {
        const wait = m.to >= 4 && !m.out ? 1.4 : 0.8;
        play.exits.add(key);
        seg(key, { t0: tEnd, t1: tEnd + wait, a: last, b: last, mode: 'stand', pose: 'stand', face: faceTo(last, [45, 45]) });
        seg(key, { t0: tEnd + wait, t1: tEnd + wait + dist(last, this.dugout(offense)) / 9, a: last, b: this.dugout(offense), mode: 'jog' });
        if (m.to >= 4 && !m.out) play.cheer.push([tEnd, offense === 1 ? 0.85 : 0.04]);
      } else seg(key, { t0: tEnd, t1: tEnd + 1.5, a: last, b: last, mode: 'stand', pose: 'stand', face: faceTo(last, [0, 0]) });
      play.t1 = Math.max(play.t1, tEnd + 1);
    }
    // the batter caught out in the air jogs back to his dugout
    const bm = ev.moves.find(m => m.from === 0);
    if (batted && bm && bm.out && bm.to === 0) {
      const key = `R${pa.batter}`; play.exits.add(key);
      seg(key, { t0: tc + 0.55, t1: tc + 0.55 + 45 / 20, a: [0.7, 0.7], b: [32, 0.7], mode: 'run' });
      seg(key, { t0: tc + 0.55 + 45 / 20, t1: tc + 0.55 + 45 / 20 + dist([32, 0.7], this.dugout(offense)) / 7, a: [32, 0.7], b: this.dugout(offense), mode: 'walk' });
    }
    // ---- the ball back to the pitcher once the runners have stopped: through the cutoff man from the outfield
    const pitcherAt: P2 = [41, 41];
    let tBack = Math.max(play.t1, tBall + 0.6);
    if (dist(ballAt, pitcherAt) > 160) {
      const cut = lerp(ballAt, [62, 62], 0.55), relay = angOf(ballAt) > 45 ? 6 : 4, t1 = tBall + throwT(ballAt, cut);
      seg(F(relay), { t0: tBall - 1.5, t1: t1 - 0.3, a: spot(relay), b: cut, mode: 'run' });
      seg(F(relay), { t0: t1 - 0.3, t1: t1 + 0.5, a: cut, b: cut, mode: 'stand', pose: 'catchUp', face: faceTo(cut, ballAt) });
      seg(F(cur), { t0: tBall - 0.05, t1: tBall + 0.45, a: ballAt, b: ballAt, mode: 'stand', pose: 'throw', face: faceDir(throwFace(sub(cut, ballAt), thrower(cur))) });
      ballSeg({ t0: tBall + 0.3, t1, a: H(ballAt, 5.5), b: H(cut, 5), apex: dist(ballAt, cut) / 18 });
      cur = relay; ballAt = cut; tBall = t1; tBack = Math.max(tBack, t1 + 0.6);
    }
    if (dist(ballAt, pitcherAt) > 4 && cur !== 1) {
      seg(F(cur), { t0: tBack - 0.1, t1: tBack + 0.4, a: ballAt, b: ballAt, mode: 'stand', pose: 'throw', face: faceDir(throwFace(sub(pitcherAt, ballAt), thrower(cur))) });
      const tt = tBack + 0.25 + dist(ballAt, pitcherAt) / 60;
      ballSeg({ t0: tBack + 0.25, t1: tt, a: H(ballAt, 5), b: H(pitcherAt, 5), apex: 3 + dist(ballAt, pitcherAt) / 30 });
      play.t1 = Math.max(play.t1, tt);
    }
    // every fielder who moved jogs back to his place
    for (const [key, l] of play.actors) if (key.startsWith('F')) {
      const lastSeg = l[l.length - 1], pos = +key.slice(2), from = lastSeg.b;
      if (dist(from, spot(pos)) > 2) { const t0 = lastSeg.t1 + 0.4, t1 = t0 + dist(from, spot(pos)) / 10; l.push({ t0, t1, a: from, b: spot(pos), mode: 'jog' }); play.t1 = Math.max(play.t1, Math.min(t1, t0 + 4)); }
    }
    play.t0 = Math.min(tRel - 1, ...[...play.actors.values()].map(l => l[0].t0));
    return play;
  }
  /** Where each side's dugout is (players.ts sets it from the park's benches): the Cubs on the third-base side. */
  dug: { home: P2; vis: P2 } = { home: [-32, 92], vis: [92, -32] };
  private dugout(team: 0 | 1): P2 { return team === 1 ? this.dug.home : this.dug.vis; }

  // ---- what is where, at time t ------------------------------------------------------------------
  /** Bases, outs and score in a turn at bat at time t: after the last event that has settled. */
  private stateAt(pa: PA, t: number): State { let s = pa.before; for (const e of pa.events) if (t >= e.tSettled) s = e.after; return s; }

  frame(t: number): Frame {
    const actors: ActorState[] = [], first = this.pas[0], last = this.pas[this.pas.length - 1];
    const hud: Hud = { inning: 1, half: 0, outs: 0, balls: 0, strikes: 0, score: [0, 0], bases: [null, null, null, null], batter: '', pitcher: '', text: '', reconstructed: this.reconstructed, phase: 'game' };
    const res: Frame = { actors, ball: null, hud, cheer: 0, line: [[], []], rel: NaN };
    if (!first) return res;
    const cycle = (d: P2, step: number) => RUN[Math.floor(len(d) / step) % 4];
    const push = (a: ActorState) => { if (a.pose !== 'gone') actors.push(a); };
    const fieldAt = (team: 0 | 1, pos: number, pose: string, p: P2 = SPOTS[pos], face?: number) => {
      const id = this.fielder(team, pos, Math.max(0, t));
      push({ id, team, pos, pose, u: p[0], v: p[1], face: face ?? faceTo(p, pos === 2 ? [60, 60] : [0.6, 0.6]), lefty: this.throwsLeft(id), y: mound(p) });
    };
    // ---- before the game: the home side takes the field two and a half minutes ahead and the pitcher throws his warm-ups
    if (t < first.t0) {
      hud.phase = 'pre'; hud.text = t < first.t0 - 150 ? 'Before the game.' : 'The home side takes the field.';
      if (t >= first.t0 - 150) {
        const k = clamp((t - (first.t0 - 150)) / 25, 0, 1), rel = ((t - first.t0 + 150) % 13) - 7; res.rel = k >= 1 ? rel : NaN;
        for (let pos = 1; pos <= 9; pos++) {
          const s0 = SPOTS[pos], from = this.dugout(1), p = lerp(from, s0, k);
          if (k < 1) { fieldAt(1, pos, cycle(sub(p, from), 3.25), p, faceTo(from, s0)); continue; }
          fieldAt(1, pos, pos === 1 ? pitchPose(rel) : pos === 2 ? (rel > -2 && rel < 3.5 ? 'catcher' : 'stand') : pos >= 7 ? 'outfield' : 'stand', s0, pos === 1 ? faceDir(throwFace([-1, -1], this.throwsLeft(this.fielder(1, 1, 0)))) : undefined);
        }
        if (k >= 1) res.ball = pitchBall('C', rel, NaN);
      }
      res.line = [[], []]; hud.score = [0, 0]; return res;
    }
    // ---- after the game: both sides leave the field
    if (t > this.end) {
      const s = last.after; hud.phase = 'post'; hud.score = s.score; hud.inning = last.inning; hud.half = last.half; hud.outs = 3;
      hud.text = `Final: ${s.score[0]}–${s.score[1]}.`;
      const k = clamp((t - this.end) / 30, 0, 1), team = (last.half === 0 ? 1 : 0) as 0 | 1;
      if (k < 1) for (let pos = 1; pos <= 9; pos++) { const s0 = SPOTS[pos], to = this.dugout(team), p = lerp(s0, to, k); fieldAt(team, pos, cycle(sub(p, s0), 3.25), p, faceTo(s0, to)); }
      res.line = this.lineAt(t); return res;
    }
    // which turn at bat (the last one begun)
    let lo = 0, hi = this.pas.length - 1, i = 0;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (this.pas[m].t0 <= t) { i = m; lo = m + 1; } else hi = m - 1; }
    const pa = this.pas[i], half = pa.half, field = (half === 0 ? 1 : 0) as 0 | 1;
    const brk = t >= pa.t1 ? this.breaks.find(b => t >= b.t0 && t < b.t1) : undefined;
    const st = this.stateAt(pa, t), pitcher = this.fielder(field, 1, t);
    hud.inning = pa.inning; hud.half = half; hud.outs = Math.min(3, st.outs); hud.score = st.score; hud.bases = st.bases;
    hud.batter = this.names.get(pa.batter) ?? ''; hud.pitcher = this.names.get(pitcher) ?? ''; hud.reconstructed = pa.recon;
    let text = `${this.short(pa.batter)} at bat.`; for (const e of pa.events) if (t >= e.tKnown && e.text) text = e.text; hud.text = text;
    res.line = this.lineAt(t);
    // the crowd: a roar for the home side's hits and runs, a cheer for the visitors' outs
    for (const p of [this.pas[i - 1], pa]) for (const e of p?.events ?? []) for (const [tc, k] of e.play?.cheer ?? []) if (t >= tc) res.cheer = Math.max(res.cheer, k * Math.exp(-(t - tc) / 5));
    // ---- between half innings: one side runs off, the other runs out, the pitcher throws a few warm-ups
    if (brk) {
      const k = (t - brk.t0) / (brk.t1 - brk.t0), off = (1 - brk.field) as 0 | 1, next = this.pas[i + 1];
      hud.text = pa.half === 0 ? `Middle of the ${ord(pa.inning)}.` : `End of the ${ord(pa.inning)}.`; hud.outs = 3; hud.bases = [null, null, null, null];
      if (k < 0.35) for (let pos = 1; pos <= 9; pos++) { const s0 = SPOTS[pos], to = this.dugout(off), kk = clamp(k / 0.3, 0, 1), p = lerp(s0, to, kk); if (kk < 1) fieldAt(off, pos, cycle(sub(p, s0), 3.25), p, faceTo(s0, to)); }
      if (k > 0.45) {
        const kk = clamp((k - 0.45) / 0.2, 0, 1), tw = brk.t0 + 0.65 * (brk.t1 - brk.t0), rel = t > tw + 4 && brk.t1 - t > 6 ? ((t - tw) % 12) - 7 : NaN; res.rel = rel;
        for (let pos = 1; pos <= 9; pos++) {
          const s0 = SPOTS[pos], from = this.dugout(brk.field), p = lerp(from, s0, kk);
          if (kk < 1) fieldAt(brk.field, pos, cycle(sub(p, from), 3.25), p, faceTo(from, s0));
          else fieldAt(brk.field, pos, pos === 1 ? pitchPose(rel) : pos === 2 ? (rel > -2 && rel < 3.5 ? 'catcher' : 'stand') : pos >= 7 ? 'outfield' : 'stand', s0, pos === 1 ? faceDir(throwFace([-1, -1], this.throwsLeft(this.fielder(brk.field, 1, t)))) : undefined);
        }
        if (kk >= 1 && !isNaN(rel)) res.ball = pitchBall('C', rel, NaN);
      }
      if (next) push({ id: next.batter, team: next.half, pose: 'ondeck', u: next.half === 0 ? 37 : -22, v: next.half === 0 ? -22 : 37, face: faceTo(next.half === 0 ? [37, -22] : [-22, 37], [0, 0]), lefty: this.batsLeft(next.batter, this.fielder(brk.field, 1, t)) });
      return res;
    }
    // ---- the turn at bat
    const ev = pa.events.find(e => e.play && t >= e.play.t0 - 0.5 && t <= e.play.t1 + 0.5), play = ev?.play ?? null;
    let pitch: Pitch | null = null; for (const p of pa.pitches) if (t >= p.t - 3) pitch = p;
    const rel = pitch ? t - pitch.t : -99, nextP = pa.pitches.find(p => p.t > t), toNext = nextP ? nextP.t - t : 99;
    res.rel = pitch && rel < 6 ? rel : NaN;
    const cnt = countOf(pa.pitches.filter(p => p.t + 0.6 < t).map(p => p.c)); hud.balls = cnt[0]; hud.strikes = cnt[1];
    const idle = rel > 3.8 && toNext > 7;   // between pitches: the ball back, the next pitch a while off
    const tracked = (key: string): ActorState | null => {
      const l = play?.actors.get(key); if (!l) return null;
      let s: Seg | undefined; for (const x of l) if (t >= x.t0 && t <= x.t1) s = x;
      if (!s) {
        if (t < l[0].t0) return null;
        s = l.filter(x => x.t1 <= t).pop(); if (!s) return null;
        if (play!.exits.has(key) && s === l[l.length - 1]) return { id: '', team: 0, pose: 'gone', u: 0, v: 0, face: 0, lefty: false };
        return { id: '', team: 0, pose: s.mode === 'stand' ? s.pose ?? 'stand' : 'stand', u: s.b[0], v: s.b[1], face: s.face ?? faceTo(s.a, s.b), lefty: false };
      }
      const k = s.t1 > s.t0 ? clamp((t - s.t0) / (s.t1 - s.t0), 0, 1) : 1, p = lerp(s.a, s.b, k);
      if (s.mode === 'stand') return { id: '', team: 0, pose: s.pose ?? 'stand', u: p[0], v: p[1], face: s.face ?? 0, lefty: false };
      const step = s.mode === 'run' ? 3.25 : s.mode === 'jog' ? 2.4 : 0;
      return { id: '', team: 0, pose: step ? cycle(sub(p, s.a), step) : stroll(sub(p, s.a)), u: p[0], v: p[1], face: dist(s.a, s.b) > 0.1 ? faceTo(s.a, s.b) : s.face ?? 0, lefty: false };
    };
    // the defense
    for (let pos = 1; pos <= 9; pos++) {
      const id = this.fielder(field, pos, t), tr = tracked(`F${field}${pos}`);
      if (tr) { if (tr.pose !== 'gone') actors.push({ ...tr, id, team: field, pos, lefty: this.throwsLeft(id), y: mound([tr.u, tr.v]) }); continue; }
      const s0 = SPOTS[pos]; let pose: string, p = s0, face: number | undefined;
      if (pos === 1) {
        face = faceDir(throwFace([-1, -1], this.throwsLeft(id)));
        pose = pitchPose(rel);
        if (pitch?.pickoff && rel > -0.6 && rel < 0.9) { const b = BASES[pitch.pickoff]; pose = rel < 0.35 ? 'throw' : 'pitcher'; face = faceDir(throwFace(sub(b, s0), this.throwsLeft(id))); }
        else if (idle && !play) { pose = 'stand'; p = [s0[0] - 1.6, s0[1] - 1.6]; face = faceTo(p, [0, 0]); }   // off the rubber between pitches
      } else if (pos === 2) pose = (idle && !play) || (play && rel > 1.1) ? 'stand' : 'catcher';   // up out of his crouch once the ball is in play
      else if (rel > -1.4 && rel < 1.4 || play) pose = 'readySet';
      else pose = pos >= 7 ? 'outfield' : idle ? 'stand' : 'ready';
      // with a runner on first and second base open, the first baseman holds him on at the bag until the pitch is away
      if (pos === 3 && st.bases[1] && !st.bases[2] && !play) {
        const k = rel < 0.1 ? 0 : rel < 1.3 ? (rel - 0.1) / 1.2 : rel < 3.5 ? 1 : rel < 5.5 ? 1 - (rel - 3.5) / 2 : 0;
        p = lerp([87.5, 3.2], [85, 13], ease(k)); face = faceTo(p, [42, 42]); pose = k > 0 || rel > -1.4 && rel < 0.1 ? 'readySet' : 'stand';
      }
      fieldAt(field, pos, pose, p, face);
    }
    // the batter: walks up from the on-deck circle, bats, then runs, walks or trots off
    const bat = pa.batter, bl = this.batsLeft(bat, pitcher), side = bl ? -1 : 1, box: P2 = [0.7 - 2.75 * side, 0.7 + 2.75 * side];
    const od: P2 = half === 0 ? [37, -22] : [-22, 37], fin = pa.events[pa.events.length - 1], finDone = fin.ev.pa && t >= fin.tSettled;
    const shown = new Set<string>([bat]);
    const ab = tracked(`R${bat}`);
    if (ab) push({ ...ab, id: bat, team: half, lefty: false });
    else if (!finDone || (!fin.play && t < fin.tSettled + 0.1)) {
      const k = clamp((t - pa.t0) / 6, 0, 1);
      if (k < 1) { const p = lerp(od, box, k); push({ id: bat, team: half, pose: stroll(sub(p, od)), u: p[0], v: p[1], face: faceTo(od, box), lefty: false }); }
      else {
        const swing = pitch && /[SFTXLM]/.test(pitch.c) && !pitch.pickoff;
        let pose = rel > -0.25 && rel < 2.0 && !pitch?.pickoff ? 'batterStride' : 'batter', p = box;
        if (swing && rel > 0.36 && rel < 0.6) pose = 'swing'; else if (swing && rel >= 0.6 && rel < 1.7) pose = 'swingFollow';
        if (idle && !play) { pose = 'ondeck'; p = [box[0] - 1.6 * side, box[1] + 1.6 * side]; }   // out of the box between pitches
        push({ id: bat, team: half, pose, u: p[0], v: p[1], face: pose === 'ondeck' ? faceTo(p, [42, 42]) : faceTo(box, [0.7, 0.7]), lefty: bl });
      }
    } else if (!fin.play) {
      const bm = fin.ev.moves.find(m => m.from === 0), t0 = fin.tSettled;
      if (bm && !bm.out) {   // a walk or a hit batter jogs to first
        const k = clamp((t - t0) / 7, 0, 1), p = lerp(box, BASES[1], k);
        push({ id: bat, team: half, pose: k < 1 ? cycle(sub(p, box), 2.4) : 'lead', u: p[0], v: p[1], face: k < 1 ? faceTo(box, BASES[1]) : faceTo(p, [0, 0]), lefty: false });
      } else {               // struck out: back to the dugout
        const k = clamp((t - t0) / 10, 0, 1), to = this.dugout(half), p = lerp(box, to, k * 0.7);
        if (k < 1) push({ id: bat, team: half, pose: stroll(sub(p, box)), u: p[0], v: p[1], face: faceTo(box, to), lefty: false });
      }
    }
    // runners: on their bases leading off, or on the move in a play
    for (let b = 1; b <= 3; b++) {
      const id = st.bases[b] ?? (play ? ev!.before.bases[b] : null); if (!id || shown.has(id)) continue; shown.add(id);
      const tr = tracked(`R${id}`); if (tr) { push({ ...tr, id, team: half, lefty: false }); continue; }
      const onBag = st.bases.indexOf(id); if (onBag < 1) continue;
      const B = BASES[onBag], going = rel > -1.6 && rel < 1.4 && !pitch?.pickoff, lead = onBag === 3 ? (going ? 9 : 4) : (going ? 12 : 6);
      const p: P2 = onBag === 3 ? [B[0] - 2.5, B[1] - lead] : lerp(B, BASES[onBag + 1], lead / 90);
      push({ id, team: half, pose: going || onBag !== 3 && !idle ? 'lead' : 'stand', u: p[0], v: p[1], face: faceTo(p, [0, 0]), lefty: false });
    }
    if (play) for (const key of play.actors.keys()) if (key[0] === 'R' && !shown.has(key.slice(1))) { const tr = tracked(key); if (tr) push({ ...tr, id: key.slice(1), team: half, lefty: false }); shown.add(key.slice(1)); }
    // on deck: the next man up for this side
    const next = this.pas.slice(i + 1).find(p => p.half === half)?.batter;
    if (next && next !== bat && !shown.has(next)) push({ id: next, team: half, pose: 'ondeck', u: od[0], v: od[1], face: faceTo(od, [0, 0]), lefty: this.batsLeft(next, pitcher) });
    // the ball
    if (play) for (const b of play.ball) if (t >= b.t0 && t <= b.t1) res.ball = b.hide ? null : ballAt(b, t);
    if (!res.ball && pitch && !(play?.ball.length && rel > 0.45)) res.ball = pitch.pickoff ? pickBall(pitch.pickoff, rel) : pitchBall(pitch.c, rel, pitch.t);
    return res;
  }

  /** Runs by inning so far, for the line score: an inning shows once it has begun. */
  private lineAt(t: number): [number[], number[]] {
    const line: [number[], number[]] = [[], []];
    for (const p of this.pas) {
      if (p.t0 > t) break;
      const l = line[p.half]; while (l.length < p.inning) l.push(0);
      const s = t > this.end ? p.after : this.stateAt(p, t); l[p.inning - 1] += s.score[p.half] - p.before.score[p.half];
    }
    return line;
  }
}

/** Height of the mound (feet) at a point: ten inches at the rubber, falling to the grass 9 ft out (an even slope, simplified). */
const mound = (p: P2) => 0.75 * clamp((10 - dist(p, [42.3, 42.3])) / 8.5, 0, 1);
/** The pitcher's pose at time `rel` from the release: set, kick, release, follow through. */
function pitchPose(rel: number): string { return !(rel > -0.6 && rel < 1.6) ? 'pitcher' : rel < -0.15 ? 'pitchKick' : rel < 0.02 ? 'pitchRelease' : 'pitchFollow'; }
/** The pitched ball: to the plate in 0.45 s (about 90 mph over 55 ft), held, and thrown back; a foul flies off into the stands. */
function pitchBall(c: string, rel: number, seed: number): [number, number, number] | null {
  if (rel >= 0 && rel < 0.45) return ballAt({ t0: 0, t1: 0.45, a: [40.4, 40.4, 6.9], b: [-2.6, -2.6, 2.3], apex: -0.6 }, rel);
  if (c === 'F' && rel >= 0.45 && rel < 2.6) { const s = isNaN(seed) ? 0.5 : seed, fa = hash(s) < 0.5 ? -15 - hash(s * 3) * 30 : 105 + hash(s * 3) * 30;
    return ballAt({ t0: 0.45, t1: 2.6, a: [0.5, 0.5, 3], b: [...polar(fa, 110 + hash(s * 5) * 90), 28] as [number, number, number], apex: 35 + hash(s * 7) * 40 }, rel); }
  if (c === 'F' || c === 'X') return null;
  if (rel >= 0.45 && rel < 2.6) return [-2.6, -2.6, 2.3];
  if (rel >= 2.6 && rel < 3.65) return ballAt({ t0: 2.6, t1: 3.65, a: [-3, -3, 5], b: [41.7, 41.7, 5.55], apex: 7 }, rel);
  return null;
}
function pickBall(base: number, rel: number): [number, number, number] | null {
  const b = BASES[base];
  if (rel > 0.1 && rel < 0.7) return ballAt({ t0: 0.1, t1: 0.7, a: [40, 40, 6], b: [b[0], b[1], 4], apex: 2 }, rel);
  if (rel > 1.6 && rel < 2.4) return ballAt({ t0: 1.6, t1: 2.4, a: [b[0], b[1], 5], b: [41, 41, 5], apex: 4 }, rel);
  return null;
}
function ballAt(b: BallSeg, t: number): [number, number, number] {
  const k = clamp((t - b.t0) / Math.max(0.01, b.t1 - b.t0), 0, 1), kk = b.ground ? 1 - (1 - k) * (1 - k) : k;
  const u = b.a[0] + (b.b[0] - b.a[0]) * kk, v = b.a[1] + (b.b[1] - b.a[1]) * kk;
  let z = b.a[2] + (b.b[2] - b.a[2]) * k + 4 * b.apex * k * (1 - k);
  if (b.ground) z = b.b[2] + (b.a[2] - b.b[2]) * (1 - k) + Math.abs(Math.sin(k * Math.PI * (b.bounce ?? 2))) * b.apex * (1 - k);
  return [u, v, Math.max(0.12, z)];
}
const traj0 = (ev: Ev) => ev.traj ?? 'G';
function countOf(cs: string[]): [number, number] {
  let b = 0, s = 0;
  for (const c of cs) { if (/[BIVP]/.test(c)) b = Math.min(3, b + 1); else if (/[CSTMKQ]/.test(c)) s = Math.min(2, s + 1); else if (/[FLRO]/.test(c) && (s < 2 || c === 'L')) s = Math.min(2, s + 1); }
  return [b, s];
}
/** The way a thrower faces to throw toward d: side-on, the target on his glove side (his left, +x, for a right-hander). */
export function throwFace(d: P2, lefty: boolean): P2 { return lefty ? [-d[1], d[0]] : [d[1], -d[0]]; }
const ord = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : n % 10 === 1 ? 'st' : n % 10 === 2 ? 'nd' : n % 10 === 3 ? 'rd' : 'th'}`;
export { ord };

/** The outfield wall's distance from home at a field angle (0 the right-field line, 90 the left), from the published distances. */
export function wallDistance(year: number): (deg: number) => number {
  const [lf, cf, rf] = year >= 1937 ? [355, 400, 353] : year >= 1926 ? [364, 440, 321] : year >= 1923 ? [319, 446, 318] : year >= 1915 ? [327, 425, 298] : [315, 420, 298];
  return deg => { const a = clamp(deg, 0, 90); const k = a < 45 ? a / 45 : (90 - a) / 45, side = a < 45 ? rf : lf; return side + (cf - side) * Math.sin((k * Math.PI) / 2) ** 1.6; };
}
