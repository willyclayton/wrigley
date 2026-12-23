import * as THREE from 'three';
import { TEAM_NAMES } from '../data/history';
import { credit } from '../data/credit';
import { hash } from './geom';
import type { Frame, Game, PlaysFile } from './plays';

// The scoreboards, live: every board in the park shows the game on the field as it stands - who is up, the count, the outs, the
// runs by inning, the hits - and, on the big board, the other games of that very date (Retrosheet's game logs, through
// scripts/build-boards.mjs). A board is a canvas texture that knows how to paint itself (`userData.paint`); the engine calls it
// when what the boards show has changed. How each board gave its news is read from photographs, named where they are used.
//
// Assumed, for want of a source: a batter's number is left dark where it is not known; before the Cubs wore numbers (1932) the
// board's BATTER is his place in the order; other games run evenly from their first pitch to their recorded length.

/** A batter's day and season as a board gives them. */
export interface AtBat { id: string; name: string; team: 0 | 1; order: number; pos: number; num: number | null; ab: number; h: number; /** AB, H, HR, RBI, BB, HBP, SF, TB for the season so far, this game included; from 1982 */ season: number[] | null }
/** One pair of rows: a game elsewhere, or what the board says instead of a line score. */
export interface Pair { lg: number; vis: string; home: string; say: 'line' | 'nite' | 'none' | 'blank'; line: [number[], number[]]; /** half innings finished */ done: number; hot: [number, number] | null; final: [number, number] | null }
export interface Now {
  year: number; vis: string; home: string; phase: 'pre' | 'game' | 'post'; inning: number; half: 0 | 1; between: boolean;
  line: [number[], number[]]; score: [number, number]; hits: [number, number]; balls: number; strikes: number; outs: number;
  bat: AtBat | null; /** both batting orders as they stand: name, position, whether he is up */ order: [string, number, boolean][][];
  pitchers: (number | null)[][]; pairs: Pair[]; key: string;
}
export type Paint = (now: Now | null) => void;

interface Tally { bat: Map<string, number[]>; hits: [number, number]; order: { id: string; pos: number }[][]; pitchers: string[][] }
const told = new WeakMap<Game, { n: number; v: Tally }>();
/** The game so far: each batter's day [AB, H, HR, RBI, BB, HBP, SF, TB], hits a side, the orders as they stand, and each side's starting and present pitcher. */
function tally(game: Game, t: number): Tally {
  let i = -1, n = 0; for (const p of game.pas) { if (p.t0 > t) break; i++; for (const e of p.events) if (t >= e.tSettled) n++; }
  const mark = i * 1000 + n, had = told.get(game); if (had?.n === mark) return had.v;
  const v: Tally = { bat: new Map(), hits: [0, 0], order: [[], []], pitchers: [[], []] };
  for (const p of game.pas.slice(0, i + 1)) for (const e of p.events) if (t >= e.tSettled) { const c = credit(e.ev.raw); if (!c) continue; const l = v.bat.get(p.batter) ?? [0, 0, 0, 0, 0, 0, 0, 0]; c.forEach((x, k) => { l[k] += x; }); v.bat.set(p.batter, l); v.hits[p.half] += c[1]; }
  for (const [at, r] of game.moves) { if (at > Math.max(0, i)) continue; const team = r[3] as 0 | 1, slot = +r[4], pos = +r[5], id = r[1] as string; if (slot >= 1 && slot <= 9) v.order[team][slot - 1] = { id, pos }; if (pos === 1) { if (v.pitchers[team].length < 2) v.pitchers[team].push(id); else v.pitchers[team][1] = id; } }
  v.order = v.order.map(l => l.filter(Boolean)); told.set(game, { n: mark, v }); return v;
}

