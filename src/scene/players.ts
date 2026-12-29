import * as THREE from 'three';
import { onDeck } from './foul';
import { V, hash } from './geom';
import { gearFor } from './uniforms';
import { ActorState, BOX, Frame, Game, PlaysFile, SPOTS, THROWN, faceDir, mound, pitchTo, throwFace } from './plays';
import { cutReady, loadPlayers, looseBat, LITE } from './playerCut';
import { bodiesReady } from './playerBodies';
import { loadHumans } from './humans';
import { Acting, Scene } from './playerAct';
import { Figure, Role, lookFor } from './playerFigure';
import { V3, isLefty } from './playerPoses';
import { moves } from './sunmap';

// ---------------------------------------------------------------------------------------------
// People on the field, in the dugouts and in the bullpens: who is out there, and the clock that moves them. Each is one
// skinned body in the season's uniform (playerFigure.ts, playerCut.ts), moved by recorded human movement (playerAct.ts,
// playerRig.ts). Until the featured game's plays arrive (plays.ts) a ten-second loop runs: one pitch, taken for a strike,
// and the ball thrown back.
// ---------------------------------------------------------------------------------------------

export interface Lineup { home: string; vis: string; hlu: [string, number][]; vlu: [string, number][]; date: string; /** Retrosheet's temperature, F */ temp?: number }
const POS_NAME = ['', 'Pitcher', 'Catcher', 'First base', 'Second base', 'Third base', 'Shortstop', 'Left field', 'Center field', 'Right field'];
/** The ten-second loop as the game's script would give it: the home side in the field, the visitors' leadoff man at bat. */
function loopFrame(t: number, pseed: number, bseed: number, year: number): Frame {
  const rel = t - 4.6, pl = isLefty('pitcher', pseed), bl = isLefty('batter', bseed), s = bl ? -1 : 1, set = rel > -1.4 && rel < 1.4;
  const at = (id: string, team: 0 | 1, pose: string, u: number, v: number, face: number, lefty = false, more: Partial<ActorState> = {}): ActorState => ({ id, team, pose, u, v, face, lefty, ...more });
  const actors: ActorState[] = [
    at('h1', 1, 'pitch', ...SPOTS[1], faceDir(throwFace([-1, -1], pl)), pl, { pos: 1, rel: rel < -3 ? rel + 10 : rel, how: 'wind' }),
    rel > 1.75 && rel < 3.3 ? at('h2', 1, 'throw', ...SPOTS[2], faceDir(throwFace([1, 1], false)), false, { pos: 2, rel: rel - THROWN }) : at('h2', 1, rel > -3 && rel < 1.2 || rel > 4 ? 'catcher' : 'stand', ...SPOTS[2], faceAt(-3.3, -3.3, 60, 60), false, { pos: 2 }),
    ...[3, 4, 5, 6, 7, 8, 9].map(p => at('h' + p, 1, set ? 'readySet' : p >= 7 ? 'outfield' : 'ready', ...SPOTS[p], faceAt(...SPOTS[p], 0.6, 0.6), false, { pos: p, how: 'wait' })),
    at('v1', 0, 'bat', 0.7 - BOX * s, 0.7 + BOX * s, faceAt(0.7 - BOX * s, 0.7 + BOX * s, 0.7, 0.7), bl, { rel, how: 'take' }),
    at('v2', 0, 'ondeck', ...onDeck(year, 0), faceAt(...onDeck(year, 0), 0, 0)),
  ];
  const res = { actors, ball: null, cheer: 0, line: [[], []], rel, hud: { inning: 1, half: 0, outs: 0, balls: 0, strikes: 0, score: [0, 0], bases: [null, null, null, null], batter: '', pitcher: '', text: '', reconstructed: false, phase: 'pre' }, strike: rel > 0.62 && rel < 1.7, wait: { since: rel < 0 ? rel + 10 : rel, next: rel < 0 ? -rel : 10 - rel, n: 1 } } as unknown as Frame;
  pitchTo(res, 'h1', 'h2', 'C', rel, year); return res;
}

