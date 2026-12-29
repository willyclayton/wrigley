/** The same hash as geom.ts, kept here so this file has no imports (node can run it for checks). */
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** The next batter's mat, first-base side then third. In 1988 the Cubs' stood at (-43.5, 4.5), on the edge of the dirt under the wall
 *  (public/photos/sandberg-at-bat-1988.jpg, fitted camera); it has come in with the wall since, on the dirt in front of it (2018 and 2022
 *  photographs). The visitors' is held to mirror it. */
/** Where a side comes out of its dugout when the park gives no benches: to 1922 the middle of the roofs in parkEarly.ts. */
export const dugoutsOf = (year: number): { home: P2; vis: P2 } => (year < 1923 ? { home: [-41, 79.7], vis: [91, -27.5] } : { home: [-32, 92], vis: [92, -32] });
export function onDeck(year: number, side: 0 | 1): [number, number] {
  if (year < 1923) return side === 0 ? [37, -22] : [-22, 37];
  const [d, o] = year >= 2018 ? [18, 30] : year >= 2013 ? [5, 33.5] : year >= 2004 ? [5, 36] : [4.5, 43.5];
  return side === 0 ? [d, -o] : [-o, d];
}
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
export interface PlaysFile { id: string; source: string; file: string; hands: Record<string, string>; rec: Rec[];
  /** For the scoreboards (scripts/build-boards.mjs): the other games of that date [league 0 NL 1 AL 2 FL, visitors, home, their runs by inning, both, final score, first pitch in Chicago, minutes, night], the clubs with none, each batter's season before the game, and uniform numbers where known. */
  others?: [number, string, string, number[], number[], number, number, number, number, number][]; idle?: [number, string][]; bat?: Record<string, number[]>; nums?: Record<string, number> }

/** Home, first, second, third, and home again. */
export const BASES: P2[] = [[0, 0], [90, 0], [90, 90], [0, 90], [0, 0]];
/** Where each fielder stands, by scoring number. */
export const SPOTS: Record<number, P2> = { 1: [42.3, 42.3], 2: [-3.3, -3.3], 3: [84, 19], 4: [116, 72], 5: [19, 84], 6: [68, 119], 7: [98, 258], 8: [222, 222], 9: [258, 98] };
const POS = ['', 'pitcher', 'catcher', 'first baseman', 'second baseman', 'third baseman', 'shortstop', 'left fielder', 'center fielder', 'right fielder'];
const FIELD: Record<string, string> = { 1: 'the mound', 2: 'the catcher', 3: 'first', 4: 'second', 5: 'third', 6: 'short', 7: 'left', 78: 'left-center', 8: 'center', 89: 'right-center', 9: 'right' };

/** `rel`: seconds from the moment his part turns on (the ball leaving his hand, reaching his glove or the bat). `how`: which way
 *  he does it: a pitch from the 'wind' or the 'set'; a batter's 'swing', 'take' or 'wait'. */
export interface ActorState { id: string; team: 0 | 1; pose: string; u: number; v: number; face: number; lefty: boolean; y?: number; pos?: number; rel?: number; how?: string }
export interface Hud { inning: number; half: 0 | 1; outs: number; balls: number; strikes: number; score: [number, number]; bases: (string | null)[]; batter: string; pitcher: string; text: string; reconstructed: boolean; phase: 'pre' | 'game' | 'post';
  /** The turn at bat: which of the game's, who, what he plays (1-9, 10 designated hitter, 11 pinch hitter; 0 not known), how long it has gone on, and how long to the next pitch (s). */
  turn?: { n: number; id: string; role: number; since: number; next: number };
  /** In the highlights: which play of how many (set by the engine). */
  reel?: { i: number; n: number } }
/** One of the game's biggest plays: game seconds `g0` to `g1`, starting `r0` seconds into the highlights. `swing`: how far it
 *  moved the home side's chance of winning (0-1). */
export interface Clip { g0: number; g1: number; r0: number; text: string; swing: number }
/** `rel`: seconds since the current pitch left the hand (NaN between pitches), for the plate umpire and the crowd. */
/** `by`: whose hand the ball in the air came from, where the script has it leave (u, v, height), and how long ago; players.ts
 *  starts it from the hand itself. `strike`: the plate umpire calls one. */
export interface Frame { actors: ActorState[]; ball: [number, number, number] | null; hud: Hud; cheer: number; line: [number[], number[]]; rel: number; /** where the ball in the air is going (u, v, height), and in how many seconds */ to?: { at: [number, number, number]; left: number }; /** in the hand, or in the glove, of */ held?: { id: string; glove: boolean }; /** nothing going on: seconds since the last pitch and to the next, and a number of its own for each such stretch */ wait?: { since: number; next: number; n: number }; by?: { id: string; at: [number, number, number]; t: number; of: number }; strike?: boolean }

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
/** How far out a runner's secondary lead is at `rel` seconds from the pitch, 0 to 1: out over the 1.1 s before the pitcher
 *  comes set, by quick side steps, back over the second after the ball reaches the plate; none on a throw over. */
const secondary = (rel: number, pickoff = false) => (pickoff ? 0 : ease((rel + 2.7) / 1.1) * (1 - ease((rel - 1.4) / 1.2)));
/** A runner's lead off `bag`, in feet: 6 (4 off third), and 12 (9) at the full secondary lead. */
const leadOff = (bag: number, rel: number, pickoff = false) => { const s = secondary(rel, pickoff); return bag === 3 ? 4 + 5 * s : 6 + 6 * s; };
/** Where a runner `lead` feet off `bag` stands: toward the next base, or off third in foul ground. */
const leadSpot = (bag: number, lead: number): P2 => (bag === 3 ? [BASES[3][0] - 2.5, BASES[3][1] - lead] : lerp(BASES[bag], BASES[bag + 1], lead / 90));
/** With a runner on first and second base open the first baseman holds him on: at the bag until the pitch is away, a few
 *  steps off it after, back for the next. */
const holding = (b: (string | null)[]) => !!b[1] && !b[2];
const HOLD: [P2, P2] = [[87.5, 3.2], [85, 13]];
const holdAt = (rel: number): P2 => {
  const k = rel < 0.1 ? 0 : rel < 2 ? (rel - 0.1) / 1.9 : rel < 3.5 ? 1 : rel < 5.5 ? 1 - (rel - 3.5) / 2 : 0;
  return lerp(HOLD[0], HOLD[1], ease(k));
};
/** How far along a run is at k of its time: a second to get up to speed and half of one to pull up, as a body has to; a
 *  run of `far` feet that has to be quick gets there sooner, so that nobody tops 30 ft/s. */
const ramp = (k: number, secs: number, into = true, out = true, far = 0) => {
  const T = Math.max(0.01, secs), g = Math.max(0.01, 1 - far / (30 * T)), a = into ? Math.min(0.34, 1 / T, g) : 0, b = out ? Math.min(0.22, 0.6 / T, g) : 0, v = 1 / (1 - a / 2 - b / 2);
  return k <= 0 ? 0 : k >= 1 ? 1 : k < a ? v * k * k / (2 * a) : k > 1 - b ? 1 - v * (1 - k) * (1 - k) / (2 * b) : v * (k - a / 2);
};
/** How far each way from the middle of the plate a batter's place is. */
export const BOX = 2.75;
/** Where a man covering a bag, or the plate, stands: beside it, clear of the runner coming in. */
const COVER: Record<number, P2> = { 1: [88.4, 1.9], 2: [92.1, 91.2], 3: [1.1, 87.9], 4: [1.9, -0.4] };
/** The pitcher off the rubber between pitches, a step toward home. */
const OFF_RUBBER: P2 = [SPOTS[1][0] - 1.6, SPOTS[1][1] - 1.6];

// ---- parsing ------------------------------------------------------------------------------------