/** What the boards show at `t` seconds on the game's clock; `first` is its first pitch, minutes of the day in Chicago. */
export function boardNow(game: Game, file: PlaysFile, fr: Frame, t: number, first: number): Now {
  const h = fr.hud, between = h.phase === 'game' && /^(Middle|End)/.test(h.text), up = h.phase === 'game' && !between && h.turn ? h.turn.id : null, tal = tally(game, t);
  const num = (id: string) => file.nums?.[id] ?? null, code = (k: string) => String(file.rec.find(r => r[0] === 'i' && r[1] === k)?.[2] ?? '');
  let bat: AtBat | null = null;
  if (up) {
    const day = tal.bat.get(up) ?? [0, 0, 0, 0, 0, 0, 0, 0], old = file.bat?.[up] ?? (file.bat ? [0, 0, 0, 0, 0, 0, 0, 0] : null), slot = tal.order[h.half].findIndex(o => o.id === up);
    bat = { id: up, name: game.names.get(up) ?? '', team: h.half, order: slot + 1, pos: h.turn!.role, num: num(up), ab: day[0], h: day[1], season: old && old.map((v, k) => v + day[k]) };
  }
  const pairs = (file.others ?? []).map(o => elsewhere(o, first + t / 60));
  // a doubleheader takes one pair of rows: the first game until it is over, then the second
  for (let i = pairs.length - 1; i >= 0; i--) { const p = pairs[i], j = pairs.findIndex((q, k) => k > i && q.home === p.home && q.vis === p.vis); if (j >= 0) pairs.splice(p.final && pairs[j].done > 0 ? i : j, 1); }
  const idle = file.idle ?? []; for (const lg of [0, 1]) { const c = idle.filter(x => x[0] === lg); for (let i = 0; i + 1 < c.length; i += 2) pairs.push({ lg, vis: c[i][1], home: c[i + 1][1], say: 'none', line: [[], []], done: 0, hot: null, final: null }); }
  const now: Now = {
    year: game.year, vis: code('visteam'), home: code('hometeam'), phase: h.phase, inning: h.inning, half: h.half, between, line: fr.line, score: h.score, hits: tal.hits,
    balls: between || h.phase !== 'game' ? 0 : h.balls, strikes: between || h.phase !== 'game' ? 0 : h.strikes, outs: h.phase !== 'game' ? 0 : h.outs,
    bat, order: tal.order.map(l => l.map(o => [game.names.get(o.id) ?? '', o.pos, o.id === up] as [string, number, boolean])), pitchers: tal.pitchers.map(l => l.map(num)), pairs, key: '',
  };
  now.key = JSON.stringify([now.phase, now.inning, now.half, between, now.line, now.hits, now.balls, now.strikes, now.outs, bat && [bat.id, bat.ab, bat.season], now.order, pairs.map(p => [p.say, p.done, p.hot, p.final])]);
  return now;
}
/** Another game at a minute of the day. */
function elsewhere(o: NonNullable<PlaysFile['others']>[number], min: number): Pair {
  const [lg, vis, home, vl, hl, vs, hs, start, mins, night] = o, halves = vl.length + hl.length, k = (min - start) / mins * halves, base = { lg, vis, home, hot: null, final: null };
  if (k < 0) return { ...base, say: night ? 'nite' : 'blank', line: [[], []], done: 0 };
  if (k >= halves) return { ...base, say: 'line', line: [vl, hl], done: halves, final: [vs, hs] };
  const done = Math.floor(k), run = (done % 2 ? hl : vl)[done >> 1] ?? 0;   // runs of the half inning going on come in partway through it
  return { ...base, say: 'line', line: [vl.slice(0, (done + 1) >> 1), hl.slice(0, done >> 1)], done, hot: run > 0 && k - done > 0.55 ? [done % 2, run] : null };
}