/** `bench`: places along the dugout rails from the park ([u, v, home 1 or 0, k]). */
export interface PenSpot { u: number; v: number; home: boolean; fu: number; fv: number; pose: string }
type Who = { who: string; role: string; team: string };
const w3 = (p: number[]): V3 => [p[0], p[2], -p[1]];
const faceAt = (u: number, v: number, fu: number, fv: number) => Math.atan2(fu - u, -(fv - v));
/** Nobody takes the field without a face: the figures wait for the heads of people.bin, though not for ever. */
let faced: Promise<unknown> | null = null, haveHeads = false; const ready = () => cutReady() && haveHeads;
const heads = () => (faced ??= Promise.race([loadHumans(LITE), new Promise(r => setTimeout(r, 15000))]).then(() => { haveHeads = true; }));
export function buildPlayers(year: number, lu: Lineup | null, bench: number[][] = [], pens: PenSpot[] = [], line: [number, number][] | null = null): THREE.Group {
  const g = new THREE.Group(); g.name = 'players'; moves(g);
  const homeTeam = lu?.home ?? 'CHN', visTeam = lu?.vis ?? 'PIT', teams: [string, string] = [visTeam, homeTeam], gear = gearFor(year, '#1a2233');
  // a hot day for the umpires' shirts: 75 F or more where Retrosheet records it, else a June to August game (assumptions)
  const warm = lu?.temp != null ? lu.temp >= 75 : !lu || /^0[678]$/.test(lu.date.slice(4, 6));
  const robot = typeof navigator !== 'undefined' && navigator.webdriver, flat = () => 0, hill = (x: number, z: number) => mound([x, -z]);

  // ---- the figures ------------------------------------------------------------------------------------------------
  const all: Acting[] = []; let fresh = false, nums: Record<string, number> = {};
  const lent = new Map<string, number>();   // made-up numbers by side and man
  const make = (id: string, team: 0 | 1, seed: number, role: Role, lefty: boolean, player: Who) => {
    // his own number where a record gives it (build-numbers.py); where none does, one that no known teammate wears stands in (an assumption)
    const L = lookFor(year, teams[team], team === 1, seed, role, lefty, warm), own = nums[id], worn = new Set(Object.values(nums));
    // ... nor any other man of his side whose number is made up too (two Dodgers of 1984 both wore 12), and the same one every time he is drawn
    if (L.number) { const key = team + id, had = lent.get(key); let n = own ?? had ?? L.number.n;
      if (own === undefined && had === undefined) { const taken = new Set([...lent].filter(([k]) => k[0] === String(team)).map(([, v]) => v)); for (let k = 0; k < 99 && (worn.has(n) || taken.has(n)); k++) n = n % (k < 60 ? 60 : 99) + 1; lent.set(key, n); }
      L.number.n = n; }
    const f = new Figure(L, 1), x = new Acting(f, id); f.group.userData.player = player; f.group.visible = false; g.add(f.group); all.push(x); fresh = true; return x;
  };
  /** Someone who is always there: a coach, an umpire, a man at the dugout rail, a reliever warming up. */
  interface Extra { a: ActorState; role: Role; seed: number; player: Who; y: number; act?: Acting; /** a reliever's own count */ count?: number; mate?: Extra }
  const extras: { [k in 'plate' | 'umps' | 'coaches' | 'homeCoaches' | 'bench' | 'pens']: Extra[] } = { plate: [], umps: [], coaches: [], homeCoaches: [], bench: [], pens: [] };
  let n = 0;
  const extra = (u: number, v: number, pose: string, home: boolean, fu: number, fv: number, role: Role, as: string, y = 0): Extra => { n++; const seed = 300 + n + year; return { a: { id: 'x' + n, team: home ? 1 : 0, pose, u, v, face: faceAt(u, v, fu, fv), lefty: isLefty(pose, seed) }, role, seed, player: { who: '', role: as, team: teams[home ? 1 : 0] }, y }; };
  for (const home of [false, true]) extras[home ? 'homeCoaches' : 'coaches'].push(extra(82, -18.5, 'coach', home, 20, 20, 'coach', 'First-base coach'), extra(-18.5, 82, 'coach', home, 20, 20, 'coach', 'Third-base coach'));
  // umpires: two-man crews into the early 1930s, three until 1952, four since
  extras.plate.push(extra(-6.1, year < 1921 ? -6.1 : -5.6, 'umpire', true, 60, 60, 'plate', 'Home-plate umpire'));
  extras.umps.push(extra(99, -7, 'umpStand', true, 40, 40, 'ump', year < 1933 ? 'Base umpire' : 'First-base umpire'));
  if (year >= 1933) extras.umps.push(extra(-7, 99, 'umpStand', true, 40, 40, 'ump', 'Third-base umpire'));
  if (year >= 1952) extras.umps.push(extra(99, 110, 'umpStand', true, 40, 40, 'ump', 'Second-base umpire'));
  // relievers warming up in the bullpens (1937-2016)
  for (const p of pens) {
    const c = p.pose === 'catcher', throws = p.pose === 'pitcher', x = extra(p.u, p.v, c ? 'catcher' : throws ? 'pitch' : 'hands', p.home, p.fu, p.fv, c ? 'catcher' : 'field', c ? 'Bullpen catcher' : p.home ? 'Cubs reliever' : 'Visiting reliever', throws ? 0.8 : 0);
    if (throws) { x.count = extras.pens.length * 2.3; const d = [p.fu - p.u, p.fv - p.v], l = x.a.lefty; x.a.face = Math.atan2(l ? -d[1] : d[1], l ? -d[0] : d[0]); }   // side-on to where he throws
    extras.pens.push(x);
  }
  for (const p of extras.pens) if (p.count !== undefined) p.mate = extras.pens.filter(q => q.role === 'catcher').sort((a, b) => Math.hypot(a.a.u - p.a.u, a.a.v - p.a.v) - Math.hypot(b.a.u - p.a.u, b.a.v - p.a.v))[0];
  // the dugouts, for players coming off the field: the middle of each side's bench; and the rest of both teams along the rails
  const dug: { home: [number, number]; vis: [number, number] } = { home: [-32, 92], vis: [92, -32] };
  for (const home of [1, 0]) { const b = bench.filter(x => x[2] === home); if (b.length) { const c: [number, number] = [b.reduce((a, x) => a + x[0], 0) / b.length, b.reduce((a, x) => a + x[1], 0) / b.length]; if (home) dug.home = c; else dug.vis = c; } }
  for (const [u, v, home, k, y] of bench) if (hash(k * 3.1 + home + year) < 0.8) extras.bench.push(extra(u, v, 'hands', home === 1, 60 + (k - 3) * 12, 60 - (k - 3) * 12, 'bench', home === 1 ? 'In the home dugout' : 'In the visitors\' dugout', y ?? -1));

  /** The players in the game: one figure for each man in each part he plays, at bat or in the field. */
  const cast = new Map<string, Acting>(), seen = new Map<Acting, number>(); let lit = new Set<Acting>(), game: Game | null = null;
  const seedOf = (id: string) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 100003; return h + year; };
  const player = (a: ActorState): Acting => {
    // (a man at bat bats from one side or the other; on the bases he is whoever he was at the plate)
    const role: Role = a.pos === undefined ? 'bat' : a.pos === 2 ? 'catcher' : 'field', key = `${a.id}|${a.team}|${role}`, side = role !== 'bat' || a.pose === 'bat' || a.pose === 'ondeck'; let x = cast.get(key);
    if (!x || side && x.fig.look.lefty !== a.lefty) {
      const k2 = key + a.lefty; x = cast.get(k2) ?? make(a.id, a.team, seedOf(a.id), role, a.lefty, { who: game?.names.get(a.id) ?? named.get(a.id) ?? '', role: a.pos ? POS_NAME[a.pos] : 'At bat or on base', team: teams[a.team] }); cast.set(k2, x); cast.set(key, x);
    }
    return x;
  };

  // ---- the ball ---------------------------------------------------------------------------------------------------
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.121, 14, 10), new THREE.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.6 }));   // 9 to 9 1/4 inches round, by the rules
  ball.userData.feature = 'players'; ball.visible = false; ball.castShadow = true; g.add(ball);
  // Kept at least two pixels across. A ball in the air 300 ft away is about 3 minutes of arc, which the eye picks out from the
  // stands, but on a screen it is under a pixel and vanishes. Scaled at draw time, from the camera that draws it.
  const ballAt = new THREE.Vector3(), camAt = new THREE.Vector3();
  ball.onBeforeRender = (r, _s, cam) => {
    if (!(cam as THREE.PerspectiveCamera).isPerspectiveCamera) return;
    const c = cam as THREE.PerspectiveCamera, h = r.getContext().drawingBufferHeight || 600;
    const d = camAt.setFromMatrixPosition(c.matrixWorld).distanceTo(ball.getWorldPosition(ballAt)), px = 2 * d * Math.tan(THREE.MathUtils.degToRad(c.fov) / 2) / h;
    const k = Math.max(1, px / 0.121);
    if (Math.abs(ball.scale.x - k) > 1e-3) { ball.scale.setScalar(k); ball.updateMatrixWorld(); }
  };
  // the bat a hitter lets go of as he runs, falling and lying where it fell
  let bat: { m: THREE.Mesh; t0: number; p: THREE.Vector3; q: THREE.Quaternion; flat: THREE.Quaternion; to: THREE.Vector3 } | null = null; const had = new Map<Acting, boolean>();
  const drop = (x: Acting, t: number) => {
    const l = x.fig.look.loose, H = x.fig.onBat(0.06, x.at[1]), E = x.fig.onBat(1, x.at[1]), k = x.fig.look.size;
    const dir = new THREE.Vector3(E[0] - H[0], E[1] - H[1], E[2] - H[2]).normalize(), geo = looseBat(l.len, l.handle, l.barrel); if (bat) g.remove(bat.m);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: l.color, roughness: 0.4 })); m.castShadow = m.receiveShadow = true; m.scale.setScalar(k); m.userData.feature = 'players'; g.add(m);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir), low = dir.clone().setY(0); if (low.lengthSq() < 0.01) low.set(1, 0, 0); low.normalize();
    const p = new THREE.Vector3(...H).addScaledVector(dir, l.len * 0.4); bat = { m, t0: t, p, q, flat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), low), to: p.clone().add(new THREE.Vector3(low.x * 1.2, 0, low.z * 1.2)) };
  };
  const batFalls = (t: number) => {
    if (!bat) return; const d = t - bat.t0; if (d > 14 || d < 0) { g.remove(bat.m); bat.m.material && (bat.m.material as THREE.Material).dispose(); bat = null; return; }
    const y = Math.max(0.11, bat.p.y - 16.1 * d * d), T = Math.sqrt(Math.max(0.01, bat.p.y - 0.11) / 16.1), k = Math.min(1, d / T), s = Math.min(1, d / (T * 1.5)); bat.m.position.lerpVectors(bat.p, bat.to, s); bat.m.position.y = y; bat.m.quaternion.slerpQuaternions(bat.q, bat.flat, k);
  };

  // ---- a moment ---------------------------------------------------------------------------------------------------
  const named = new Map<string, string>(); let turn = 0;
  /** Everyone at `t`; `show`: the picture will be drawn from this (else it is a step on the way there, after a jump of the clock). */
  const moment = (fr: Frame, t: number, batting: number, show: boolean) => {
    const near = new Map<string, [Acting, ActorState]>(), s: Scene = { t, year, gear, rel: fr.rel, ball: fr.ball ? w3(fr.ball) : null, to: fr.to ? { at: w3(fr.to.at), left: fr.to.left, by: fr.by?.id } : null, strike: !!fr.strike, wait: fr.wait, ground: hill };
    // the ball leaves from the hand that threw it, and comes round to the line the script has for it
    if (fr.by && s.ball) { const T = thrown; if (!T || T.id !== fr.by.id || t - T.t > fr.by.of + 0.2 || t < T.t) { const x = [...lit].find(q => q.id === fr.by!.id && q.fig.look.role !== 'bat'), st = states.get(fr.by.id), p = x && st ? x.release(st) : null, at = w3(fr.by.at); thrown = p ? { id: fr.by.id, t: t - fr.by.t, d: [p[0] - at[0], p[1] - at[1], p[2] - at[2]] } : null; } if (thrown) { const k = (1 - Math.min(1, fr.by.t / fr.by.of)) ** 2; s.ball = [s.ball[0] + thrown.d[0] * k, s.ball[1] + thrown.d[1] * k, s.ball[2] + thrown.d[2] * k]; } } else thrown = null;
    const now = new Set<Acting>();
    for (const a of fr.actors) {
      const x = player(a); if (now.has(x)) continue; const before = seen.get(x); if (before === undefined || t - before > 0.4 || t < before) x.reset(); seen.set(x, t);
      x.step(a, s); now.add(x); near.set(a.id, [x, a]); if (a.pos !== undefined || !states.has(a.id)) states.set(a.id, a);
      if (had.get(x) && !x.fig.bat && a.pose === 'run') drop(x, t); had.set(x, x.fig.bat);
    }
    for (const x of lit) if (!now.has(x)) x.fig.group.visible = false; for (const x of now) x.fig.group.visible = true; lit = now;
    let b = s.ball; if (!b && fr.held) { const h = near.get(fr.held.id); if (h && h[0].fig.look.role !== 'bat') b = h[0].holds(fr.held.glove); }
    ball.visible = !!b; if (b) ball.position.set(...b); batFalls(t);
    // the others: the plate umpire down behind the catcher for each pitch, up to call a strike; the batting side's coaches in
    // their boxes; everyone else watching
    const put = (x: Extra, on: boolean, pose?: string, ground = flat, rel?: number, how?: string) => {
      if (!on) { if (x.act) x.act.fig.group.visible = false; return; }
      x.act ??= make(x.a.id, x.a.team as 0 | 1, x.seed, x.role, x.a.lefty, x.player); x.act.fig.group.visible = true; const a = { ...x.a, pose: pose ?? x.a.pose, rel, how }, last = seen.get(x.act); if (last === undefined || t - last > 0.4 || t < last) x.act.reset(); seen.set(x.act, t);
      x.act.step(a, { ...s, ground: ground === flat ? () => x.y : ground, ...(rel !== undefined ? { rel, ball: null, to: null, wait: undefined } : {}) });
    };
    const r = fr.rel; for (const x of extras.plate) put(x, true, r > -1.4 && r < 0.7 || r < 1.5 && !fr.strike && r > -1.4 || year < 1921 && !fr.strike ? 'umpire' : fr.strike ? 'umpStrike' : 'umpStand');
    for (const x of extras.coaches) put(x, batting === 0); for (const x of extras.homeCoaches) put(x, batting === 1);
    for (const x of extras.umps) put(x, true);
    for (const x of extras.pens) { const c = x.count ?? extras.pens.find(p => p.mate === x)?.count ?? 0, q = (((t + 5 + c) % 10) + 10) % 10 - 4.6; if (x.count !== undefined) put(x, true, undefined, flat, q < -3 ? q + 10 : q, year < 1980 ? 'wind' : 'set'); else if (x.role === 'catcher') put(x, true, q > -4 && q < 4 ? 'catcher' : 'stand', flat, q); else put(x, true); }
    if (show && (++turn % 3 === 0 || robot || extras.bench.some(x => !x.act))) for (const x of extras.bench) put(x, true);
  };
  let thrown: { id: string; t: number; d: V3 } | null = null; const states = new Map<string, ActorState>();
  /** To `t` on a clock that `at` reads; after a jump, by way of the second before it, so that nobody starts from a standstill. */
  let last: number | null = null, drawn: Frame | null = null, headed = false;
  const go = (t: number, at: (t: number) => [Frame, number]): Frame => {
    if (drawn && last === t && headed === bodiesReady()) return drawn;
    if (headed !== bodiesReady()) { headed = bodiesReady(); for (const x of all) x.fig.detail(-1); }
    const jump = last === null || t < last - 1e-6 || t - last > 0.5;
    if (jump) { for (const x of all) x.reset(); seen.clear(); had.clear(); states.clear(); thrown = null; if (bat) { g.remove(bat.m); bat = null; } for (let s = t - 1.2; s < t - 0.01; s += 0.06) { const [f, b] = at(s); moment(f, s, b, false); } }
    const [f, b] = at(t); moment(f, t, b, true); last = t; return drawn = f;
  };

  // ---- the ten-second loop -----------------------------------------------------------------------------------------
  // Timing from an ordinary big-league pitch: about 0.45 s from the hand to the mitt at 90 mph over 55 ft.
  for (const [who, pos] of lu?.hlu ?? []) named.set('h' + pos, who); named.set('v1', lu?.vlu[0]?.[0] ?? ''); named.set('v2', lu?.vlu[1]?.[0] ?? '');
  let base = 0, loopAt = 0; const looped = (t: number): [Frame, number] => [loopFrame(((t % 10) + 10) % 10, seedOf('h1'), seedOf('v1'), year), 0];
  g.userData.tick = (t: number) => { if (!ready()) return; if (t < loopAt - 1e-6 && loopAt - t > 5) base += 10; loopAt = t; go(base + t, looped); };

  // ---- the featured game, play by play (plays.ts) ----------------------------------------------------------------------
  // Once its plays arrive the ten-second loop gives way: both sides take their turns, batting and throwing with the hands
  // Retrosheet's rosters give.
  g.userData.setPlays = (file: PlaysFile, minutes: number | null) => {
    nums = file.nums ?? {}; game = new Game(file, year, minutes, dug, line); last = null; drawn = null;
    const vt = file.rec.find(r => r[0] === 'i' && r[1] === 'visteam')?.[2], ht = file.rec.find(r => r[0] === 'i' && r[1] === 'hometeam')?.[2];
    if (vt) teams[0] = String(vt); if (ht) teams[1] = String(ht);
    return game;
  };
  /** Draw the game at `gs` seconds on its clock; returns the frame for the crowd, the scoreboard and the caption. */
  g.userData.tickGame = (gs: number): Frame | null => {
    if (!game) return null; const G = game; if (!ready()) return G.frame(gs);
    return go(gs, t => { const f = G.frame(t); return [f, f.hud.phase === 'game' && !/^(Middle|End)/.test(f.hud.text) ? f.hud.half : -1]; });
  };
  /** Near figures in full, far ones plainly: by how large the camera shows them. A few change at a time. */
  const p0 = new THREE.Vector3();
  g.userData.see = (cam: THREE.PerspectiveCamera): boolean => {
    const zoom = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) / 0.52; let left = robot ? 99 : 2;
    for (const x of all) { if (!x.fig.group.visible || left <= 0) continue; const d = x.fig.group.getWorldPosition(p0).distanceTo(cam.position) * zoom; if (x.fig.detail(d < (LITE ? 28 : 75) * (x.fig.level === 0 ? 1.15 : 1) ? 0 : 1)) left--; x.fig.numbered(d < 420); }
    const f = fresh; fresh = false; return f || left < (robot ? 99 : 2);
  };
  loadPlayers(); setTimeout(heads, 100);   // (once the first picture is up)
  return g;
}