type Traj = 'G' | 'L' | 'F' | 'P';
/** `n`: the order the outs were made in, as the record writes them (the play itself, then the advances after the dot). */
interface Move { from: number; to: number; out: boolean; by: number[]; n?: number }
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
  for (const m0 of mods) {
    // "L8D+", "G6-": a ball hit hard or softly, marked on about 500 plays from 2000 on. The mark used to hide the whole
    // modifier, so where and how the ball was hit was guessed (a liner caught in center became a ground ball: 2025, fifth inning)
    const m = m0.replace(/[+-]+$/, ''), t = /^(BG|BP|BL|G|L|F|P)(\d*)([A-Z]*)$/.exec(m);
    if (t && !['GDP', 'DP', 'TP', 'FO', 'SF', 'SH', 'FL', 'BINT', 'BOOT', 'INT', 'GTP', 'LDP', 'LTP', 'FDP', 'BGDP', 'BPDP'].includes(m)) {
      ev.traj = (t[1].length === 2 ? t[1][1] : t[1]) as Traj; ev.bunt = t[1].startsWith('B'); if (t[2]) ev.loc = t[2] + t[3];
      if (t[3].includes('F') && !t[3].includes('D')) ev.foul = /F$/.test(t[3]);
    } else if (m === 'SF') ev.sf = true; else if (m === 'SH') ev.sh = true;
    else if (/^B$/.test(m)) ev.bunt = true;
    else if (/^(G|L|F|P|B[GP]?)?DP$|TP$/.test(m) && !ev.traj) { const k = /^B?([GLFP])/.exec(m); if (k) ev.traj = k[1] as Traj; }   // a bare "DP" says nothing of how it was hit
    else if (/^\d+[A-Z]*$/.test(m) && !ev.loc) ev.loc = m;
  }
  // where everyone stands to begin with: runners stay, the batter's fate decided below
  const dest = new Map<number, Move>();
  for (let r = 1; r <= 3; r++) if (onBase[r]) dest.set(r, { from: r, to: r, out: false, by: [] });
  let made = 0;
  const bat = (to: number, out = false, by: number[] = []) => dest.set(0, { from: 0, to, out, by, n: ++made });
  const outRunner = (r: number, at: number, by: number[]) => dest.set(r, { from: r, to: at, out: true, by, n: ++made });
  /** "(99)": the fielders were not written down. The usual men for that base are drawn (an assumption). */
  const men = (f: string, usual: number[]) => (/99/.test(f) ? usual : (f.match(/\d/g) ?? []).map(Number));
  /** "64(1)3": fielders in order; a runner in brackets is put out by the fielder before; trailing fielders put out the batter. */
  const fielding = (s: string, air: boolean) => {
    const seq: number[] = []; let i = 0, tail: number[] = [], batterOut = false;
    while (i < s.length) {
      const c = s[i];
      if (/\d/.test(c)) { seq.push(+c); tail.push(+c); i++; continue; }
      if (c === '(') { const j = s.indexOf(')', i); const r = s.slice(i + 1, j); i = j + 1;
        if (r === 'B') { bat(air ? 0 : 1, true, tail.slice()); batterOut = true; }
        else if (/^[123]$/.test(r)) { const rn = +r; outRunner(rn, air && !mods.includes('FO') ? rn : rn + 1, tail.slice()); }   // "96(1)/FO/F": a fly that dropped, and a force at the next base, not a man doubled off his own
        tail = []; continue; }
      i++;
    }
    ev.fielders = seq;
    // the catcher alone on a ball on the ground tags the batter at the plate: he does not run it down to first base
    if (tail.length && !batterOut) bat(air || (seq.length === 1 && seq[0] === 2) ? 0 : 1, true, tail);
    else if (!batterOut) bat(1);   // a force out with the batter safe at first
  };
  let m: RegExpExecArray | null;
  const sb = (s: string) => { for (const x of s.split(';')) { const q = /^SB([23H])/.exec(x); if (q) { const to = baseNo(q[1]); dest.set(to - 1, { from: to - 1, to, out: false, by: [] }); } } };
  const cs = (b: string, f: string, pickoff = false) => { const to = baseNo(b), r = to - 1, err = f.includes('E'); const by = men(f, to === 2 ? [2, 6] : to === 3 ? [2, 5] : [1, 2]);
    dest.set(r, err ? { from: r, to, out: false, by } : { from: r, to, out: true, by, n: ++made }); if (pickoff) ev.fielders = by; else ev.fielders = by; };
  const extra = (x: string) => { // the part after a '+' on a strikeout or walk
    if (/^SB/.test(x)) sb(x); else if ((m = /^CS([23H])\(([^)]*)\)/.exec(x))) cs(m[1], m[2]); else if ((m = /^POCS([23H])\(([^)]*)\)/.exec(x))) cs(m[1], m[2], true);
    else if ((m = /^PO([123])\(([^)]*)\)/.exec(x))) { if (!m[2].includes('E')) outRunner(+m[1], +m[1], men(m[2], [1, [3, 6, 5][+m[1] - 1]])); }
  };
  if (/^(WP|PB|BK|DI|OA|NP)$/.test(main)) ev.kind = main;
  else if ((m = /^K(\d*)(?:\+(.*))?$/.exec(main))) { ev.kind = 'K'; ev.pa = true; bat(0, true, m[1] ? m[1].split('').map(Number) : [2]); if (m[2]) extra(m[2]); }
  else if ((m = /^(IW|I|W)(?:\+(.*))?$/.exec(main))) { ev.kind = m[1] === 'W' ? 'W' : 'IW'; ev.pa = true; bat(1); if (m[2]) extra(m[2]); }
  else if (main === 'HP') { ev.kind = 'HP'; ev.pa = true; bat(1); }
  else if (/^SB/.test(main)) { ev.kind = 'SB'; sb(main); }
  else if ((m = /^POCS([23H])\(([^)]*)\)/.exec(main))) { ev.kind = 'POCS'; cs(m[1], m[2], true); }
  else if ((m = /^CS([23H])\(([^)]*)\)/.exec(main))) { ev.kind = 'CS'; cs(m[1], m[2]); }
  else if ((m = /^PO([123])\(([^)]*)\)/.exec(main))) { ev.kind = 'PO'; const by = men(m[2], [1, [3, 6, 5][+m[1] - 1]]); ev.fielders = by; if (!m[2].includes('E')) outRunner(+m[1], +m[1], by); }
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
    if (!ev.traj) ev.traj = ev.bunt ? 'G' : solo ? (f0 >= 7 ? 'F' : f0 === 1 || f0 === 3 ? 'G' : 'P') : 'G';
    const air = ev.traj !== 'G'; ev.kind = 'out'; ev.pa = true;   // a bunt popped up ("5/BP") is caught like any other: the fielder used to pick it up and run to first base with it
    fielding(main, air && noRunnerOut ? true : air);
  }
  // advances written out override all of the above
  if (adv) for (const a of adv.split(';')) {
    const q = /^([B123])([-X])([123H])(.*)$/.exec(a.trim()); if (!q) continue;
    const from = baseNo(q[1]), to = baseNo(q[3]), notes = q[4], err = /\(\d*E/.test(notes);
    const by = men(/\(([\d/]+)/.exec(notes)?.[1] ?? '', []);   // unknown: whoever covers that base takes the throw (script)
    dest.set(from, { from, to, out: q[2] === 'X' && !err, by, n: ++made });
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

/** Where a man on a track is in its stretch `i` at time t, and how fast he goes (ft/s): up to speed and down from it at its
 *  ends, and round the corner, not square, where one run goes on into the next. */
function onTrack(l: Seg[], i: number, t: number): [P2, P2] {
  const moving = (s?: Seg) => !!s && s.mode !== 'stand', joined = (a?: Seg, b?: Seg) => moving(a) && moving(b) && b!.t0 - a!.t1 < 0.05;
  const at = (t: number): P2 => { let j = i; while (j > 0 && t < l[j].t0) j--; while (j < l.length - 1 && t > l[j].t1 && t >= l[j + 1].t0) j++; const s = l[j]; return moving(s) ? lerp(s.a, s.b, ramp((t - s.t0) / Math.max(0.01, s.t1 - s.t0), s.t1 - s.t0, !joined(l[j - 1], s), !joined(s, l[j + 1]), dist(s.a, s.b))) : t < s.t0 ? s.a : s.b; };
  // A corner is rounded: at a base over most of a second and a half, the runner swinging wide before the bag to touch it on the
  // curve; anywhere else more tightly. (He cannot turn square at 25 ft/s.)
  const s = l[i]; let near: { t: number; p: P2; W: number } | null = null;
  for (const [x, y] of [[l[i - 1], s], [s, l[i + 1]]] as [Seg?, Seg?][]) if (joined(x, y)) {
    const d1 = sub(x!.b, x!.a), d2 = sub(y!.b, y!.a), n = (len(d1) || 1) * (len(d2) || 1), bag = [1, 2, 3].some(b => dist(BASES[b], x!.b) < 2.5) && (d1[0] * d2[0] + d1[1] * d2[1]) / n < 0.8;
    const W = Math.min(bag ? 1.5 : 0.3, 0.9 * (x!.t1 - x!.t0), 0.9 * (y!.t1 - y!.t0)), T = x!.t1; if (Math.abs(t - T) < W && (!near || Math.abs(t - T) < Math.abs(t - near.t))) near = { t: T, p: x!.b, W };
  }
  const K = near ? (near.W > 0.5 ? 6 : 2) : 0, soft = (t: number): P2 => { const q: P2 = [0, 0]; let n = 0; for (let k = -K; k <= K; k++) { const p = at(t + k / (K + 1) * near!.W / 2), m = K + 1 - Math.abs(k); q[0] += p[0] * m; q[1] += p[1] * m; n += m; } return [q[0] / n, q[1] / n]; };
  const cut = near && near.W > 0.5 ? sub(soft(near.t), near.p) : null;
  const round = (t: number): P2 => { if (!near) return at(t); const q = soft(t); if (cut) { const x = Math.min(1, Math.abs(t - near.t) / near.W), k = (1 - x * x) ** 2; q[0] -= cut[0] * k; q[1] -= cut[1] * k; } return q; };
  const a = round(t - 0.04), b = round(t + 0.04); return [round(t), [(b[0] - a[0]) / 0.08, (b[1] - a[1]) / 0.08]];
}

// ---- the game ----------------------------------------------------------------------------------

interface Pitch { c: string; t: number; pickoff?: number }
interface State { bases: (string | null)[]; outs: number; score: [number, number] }
/** A scripted stretch of one figure's movement, in game seconds. */
interface Seg { t0: number; t1: number; a: P2; b: P2; mode: 'run' | 'jog' | 'stand' | 'walk'; pose?: string; face?: number; /** the moment it turns on: a catch, a throw let go */ tk?: number; /** he goes into the base feet first */ slide?: boolean; how?: string }
interface BallSeg { /** the thrower's track */ by?: string; t0: number; t1: number; a: [number, number, number]; b: [number, number, number]; apex: number; ground?: boolean; hide?: boolean; bounce?: number }
/** Figures' tracks, keyed F<team><position> for fielders and R<player> for the batter and runners. A track runs on past the
 *  play and the turn at bat (a fielder jogging back, a runner trotting off, a batter down to first on a walk) until its last
 *  stretch ends; `exits` leave the field at the end of theirs. `t0`, `tEnd`: the first and last moments of any of them. */
interface Tracks { t0: number; tEnd: number; actors: Map<string, Seg[]>; exits: Set<string> }
/** A ball in play, or runners going on a pitch: every figure's track and the ball's. `t1`: when the play is over (the next
 *  pitch comes after it). `tKnown`: when a fan would know how it came out. */
interface Play extends Tracks { t1: number; tKnown: number; ball: BallSeg[]; cheer: [number, number][] }
/** One Retrosheet record: what happened on a pitch (or a throw to a base), with the bases, outs and score either side of it.
 *  `trail`: the batter's walk to first, or back to the dugout, after a turn at bat that ends with no play. */
interface Event { ev: Ev; k: number; before: State; after: State; text: string; play?: Play; trail?: Tracks; tKnown: number; tSettled: number }
interface PA { inning: number; half: 0 | 1; batter: string; role: number; pitches: Pitch[]; events: Event[]; recon: boolean; t0: number; t1: number; before: State; after: State;
  /** Fielders replaced as this turn begins, in the middle of an inning (a new pitcher, mostly). */
  changes?: { team: 0 | 1; pos: number; old: string }[] }

const BASE_NAME = ['home', 'first', 'second', 'third', 'home'];
/** The walking figure for a point `d` feet along the way: a step every 2.6 ft. */
/** The stretch of a track that ends last. */
const endOf = (l: Seg[] | undefined) => (l?.length ? l.reduce((a, b) => (b.t1 >= a.t1 ? b : a)) : undefined);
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
  private end = 0; /** When the last out is made, s on the game's clock. */ get over() { return this.end; }

  /** The edge of the park's own field, all the way round (park.ts fieldOutline). */
  private line: P2[] | null;
  constructor(file: PlaysFile, year: number, minutes: number | null, dug?: { home: P2; vis: P2 }, line: P2[] | null = null) {
    this.line = line;
    this.year = year; this.hands = file.hands ?? {}; this.dug = dug ?? dugoutsOf(year);
    const recs = file.rec;
    for (const r of recs) if (r[0] === 's' || r[0] === 'u') { this.names.set(r[1] as string, r[2] as string); this.team.set(r[1] as string, r[3] as 0 | 1); }
    for (const r of recs) if (r[0] === 's' && +r[5] >= 1 && +r[5] <= 9) this.defense[r[3] as 0 | 1].set(+r[5], r[1] as string);
    const timeOfGame = +(recs.find(r => r[0] === 'i' && r[1] === 'timeofgame')?.[2] ?? 0) || minutes || (year < 1930 ? 105 : year < 1960 ? 140 : year < 2000 ? 165 : 180);
    // group the records into turns at bat
    let state = EMPTY(), lastHalf = -1;
    let cur: { inning: number; half: 0 | 1; batter: string; role: number; recs: Rec[] } | null = null;
    const role = new Map<string, number>(), pending: Rec[] = [], placed: [string, number][] = [], subsBefore = new Map<number, Rec[]>();
    const flush = () => {
      if (!cur) return;
      const pa = this.makePA(cur.inning, cur.half, cur.batter, cur.recs, state);
      if (pa) { pa.role = cur.role; state = pa.after; this.pas.push(pa); }
      cur = null;
    };
    recs.forEach((r, i) => {
      if (r[0] === 's' || r[0] === 'u') role.set(r[1] as string, +r[5]);
      if (r[0] === 'u') { pending.push(r); return; }
      if (r[0] === 'r') { placed.push([r[1] as string, +r[2]]); return; }
      if (r[0] !== 'p') return;
      const inning = r[1] as number, half = r[2] as 0 | 1, batter = r[3] as string, ev = String(r[6]).replace(/[#!?]/g, '');
      if (ev === 'NP') return;   // a substitution: the 'u' records before it say who
      if (half !== lastHalf) { flush(); if (lastHalf !== -1) state = { ...EMPTY(), score: state.score }; lastHalf = half; }
      if (placed.length) { flush(); const b = state.bases.slice(); for (const [id, at] of placed.splice(0)) b[at] = id; state = { ...state, bases: b }; }
      if (cur && cur.batter !== batter) flush();
      if (pending.length) { const k = this.pas.length + (cur ? 1 : 0); subsBefore.set(k, [...(subsBefore.get(k) ?? []), ...pending.splice(0)]); }
      if (!cur) cur = { inning, half, batter, role: role.get(batter) ?? 0, recs: [] };
      cur.recs.push(r);
      if (parseEvent(ev, [false, true, true, true]).pa || i === recs.length - 1) flush();
    });
    flush();
    this.reconstructed = this.pas.filter(p => p.recon).length > this.pas.length / 2;
    this.length = this.schedule(timeOfGame * 60, subsBefore);
    for (const r of recs) if (r[0] === 's') this.moves.push([0, r]); for (const [i, l] of subsBefore) for (const r of l) this.moves.push([i, r]);
  }

  private makePA(inning: number, half: 0 | 1, batter: string, recs: Rec[], st: State): PA | null {
    const pitches: Pitch[] = [], events: Event[] = []; let state = st, prevLen = 0, recon = false;
    const h = (k: number) => hash(inning * 31.7 + half * 7.3 + k * 3.31 + this.pas.length * 1.13 + batter.charCodeAt(0) * 0.07);
    for (const r of recs) {
      const pstr = String(r[5] ?? ''), cnt = String(r[4] ?? '??');
      // "99": an out whose play was not written down (390 of them, in 14 games of the 1910s-20s). Drawn as a common out, a
      // ground ball to an infielder or a fly to the outfield, picked per play (an assumption), and the caption says so.
      // What the record does say is kept: a ground ball stays one ("99/G" used to send an outfielder in to first base with
      // it), and "99(1)/FO" is a force at second by the men who usually make it (the right fielder used to carry it there).
      const rec = String(r[6]).replace(/[#!?]/g, ''), unknown = /^99(?=$|[./(])/.test(rec), how = rec.split('.')[0], force = /^99\(([123])\)/.exec(rec);
      const picks = force ? [['64', '46', '54'], ['5', '65', '15'], ['2', '52', '12']][+force[1] - 1] : /\/B?G/.test(how) ? ['63', '43', '53', '31'] : /\/[FL]/.test(how) ? ['8', '7', '9'] : /\/P/.test(how) ? ['6', '4', '3'] : ['63', '43', '53', '8', '7', '9', '6/P', '31'];
      const raw = unknown ? rec.replace(/^99/, picks[Math.floor(h(41 + events.length) * picks.length)]) : rec;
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
    return { inning, half, batter, role: 0, pitches, events, recon, t0: 0, t1: 0, before: st, after: state };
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
    const forced = ev.moves.find(m => m.out && m.from > 0), batterOut = ev.moves.some(m => m.out && m.from === 0);
    if (ev.unknown) return batterOut || !forced ? `${n} is out (the play was not recorded).${moveUp}` : `${runner(forced.from)} is forced out at ${BASE_NAME[forced.to]} (who made the play was not recorded).${moveUp}`;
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
        // every man who handled the ball, in the order of the outs ("8/L.2X2(84)" is 8-4, not 8), and how it was hit
        const all = ev.moves.filter(m => m.out).sort((a, b) => (a.n ?? 0) - (b.n ?? 0)).flatMap(m => m.by).filter((x, i, l) => x !== l[i - 1]).join('-') || chain;
        const into = ev.traj === 'L' ? 'lines' : ev.traj === 'F' ? 'flies' : ev.traj === 'P' ? 'pops' : ev.bunt ? 'bunts' : 'grounds';
        if (outs >= 3) return `${n} ${into} into a triple play, ${all}!`;
        if (outs === 2) return `${n} ${into} into a double play, ${all}.${scored}`;
        if (ev.sf) return `${n} hits a sacrifice fly to ${FIELD[f[0]] ?? 'the outfield'}.${scored}`;
        if (ev.sh) return `${n} sacrifices, ${chain}.${moveUp}`;
        if (!batterOut && forced) return `${n} grounds into a force out, ${chain}.${moveUp}`;   // it used to say he grounded out, and he was safe at first
        if (ev.traj === 'G') return `${n} grounds out, ${f.length > 1 ? chain : `${FIELD[f[0]] ?? ''} unassisted`}.${moveUp}`;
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
      let b0 = -1;
      if (pa.half !== half) {
        if (half !== -1) { b0 = t; t += g * W_BREAK; this.breaks.push({ t0: b0, t1: t, field: pa.half === 0 ? 1 : 0 }); }
        half = pa.half;
      }
      // a change in the field: made as the break begins, so the new man runs out with the others; in the middle of an
      // inning, as the turn begins, and frame() walks the old man off and the new one out (they used to swap in place)
      for (const r of subsBefore.get(i) ?? []) {
        const pos = +r[5], team = r[3] as 0 | 1, old = this.fielder(team, pos, t); if (!(pos >= 1 && pos <= 9) || old === r[1]) continue;
        if (b0 < 0 && i > 0 && team !== pa.half) (pa.changes ??= []).push({ team, pos, old });
        this.defLog.push([b0 >= 0 ? b0 : t, team, pos, r[1] as string]);
      }
      pa.t0 = t; t += g * W_PA;
      pa.pitches.forEach((p, k) => {
        t += g * (p.pickoff ? 0.4 : 1); p.t = t; t += p.pickoff ? PICK : PITCH;
        for (const e of pa.events) if (e.k === k) {
          const kind = e.ev.kind, batted = e.ev.pa && (p.c === 'X' || (p.c === 'N' && !['K', 'W', 'IW', 'HP', 'C'].includes(kind)));
          const runners = e.ev.moves.some(m => (m.from > 0 && (m.to !== m.from || m.out)) || (m.from === 0 && !m.out && !batted && !['W', 'IW', 'HP', 'C'].includes(kind)));
          if (batted || runners) {
            e.play = this.script(pa, e, p.t, batted); t = Math.max(t, e.play.t1 + 1.5);
            e.tKnown = e.play.tKnown; e.tSettled = Math.max(e.tKnown, Math.min(e.play.t1 - 0.5, e.tKnown + 1.2));
          } else {
            e.tKnown = p.t + (p.pickoff ? 0.8 : 0.9); e.tSettled = e.tKnown;
            if (e.ev.pa) e.trail = this.trail(pa, e, p.t);
          }
          const tr = e.play ?? e.trail;
          if (tr) { this.firstBase(tr, e, pa.half === 0 ? 1 : 0, p.t); this.close(tr); }
        }
      });
      pa.t1 = t;
    }
    this.end = t;
    return t + 60;
  }

  /** Where the batter stands in the box: a right-handed hitter on the third-base side. */
  private boxFor(batter: string, field: 0 | 1, t: number): P2 { const s = this.batsLeft(batter, this.fielder(field, 1, t)) ? -1 : 1; return [0.7 - BOX * s, 0.7 + BOX * s]; }
  /** The batter after a turn at bat that ends with no play: down to first and off it to a lead on a walk, a hit batsman or
   *  interference; back to his dugout on a strikeout. (Drawn until the next turn at bat began, he used to vanish halfway.) */
  private trail(pa: PA, e: Event, tRel: number): Tracks {
    const t0 = e.tSettled + 0.1, key = `R${pa.batter}`, box = this.boxFor(pa.batter, pa.half === 0 ? 1 : 0, tRel), bm = e.ev.moves.find(m => m.from === 0);
    const tr: Tracks = { t0, tEnd: t0, actors: new Map(), exits: new Set() };
    if (bm && !bm.out && bm.to >= 1) tr.actors.set(key, [{ t0, t1: t0 + 7, a: box, b: BASES[1], mode: 'jog' }, { t0: t0 + 7, t1: t0 + 8.2, a: BASES[1], b: leadSpot(1, 6), mode: 'walk' }]);
    else { const to = this.dugout(pa.half); tr.exits.add(key); tr.actors.set(key, [{ t0, t1: t0 + dist(box, to) / 6.5, a: box, b: to, mode: 'walk' }]); }
    return tr;
  }
  /** The first baseman, where a play he has no part in changes whether he holds a runner on: over to his new place as it
   *  settles (he used to jump there). */
  private firstBase(tr: Tracks, e: Event, field: 0 | 1, tRel: number) {
    const key = `F${field}3`, hb = holding(e.before.bases), ha = holding(e.after.bases);
    if (tr.actors.has(key) || hb === ha) return;
    const t0 = e.tSettled - 0.3, t1 = Math.max(e.tSettled + 2, tRel + 5.5), a = hb ? holdAt(t0 - tRel) : SPOTS[3], b = ha ? holdAt(99) : SPOTS[3];
    tr.actors.set(key, [{ t0, t1, a, b, mode: dist(a, b) / (t1 - t0) > 5 ? 'jog' : 'walk' }]);
  }
  /** Each track in time order (a throw in a rundown can come before a run written down ahead of it), and its span. */
  private close(tr: Tracks) { for (const l of tr.actors.values()) { l.sort((a, b) => a.t0 - b.t0); tr.t0 = Math.min(tr.t0, l[0].t0); tr.tEnd = Math.max(tr.tEnd, endOf(l)!.t1); } }
  /** Everyone on the field just before `t0`: where a change of sides, or the end of the game, takes them off from. */
  private carry(t0: number): ActorState[] { let c = this.carried.get(t0); if (!c) this.carried.set(t0, c = this.frame(t0 - 1e-3).actors); return c; }
  private carried = new Map<number, ActorState[]>();

  // ---- a ball in play, or runners going on a pitch ---------------------------------------------
  private script(pa: PA, e: Event, tRel: number, batted: boolean): Play {
    const ev = e.ev, field = (pa.half === 0 ? 1 : 0) as 0 | 1, offense = pa.half, h = (k: number) => hash(tRel * 0.013 + k * 7.77 + pa.inning);
    const play: Play = { t0: tRel - 1, t1: tRel + 2, tEnd: tRel + 2, tKnown: tRel + 1, actors: new Map(), ball: [], exits: new Set(), cheer: [] };
    const tc = tRel + 0.45;   // the ball reaches the plate
    const seg = (key: string, s: Seg) => { const l = play.actors.get(key) ?? []; l.push(s); play.actors.set(key, l); };
    // where each man starts from is where frame() draws him until then: the first baseman holding a runner on is off his
    // usual place, the runners are off their bags, the batter is in the box
    const holdB = holding(e.before.bases), holdA = holding(e.after.bases), over = e.after.outs >= 3;
    const F = (pos: number) => `F${field}${pos}`, spot = (pos: number, t = tRel): P2 => (pos === 3 && holdB ? holdAt(t - tRel) : SPOTS[pos]);
    const rest = (pos: number): P2 => (pos === 3 && holdA ? holdAt(99) : pos === 1 ? OFF_RUBBER : SPOTS[pos]);   // where he goes back to
    const pk = !!pa.pitches[e.k]?.pickoff, runFrom = (bag: number, t: number) => leadSpot(bag, leadOff(bag, t - tRel, pk));
    const box = this.boxFor(pa.batter, field, tRel);
    const ballSeg = (b: BallSeg) => { play.ball.push(b); play.t1 = Math.max(play.t1, b.t1); };
    const runTime = (a: P2, b: P2, v = 24) => dist(a, b) / v;
    const throwT = (a: P2, b: P2) => 0.45 + dist(a, b) / (dist(a, b) > 150 ? 125 : 105);
    const H = (p: P2, z: number): [number, number, number] => [p[0], p[1], z];
    const thrower = (pos: number) => this.throwsLeft(this.fielder(field, pos, tRel));
    const before = e.before.bases, wall = (deg: number) => this.wallAt(deg), outs = ev.moves.filter(m => m.out);
    let hold: P2 = [-3.3, -3.3], tHold = tc + 0.1, holder = 2, air = false;
    if (batted) {
      // a hit with no fielder written down, and a runner thrown out by an outfielder ("D.1XH(92)"): he is the one who ran it down.
      // (Another outfielder used to get the ball, and this one ran in to the base to take his throw.)
      const relay = ev.fielders.length ? 0 : [...outs].sort((a, b) => (a.n ?? 0) - (b.n ?? 0)).find(m => m.by.length)?.by[0] ?? 0;
      const f0 = ev.fielders[0] ?? 0, locDigits = ev.loc.replace(/[A-Z]/g, ''), key = locDigits.length > 2 ? locDigits.slice(0, 2) : locDigits || (f0 ? String(f0) : relay >= 7 ? String(relay) : '');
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
        ballSeg({ t0: tc, t1: tf, a: CONTACT, b: H(land, 18), apex: 75 + h(7) * 40 });
        ballSeg({ t0: tf, t1: tf + 0.4, a: H(land, 18), b: H(land, 18), apex: 0, hide: true });
        const of = f0 >= 7 ? f0 : ofFor(ang), to = this.within(spot(of), polar(ang, W - 6)), ta = tc + 0.3 + runTime(spot(of), to, 22);
        seg(F(of), { t0: tc + 0.3, t1: ta, a: spot(of), b: to, mode: 'run' });
        seg(F(of), { t0: ta, t1: tf + 2.5, a: to, b: to, mode: 'stand', pose: 'stand', face: faceTo(to, land) });   // upright, watching it go: he used to crouch at the wall, hands on knees
        hold = [42, 42]; tHold = tf + 2.5; holder = 1; play.tKnown = tf - 0.4;
        play.cheer.push([tc + 1.2, offense === 1 ? 0.5 : 0.1], [tf, offense === 1 ? 1 : 0.12]);
      } else if (ev.kind === 'out' && traj !== 'G' && batterOutInAir) {
        // caught in the air
        const f = f0 || nearest(polar(ang, 200)), base = spot(f, tc + 0.2);
        const d = f === 2 ? 25 + h(8) * 25 : ev.bunt ? 20 + h(8) * 25 : traj === 'L' ? len(base) * (0.85 + h(8) * 0.2) : len(base) * (0.88 + h(8) * 0.22) * deep;
        let at: P2 = f === 2 ? polar(ev.foul || h(9) < 0.6 ? (h(9) < 0.3 ? -25 - h(9) * 60 : 115 + h(9) * 60) : 45, d) : polar(f >= 7 ? ang : angOf(base) + (ang - angOf(base)) * 0.5, Math.min(d, W - 8));
        const hang = traj === 'L' ? 0.6 + dist([0, 0], at) / 120 : ev.bunt ? 2.2 + h(10) * 0.8 : traj === 'P' ? 3.8 + h(10) * 1.4 : 3.2 + dist([0, 0], at) / 250 + h(10) * 0.8;
        const tf = tc + hang, reach = (f >= 7 ? 26 : 21) * Math.max(0.1, tf - tc - 0.45);
        // it was caught, so it came down where he could get to: no further than he runs before it does (else he skated there)
        if (dist(base, at) > reach) at = lerp(base, at, reach / dist(base, at));
        at = this.within(base, at);
        const arrive = Math.min(tf - 0.25, tc + 0.2 + runTime(base, at, f >= 7 ? 24 : 18));
        ballSeg({ t0: tc, t1: tf, a: CONTACT, b: H(at, 5.5), apex: traj === 'L' ? 4 : ev.bunt ? 16 + h(11) * 10 : traj === 'P' ? 70 + h(11) * 40 : 55 + dist([0, 0], at) / 6 });
        seg(F(f), { t0: tc + 0.2, t1: Math.max(tc + 0.3, arrive), a: base, b: at, mode: 'run' });
        seg(F(f), { t0: Math.max(tc + 0.3, arrive), t1: tf + 0.6, a: at, b: at, mode: 'stand', pose: 'catchUp', tk: tf, face: faceTo(at, [0, 0]) });
        hold = at; tHold = tf + 0.3; holder = f; air = true; play.tKnown = tf;
        play.cheer.push([tf, offense === 0 ? 0.55 : 0.08]);
      } else {
        const hit = ['S', 'D', 'T'].includes(ev.kind), infieldHit = hit && f0 >= 1 && f0 <= 6;
        if ((hit && !infieldHit) || (!f0 && relay >= 7 && ev.kind !== 'out')) {
          // a hit through to the outfield: it lands or rolls through, and an outfielder runs it down
          const isS = ev.kind !== 'D' && ev.kind !== 'T', landD = isS ? 150 + h(12) * 70 : Math.min(W - 15, (ev.kind === 'T' ? 300 : 270) + h(12) * 70);
          const land = polar(ang, landD), tl = tc + (traj === 'G' ? landD / 95 : traj === 'L' ? landD / 115 : 2.8 + landD / 220);
          if (traj === 'G') ballSeg({ t0: tc, t1: tl, a: CONTACT, b: H(land, 0.3), apex: 2, ground: true, bounce: 3 });
          else ballSeg({ t0: tc, t1: tl, a: CONTACT, b: H(land, 0.3), apex: traj === 'L' ? 10 + landD / 30 : 50 + landD / 8 });
          const of = f0 >= 7 ? f0 : relay >= 7 ? relay : ofFor(ang), ofb = spot(of);
          const stop = this.within(ofb, isS ? lerp(land, ofb, 0.55) : polar(ang + (h(13) - 0.5) * 6, W - 4));
          const tr = tl + dist(land, stop) / (isS ? 45 : 40);
          ballSeg({ t0: tl, t1: tr, a: H(land, 0.3), b: H(stop, 0.25), apex: 0.6, ground: true, bounce: isS ? 2 : 3 });
          const reach = tc + 0.25 + runTime(ofb, stop, 24), tg = Math.max(tr + 0.15, reach + 0.2);
          seg(F(of), { t0: tc + 0.25, t1: tg - 0.2, a: ofb, b: stop, mode: 'run' });
          seg(F(of), { t0: tg - 0.2, t1: tg + 0.35, a: stop, b: stop, mode: 'stand', pose: 'scoop', tk: tg, face: faceTo(stop, [0, 0]) });
          hold = stop; tHold = tg + 0.35; holder = of; play.tKnown = tl;
          play.cheer.push([tl, offense === 1 ? (isS ? 0.7 : 0.9) : 0.1]);
        } else {
          // on the ground to a fielder: a ground out, an infield hit, an error, a fielder's choice
          const f = f0 || nearest(polar(ang, 110)), base = spot(f, tc + 0.12);
          let at: P2 = f === 1 ? [36 + h(14) * 8, 36 + h(14) * 8] : f === 2 ? polar(ang, 8 + h(14) * 10) : polar(angOf(base) + (ang - angOf(base)) * 0.4, len(base) * (0.92 + h(14) * 0.1));
          if (ev.bunt) at = polar(ang, f === 2 ? 10 + h(15) * 8 : 30 + h(15) * 22);
          if (traj !== 'G' && !ev.bunt) at = polar(angOf(base), len(base) * 0.97);   // a liner or a pop that was not caught
          const tf = tc + (ev.bunt ? len(at) / 35 + 0.3 : traj === 'G' ? len(at) / 88 + 0.1 : traj === 'L' ? len(at) / 110 : 3.5);
          const reach = 21 * Math.max(0.1, tf - tc - 0.2); if (dist(base, at) > reach) at = lerp(base, at, reach / dist(base, at));   // met where he can reach it
          at = this.within(base, at);
          const arrive = Math.min(tf - 0.05, tc + 0.15 + runTime(base, at, 16));
          ballSeg(traj === 'G' || ev.bunt ? { t0: tc, t1: tf, a: CONTACT, b: H(at, 0.6), apex: ev.bunt ? 0.8 : 3, ground: true, bounce: ev.bunt ? 1 : 3 } : { t0: tc, t1: tf, a: CONTACT, b: H(at, 4), apex: traj === 'L' ? 3 : 60 });
          seg(F(f), { t0: tc + 0.12, t1: Math.max(tc + 0.2, arrive), a: base, b: at, mode: 'run' });
          const bobble = ev.kind === 'E' ? 0.9 : 0;
          seg(F(f), { t0: Math.max(tc + 0.2, arrive), t1: tf + 0.35 + bobble, a: at, b: at, mode: 'stand', pose: traj === 'G' || ev.bunt ? 'scoop' : 'catchUp', tk: tf, face: faceTo(at, [0, 0]) });
          hold = at; tHold = tf + 0.3 + bobble; holder = f; play.tKnown = tf + 1.6;
          if (infieldHit || ev.kind === 'E') play.cheer.push([tf + 1.6, offense === 1 ? 0.55 : 0.08]);
        }
      }
    } else if (ev.kind === 'WP' || ev.kind === 'PB') {
      // it gets by the catcher, who chases it to the backstop
      // off to one side or the other: straight back he ran through the plate umpire, who stands behind him
      const to = this.within(spot(2), polar(225 + (h(17) < 0.5 ? -1 : 1) * (45 + h(18) * 20), 42 + h(16) * 28));
      ballSeg({ t0: tc, t1: tc + 1.6, a: [-2, -2, 1.5], b: H(to, 0.3), apex: 1.2, ground: true, bounce: 2 });
      const ta = Math.max(tc + 1.9, tc + 0.3 + runTime(spot(2), to, 22));   // at a run: it took him 1.6 s whatever the distance
      seg(F(2), { t0: tc + 0.3, t1: ta, a: spot(2), b: to, mode: 'run' });
      seg(F(2), { t0: ta, t1: ta + 0.5, a: to, b: to, mode: 'stand', pose: 'scoop', tk: ta + 0.2, face: faceTo(to, [0, 0]) });
      hold = to; tHold = ta + 0.5; play.tKnown = tc + 0.8;
    } else if (ev.kind === 'PO' || ev.kind === 'POCS') { hold = [40.5, 40.5]; tHold = tRel + 0.35; holder = 1; play.tKnown = tRel + 1.2; }
    else play.tKnown = tc + 2.5;
    // ---- throws: to put each runner out, through the fielders who handled the ball, in the order Retrosheet gives them
    // in the order they were made ("63/DP.1X3(35)": the batter at first, then the runner at third; the batter used to come last always)
    const order = outs.filter(m => !(m.from === 0 && m.to === 0)).sort((a, b) => (a.n ?? 0) - (b.n ?? 0));
    const arriveBall = new Map<number, number>();
    const coverFor = (base: number, avoid: number) => base === 1 ? (avoid === 3 ? 1 : 3) : base === 2 ? (avoid === 6 || avoid === 5 ? 4 : 6) : base === 3 ? 5 : 2;
    let cur = holder, ballAt = hold, tBall = tHold, firstOut = Infinity;
    for (const m of order) {
      const at = Math.min(4, m.to), bp = COVER[at === 0 ? 1 : at], prev = COVER[at <= 1 ? 4 : at - 1];
      let chain = m.by.length ? m.by : [coverFor(at, cur)];
      // an outfielder does not make the out at a base himself from the outfield: the man who covers it takes his throw
      const lastMan = chain[chain.length - 1]; if (lastMan >= 7 && dist(lastMan === cur ? ballAt : spot(lastMan), bp) > 120) chain = [...chain, coverFor(at, lastMan)];
      const rundown = chain.length >= 4 || new Set(chain).size < chain.length;
      chain.forEach((f, ci) => {
        // with no ball in play the first man in the first chain has it already (the pitcher, when a runner breaks for home
        // in his windup): he used to run in from his place as if covering
        if (!batted && m === order[0] && ci === 0 && f !== cur) { cur = f; ballAt = spot(f); return; }
        if (f === cur) {   // the man with the ball: he takes it to the bag himself if he is the last in the chain
          if (ci === chain.length - 1 && dist(ballAt, bp) > 3) { const tt = tBall + runTime(ballAt, bp, 18); seg(F(f), { t0: tBall, t1: tt, a: ballAt, b: bp, mode: 'run' }); ballAt = bp; tBall = tt; }
          return;
        }
        // the cover man runs to the bag from where he is: his place, or where his last part in the play left him (in a
        // rundown the same men cover again and again), and not before he is free
        const was = endOf(play.actors.get(F(f))), free = was ? was.t1 : tc + 0.3, from0 = was ? was.b : spot(f, free);
        // Only the last man takes it at the bag. One before him is a relay: he takes the throw on its way, near where he is
        // (a cutoff man goes out up to 80 ft toward an outfielder's throw, an infielder 30 ft); in a rundown, short of
        // whichever of the two bags is his. (They all used to run to the bag and stand inside each other: 82 times in 50 games.)
        let to = bp;
        if (ci < chain.length - 1) {
          if (rundown) { const mine = dist(SPOTS[f], bp) <= dist(SPOTS[f], prev) ? bp : prev; to = lerp(mine, mine === bp ? prev : bp, 0.15 + 0.07 * ci); }
          else { const ab = sub(bp, ballAt), k = clamp(((from0[0] - ballAt[0]) * ab[0] + (from0[1] - ballAt[1]) * ab[1]) / (ab[0] * ab[0] + ab[1] * ab[1] || 1), 0.3, 0.7), on = lerp(ballAt, bp, k), far = dist(from0, on), most = cur >= 7 ? 80 : 30; to = far > most ? lerp(from0, on, most / far) : on; }
          to = this.within(from0, to, 2);
        }
        const early = free + runTime(from0, to, 22);
        let tt = tBall + throwT(ballAt, to);
        if (tt - 0.4 < early) { tBall += early - (tt - 0.4); tt = tBall + throwT(ballAt, to); }   // held until the cover man can be there
        const tr = Math.max(free + 0.2, Math.min(tt - 0.4, free + 0.1 + runTime(from0, to, 20))), t0 = Math.max(free, tr - runTime(from0, to, 20));
        seg(F(f), { t0, t1: tr, a: was ? was.b : spot(f, t0), b: to, mode: 'run' });
        seg(F(f), { t0: tr, t1: tt + 0.5, a: to, b: to, mode: 'stand', pose: 'await', tk: tt, face: faceTo(to, ballAt) });
        seg(F(cur), { t0: tBall - 0.05, t1: tBall + 0.45, a: ballAt, b: ballAt, mode: 'stand', pose: 'throw', tk: tBall + 0.3, face: faceDir(throwFace(sub(to, ballAt), thrower(cur))) });
        ballSeg({ by: F(cur), t0: tBall + 0.3, t1: tt, a: H(ballAt, 5.5), b: H(to, 4.5), apex: dist(ballAt, to) / 25 });
        cur = f; ballAt = to; tBall = tt;
      });
      arriveBall.set(m.from, tBall + 0.25); firstOut = Math.min(firstOut, tBall);
      play.cheer.push([tBall, offense === 0 ? 0.35 : 0.04]);
    }
    if (batted && !air && order.length && ev.kind === 'out') play.tKnown = firstOut;
    // the first baseman holding a runner on stands on the bag. Where another man takes the throw there or brings the ball himself (a bunt, "14/SH": the
    // second baseman covers) he has charged the bunt, or stepped off: the two used to stand inside each other
    if (!play.actors.has(F(3)) && dist(spot(3), COVER[1]) < 12 && [...play.actors].some(([k, l]) => k.startsWith('F') && l.some(s => dist(s.b, COVER[1]) < 3))) {
      const to: P2 = ev.bunt || ev.sh ? [60, 8] : [74, 15], t1 = tc - 0.1 + runTime(spot(3), to, 17);
      seg(F(3), { t0: tc - 0.1, t1, a: spot(3), b: to, mode: 'run' }); seg(F(3), { t0: t1, t1: t1 + 1.5, a: to, b: to, mode: 'stand', pose: 'stand', face: faceTo(to, hold) });
    }
    // ---- runners: round the bases, out where the throw beat them
    const hr = ev.kind === 'HR';
    for (const m of ev.moves) {
      const id = m.from === 0 ? pa.batter : before[m.from]; if (!id) continue;
      if (m.from === 0 && m.to === 0 && m.out) continue;   // out at the plate: below (he ran to first and off as well, two tracks)
      const key = `R${id}`, walkLike = !batted && m.from === 0;
      const start = m.from === 0 ? (walkLike ? tc + 1.2 : tc + (hr ? 1.0 : 0.55))
        : batted ? (air ? tHold + 0.1 : traj0(ev) === 'F' ? tc + 0.6 : tc + 0.15) : tRel - 0.4;
      if (m.out && m.to === m.from && m.from > 0) {   // doubled off or picked off: back to the bag too late
        const off = lerp(BASES[m.from], BASES[m.from + 1], 0.14), ta = arriveBall.get(m.from) ?? tHold + 0.5;
        seg(key, { t0: start - 0.6, t1: start, a: runFrom(m.from, start - 0.6), b: off, mode: 'run' });
        seg(key, { t0: Math.max(start, ta - 0.9), t1: ta, a: off, b: BASES[m.from], mode: 'run' });
        play.exits.add(key); seg(key, { t0: ta + 0.8, t1: ta + 8, a: BASES[m.from], b: this.dugout(offense), mode: 'jog' });
        continue;
      }
      const end = m.out ? Math.max(m.from + 1, Math.min(4, m.to)) : m.to, path: P2[] = [m.from === 0 ? box : runFrom(m.from, start)];
      for (let b = m.from + 1; b <= end; b++) path.push(BASES[b]);
      if (path.length < 2) continue;
      if (air && m.from > 0) {   // caught in the air: back to the bag to tag up, and go when it is caught
        const tb = Math.min(tc + 1, start - 0.2), B = BASES[m.from];
        seg(key, { t0: tc + 0.4, t1: tb, a: runFrom(m.from, tc + 0.4), b: B, mode: 'run' });
        seg(key, { t0: tb, t1: start, a: B, b: B, mode: 'stand', pose: 'lead', face: faceTo(B, BASES[m.from + 1]) });
        path[0] = B;
      }
      let total = 0; for (let k = 1; k < path.length; k++) total += dist(path[k - 1], path[k]);
      const speed = hr ? 17 : walkLike ? 13 : m.from === 0 ? 23 : 24;
      let tEnd = start + total / speed;
      if (m.out) { const tb = arriveBall.get(m.from); if (tb !== undefined) tEnd = Math.max(tEnd, tb + 0.15); }
      let t = start;
      for (let k = 1; k < path.length; k++) { const dt = (tEnd - start) * (dist(path[k - 1], path[k]) / total); seg(key, { t0: t, t1: t + dt, a: path[k - 1], b: path[k], mode: hr || walkLike ? 'jog' : 'run', slide: k === path.length - 1 && end >= 2 && !hr && !walkLike && !air && (m.out || arriveBall.has(m.from) || /SB|CS/.test(ev.kind)) }); t += dt; }
      const last = path[path.length - 1];
      if (m.out || m.to >= 4) {
        const wait = m.to >= 4 && !m.out ? 1.4 : 0.8;
        play.exits.add(key);
        seg(key, { t0: tEnd, t1: tEnd + wait, a: last, b: last, mode: 'stand', pose: 'stand', face: faceTo(last, [45, 45]) });
        seg(key, { t0: tEnd + wait, t1: tEnd + wait + dist(last, this.dugout(offense)) / 9, a: last, b: this.dugout(offense), mode: 'jog' });
        if (m.to >= 4 && !m.out) play.cheer.push([tEnd, offense === 1 ? 0.85 : 0.04]);
      } else {
        seg(key, { t0: tEnd, t1: tEnd + 1.5, a: last, b: last, mode: 'stand', pose: 'stand', face: faceTo(last, [0, 0]) });
        if (!over) seg(key, { t0: tEnd + 1.5, t1: tEnd + 2.7, a: last, b: leadSpot(end, end === 3 ? 4 : 6), mode: 'walk' });   // and off it to his lead
      }
      play.t1 = Math.max(play.t1, tEnd + 1);
    }
    // the batter out at the plate: caught in the air, he runs partway down the line and walks back to his dugout; struck out
    // (with the runners going), he walks off
    const bm = ev.moves.find(m => m.from === 0);
    if (bm && bm.out && bm.to === 0) {
      const key = `R${pa.batter}`, dug = this.dugout(offense); play.exits.add(key);
      if (batted) {
        seg(key, { t0: tc + 0.55, t1: tc + 0.55 + 45 / 20, a: box, b: [32, 0.7], mode: 'run' });
        seg(key, { t0: tc + 0.55 + 45 / 20, t1: tc + 0.55 + 45 / 20 + dist([32, 0.7], dug) / 7, a: [32, 0.7], b: dug, mode: 'walk' });
      } else seg(key, { t0: tc + 1.2, t1: tc + 1.2 + dist(box, dug) / 6.5, a: box, b: dug, mode: 'walk' });
    }
    // ---- the ball back to the pitcher once the runners have stopped: through the cutoff man from the outfield
    const pitcherAt: P2 = [41, 41];
    let tBack = Math.max(play.t1, tBall + 0.6);
    if (dist(ballAt, pitcherAt) > 160) {
      const cut = lerp(ballAt, [62, 62], 0.55), relay = angOf(ballAt) > 45 ? 6 : 4, t1 = tBall + throwT(ballAt, cut);
      seg(F(relay), { t0: Math.max(tc + 0.3, Math.min(tBall - 1.5, t1 - 0.3 - runTime(spot(relay), cut, 22))), t1: t1 - 0.3, a: spot(relay), b: cut, mode: 'run' });
      seg(F(relay), { t0: t1 - 0.3, t1: t1 + 0.5, a: cut, b: cut, mode: 'stand', pose: 'await', tk: t1, face: faceTo(cut, ballAt) });
      seg(F(cur), { t0: tBall - 0.05, t1: tBall + 0.45, a: ballAt, b: ballAt, mode: 'stand', pose: 'throw', tk: tBall + 0.3, how: 'long', face: faceDir(throwFace(sub(cut, ballAt), thrower(cur))) });
      ballSeg({ by: F(cur), t0: tBall + 0.3, t1, a: H(ballAt, 5.5), b: H(cut, 5), apex: dist(ballAt, cut) / 18 });
      cur = relay; ballAt = cut; tBall = t1; tBack = Math.max(tBack, t1 + 0.6);
    }
    if (dist(ballAt, pitcherAt) > 4 && cur !== 1) {
      seg(F(cur), { t0: tBack - 0.1, t1: tBack + 0.4, a: ballAt, b: ballAt, mode: 'stand', pose: 'throw', tk: tBack + 0.25, face: faceDir(throwFace(sub(pitcherAt, ballAt), thrower(cur))) });
      const tt = tBack + 0.25 + dist(ballAt, pitcherAt) / 60;
      ballSeg({ by: F(cur), t0: tBack + 0.25, t1: tt, a: H(ballAt, 5), b: H(pitcherAt, 5), apex: 3 + dist(ballAt, pitcherAt) / 30 });
      play.t1 = Math.max(play.t1, tt);
    }
    // every fielder who moved jogs back to his place. The next pitch waits at most four seconds for him; his track runs on
    // after the play (frame() follows it to its end), so he no longer jumps back to his place when the play is over.
    // At the third out everyone stays where he ended until the sides change, which takes each man off from there.
    const horizon = Math.max(play.t1 + 1.5, tRel + 4.2) + 0.5;   // past the end of the turn at bat
    for (const [key, l] of play.actors) {
      const lastSeg = endOf(l)!;
      if (over) { if (!play.exits.has(key) && lastSeg.t1 < horizon) l.push({ t0: lastSeg.t1, t1: horizon, a: lastSeg.b, b: lastSeg.b, mode: 'stand', pose: 'stand', face: lastSeg.face ?? faceTo(lastSeg.a, lastSeg.b) }); continue; }
      if (!key.startsWith('F')) continue;
      const pos = +key.slice(2), from = lastSeg.b, to = rest(pos);
      if (dist(from, to) > 0.5) { const d = dist(from, to), t0 = lastSeg.t1 + 0.4, t1 = t0 + Math.max(0.8, d / 10); l.push({ t0, t1, a: from, b: to, mode: d > 6 ? 'jog' : 'walk' }); play.t1 = Math.max(play.t1, Math.min(t1, t0 + 4)); }
    }
    play.t0 = Math.min(tRel - 1, ...[...play.actors.values()].map(l => l[0].t0)); play.tEnd = play.t1;
    return play;
  }
  /** Where each side's dugout is (players.ts sets it from the park's benches): the Cubs on the third-base side. */
  dug: { home: P2; vis: P2 } = { home: [-32, 92], vis: [92, -32] };
  /** Feet from home to the edge of this park's field at a field angle. By the posted distances alone, which know nothing of the
   *  corners of the wall, outfielders ran up to 40 ft into the bleachers. */
  private wallAt(deg: number): number {
    const l = this.line; if (!l) return wallDistance(this.year)(deg);
    const [x, y] = polar(deg, 1); let best = Infinity;
    for (let i = 0, j = l.length - 1; i < l.length; j = i++) {
      const [ax, ay] = l[j], ex = l[i][0] - ax, ey = l[i][1] - ay, den = x * ey - y * ex; if (Math.abs(den) < 1e-9) continue;
      const d = (ax * ey - ay * ex) / den, k = (ax * y - ay * x) / den; if (k >= 0 && k <= 1 && d > 0 && d < best) best = d;
    }
    return best < Infinity ? best : wallDistance(this.year)(deg);
  }
  /** How far a man can go straight from `a` toward `b`: up to an arm's length from the wall or the stands, never through them. */
  private within(a: P2, b: P2, room = 4): P2 {
    const l = this.line, D = dist(a, b); if (!l || D < 0.1) return b;
    const clear = (p: P2) => { for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const e = sub(l[i], l[j]), w = sub(p, l[j]), k = clamp((w[0] * e[0] + w[1] * e[1]) / (e[0] * e[0] + e[1] * e[1] || 1), 0, 1); if (Math.hypot(w[0] - e[0] * k, w[1] - e[1] * k) < room) return false; } return true; };
    for (let d = 0; d < D; d++) if (!clear(lerp(a, b, d / D))) return lerp(a, b, Math.max(0, d - 1) / D);
    return clear(b) ? b : lerp(a, b, Math.max(0, D - 1) / D);
  }
  private dugout(team: 0 | 1): P2 { return team === 1 ? this.dug.home : this.dug.vis; }

  // ---- what is where, at time t ------------------------------------------------------------------
  /** Bases, outs and score in a turn at bat at time t: after the last event that has settled. */
  /** Every man who came into the game: before which turn at bat, and his record (boards.ts keeps the orders from it). */
  readonly moves: [number, Rec][] = [];
  private stateAt(pa: PA, t: number): State { let s = pa.before; for (const e of pa.events) if (t >= e.tSettled) s = e.after; return s; }

  frame(t: number): Frame {
    const actors: ActorState[] = [], first = this.pas[0], last = this.pas[this.pas.length - 1];
    const hud: Hud = { inning: 1, half: 0, outs: 0, balls: 0, strikes: 0, score: [0, 0], bases: [null, null, null, null], batter: '', pitcher: '', text: '', reconstructed: this.reconstructed, phase: 'game' };
    const res: Frame = { actors, ball: null, hud, cheer: 0, line: [[], []], rel: NaN };
    if (!first) return res;
        const push = (a: ActorState) => { if (a.pose !== 'gone') actors.push(a); };
    const fieldAt = (team: 0 | 1, pos: number, pose: string, p: P2 = SPOTS[pos], face?: number, more?: Partial<ActorState>) => {
      const id = this.fielder(team, pos, Math.max(0, t));
      push({ id, team, pos, pose, u: p[0], v: p[1], face: face ?? faceTo(p, pos === 2 ? [60, 60] : [0.6, 0.6]), lefty: this.throwsLeft(id), y: mound(p), ...more });
    };
    // the battery at work: the pitcher by the seconds to his release, the catcher up after the ball is in to throw it back
    let nextIn = Infinity;   // seconds to the next pitch
    const battery = (team: 0 | 1, pos: 1 | 2, rel: number, how: string, back: boolean) => {
      const id = this.fielder(team, pos, Math.max(0, t)), left = this.throwsLeft(id);
      if (pos === 1) return fieldAt(team, 1, 'pitch', SPOTS[1], faceDir(throwFace([-1, -1], left)), { rel, how });
      if (back && rel > 1.2 && rel < 3.3) return rel < 1.75 ? fieldAt(team, 2, 'stand') : fieldAt(team, 2, 'throw', SPOTS[2], faceDir(throwFace([1, 1], left)), { rel: rel - THROWN });
      fieldAt(team, 2, rel > -5.9 && rel < (back ? 1.2 : 3.8) || nextIn < 5.9 ? 'catcher' : 'stand', undefined, undefined, { how: 'wait' });   // down when the pitcher leans in for his sign
    };
    // ---- before the game: the home side takes the field two and a half minutes ahead and the pitcher throws his warm-ups
    if (t < first.t0) {
      hud.phase = 'pre'; hud.text = t < first.t0 - 150 ? 'Before the game.' : 'The home side takes the field.';
      if (t >= first.t0 - 150) {
        const k = clamp((t - (first.t0 - 150)) / 25, 0, 1), rel = ((t - first.t0 + 150) % 13) - 7; res.rel = k >= 1 ? rel : NaN;
        for (let pos = 1; pos <= 9; pos++) {
          const s0 = SPOTS[pos], from = this.dugout(1), p = lerp(from, s0, ramp(k, 25));
          if (k < 1) { fieldAt(1, pos, 'run', p, faceTo(from, s0)); continue; }
          if (pos < 3) battery(1, pos as 1 | 2, rel, 'wind', true); else fieldAt(1, pos, pos >= 7 ? 'outfield' : 'stand');
        }
        if (k >= 1) this.pitched(res, 1, 'C', rel, Math.floor((t - first.t0 + 150) / 13), t);
      }
      if (t >= first.t0 - 40) {   // the first batter out of the dugout to the on-deck circle
        const od: P2 = onDeck(this.year, first.half === 0 ? 0 : 1), from = this.dugout(first.half), k = (t - first.t0 + 40) / (dist(from, od) / 5), q = lerp(from, od, ramp(k, 10));
        push({ id: first.batter, team: first.half, pose: k < 1 ? 'walk' : 'ondeck', u: q[0], v: q[1], face: k < 1 ? faceTo(from, od) : faceTo(od, [0, 0]), lefty: this.batsLeft(first.batter, this.fielder(1, 1, 0)) });
      }
      res.line = [[], []]; hud.score = [0, 0]; return res;
    }
    // men leaving the field from where they stood just before `t0`: the side in the field at a run, the side at bat at a jog,
    // each gone at his dugout. `od`: the next half's first batter, who goes to the on-deck circle instead and waits there.
    // Returns whether he was on the field. (They used to start from their places, or vanish: a jump at every change of sides.)
    const leave = (t0: number, od?: { id: string; at: P2; lefty: boolean }, skip?: Set<string>) => {
      let came = false;
      for (const a of this.carry(t0)) {
        if (skip?.has(a.id)) continue;
        const from: P2 = [a.u, a.v], toOd = od?.id === a.id, to = toOd ? od!.at : this.dugout(a.team), fielder = a.pos !== undefined;
        const k = (t - t0) / Math.max(0.1, dist(from, to) / (fielder ? 12 : 8)); came ||= toOd;
        if (k < 1) { const p = lerp(from, to, ramp(k, dist(from, to) / 10)); push({ ...a, rel: undefined, how: undefined, pose: 'run', u: p[0], v: p[1], face: faceTo(from, to), y: mound(p) }); }
        else if (toOd) push({ id: a.id, team: a.team, pose: 'ondeck', u: to[0], v: to[1], face: faceTo(to, [0, 0]), lefty: od!.lefty });
      }
      return came;
    };
    // ---- after the game: both sides leave the field
    if (t > this.end) {
      const s = last.after; hud.phase = 'post'; hud.score = s.score; hud.inning = last.inning; hud.half = last.half; hud.outs = 3;
      hud.text = `Final: ${s.score[0]}–${s.score[1]}.`;
      leave(this.end);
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
    if (!brk) hud.turn = { n: i, id: pa.batter, role: pa.role, since: t - pa.t0, next: (pa.pitches.find(p => p.t > t)?.t ?? Infinity) - t };
    let text = `${this.short(pa.batter)} at bat.`; for (const e of pa.events) if (t >= e.tKnown && e.text) text = e.text; hud.text = text;
    res.line = this.lineAt(t);
    // the crowd: a roar for the home side's hits and runs, a cheer for the visitors' outs
    for (const p of [this.pas[i - 1], pa]) for (const e of p?.events ?? []) for (const [tc, k] of e.play?.cheer ?? []) if (t >= tc) res.cheer = Math.max(res.cheer, k * Math.exp(-(t - tc) / 5));
    // ---- between half innings: one side runs off, the other runs out, the pitcher throws a few warm-ups
    if (brk) {
      const dur = brk.t1 - brk.t0, next = this.pas[i + 1], newP = this.fielder(brk.field, 1, t);
      hud.text = pa.half === 0 ? `Middle of the ${ord(pa.inning)}.` : `End of the ${ord(pa.inning)}.`; hud.outs = 3; hud.bases = [null, null, null, null];
      // everyone leaves from where he stood at the last out; the next half's first batter to the on-deck circle, out of the
      // dugout if he was not on the field (a pinch hitter, a designated hitter). He was drawn there from the start, so a
      // fielder who led off the next half stood in two places at once.
      const od: P2 = onDeck(this.year, next?.half === 0 ? 0 : 1), lefty = next ? this.batsLeft(next.batter, newP) : false;
      // the other side runs out, each man at a run once the first is off (sooner in a short break, so all are out four
      // seconds before the first pitch); the pitcher throws his warm-ups once he and the catcher are in place. One of them
      // still out at the last out (a runner left on base) goes in first, and out once he is in, if there is time; if not,
      // straight from where he stood to his place. (He was drawn twice: walking in, and running out of the dugout.)
      const dug = this.dugout(brk.field), carried = this.carry(brk.t0), straight = new Set<string>();
      const outs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(pos => {
        if (!pos) return { from: dug, run: 1, go: Infinity };
        const id = this.fielder(brk.field, pos, t), c = carried.find(a => a.id === id && a.team === brk.field);
        let from = dug, run = dist(dug, SPOTS[pos]) / 13, go = Math.max(brk.t0 + 0.1 * dur, Math.min(brk.t0 + 0.45 * dur, brk.t1 - 4 - run));
        if (c) {
          const back = brk.t0 + dist([c.u, c.v], dug) / 8 + 1.5;
          if (back + run <= brk.t1 - 4) go = Math.max(go, back);
          else { from = [c.u, c.v]; run = Math.max(0.1, dist(from, SPOTS[pos]) / 13); go = brk.t0; straight.add(id); }
        }
        return { from, run, go };
      });
      if (!leave(brk.t0, next && { id: next.batter, at: od, lefty }, straight) && next) {
        const from = this.dugout(next.half), k = (t - brk.t0 - 5) / (dist(from, od) / 5);
        if (k >= 0) { const p = lerp(from, od, ramp(k, 10)); push({ id: next.batter, team: next.half, pose: k < 1 ? 'walk' : 'ondeck', u: p[0], v: p[1], face: k < 1 ? faceTo(from, od) : faceTo(od, [0, 0]), lefty }); }
      }
      // a runner the next half starts with (Retrosheet has one on second at the start of each extra inning from 2020, as
      // in the 2022 game) jogs out of the dugout to his lead before the first pitch, once he is in from the field (he
      // used to appear on the bag)
      for (let b = 1; b <= 3; b++) {
        const id = next?.before.bases[b]; if (!id) continue;
        const to = leadSpot(b, leadOff(b, -99)), from = this.dugout(next!.half), c = carried.find(a => a.id === id), jog = dist(from, to) / 8;
        const ts = Math.max(c ? brk.t0 + dist([c.u, c.v], from) / (c.pos !== undefined ? 12 : 8) + 1 : brk.t0, brk.t1 - jog - 8);
        if (t < ts) continue;
        const k = Math.min(1, (t - ts) / jog), p = lerp(from, to, ramp(k, jog));
        push({ id, team: next!.half, pose: k < 1 ? 'run' : 'stand', u: p[0], v: p[1], face: k < 1 ? faceTo(from, to) : faceTo(to, [0, 0]), lefty: false });
      }
      const tw = Math.max(brk.t0 + 0.65 * dur, ...[1, 2].map(pos => outs[pos].go + outs[pos].run));
      const rel = t > tw + 4 && brk.t1 - t > 6 ? ((t - tw) % 12) - 7 : NaN; res.rel = rel;
      for (let pos = 1; pos <= 9; pos++) {
        const s0 = SPOTS[pos], { from, run, go } = outs[pos]; if (t < go) continue;
        const kk = (t - go) / run;
        if (kk < 1) { const p = lerp(from, s0, ramp(kk, run)); fieldAt(brk.field, pos, 'run', p, faceTo(from, s0)); }
        else if (pos < 3) battery(brk.field, pos as 1 | 2, rel, 'wind', true); else fieldAt(brk.field, pos, pos >= 7 ? 'outfield' : 'stand', SPOTS[pos], undefined, { how: 'wait' });
      }
      if (!isNaN(rel)) { this.pitched(res, brk.field, 'C', rel, Math.floor((t - tw) / 12), t); res.wait = { since: rel < 0 ? rel + 12 : rel, next: rel < 0 ? -rel : 12 - rel, n: Math.floor((t - tw - 7) / 12) }; }
      return res;
    }
    // ---- the turn at bat
    const ev = pa.events.find(e => e.play && t >= e.play.t0 - 0.5 && t <= e.play.t1 + 0.5), play = ev?.play ?? null;
    const prevPa = this.pas[i - 1]?.half === half ? this.pas[i - 1] : undefined, nextPa = this.pas[i + 1]?.half === half ? this.pas[i + 1] : undefined;
    // the pitch: this turn's latest (or the next, from three seconds before it); until the first, the last turn's last, so
    // that what follows the pitch (the first baseman off the bag, the runners' leads) goes on across the change of batter
    let pitch: Pitch | null = prevPa?.pitches[prevPa.pitches.length - 1] ?? null; for (const p of pa.pitches) if (t >= p.t - 3) pitch = p;
    const rel = pitch ? t - pitch.t : -99;
    res.rel = pitch && rel < 6 ? rel : NaN;
    const cnt = countOf(pa.pitches.filter(p => p.t + 0.6 < t).map(p => p.c)); hud.balls = cnt[0]; hud.strikes = cnt[1];
    // Between pitches (the ball back, the next pitch a while off) the pitcher steps off the rubber and the batter out of the
    // box, eased over 0.8 s, and back as the next comes. The clock runs from the last pitch, of this turn or the one before
    // (from the start of the turn after a change of sides) to the next, of this turn or the next: across a change of turn the
    // step goes on where it was, instead of the pitcher jumping back on the rubber.
    let lastT = prevPa?.pitches[prevPa.pitches.length - 1]?.t ?? pa.t0 - 3.8; for (const p of pa.pitches) if (p.t <= t) lastT = p.t;
    const nextT = pa.pitches.find(p => p.t > t)?.t ?? nextPa?.pitches[0]?.t ?? Infinity;
    const quiet = Math.min(t - lastT - 3.8, nextT - t - 7), idle = quiet > 0, off = ease(quiet / 0.8);
    nextIn = nextT - t; if (!play) res.wait = { since: t - lastT, next: nextT - t, n: Math.round(lastT) };
    // Figures' tracks still running: this turn's plays and trails, and the last turn's (the same side batting). A track is
    // followed to its end, past its play and its turn at bat: the fielder jogging back, the runner trotting off.
    const recent: { tr: Tracks; on: boolean; mine: boolean }[] = [];
    for (const p of [prevPa, pa]) for (const e of p?.events ?? []) { const tr = e.play ?? e.trail; if (tr && t >= tr.t0 - 0.5 && (t <= tr.tEnd || e === ev)) recent.push({ tr, on: e === ev, mine: p === pa }); }
    recent.sort((a, b) => b.tr.t0 - a.tr.t0);
    // `mine`: this turn's tracks only. A fielder's track is kept by his place, so after a change there the last turn's was
    // the man he replaced: the new man ran it, then jumped back to the dugout to come out.
    const tracked = (key: string, mineOnly = false): ActorState | null => {
      for (const { tr, on, mine } of recent) {
        if (mineOnly && !mine) continue;
        const l = tr.actors.get(key); if (!l || t < l[0].t0) continue;
        let i = -1; l.forEach((x, j) => { if (t >= x.t0 && t <= x.t1) i = j; });
        if (i < 0) {
          const lastSeg = l[l.length - 1];
          if (t > lastSeg.t1 && !on) continue;   // run out, its play over: drawn as usual from here
          const s = l.filter(x => x.t1 <= t).pop()!;   // between two stretches, or the play still on: where the last one left him
          if (tr.exits.has(key) && s === lastSeg) return { id: '', team: 0, pose: 'gone', u: 0, v: 0, face: 0, lefty: false };
          return { id: '', team: 0, pose: s.mode === 'stand' ? s.pose ?? 'stand' : s.slide && t < s.t1 + 0.6 ? 'slide' : 'stand', u: s.b[0], v: s.b[1], face: s.face ?? faceTo(s.a, s.b), lefty: false, rel: s.tk !== undefined ? t - s.tk : s.slide ? t - s.t1 : undefined, how: s.how };
        }
        const s = l[i], [p, d] = onTrack(l, i, t), was = l[i - 1], rel = s.tk !== undefined ? t - s.tk : undefined;
        if (s.mode === 'stand') return was?.slide && t < was.t1 + 0.6 ? { id: '', team: 0, pose: 'slide', u: p[0], v: p[1], face: faceTo(was.a, was.b), lefty: false, rel: t - was.t1 } : { id: '', team: 0, pose: s.pose ?? 'stand', u: p[0], v: p[1], face: s.face ?? 0, lefty: false, rel, how: s.how };
        const sliding = s.slide && t > s.t1 - 0.42;
        return { id: '', team: 0, pose: sliding ? 'slide' : s.mode === 'walk' ? 'walk' : 'run', u: p[0], v: p[1], face: len(d) > 1.5 ? faceDir(d) : dist(s.a, s.b) > 0.1 ? faceTo(s.a, s.b) : s.face ?? 0, lefty: false, rel: sliding ? t - s.t1 : undefined };
      }
      return null;
    };
    // the defense
    for (let pos = 1; pos <= 9; pos++) {
      const id = this.fielder(field, pos, t), tr = tracked(`F${field}${pos}`, !!pa.changes?.some(c => c.pos === pos));
      if (tr) { if (tr.pose !== 'gone') actors.push({ ...tr, id, team: field, pos, lefty: this.throwsLeft(id), y: mound([tr.u, tr.v]) }); continue; }
      const s0 = SPOTS[pos]; let pose: string, p = s0, face: number | undefined;
      if (pos === 1) {
        const how = st.bases.some(Boolean) ? 'set' : 'wind';
        if (pitch?.pickoff && rel > -0.9 && rel < 0.9) { fieldAt(field, 1, 'throw', s0, faceDir(throwFace(sub(BASES[pitch.pickoff], s0), this.throwsLeft(id))), { rel: rel - 0.1 }); continue; }
        if (off > 0.02) { p = lerp(s0, OFF_RUBBER, off); pose = 'stand'; face = faceTo(p, [0, 0]); }   // off the rubber between pitches
        else { battery(field, 1, pitch?.pickoff ? NaN : rel, how, false); continue; }
      } else if (pos === 2) {
        if (!(idle || (play && rel > 1.1))) { battery(field, 2, rel, '', !!pitch && !pitch.pickoff && !/[FX]/.test(pitch.c) && !play); continue; }
        pose = 'stand';   // up out of his crouch once the ball is in play
      }
      else if (rel > -1.4 && rel < 1.4 || play) pose = 'readySet';
      else pose = pos >= 7 ? 'outfield' : idle ? 'stand' : 'ready';
      // with a runner on first and second base open, the first baseman holds him on at the bag until the pitch is away (during
      // a play too: switched off then, he jumped 16 ft to his usual place and back)
      if (pos === 3 && holding(st.bases)) {
        p = holdAt(rel); face = faceTo(p, [42, 42]); pose = play || rel > -1.4 && rel < 5.5 ? 'readySet' : 'stand';
      }
      // a new man in the middle of an inning: out of the dugout (or over from where he played) to his place, there before
      // the first pitch. The dugout stands in for the bullpen: an assumption, the bullpens move from era to era.
      if (pa.changes?.some(c => c.pos === pos)) {
        const was = this.carry(pa.t0).find(a => a.id === id), from: P2 = was ? [was.u, was.v] : this.dugout(field), d = dist(from, p);
        const k = (t - pa.t0) / (d / Math.max(12, d / Math.max(2, (pa.pitches[0]?.t ?? pa.t1) - 4 - pa.t0)));
        if (k < 1) { const q = lerp(from, p, ramp(k, d / 12)); fieldAt(field, pos, 'run', q, faceTo(from, p)); continue; }
      }
      fieldAt(field, pos, pose, p, face, play ? undefined : { how: 'wait' });
    }
    // ... and the man he replaced walks off to the dugout, unless he has only moved to another place
    for (const c of pa.changes ?? []) {
      if ([1, 2, 3, 4, 5, 6, 7, 8, 9].some(q => this.fielder(c.team, q, t) === c.old)) continue;
      const was = this.carry(pa.t0).find(a => a.id === c.old); if (!was) continue;
      const from: P2 = [was.u, was.v], to = this.dugout(c.team), k = (t - pa.t0) / (dist(from, to) / 7);
      if (k < 1) { const q = lerp(from, to, ramp(k, dist(from, to) / 7)); push({ id: c.old, team: c.team, pos: c.pos, pose: 'walk', u: q[0], v: q[1], face: faceTo(from, to), lefty: this.throwsLeft(c.old), y: mound(q) }); }
    }
    // the batter: walks up from the on-deck circle, bats, then runs, walks or trots off (his track: a play's, or the trail
    // of a walk or a strikeout)
    const bat = pa.batter, bl = this.batsLeft(bat, pitcher), side = bl ? -1 : 1, box: P2 = [0.7 - BOX * side, 0.7 + BOX * side];
    const od: P2 = onDeck(this.year, half === 0 ? 0 : 1), fin = pa.events[pa.events.length - 1], finDone = fin.ev.pa && t >= fin.tSettled;
    // (the batter is marked shown only when drawn here: one who has reached base is drawn with the runners once his track
    // ends; marked from the start, he vanished from the bag until the next man came up)
    const shown = new Set<string>();
    const ab = tracked(`R${bat}`);
    if (ab) { push({ ...ab, id: bat, team: half, lefty: false }); shown.add(bat); }
    else if (!finDone || (!fin.play && t < fin.tSettled + 0.1)) {
      shown.add(bat);
      const stand = lerp(box, [box[0] - 1.6 * side, box[1] + 1.6 * side], off), k = clamp((t - pa.t0) / 6, 0, 1);   // out of the box between pitches
      if (k < 1) { const p = lerp(od, stand, ramp(k, 6)); push({ id: bat, team: half, pose: 'walk', u: p[0], v: p[1], face: faceTo(od, stand), lefty: false }); }
      else {
        const how = !pitch || pitch.pickoff ? 'wait' : /[SFTXLM]/.test(pitch.c) ? 'swing' : 'take', away = off > 0.5;
        push({ id: bat, team: half, pose: away ? 'ondeck' : 'bat', u: stand[0], v: stand[1], face: faceTo(box, [0.7, 0.7]), lefty: bl, rel, how: away ? 'out' : how });
      }
    }
    // runners: on their bases leading off, or on the move in a play
    for (let b = 1; b <= 3; b++) {
      const id = st.bases[b] ?? (play ? ev!.before.bases[b] : null); if (!id || shown.has(id)) continue; shown.add(id);
      const tr = tracked(`R${id}`); if (tr) { push({ ...tr, id, team: half, lefty: false }); continue; }
      const onBag = st.bases.indexOf(id); if (onBag < 1) continue;
      // the lead eased out and back as the pitcher delivers (it stepped 6 ft at once)
      const pk = !!pitch?.pickoff, p = leadSpot(onBag, leadOff(onBag, rel, pk));
      const pose = secondary(rel, pk) > 0.05 || onBag !== 3 && !idle ? 'lead' : 'stand';
      push({ id, team: half, pose, u: p[0], v: p[1], face: faceTo(p, [0, 0]), lefty: false });
    }
    // anyone else on a track: runners who scored or are out, trotting off
    for (const { tr: x } of recent) for (const key of x.actors.keys()) if (key[0] === 'R' && !shown.has(key.slice(1))) { const tr = tracked(key); if (tr) push({ ...tr, id: key.slice(1), team: half, lefty: false }); shown.add(key.slice(1)); }
    // on deck: the next man up for this side
    const next = this.pas.slice(i + 1).find(p => p.half === half)?.batter;
    if (next && next !== bat && !shown.has(next)) {   // out of the dugout as the turn begins (he used to appear in the circle)
      const from = this.dugout(half), k = (t - pa.t0) / (dist(from, od) / 5), q = lerp(from, od, ramp(k, dist(from, od) / 5));
      push({ id: next, team: half, pose: k < 1 ? 'walk' : 'ondeck', u: q[0], v: q[1], face: k < 1 ? faceTo(from, od) : faceTo(od, [0, 0]), lefty: this.batsLeft(next, pitcher) });
    }
    // the ball
    if (play) for (const b of play.ball) if (t >= b.t0 && t <= b.t1) { res.ball = b.hide ? null : ballAt(b, t); res.by = b.by && !b.hide ? { id: this.fielder(field, +b.by.slice(2), t), at: b.a, t: t - b.t0, of: b.t1 - b.t0 } : undefined; res.to = b.hide ? undefined : { at: b.b, left: b.t1 - t }; }
    if (!res.ball && pitch && !(play?.ball.length && rel > 0.45)) {
      if (pitch.pickoff) { res.ball = pickBall(pitch.pickoff, rel); if (rel > 0.1 && rel < 0.7) { res.by = { id: pitcher, at: [40, 40, 6], t: rel - 0.1, of: 0.6 }; res.to = { at: [BASES[pitch.pickoff][0], BASES[pitch.pickoff][1], 4], left: 0.7 - rel }; } }
      else this.pitched(res, field, pitch.c, rel, pitch.t, t);
    }
    // in the hand of the man about to throw, or in the glove of the one who has it
    if (!res.ball) for (const a of actors) {
      if (a.pos === undefined || a.rel === undefined) continue;
      if (a.pose === 'throw' && a.rel < 0 && a.rel > -0.6) res.held = { id: a.id, glove: false };
      else if (play && ['scoop', 'catchUp', 'await'].includes(a.pose) && a.rel >= 0 && !res.held) res.held = { id: a.id, glove: true };
    }
    res.strike = !!pitch && !play && /[CSTMKQ]/.test(pitch.c) && rel > 0.62 && rel < 1.7;
    return res;
  }
  private pitched(res: Frame, field: 0 | 1, c: string, rel: number, seed: number, t: number) { pitchTo(res, this.fielder(field, 1, Math.max(0, t)), this.fielder(field, 2, Math.max(0, t)), c, rel, seed); }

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
export const mound = (p: P2) => 0.75 * clamp((10 - dist(p, [42.3, 42.3])) / 8.5, 0, 1);
/** The pitched ball: to the plate in 0.45 s (about 90 mph over 55 ft), held, and thrown back; a foul flies off into the stands. */
/** Where the ball leaves the pitcher's hand, about, and when the catcher's leaves his. */
export const THROWN = 2.6;
const FROM: [number, number, number] = [40.4, 40.4, 6.9], BACK: [number, number, number] = [41.7, 41.7, 5.3];
/** Where bat meets ball: out in front of the plate, belt high. */
const CONTACT: [number, number, number] = [1.9, 1.9, 3.3];
/** Where it comes to the catcher: about the strike zone, or off it when it was called a ball. The place is made up. */
function pitchSpot(c: string, seed: number): [number, number, number] {
  if (c === 'F' || c === 'X') return CONTACT;
  const h = (k: number) => hash(seed * 0.37 + k * 5.1), ball = /[BIPVH]/.test(c), side = ball ? (h(1) < 0.5 ? -1 : 1) * (h(2) < 0.6 ? 1.15 + 0.5 * h(3) : 0.3 * h(3)) : (h(1) - 0.5) * 1.3, z = ball && h(2) >= 0.6 ? (h(4) < 0.6 ? 0.9 : 4.3) : 1.6 + h(4) * 1.5;
  return [-1.9 - side * 0.71, -1.9 + side * 0.71, z];
}
function pitchBall(c: string, rel: number, seed: number): [number, number, number] | null {
  if (rel >= 0 && rel < 0.45) return ballAt({ t0: 0, t1: 0.45, a: FROM, b: pitchSpot(c, seed), apex: 0.55 }, rel);
  if (c === 'F' && rel >= 0.45 && rel < 2.6) { const s = isNaN(seed) ? 0.5 : seed, fa = hash(s) < 0.5 ? -15 - hash(s * 3) * 30 : 105 + hash(s * 3) * 30;
    return ballAt({ t0: 0.45, t1: 2.6, a: CONTACT, b: [...polar(fa, 110 + hash(s * 5) * 90), 28] as [number, number, number], apex: 35 + hash(s * 7) * 40 }, rel); }
  if (c === 'F' || c === 'X') return null;
  if (rel >= THROWN && rel < 3.65) return ballAt({ t0: THROWN, t1: 3.65, a: [-3, -3, 5], b: BACK, apex: 7 }, rel);
  return null;
}
/** The pitch in the air from `p`, held by `k`, and on its way back. */
export function pitchTo(res: Frame, p: string, k: string, c: string, rel: number, seed: number) {
  res.ball = pitchBall(c, rel, seed);
  if (rel > -0.7 && rel < 0) res.held = { id: p, glove: false };
  else if (rel >= 0 && rel < 0.45) { res.by = { id: p, at: FROM, t: rel, of: 0.45 }; res.to = { at: pitchSpot(c, seed), left: 0.45 - rel }; }
  else if (rel >= 0.45 && rel < THROWN && c !== 'F' && c !== 'X') res.held = { id: k, glove: rel < 1.95 };
  else if (c !== 'F' && c !== 'X' && (rel >= 3.65 && rel < 6 || rel > -3 && rel <= -0.7)) res.held = { id: p, glove: true };
  else if (rel >= THROWN && res.ball) { res.by = { id: k, at: [-3, -3, 5], t: rel - THROWN, of: 3.65 - THROWN }; res.to = { at: BACK, left: 3.65 - rel }; }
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
  const [lf, cf, rf] = year >= 1937 ? [355, 400, 353] : year >= 1926 ? [364, 440, 321] : year >= 1923 ? [319, 446, 318] : year >= 1915 ? [327, 450, 322] : [315, 450, 322];
  return deg => { const a = clamp(deg, 0, 90); const k = a < 45 ? a / 45 : (90 - a) / 45, side = a < 45 ? rf : lf; return side + (cf - side) * Math.sin((k * Math.PI) / 2) ** 1.6; };
}