// ---- drawing ------------------------------------------------------------------------------------------------------------------
type Ctx = CanvasRenderingContext2D;
/** A canvas texture that paints itself for each state of the game. Never shared between years. */
export function liveTexture(w: number, h: number, draw: (c: Ctx, w: number, h: number, now: Now | null) => void, repeat = false): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!; draw(c, w, h, null);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.userData.paint = ((now: Now | null) => { c.save(); draw(c, w, h, now); c.restore(); t.needsUpdate = true; }) as Paint;
  return t;
}
/** Something drawn once and laid down again before each repaint. */
export function backdrop(w: number, h: number, draw: (c: Ctx) => void): HTMLCanvasElement { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')!); return cv; }

const DOTS: Record<string, string> = { 0: '0e11131519110e', 1: '040c040404040e', 2: '0e11010204081f', 3: '1f02040201110e', 4: '02060a121f0202', 5: '1f101e0101110e', 6: '0608101e11110e', 7: '1f010204080808', 8: '0e11110e11110e', 9: '0e11110f01020c' };
/** A figure in the board's round eyelets, five across and seven down (1983, 1988, 1995, 2007, 2025 photographs). */
export function eyelets(c: Ctx, digit: string, x: number, y: number, h: number, on = '#f1efe6', off = 'rgba(255,255,255,0.06)') {
  const s = h / 7, d = digit === '0' ? '0e11111111110e' : DOTS[digit]; for (let r = 0; r < 7; r++) { const bits = d ? parseInt(d.slice(r * 2, r * 2 + 2), 16) : 0; for (let k = 0; k < 5; k++) { c.fillStyle = bits & (16 >> k) ? on : off; c.beginPath(); c.arc(x + (k - 2) * s, y + (r - 3) * s, s * 0.4, 0, 7); c.fill(); } }
}
/** Words in lamps: the letters, cut up by the dark between the bulbs. */
export function lampText(c: Ctx, text: string, x: number, y: number, px: number, max: number, color = '#ffa632', cell = 4) {
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${px}px "Arial Narrow", "Helvetica Neue", Arial, sans-serif`; c.fillText(text, x, y, max);
  const x0 = Math.floor((x - max / 2) / cell) * cell, y0 = Math.floor((y - px * 0.6) / cell) * cell; c.fillStyle = 'rgba(13,12,11,0.7)'; for (let i = x0; i < x + max / 2; i += cell) c.fillRect(i, y0, 1, px * 1.2); for (let j = y0; j < y + px * 0.6; j += cell) c.fillRect(x - max / 2, j, max, 1);
}
/** An average as printed: .262, 1.000. */
export const rate = (n: number, d: number) => d ? (n / d).toFixed(3).replace(/^0/, '') : '.000';
export const ops = (s: number[]) => { const pa = s[0] + s[4] + s[5] + s[6]; return pa ? ((s[1] + s[4] + s[5]) / pa + (s[0] ? s[7] / s[0] : 0)).toFixed(3).replace(/^0/, '') : '.000'; };
const ORD = (n: number) => `${n}${n > 10 && n < 14 ? 'TH' : ['TH', 'ST', 'ND', 'RD'][n % 10] ?? 'TH'}`;
export const inningWords = (n: Now) => n.phase === 'post' ? 'FINAL' : ORD(n.inning);

/** Clubs as the big board painted them: SOX and CALIFORNIA in the 1983 photograph; CHICAGO for the White Sox and ANAHEIM in 1997, LOS
 *  ANGELES for the Angels in 2009. When each was repainted between the photographs is an assumption. */
export function boardClub(code: string, year: number): string {
  if (code === 'CHN') return year >= 1969 ? 'CUBS' : 'CHICAGO'; if (code === 'CHA') return year >= 1969 && year < 1988 ? 'SOX' : 'CHICAGO';
  if (code === 'ANA') return year < 2005 ? 'ANAHEIM' : 'LOS ANGELES';
  return ({ NYA: 'NEW YORK', LAA: 'LOS ANGELES', CAL: 'CALIFORNIA', NYN: 'NEW YORK', SLA: 'ST. LOUIS', PHA: 'PHILADELPHIA', WS1: 'WASHINGTON', WS2: 'WASHINGTON', KC1: 'KANSAS CITY', SE1: 'SEATTLE', ATH: 'ATHLETICS' } as Record<string, string>)[code] ?? (TEAM_NAMES[code] ?? code).replace(/ \(.*/, '').toUpperCase();
}
/** Clubs by nickname, as the message strip gave them ("PADRES 3 9th CUBS 3", 2007 photograph): the visitors of 1982-2014. */
const NICK: Record<string, string> = { CHN: 'CUBS', ARI: 'D-BACKS', ATL: 'BRAVES', CHA: 'WHITE SOX', CIN: 'REDS', COL: 'ROCKIES', FLO: 'MARLINS', HOU: 'ASTROS', LAN: 'DODGERS', MON: 'EXPOS', NYN: 'METS', PIT: 'PIRATES', SDN: 'PADRES', SFN: 'GIANTS', SLN: 'CARDINALS', WAS: 'NATIONALS', PHI: 'PHILLIES', MIL: 'BREWERS', MIA: 'MARLINS' };
/** The two lines of the message strip under the big board: the batter with his season line the first time up (1988: "RYNE SANDBERG / .262 15 HR 53 RBI"), then
 *  with his day and average (1983: "BILL BUCKNER / 1 FOR 2 .262"); between innings the score (2007). */
export function stripWords(now: Now): [string, string] {
  const b = now.bat, s = b?.season; if (now.phase === 'pre') return [`${NICK[now.vis] ?? boardClub(now.vis, now.year)} AT CUBS`, ''];
  if (b && s) return [b.name.toUpperCase(), b.ab ? `${b.h} FOR ${b.ab}   ${rate(s[1], s[0])}` : `${rate(s[1], s[0])}  ${s[2]} HR  ${s[3]} RBI`];
  return [`${NICK[now.vis] ?? boardClub(now.vis, now.year)} ${now.score[0]}   ${inningWords(now)}   ${NICK[now.home] ?? 'CUBS'} ${now.score[1]}`, ''];
}
export const speck = (c: Ctx, w: number, h: number, n: number, a: number) => { for (let i = 0; i < n; i++) { const d = hash(i * 13 + 1); c.fillStyle = d > 0.5 ? `rgba(255,255,255,${a * d})` : `rgba(0,0,0,${a * (1 - d)})`; c.fillRect(hash(i * 3 + 1) * w, hash(i * 7 + 6) * h, 1 + d * 2, 1 + d * 2); } };
