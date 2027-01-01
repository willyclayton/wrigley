import { tapSpot } from './standing';
import { EXPOSURE, HDR } from './light'; // first: it changes three.js's shader chunks before any material is made
import { walkFor } from './arrival';
import { TicketHand } from './ticket';
import * as THREE from 'three';
import { cast } from './bronze';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildPark, fieldOutline, ParkOpts, viewAt } from './park';
import { fieldOutline as earlyOutline, placeEarly } from './parkEarly';
import { buildContext, ContextData, modelEdge, showWalkers } from './context';
import { buildFar, HAZE_LIN } from './far';
import { bankLevels, DAY, dayLight, FOG_DENSITY, MOON, setSky, setSunDate, hazeLight, type Sky } from './daylight';
import { buildPlayers, Lineup, PenSpot } from './players';
import { loadHumans, samples } from './humans';
import { BPM, handFlags, lightShow, SHOW, W_AT, WIN, winExtra, winParts, type WinPart } from './win';
import { crowdCheer, crowdClock, crowdDetail, filmCrowd, crowdPitch, crowdSong, crowdWave, CLOCKS, Figure, nearCrowd, Strollers, walkClock } from './seating';
import type { Vendors } from './vendors';
import type { Frame, Game, PlaysFile } from './plays';
import { boardNow, type Now, type Paint } from './boards';
import { crowdShots, sweepLens, type Shot } from './shots';
import { V, fromEarly } from './geom';
import { forget } from './cache';
import { paper, sweep, unsent } from './canvas';
import { device, goLight } from './device';
import { Governor, LEVELS, PHONE } from './quality';
import { Post } from './post';
import { Sky as SkyDome } from './sky';
import { SkyVis } from './skyvis';
import { LampVol } from './lampvol';
import { turf, turfSee } from './turf';
import { batch, byShader, once, sameLists } from './batch';
import { still, SunMap } from './sunmap';
import { Warmer } from './warm';
import { FEATURES, TIERS, Tier, tierOf } from '../data/features';

export interface World { year: number; root: THREE.Group; /** the outer city (far.ts), seen only from above the near roofs */ outer?: THREE.Object3D;
  /** How much of the sky each point sees (skyvis.ts), and the light of its lamps (lampvol.ts). */ vis?: SkyVis; lamps?: LampVol; pins: THREE.Group; banks: { bank: number; pos: THREE.Vector3; aim: THREE.Vector3 }[]; tick?: (t: number) => void; ctx?: THREE.Object3D;
  /** Its pictures the graphics card may not have yet (canvas.ts), sent in quiet moments so that turning round for the first time
   *  does not stop to send everything behind the visitor. */
  unsent?: THREE.Texture[];
  /** People walking along the concourse (seating.ts strollers), placed for a time on the city clock. */
  stroll?: Strollers;
  /** The vendors in the aisles (vendors.ts). */
  hawk?: Vendors;
  /** Near players in full, far ones plainly (players.ts); true when it changed or added any. */
  see?: (cam: THREE.PerspectiveCamera) => boolean;
  /** The featured game, once its plays have arrived: drawn by `tickGame` at a time on its own clock, which stands at
   *  `anchor` seconds when the time of day is `anchorMin`. */
  game?: Game; tickGame?: (gs: number) => Frame | null; anchor?: number; anchorMin?: number;
  /** Seconds into the highlights the year opens at (the start, or the last clip for a game shown at its end, 1938), and the
   *  city clock when it did. */
  reelStart?: number; reelBase?: number;
  /** The video board's line score (2015 on), redrawn when an inning's runs change. */
  /** The live scoreboards (boards.ts): their painters, what they show, those still to repaint, the featured game's first pitch. */
  boards?: Paint[]; now?: Now; stale?: Paint[]; boardAt?: number; first?: number; plays?: PlaysFile }
/** The plays of a year's featured game (main.ts): the file, the time of game in minutes, and the clock minute at which the
 *  page stands at its first pitch, or (`at: 'last'`, a game remembered for its end) at the start of its last turn at bat. */
export interface PlaysSpec { file: PlaysFile; minutes: number | null; minute: number; at: 'first' | 'last' }
export interface Pick { feature: string; year: number; point: THREE.Vector3; player?: { who: string; role: string; team: string }; photoId?: string }
/** Render scripts may ask for small light maps (`&lq` in the link): the same picture, softer clouds, in half the time. */
const QUICK = navigator.webdriver && /[#&]lq\b/.test(location.hash);
/** Half the width of the ground the finer shadow map covers, ft. */
const NEAR_SHADOW = 130;
export interface PinSpec { id: string; pos: [number, number, number] }

export class Engine {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera: THREE.PerspectiveCamera; controls: OrbitControls;
  private worlds = new Map<number, World>();
  yearA = 2025; yearB: number | null = null; split = 0.5;
  overlay = false; walking = false; pinsVisible = true;
  tapToMove = true;
  /** Whether a key may walk or turn the visitor (main.ts: not behind a dialog, nor while the panel is being read). */
  canStep: (e: KeyboardEvent) => boolean = () => true;
  private strolled = false;
  onPick: (p: Pick | null) => void = () => {};
  onCamera: () => void = () => {};
  /** Called when the camera starts or stops standing at a viewpoint. */
  onMode: (standing: boolean) => void = () => {};
  /** Press or release a movement key from an on-screen control. */
  hold(key: string, on: boolean) { if (on) this.keys.add(key); else this.keys.delete(key); }
  /** Called when a tap on the model sends the camera somewhere. */
  onGo: () => void = () => {};
  /** Photo-match tooling: when set, nothing drives the camera but the caller. */ free = false;
  /** Standing zoom: the lens narrows by `zoomK`, easing toward `zoomTo` (the wheel) or set at once (a pinch). */
  private zoomK = 1; private zoomTo = 1; private touches = new Map<number, { x: number; y: number }>(); private pinch = 0;
  private tierMats = new Map<Tier, THREE.Material>();
  /** A camera move: position from p0 to p1, raised by `lift` at the middle; heading and pitch from (yaw0, pitch0) to
   *  (yaw1, pitch1), tilted down by `dip` at the middle; the lens from fov0 to the one the destination wants. */
  private tween: { t: number; dur: number; p0: THREE.Vector3; p1: THREE.Vector3; q1: THREE.Vector3; yaw0: number; pitch0: number; yaw1: number; pitch1: number; lift: number; dip: number; fov0: number; stand: boolean } | null = null;
  /** The shadow map is drawn again only when something that casts a shadow may have moved (the game and street ticks, a new
   *  year, the sun): a frame that only moves the camera reuses it. It is about 40% of the draw calls. */
  /** The sun's map (sunmap.ts) is to be drawn again: all of it, or only what moves. */
  private shadowDirty = true; private shadowTick = false; private sunMap!: SunMap; private shadowAt = new THREE.Vector3();
  private keys = new Set<string>(); private yaw = 0; private pitch = 0; private pressed = 0; private ghostUntil = 0;
  private last = performance.now(); private prev = performance.now(); private ray = new THREE.Raycaster();
  private dirty = true; private coarse = false;
  /** Drawing quality follows the device (quality.ts): when drawn frames come late, the canvas's resolution, the shadow map's
   *  size, how often moving things redraw it and the crowd's figure step down, and step back up when there is room. Step 0
   *  is the picture at full quality. An automated browser (the render scripts) is held at step 0, so renders stay the same
   *  on any machine. */
  private steps = matchMedia('(pointer: coarse)').matches ? PHONE : LEVELS;
  readonly quality = new Governor(l => this.applyQuality(l), this.steps);
  private basePR = 1; private baseShadow = 4096; private shadowEvery = 1; private shadowN = 0; private animMs = 33; private liteCrowd = false;
  /** What the last drawn frame cost, for the readout (main.ts). */
  private sorted = () => {}; private warmer!: Warmer;
  private cost = { calls: 0, tris: 0, js: 0, drawn: 0 };
  /** For the test page: every frame draws, this many times over, so that its time is all drawing (0: as usual). */
  every = 0;
  animOn = true; animFreeze: number | null = null; private lastAnim = 0; private lastDraw = 0; private settle = 0; private settling = false;
  /** The city clock, seconds since the page opened: trains, traffic and people on foot (context.ts, city.ts). `cityFreeze` holds
   *  it at one moment (renders and the k= link parameter). */
  cityT = 0; cityFreeze: number | null = null;
  /** The featured game's plays, where main.ts has them; and a hook for the caption, called with each frame of the game. */
  playsFor: (y: number) => Promise<PlaysSpec | null> = async () => null;
  onGame: (f: Frame | null, g: Game | null) => void = () => {};
  /** The game clock (plays.ts): set by the time of day, then running on with the city clock from the moment the time was
   *  last set. `gameFreeze` holds it at one moment (renders and the g= link parameter). */
  gameFreeze: number | null = null; private gameBase = 0;
  gameSeconds(w: World): number { return this.gameAt(w).t; }
  /** Show only the game's biggest plays (plays.ts Game.reel), looping, rather than the whole game on the clock. */
  highlights = true;
  /** Where the game is: in the highlights, the clip playing and its moment; otherwise the game clock, which runs with the
   *  time of day from the game's anchor. */
  gameAt(w: World): { t: number; reel?: { i: number; n: number } } {
    if (this.gameFreeze !== null) return { t: this.gameFreeze };
    if (this.highlights && w.game && w.game.reel.clips.length) {
      const at = w.game.reelAt((w.reelStart ?? 0) + (this.cityT - (w.reelBase ?? this.cityT)));
      return { t: at.t, reel: { i: at.i + 1, n: w.game.reel.clips.length } };
    }
    return { t: (this.time - (w.anchorMin ?? this.time)) * 60 + (w.anchor ?? 0) + (this.cityT - this.gameBase) };
  }
  // ---- a win (win.ts): the crowd on its feet, the flag, the boards, the lights ----
  private win: { at: number; calm: boolean; root: THREE.Object3D | null; year: number; parts: WinPart[] } | null = null; private winLevels: number[] = [];
  /** Hold the celebration at one moment, s (renders). */ winFreeze: number | null = null;
  /** Where the recording has got to, s, if one is playing: the crowd and the lights go by it. */ songAt: (() => number | null) | null = null;
  get celebrating() { return !!this.win; }
  /** How many 'L' trains come to a stand at Addison between two times on the city clock, and where the station is (ui/sound.ts). */
  trainsIn(t0: number, t1: number): number { return (this.worlds.get(this.yearA)?.ctx?.userData.trainsIn as ((a: number, b: number) => number) | undefined)?.(t0, t1) ?? 0; }
  get station(): [number, number] { return (this.worlds.get(this.yearA)?.ctx?.userData.station as [number, number] | undefined) ?? [560, -250]; }
  // ---- once round the park: from wherever the visitor is, up over the field and then round and round it, one turn to each round of
  // the light show, lower over the outfield, where the racks face the camera, and higher behind the plate, to see over the roof
  private ring: { t: number; a: number; p0: THREE.Vector3; q0: THREE.Quaternion; bump: THREE.Vector3 } | null = null; private showOff = 0;
  get circling() { return !!this.ring || !!this.show; }
  /** The sweep along the stands (shots.ts), stretch by stretch, in place of the circle. `still` (less motion wanted): no sweep, a new section every few seconds. */
  private show: { list: Shot[]; i: number; t: number; root: THREE.Object3D; still: boolean; /** times it has been along every stand */ laps: number } | null = null;
  get showing() { return !!this.show; }
  get showLaps() { return this.show?.laps ?? 0; }
  /** On the way to another spot. */ get moving() { return !!this.tween; }
  crowdShow(still = false) {
    const w = this.worlds.get(this.yearA); if (!w) return; const list = crowdShots(w.root, this.camera.aspect < 0.9); if (!list.length) return;
    this.ring = this.tween = null; this.walking = this.strolled = false; this.controls.enabled = false; this.zoomK = this.zoomTo = 1; this.onMode(false); this.show = { list, i: 0, t: 0, root: w.root, still, laps: 0 }; this.quality.scene(performance.now()); this.shotFrame(0);
  }
  /** The brightness of the hour, opened up along the stands, and more under a deck. */
  private exposure = 0.62;
  private expose() { const s = this.show, q = s?.list[s.i], o = q ? 1.35 * THREE.MathUtils.lerp(q.open[0], q.open[1], THREE.MathUtils.smoothstep(s!.t / q.s, 0.8, 1)) : 1; filmCrowd(!!this.show); this.renderer.toneMappingExposure = EXPOSURE.value = this.exposure * (1 + (o - 1) * (0.18 + 0.82 * this.flood)); }
  /** Cut to the next stand. */
  nextShot() { const s = this.show; if (!s) return; s.i = (s.i + 1) % s.list.length; if (!s.i) s.laps++; s.t = 0; this.shotFrame(0); }
  private shotFrame(dt: number) {
    const s = this.show!, w = this.worlds.get(this.yearA); if (w && w.root !== s.root) { const l = crowdShots(w.root, this.camera.aspect < 0.9); if (!l.length) { this.show = null; this.expose(); this.circle(s.still); return; } const k = s.t / s.list[s.i].s; s.list = l; s.root = w.root; s.i %= l.length; s.t = k * l[s.i].s; } // as far along the stand in the new year as in the old
    // standing still (less motion wanted) a stretch is shown as so many views of five seconds each, none cut short
    const len = (q: Shot) => (s.still ? Math.max(1, Math.round(q.s / 5)) * 5 : q.s);
    s.t += dt; while (s.t >= len(s.list[s.i])) { s.t -= len(s.list[s.i]); s.i = (s.i + 1) % s.list.length; if (!s.i) s.laps++; } // on into the next stretch without a stop
    const q = s.list[s.i], n = q.look.length - 1, at = (s.still ? (Math.floor(s.t / 5) + 0.5) * 5 / len(q) : s.t / q.s) * n, j = Math.min(n - 1, Math.max(0, Math.floor(at))), k = Math.min(1, at - j), c = this.camera;
    const look = new THREE.Vector3().lerpVectors(q.look[j], q.look[j + 1], k), go = q.look[Math.min(n, j + 3)].clone().sub(q.look[Math.max(0, j - 3)]).setY(0).normalize(); if (s.still) go.set(0, 0, 0); crowdWave.value.set(look.x, look.z, go.x, go.z);
    c.position.lerpVectors(q.eye[j], q.eye[j + 1], k); c.up.set(0, 1, 0); c.lookAt(look);
    this.dirty = true; this.expose(); this.lens(); this.onCamera();
  }
  /** Where the camera is at a turn `a` of the circle (radians from the right-field line toward left), and what it looks at. Further
   *  off in a low window, where the year above and the bar below (some 230 px) leave the park less room. On a tall screen nearer and
   *  higher: from the wide screen's place the park was a strip a quarter of the picture high, and the rest dark roofs. */
  private ringAt(a: number): [THREE.Vector3, THREE.Vector3] {
    const out = 0.5 + 0.5 * Math.cos(a - Math.PI / 4), at = (R: number, h: number): [THREE.Vector3, THREE.Vector3] => [V(140 + R * Math.cos(a), 140 + R * Math.sin(a), h), V(140, 140, 0)];
    if (this.camera.aspect < 1) return at(440 + 40 * out, 430 - 110 * out);
    const k = THREE.MathUtils.clamp(0.63 / Math.max(0.1, 1 - 230 / this.vh), 1, 1.3); return at((590 + 40 * out) * k, (390 - 150 * out) * k);
  }
  /** Start circling; `still` (less motion wanted): stand at once where the circle would show the W. Any drag, pinch or scroll takes over.
   *  `cut`: be on the circle at once, for a picture that is changing anyway (the tour), so that a drag has it from the first moment. */
  circle(still = false, cut = false) {
    if (this.show) { this.show = null; this.expose(); }
    const A = Math.PI / 4; if (still) { const [p, l] = this.ringAt(A); this.flyTo(p, l, true); return; }
    const c = this.camera, u = c.position.x - 140, v = -c.position.z - 140, d = Math.hypot(u, v), inside = c.position.y < 160 && d < (c.position.y > 30 ? 400 : 330); // from a seat it goes out over the field first, clear of the deck and the roof above
    this.tween = null; this.walking = this.strolled = false; this.controls.enabled = false; this.zoomK = this.zoomTo = 1; this.onMode(false);
    this.ring = { t: cut ? 3.6 : 0, a: d > 40 ? Math.atan2(v, u) : A + Math.PI, p0: c.position.clone(), q0: c.quaternion.clone(), bump: inside ? new THREE.Vector3(-u, c.position.y < 10 ? d * 0.45 : 0, v).multiplyScalar(170 / Math.max(d, 1)) : new THREE.Vector3() };
    this.quality.scene(performance.now());
  }
  /** Where the visitor stands or what the camera turns about, to come back to. */
  viewpoint(): { pos: THREE.Vector3; look: THREE.Vector3; stand: boolean } {
    const c = this.camera, stand = this.walking || this.tween?.stand === true, tw = this.tween; if (tw) return { pos: tw.p1.clone(), look: tw.q1.clone(), stand };
    return { pos: c.position.clone(), look: stand ? c.getWorldDirection(new THREE.Vector3()).multiplyScalar(80).add(c.position) : this.controls.target.clone(), stand };
  }
  private ringFrame(dt: number) {
    const r = this.ring!, c = this.camera; r.t += dt; const k = ease(Math.min(1, r.t / 3.6)); r.a += dt * Math.min(1, r.t / 3) * 2 * Math.PI * BPM / 60 / SHOW;
    const [p, l] = this.ringAt(r.a); c.position.copy(p); c.up.set(0, 1, 0); c.lookAt(l);
    if (k < 1) { const q = c.quaternion.clone(); c.position.lerpVectors(r.p0, p, k).addScaledVector(r.bump, Math.sin(Math.PI * Math.sqrt(k))); c.quaternion.slerpQuaternions(r.q0, q, k); }
    else if (!this.controls.enabled) { this.controls.enabled = true; this.controls.target.copy(l); }
    this.dirty = true; this.lens(); this.onCamera();
  }
  /** Start or stop the celebration in the year on show. `calm`: no flashing. */
  celebrate(on: boolean, calm = false) {
    if (on === !!this.win) return;
    this.quality.slow = on && this.coarse ? 1000 / 30 : 0; this.quality.scene(performance.now()); // on a telephone the slow turn round the park came down to the lowest step, a blur, to keep 60 frames a second
    if (on) this.win = { at: this.cityT, calm, root: null, year: 0, parts: [] };
    else { this.win!.parts.forEach(p => p(null)); this.win = null; this.amongFans = 0; this.winLevels = []; bankLevels([]); crowdSong.value.set(0, 0); crowdWave.value.set(0, 0, 0, 0); if (this.post) this.post.hold = false; for (const w of this.worlds.values()) w.reelBase = this.cityT; }
    this.dirty = this.shadowDirty = true;
  }
  private winTick() {
    const p = this.win!, w = this.worlds.get(this.yearA); if (!w) return; const y = w.year;
    if (p.root !== w.root) { // the year has changed under it
      p.parts.forEach(q => q(null)); p.root = w.root; p.year = y; p.parts = winParts(w.root);
      if (y >= WIN.hands) p.parts.push(winExtra(w.root, () => handFlags(w.root, this.coarse ? 260 : 900) ?? new THREE.Group(), o => o.userData.follow?.()));
    }
    const t = this.winFreeze ?? this.cityT - p.at, song = this.songAt?.() ?? null, beat = (song ?? t) * BPM / 60, up = Math.min(1, Math.max(0, (t - 0.3) / 3.2));
    // while the camera sweeps the stands the flags just ahead of it are still down and go up as it reaches them (shotFrame)
    if (!this.show) crowdWave.value.set(0, 0, 0, 0);
    crowdCheer.value = Math.min(1, t / 1.2); crowdSong.value.set(y >= WIN.sing ? up : 0, beat);
    // the W comes round when the circle shows the racks from the outfield: the show is moved by whole beats, so it stays on the beat
    if (this.ring && this.winFreeze === null) { const d = W_AT + SHOW * (this.ring.a - Math.PI / 4) / (2 * Math.PI) - beat - this.showOff; if (Math.abs(d - SHOW * Math.round(d / SHOW)) > 1.5) this.showOff = Math.round(d + this.showOff); }
    const show = y >= WIN.lights ? lightShow(t, beat + (this.winFreeze === null ? this.showOff : -9), p.calm) : { bank: [] as number[], w: 0 };
    // along the stands the banks sink by a third at most: at the full show faces and flags are lost in the dark for the ten seconds of the W
    // (and the same for a visitor sitting among the fans: the people round the seat were silhouettes)
    if (this.show || this.walking) show.bank = show.bank.map(k => 0.62 + 0.38 * k);
    // round the park the lamps go fully dark, but the light on the field never much under a half: on a telephone nothing was left to see between the flashes
    bankLevels(show.bank); this.winLevels = show.bank.map(k => Math.max(k + 0.3 * show.w, 0.44 + 0.56 * Math.min(1, k)));
    if (this.post) this.post.hold = y >= WIN.lights && t > 5; // the eye does not chase the flashes
    const sat = this.walking || this.tween?.stand ? 1 : 0; this.amongFans = Math.abs(sat - this.amongFans) < 0.02 ? sat : this.amongFans + (sat - this.amongFans) * 0.15;
    p.parts.forEach(q => q({ t, beat, w: show.w }));
  }
  setHighlights(on: boolean) { this.highlights = on; for (const w of this.worlds.values()) w.reelBase = this.cityT; this.dirty = true; }
  /** The panels' share of the window (px), kept clear of the park: `pad` is the goal, `padNow` eases toward it. */
  pad = { right: 0, bottom: 0 }; private padNow = { right: 0, bottom: 0 };
  /** Keep the park centred in the part of the window the panels leave free. With `ease` the view slides there. */
  setPad(right: number, bottom: number, ease = false) { this.pad = { right, bottom }; if (!ease) this.padNow = { right, bottom }; this.resize(); }

  constructor(private canvas: HTMLCanvasElement, private ctxData: ContextData,
    private lineupFor: (y: number) => Lineup | null, private namesFor: (y: number) => ParkOpts, private pinsFor: (y: number) => PinSpec[]) {
    const coarse = matchMedia('(pointer: coarse)').matches; this.coarse = coarse;
    // drawn as linear light into a multisampled half-float buffer, finished by post.ts, tone-mapped last
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', outputBufferType: HDR ? THREE.HalfFloatType : THREE.UnsignedByteType });
    if (HDR) { this.post = new Post(!coarse); this.renderer.setEffects([this.post as never]); }
    // two pixels to one of the window's own; on a tablet, whose screen is several times a phone's, no more than fit its memory
    this.basePR = Math.min(window.devicePixelRatio, device.light ? 1 : coarse ? Math.max(1.25, Math.min(2, Math.sqrt(2.2e6 / (screen.width * screen.height)))) : 2); this.renderer.setPixelRatio(this.basePR);
    this.warmer = new Warmer(this.renderer, this.scene); this.sorted = byShader(this.renderer); sameLists(this.renderer.getContext() as WebGL2RenderingContext);
    this.renderer.info.autoReset = false; // counted per drawn frame, both halves of a split together (draw)
    if (navigator.webdriver) this.quality.auto = false;
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap; this.renderer.shadowMap.autoUpdate = false; // see shadowDirty
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 0.62;
    this.camera = new THREE.PerspectiveCamera(48, 1, 1, 75000);
    cast.redraw = () => { this.dirty = this.shadowDirty = true; };
    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.08, maxPolarAngle: Math.PI * 0.455, minDistance: 6, maxDistance: 2600, maxTargetRadius: 700, screenSpacePanning: false, zoomSpeed: 1.4, rotateSpeed: 0.55 });
    this.controls.addEventListener('start', () => { if (this.ring) { this.ring = null; this.controls.update(); } }); // whoever takes hold of the picture has it
    this.controls.addEventListener('change', () => { this.dirty = true; this.onCamera(); });
    this.light();
    for (const [t, d] of Object.entries(TIERS)) this.tierMats.set(t as Tier, new THREE.MeshStandardMaterial({ color: d.color, roughness: 0.85, side: THREE.DoubleSide }));
    this.setView('aerial', true);
    this.bind();
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement!);
    this.resize();
    this.renderer.setAnimationLoop(() => this.frame());
    // A phone short of graphics memory can take the WebGL context away. three.js keeps everything to upload again when it comes
    // back, but the sky's lighting map was drawn on the card itself: draw it again.
    canvas.addEventListener('webglcontextlost', () => { if (document.visibilityState === 'visible') goLight(); });
    canvas.addEventListener('webglcontextrestored', () => {
      this.dome.lost(); this.post?.cut(); for (const w of this.worlds.values()) this.freeVis(w);
      // it ran out in plain sight: build what is on screen again, lighter
      if (device.light) { for (const y of [...this.worlds.keys()]) this.dropWorld(y); this.basePR = 1; this.baseShadow = 1024; this.applyQuality(this.quality.level); this.world(this.yearA); if (this.yearB !== null) this.world(this.yearB); }
      this.setTime(this.time, true); this.warmer.again(); this.dirty = true; this.shadowDirty = true;
    });
  }

  private post: Post | null = null; private dome!: SkyDome;
  /** The sun again, with a finer shadow map of the ground near the camera (light.ts, part 3); it adds no light of its own.
   *  None on a phone. `nearAt` is where its map was last drawn. */
  private nearSun: THREE.DirectionalLight | null = null; private nearAt = new THREE.Vector3(1e9, 0, 0); private nearOn = true;
  private sunLight!: THREE.DirectionalLight; private hemi!: THREE.HemisphereLight; private sky!: THREE.Mesh;
  /** Floodlights for the banks on the grandstand roof (1988 on); the same rig serves each year drawn, set before each draw. */
  private hemiI = 1;
  /** 0 to 1: a visitor sits among the fans while they celebrate. The lamps light the field and the faces turned to it; the backs in
   *  the next rows, which are what a seat looks at, were black, so the light from all round is raised as the visitor sits down. */
  private amongFans = 0;
  private rig: THREE.SpotLight[] = []; private flood = 0; private street = 0; private nightK = 0; private envTimer = 0;
  /** At a night game the seats are lit too: the banks spill across onto the far stands, and lamps under the upper deck light
   *  the rows beneath it. Three wide, soft lamps high over the infield stand in for both, aimed at the lower deck behind the
   *  plate and down each line; no shadows, so the upper deck does not hide the rows under it. */
  private bowl: THREE.SpotLight[] = [];
  /** Minutes after midnight, Central Daylight Time. */
  time = 800; // 1:20 pm, the usual first pitch of a Wrigley day game
  private light() {
    this.dome = new SkyDome(this.renderer, QUICK ? 384 : this.coarse || navigator.webdriver ? 1024 : 1280); this.sky = this.dome.mesh; this.scene.add(this.sky);
    this.renderer.clippingPlanes = modelEdge();
    // the land beyond the modelled blocks is part of each year's far city (far.ts); a light haze over everything, the same
    // haze the far city and the sky's horizon fade into
    this.scene.fog = new THREE.FogExp2(HAZE_LIN.getHex(), FOG_DENSITY); (this.scene.fog as THREE.FogExp2).color.copy(HAZE_LIN);
    this.hemi = new THREE.HemisphereLight(0xd6e6ff, 0x7a7466, 1.2); this.scene.add(this.hemi);
    const d = new THREE.DirectionalLight(0xfff1dc, 2.7); this.sunLight = d; d.target.position.set(150, 0, -150);
    this.baseShadow = device.light ? 1024 : this.coarse ? 2048 : 4096; d.castShadow = true; d.shadow.mapSize.set(this.baseShadow, this.baseShadow);
    const c = d.shadow.camera; c.left = -720; c.right = 720; c.top = 720; c.bottom = -720; c.near = 100; c.far = 3200; d.shadow.bias = -0.0004; d.shadow.normalBias = 0.6; d.shadow.radius = 1.4; this.sunMap = new SunMap(this.renderer, d.shadow);
    this.scene.add(d, d.target);
    if (!this.coarse && HDR) {
      const n = new THREE.DirectionalLight(0xffffff, 0), k = n.shadow.camera; n.castShadow = true; n.shadow.mapSize.set(2048, 2048); k.left = k.bottom = -NEAR_SHADOW; k.right = k.top = NEAR_SHADOW; k.near = 10; k.far = 1400;
      n.shadow.bias = -0.00025; n.shadow.normalBias = 0.2; n.shadow.radius = 1.6; this.nearSun = n; this.scene.add(n, n.target);
    }
    for (let i = 0; i < 6; i++) { const s = new THREE.SpotLight(0xfff3d8, 0, 1100, 0.62, 0.75, 0); s.castShadow = false; this.rig.push(s); this.scene.add(s, s.target); }
    for (const [from, to, ang] of [[[70, 70, 120], [-80, -80, 18], 0.5], [[150, 20, 120], [-70, 150, 18], 0.62], [[20, 150, 120], [150, -70, 18], 0.62]] as [number[], number[], number][]) {
      const s = new THREE.SpotLight(0xfff0d2, 0, 0, ang, 1, 0); s.castShadow = false; s.position.copy(V(from[0], from[1], from[2])); s.target.position.copy(V(to[0], to[1], to[2])); s.target.updateMatrixWorld();
      this.bowl.push(s); this.scene.add(s, s.target);
    }
    this.setTime(this.time, true);
  }
  private envRT: THREE.WebGLRenderTarget | null = null;
  /** Set the time of day: the sun, sky, haze and light; after dark the floodlights of years that have them. */
  setTime(min: number, now = false) {
    this.time = THREE.MathUtils.clamp(min, 0, 1439); this.gameBase = this.cityT;
    const L = dayLight(this.time), d = this.sunLight;
    const sunUp = L.elev > -1.5;
    d.position.copy(sunUp ? L.sunDir : MOON).multiplyScalar(1400).add(new THREE.Vector3(150, 0, -150));
    d.intensity = sunUp ? L.sunI : L.moonI; d.color.copy(sunUp ? L.sunColor : new THREE.Color(0.62, 0.72, 1.0));
    this.hemiI = L.hemiI; this.hemi.intensity = this.hemiI * (1 + 7 * this.amongFans * L.flood); this.hemi.color.copy(L.hemiSky); this.hemi.groundColor.copy(L.hemiGnd);
    this.exposure = L.exposure; this.expose(); this.flood = L.flood; this.street = L.street; this.nightK = L.night; if (this.post) this.post.night = L.night;
    this.nearAt.x = 1e9; this.dome.ask(now || navigator.webdriver);
    const fog = this.scene.fog as THREE.FogExp2; fog.color.copy(hazeLight(L.exposure, DAY.hazeL.value)); fog.density = DAY.fogD.value;
    this.scene.environmentIntensity = L.envI;
    for (const w of this.worlds?.values() ?? []) if (w.ctx) showWalkers(w.ctx, this.time); // the crowd on the streets comes and goes with the game
    // the sky, blurred, lights every surface from all directions and gives glass and steel something to reflect; rebuilt
    // once the time has settled
    clearTimeout(this.envTimer);
    const env = () => { this.dome.lighting = true; const pm = new THREE.PMREMGenerator(this.renderer), sc = new THREE.Scene(); sc.add(this.sky); const rt = pm.fromScene(sc, 0.04, 10, 8000), old = this.envRT; this.scene.environment = rt.texture; this.envRT = rt; old?.dispose(); /* the target, not its texture: three.js frees neither otherwise */ pm.dispose(); this.dome.lighting = false; this.scene.add(this.sky); this.dirty = true; };
    if (now) env(); else this.envTimer = window.setTimeout(env, 220);
    this.dirty = true; this.shadowDirty = true;
  }
  /** Set the sky over the game (daylight.ts WX): cloud, haze and how much sun gets through. */
  setSky(s: Sky) { setSky(s); this.setTime(this.time); }
  /** 0 in daylight, 1 once it is dark enough to need lights. */
  darkness() { return this.flood; }
  /** The light is on the move (the evening coming down): its frames, each with new shadows, say nothing of what the picture costs. */
  lightMoves() { this.quality.scene(performance.now()); }
  /** Point the rig at a year's light banks, or switch it off for years without them. Strengths set against
   *  night-from-rooftop-2004.jpg: a bright, even field and the seats readable under the decks. The turf there is (115,134,36)
   *  of 255; at 2.1 and 1.0/0.8 it came out here at about (156,159,94), hence the lower strengths. */
  private aimRig(w: World) {
    this.hemi.intensity = this.hemiI * (1 + 7 * this.amongFans * this.flood);
    this.rig.forEach((s, i) => { const b = w.banks[i]; if (!b || this.flood < 0.01) { s.intensity = 0; return; } s.position.copy(b.pos); s.target.position.copy(b.aim); s.target.updateMatrixWorld(); s.intensity = 1.8 * this.flood * (this.winLevels[b.bank] ?? 1); });
    const lit = w.banks.length > 0 && this.flood >= 0.01, l = this.winLevels, k = l.length ? l.reduce((a, b) => a + b, 0) / l.length : 1; this.bowl.forEach((s, i) => { s.intensity = lit ? (i === 0 ? 0.86 : 0.69) * this.flood * k : 0; });
  }

  private world(year: number): World {
    let w = this.worlds.get(year);
    if (!w) this.makeRoom(year);
    if (w) { this.worlds.delete(year); this.worlds.set(year, w); } // most recently shown last, so the oldest is dropped first
    if (!w) {
      const root = new THREE.Group();
      const names = this.namesFor(year);
      const park = buildPark(year, names);
      const players = buildPlayers(year, this.lineupFor(year), year >= 1923 ? (park.userData.bench as number[][] | undefined) : [], (park.userData.pens as PenSpot[] | undefined) ?? [], year < 1923 ? earlyOutline(year) : fieldOutline(year)); if (year < 1923) placeEarly(players);
      const ctx = buildContext(this.ctxData, year, { share: names.crowd, start: names.start, dur: names.dur, date: names.date }); showWalkers(ctx, this.time);
      root.add(park, ctx, players, buildFar(year, names.date));
      const pins = new THREE.Group(); pins.name = 'pins';
      for (const p of this.pinsFor(year)) { const s = makePin(); s.position.copy(V(p.pos[0], p.pos[1], p.pos[2])); s.userData.photoId = p.id; pins.add(s); }
      root.add(pins);
      const banks: World['banks'] = []; root.children[0].traverse(o => { const l = o.userData.lamp as { bank: number; pos: number[]; aim: number[] } | undefined; if (l) banks.push({ bank: l.bank, pos: new THREE.Vector3(...l.pos), aim: new THREE.Vector3(...l.aim) }); });
      const nw: World = { year, root, pins, banks, tick: players.userData.tick as ((t: number) => void) | undefined, ctx, tickGame: players.userData.tickGame as World['tickGame'], stroll: park.userData.stroll as World['stroll'], hawk: park.userData.vendors as World['hawk'], see: players.userData.see as World['see'] };
      { const live = new Set<Paint>(); park.traverse(o => { const m = (o as THREE.Mesh).material; for (const x of Array.isArray(m) ? m : m ? [m] : []) { const p = (x as THREE.MeshStandardMaterial).map?.userData.paint as Paint | undefined; if (p) live.add(p); } }); nw.boards = [...live]; nw.first = names.start ?? 800; }
      { const f = park.children.find(o => o.userData.feature === 'field' && ((o as THREE.Mesh).material as THREE.MeshStandardMaterial)?.map) as THREE.Mesh | undefined; if (f) park.add(turf((f.material as THREE.MeshStandardMaterial).map!)); }
      batch(park); batch(ctx); once(root);
      w = nw; this.worlds.set(year, w); this.scene.add(root);
      if (this.liteCrowd) crowdDetail(root, true); // built while frames are late: the lighter crowd from the start
      // the game itself, play by play, once its file arrives
      this.playsFor(year).then(p => {
        if (!p || this.worlds.get(year) !== nw) return;
        const g = (players.userData.setPlays as (f: PlaysFile, m: number | null) => Game)(p.file, p.minutes);
        nw.game = g; nw.plays = p.file; nw.anchorMin = p.minute; nw.anchor = p.at === 'first' ? g.firstPitch - 8 : g.lastTurn + 1;
        nw.reelStart = p.at === 'last' ? g.reel.clips[g.reel.clips.length - 1]?.r0 ?? 0 : 0; nw.reelBase = this.cityT; this.dirty = true;
      }).catch(e => console.warn('plays', year, e));
      this.trim(year);
      this.applyOverlay(w);
    }
    return w;
  }
  /** The years held that are not on screen, nor `year`, longest unseen first. */
  private unseen(year: number) { return [...this.worlds.keys()].filter(y => y !== this.yearA && y !== this.yearB && y !== year); }
  /** Hold no more than this device may: what is on screen and, on a computer showing one year, the one shown before it. */
  private trim(year = this.yearA) { const off = this.unseen(year), keep = device.phone || device.light || this.yearB !== null ? 0 : 1; for (const y of off.slice(0, Math.max(0, off.length - keep))) this.dropWorld(y); }
  /** Before a year is built. A year is some 400 MB with its pictures (100 to 150 on a phone), and it used to be built while the
   *  one on screen and one or two older ones were still held: four at once, and the page died. Now the older ones go first. The
   *  one just left stays until the new one stands, since much of it is used again, and after that only where there is room, so
   *  that stepping back is instant (not on a phone). A device that has run out before holds one year at a time. */
  private makeRoom(year: number) {
    const off = this.unseen(year), keep = device.light || (device.phone && this.yearB !== null) ? 0 : 1;
    for (const y of off.slice(0, Math.max(0, off.length - keep))) this.dropWorld(y);
    sweep(0);
  }
  /** Rebuild a year (used when its line-up data arrives after first paint). */
  invalidate(year: number) { if (this.worlds.has(year)) { this.dropWorld(year); this.dirty = true; this.shadowDirty = true; } }
  /** Whether a year is built and kept, so showing it costs no build. */
  hasWorld(year: number) { return this.worlds.has(year); }
  /** Take a year out of the scene and free what only it used: geometries, materials and textures on the graphics card, and
   *  their entries in the module caches (cache.ts). Anything still drawn elsewhere in the scene is kept. */
  private dropWorld(year: number) {
    const w = this.worlds.get(year); if (!w) return;
    this.scene.remove(w.root); this.freeVis(w); this.worlds.delete(year);
    const keep = resourcesOf(this.scene), dead = new Set<object>();
    for (const r of resourcesOf(w.root)) if (!keep.has(r)) dead.add(r);
    for (const r of dead) (r as { dispose?: () => void }).dispose?.();
    w.root.traverse(o => { if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose(); if ((o as THREE.SkinnedMesh).isSkinnedMesh) (o as THREE.SkinnedMesh).skeleton.dispose(); }); // the per-instance buffers, and the players' bones
    forget(dead, keep);
  }

  /** Show a year. The sun moves to the date of its featured game (daylight.ts setSunDate); the clock is main.ts's to set. */
  setYear(y: number) { this.yearA = y; this.world(y); this.warmer.again(); const date = this.lineupFor(y)?.date; setSunDate(date); this.dome.day(date ?? String(y)); this.setTime(this.time); this.dirty = true; this.shadowDirty = true; this.quality.scene(performance.now()); }
  setCompare(y: number | null) { this.yearB = y; if (y !== null) this.world(y); else this.trim(); this.dirty = true; this.shadowDirty = true; this.quality.scene(performance.now()); }
  setOverlay(on: boolean) { this.overlay = on; for (const w of this.worlds.values()) this.applyOverlay(w); this.dirty = true; }
  setPins(on: boolean) { this.pinsVisible = on; this.dirty = true; }

  /** The year's sky-light volume, made when first wanted (and again after the graphics card has lost it). */
  private visOf(w: World): SkyVis {
    if (!w.vis) { w.vis = new SkyVis(w.root, this.coarse || QUICK); w.lamps = new LampVol(w.root); w.vis.visible = w.lamps.visible = false; this.scene.add(w.vis, w.lamps); }
    return w.vis;
  }
  private freeVis(w: World) { for (const v of [w.vis, w.lamps]) { v?.removeFromParent(); v?.free(); } w.vis = w.lamps = undefined; }
  /** Work left over from building: the sky-light volume (a step a frame, then eased in) and the clouds (a strip a frame). An
   *  automated browser does it all at once, so that a render never shows it half done. */
  private sentAt = 0;
  private background(dt: number) {
    const robot = navigator.webdriver;
    for (const y of [this.yearA, this.yearB]) {
      const w = y !== null ? this.worlds.get(y) : undefined; if (!w || !HDR) continue;
      const v = this.visOf(w); if (!v.done) { do v.advance(this.renderer, this.scene); while (robot && !v.done); this.dirty ||= robot; }
      if (v.ease(dt, robot)) this.dirty = true;
    }
    // pictures nobody has looked at yet go to the graphics card one at a time, and the canvases it has copies of are given back
    if (this.last - this.sentAt > 40) for (const y of [this.yearA, this.yearB]) {
      const w = y !== null ? this.worlds.get(y) : undefined, q = w && (w.unsent ??= [...resourcesOf(w.root)].filter(t => (t as THREE.Texture).isTexture) as THREE.Texture[]);
      let t: THREE.Texture | undefined; while ((t = q?.pop()) && !unsent(t)); if (t) { this.renderer.initTexture(t); this.sentAt = this.last; break; }
    }
    sweep();
    if (this.dome.busy) { this.dome.advance(); if (!this.dome.busy) { this.dirty = true; this.dome.ask(); } }
  }
  /** Bring the finer shadow map to where the visitor looks, in steps, and only when it has to be drawn again. */
  private aimNear() {
    const n = this.nearSun; if (!n) return; const c = this.camera, on = this.nearOn && c.position.y < 190; n.shadow.autoUpdate = false; n.shadow.intensity = on ? 1 : 0;
    if (!on) { n.shadow.needsUpdate = false; this.nearAt.x = 1e9; return; }
    const at = c.getWorldDirection(new THREE.Vector3()); if (at.y < -0.05 && c.position.y > 12) at.multiplyScalar(Math.min(NEAR_SHADOW * 0.72, c.position.y / -at.y)); else at.setY(0).normalize().multiplyScalar(NEAR_SHADOW * 0.72);
    at.add(c.position);
    if (at.distanceToSquared(this.nearAt) < 22 * 22 && !this.shadowDirty && !this.shadowTick) { n.shadow.needsUpdate = false; return; }
    if (at.distanceToSquared(this.nearAt) >= 22 * 22) this.nearAt.copy(at);
    // whole texels, so that edges do not crawl as the map follows
    const dir = this.sunLight.position.clone().sub(this.sunLight.target.position).normalize(), x = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), y = dir.clone().cross(x), px = 2 * NEAR_SHADOW / n.shadow.mapSize.x, p = this.nearAt;
    const f = new THREE.Vector3().addScaledVector(x, Math.round(p.dot(x) / px) * px).addScaledVector(y, Math.round(p.dot(y) / px) * px).addScaledVector(dir, p.dot(dir));
    n.position.copy(f).addScaledVector(dir, 900); n.target.position.copy(f); n.updateMatrixWorld(); n.target.updateMatrixWorld(); n.shadow.needsUpdate = true;
  }

  private applyOverlay(w: World) {
    w.root.traverse(o => {
      const m = o as THREE.Mesh; if (!m.isMesh || !m.userData.feature) return;
      if (!m.userData.orig) m.userData.orig = m.material;
      // nets, wire and leaves keep their own look: in a solid color the netting is a wall in front of the seats
      const own = m.userData.orig as THREE.Material, thin = !Array.isArray(own) && (own.transparent || own.alphaTest > 0);
      m.material = this.overlay && !thin ? this.tierMats.get(tierOf(m.userData.feature, w.year))! : m.userData.orig;
    });
  }

  /** Go to a named view as it stands in `year` (the shown year by default). False when the view has no station that year. */
  setView(id: string, instant = false, year = this.viewYear): boolean {
    const v = viewAt(id, year); if (!v) return false;
    // field-relative views follow the diamond, which sat about 42 ft east and square to the streets before 1923
    const tf = (p: [number, number, number]) => { const q = V(...p); return v.early ? fromEarly(q) : q; };
    const P = tf(v.tall && this.camera.aspect < 1 ? v.tall : v.pos), Lk = tf(v.look);
    if (v.orbit && this.camera.aspect < 1) P.sub(Lk).multiplyScalar(1.3).add(Lk); // step back on a tall screen
    this.flyTo(P, Lk, instant, !v.orbit);
    return true;
  }
  /** Over the heads of the crowd at a seat's view, up and back from the seat as far as there is room, looking down a little over them to
   *  the field: from the seat itself, with everybody on their feet, two backs filled the picture ("way too zoomed in", owner, 1 Jan 2027). */
  overCrowd(id: string, instant = false, year = this.viewYear) {
    const v = viewAt(id, year), w = this.worlds.get(this.yearA); if (!v || !w) return;
    const tf = (p: [number, number, number]) => { const q = V(...p); return v.early ? fromEarly(q) : q; }, P = tf(v.pos), fwd = tf(v.look).sub(P).setY(0).normalize(), roots = w.root.children.slice(0, 2), ray = new THREE.Raycaster();
    const clear = (from: THREE.Vector3, d: THREE.Vector3, far: number) => { ray.set(from, d); ray.near = 0; ray.far = far; return !ray.intersectObjects(roots, true).some(h => { const m = [(h.object as THREE.Mesh).material].flat()[0] as THREE.Material; return !(m.transparent || m.alphaTest > 0); }); };
    const sides = [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].map(a => new THREE.Vector3(...a));
    let at = P.clone();
    for (const [back, up] of id === 'bleachers' ? [[3, 8], [1, 6], [0, 3]] /* the seat is the back row: farther back is the street, and the wall fills the picture */ : [[30, 15], [24, 13], [18, 11], [12, 9], [7, 7], [3, 5], [0, 3]]) {
      const q = P.clone().addScaledVector(fwd, -back); q.y += up; const d = q.clone().sub(P), far = d.length();
      if (clear(P, d.normalize(), far + 3) && sides.every(s => clear(q, s, 4)) && clear(q, fwd, 90)) { at = q; break; }
    }
    const look = at.clone().addScaledVector(fwd, 100); look.y -= (this.camera.aspect < 1 ? 30 : 22) * (id === 'seat' ? 1 : id === 'bleachers' && year >= 2007 ? 2.6 /* the song's player hides the foot of the picture */ : 1.8); /* in the bleachers and the upper deck there is less room behind, and the crowd is nearer under the eye */ this.flyTo(at, look, instant, true);
  }
  get viewYear() { return this.yearA; }
  /** The walk in from the street as it goes in a year (scripts/route-check.cjs). */
  walkFor = walkFor;
  /** Move the camera. With `stand` it ends as a fixed viewpoint that looks around; otherwise it orbits `look`.
   *  The camera turns from where it looks now to where it will look, the short way round, with no roll. A long move between
   *  two low points (one street to another, the plate to the bleachers) rises over whatever stands between them, tipping
   *  down to keep the ground in view, instead of passing through the grandstand. Longer moves and bigger turns take longer. */
  flyTo(pos: THREE.Vector3, look: THREE.Vector3, instant = false, stand = false) {
    this.ring = this.show = null; this.expose(); const cam = this.camera, dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    const asin = (y: number) => Math.asin(THREE.MathUtils.clamp(y, -1, 1)), d1 = look.clone().sub(pos).normalize();
    const yaw0 = Math.atan2(-dir.x, -dir.z), pitch0 = asin(dir.y), pitch1 = asin(d1.y);
    let yaw1 = Math.atan2(-d1.x, -d1.z); yaw1 = yaw0 + Math.atan2(Math.sin(yaw1 - yaw0), Math.cos(yaw1 - yaw0));
    const p0 = cam.position.clone(), horiz = Math.hypot(pos.x - p0.x, pos.z - p0.z), dist = p0.distanceTo(pos);
    // the path's middle should clear about a third of the ground covered (at most 260 ft, over the roofs)
    const lift = Math.max(0, Math.min(260, horiz * 0.32) - (p0.y + pos.y) / 2);
    const dip = lift > 0 ? Math.min(0.45, 0.5 * Math.atan2(lift, Math.max(1, horiz) * 0.5)) : 0;
    const dur = THREE.MathUtils.clamp(0.45 + dist / 1000 + (Math.abs(yaw1 - yaw0) + Math.abs(pitch1 - pitch0)) * 0.13, 0.5, 1.6);
    this.controls.enabled = false; this.walking = this.strolled = false; this.zoomK = this.zoomTo = 1;
    this.onMode(stand);
    this.tween = { t: instant ? 1 : 0, dur, p0, p1: pos.clone(), q1: look.clone(), yaw0, pitch0, yaw1, pitch1, lift, dip, fov0: cam.fov, stand };
    if (instant) this.post?.cut();
    this.lens();
  }
  private endTween(stand: boolean, look: THREE.Vector3) {
    this.quality.scene(performance.now()); // a new place: what is in view, and so what a frame costs, has changed
    if (stand) {
      const d = look.clone().sub(this.camera.position).normalize();
      this.yaw = Math.atan2(-d.x, -d.z); this.pitch = Math.asin(THREE.MathUtils.clamp(d.y, -1, 1)); this.walking = true; this.controls.enabled = false;
    } else { this.walking = false; this.controls.enabled = true; this.controls.target.copy(look); this.controls.update(); }
  }
  /** Look down by `a` radians more, on the way to a standing spot or at it. */
  lookDown(a: number) {
    const tw = this.tween; this.dirty = true; if (!tw) { this.pitch -= a; return; }
    tw.pitch1 -= a; const c = Math.cos(tw.pitch1); tw.q1 = new THREE.Vector3(-Math.sin(tw.yaw1) * c, Math.sin(tw.pitch1), -Math.cos(tw.yaw1) * c).multiplyScalar(80).add(tw.p1);
  }
  private goTo(hits: THREE.Intersection[]) {
    const w = this.worlds.get(this.yearA)!, dir = this.camera.getWorldDirection(new THREE.Vector3());
    const to = tapSpot([w.root.children[0], w.root.children[1]], hits, this.camera.position, this.ray.ray.direction.clone(), dir, this.walking, (x, z, from) => this.groundAt(x, z, from));
    if (!to) return; const p = to.pos, far = Math.hypot(p.x - 150, p.z + 150) > 170;
    const look = !this.walking && far ? V(150, 150, 8) : p.clone().addScaledVector(to.dir, 80).setY(p.y - (this.walking ? 0 : 4));
    this.flyTo(p, look, matchMedia('(prefers-reduced-motion: reduce)').matches, true); this.onGo();
  }
  /** Back to the orbiting overview from a standing viewpoint, without jumping. */
  setWalk(on: boolean) { if (!on && this.walking) this.setView('aerial'); }
  private groundAt(x: number, z: number, from = this.camera.position.y + 3): number { return this.groundHit(x, z, from) ?? 0; }
  /** What a visitor standing or sitting here has under them. */
  under(): { feature: string; point: THREE.Vector3 } | null { const c = this.camera.position, h = this.groundHits(c.x, c.z, c.y - 1.2)[0]; return h ? { feature: String(h.object.userData.feature ?? ''), point: h.point } : null; }
  /** Height of whatever lies under (x, z), or null past the edge of the modelled ground. */
  private groundHit(x: number, z: number, from = this.camera.position.y + 3): number | null { return this.groundHits(x, z, from)[0]?.point.y ?? null; }
  private groundHits(x: number, z: number, from: number): THREE.Intersection[] {
    const w = this.worlds.get(this.yearA); if (!w) return [];
    this.ray.set(new THREE.Vector3(x, from, z), new THREE.Vector3(0, -1, 0)); this.ray.far = 400;
    const hits = this.ray.intersectObjects([w.root.children[0], w.root.children[1]], true).filter(h => h.object.userData.feature !== 'roof' && h.object.userData.feature !== 'basket');
    this.ray.far = Infinity; return hits;
  }

  /** During a guided walk the visitor can turn their head without steering
   *  through walls. Release control at the current position, including on stairs. */
  private guide: ((seconds: number) => number) | null = null;
  private guideDir = new THREE.Vector3();
  /** The ticket in the visitor's hand on the walk in (main.ts syncWalk). It is a child of the camera. */
  private hand: TicketHand | null = null;
  get ticket(): TicketHand { if (!this.hand) { this.hand = new TicketHand(); this.camera.add(this.hand.group); this.scene.add(this.camera); } return this.hand; }
  private guidePosition = -1;
  private headYaw = 0;
  private headPitch = 0;
  panStanding(delta:number) {
    // Resume relative to the visitor's new heading once the drag ends.
    if (this.touches.size || !this.walking || this.guide || this.tween || !delta) return;
    this.yaw += delta;
    this.dirty = true;
  }
  guideWalk(clock: ((seconds: number) => number) | null, keepHeading = false) {
    this.guide = clock;
    this.guidePosition = -1;
    this.quality.scene(performance.now());
    if (!keepHeading) this.headYaw = this.headPitch = 0;
    if (clock) {
      this.ring = this.show = this.tween = null; this.expose();
      this.controls.enabled = false;
      this.walking = true;
      if (!keepHeading) this.zoomK = this.zoomTo = 1;
      this.guideFrame(0);
    }
    this.lens();
  }
  private guideFrame(seconds: number) {
    const t = this.guide!(seconds);
    // A paused guide still polls its clock. Camera input and game ticks
    // invalidate independently, so never force a refresh just for polling.
    if (t === this.guidePosition && !this.dirty) return;
    // a glance to the side eases back once the visitor lets go and moves on, so that the walk ends facing the field
    if (seconds > 0 && t !== this.guidePosition && !this.touches.size) { const k = Math.exp(-seconds * 0.7); this.headYaw *= k; this.headPitch *= k; }
    this.guidePosition = t;
    walkFor(this.viewYear).pose(t, this.camera.position, this.guideDir);
    this.yaw = Math.atan2(-this.guideDir.x, -this.guideDir.z) + this.headYaw;
    this.pitch = THREE.MathUtils.clamp(Math.asin(this.guideDir.y) + this.headPitch, -1.3, 1.3);
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    this.dirty = true;
  }

  private bind() {
    const cv = this.canvas; let down: { x: number; y: number; t: number; id: number } | null = null; let drag = false, lx = 0, ly = 0;
    const span = () => { const t = [...this.touches.values()]; return t.length === 2 ? Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y) : 0; };
    // the wheel eases the lens toward its new width; a pinch follows the fingers at once
    const zoom = (k: number, ease = false) => { this.zoomTo = THREE.MathUtils.clamp(this.zoomTo * k, 0.6, 3.2); if (!ease) { this.zoomK = this.zoomTo; this.lens(); } else this.dirty = true; };
    cv.addEventListener('wheel', e => { if (this.walking) { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0015), true); } }, { passive: false });
    cv.addEventListener('pointerdown', e => { if (e.isPrimary || e.pointerType !== 'touch') this.touches.clear(); // a lost pointerup must never leave a phantom finger behind
      this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.pinch = span(); if (this.touches.size > 1) drag = true; });
    for (const n of ['blur', 'visibilitychange']) addEventListener(n, () => { this.touches.clear(); this.pinch = 0; });
    cv.addEventListener('lostpointercapture', e => { this.touches.delete(e.pointerId); this.pinch = 0; });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) cv.addEventListener(n, e => { this.touches.delete((e as PointerEvent).pointerId); this.pinch = 0; });
    cv.addEventListener('pointerdown', e => { if (this.touches.size > 1) return; down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; lx = e.clientX; ly = e.clientY; drag = false; });
    cv.addEventListener('pointermove', e => {
      if (this.touches.has(e.pointerId)) this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.touches.size >= 2 && !this.touches.has(e.pointerId)) this.touches.clear();
      if (this.touches.size === 2) { const d = span(); if (this.walking && this.pinch > 0 && d > 0) zoom(d / this.pinch); this.pinch = d; return; }
      if (!down || e.pointerId !== down.id) return;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > (e.pointerType === 'touch' ? 10 : 5)) drag = true;
      // touch pointers report no movementX in some browsers, so difference the positions
      if (this.guide && drag) {
        const speed = 0.0045 / this.zoomK;
        this.dirty = true;
        this.headYaw += (e.clientX - lx) * speed;
        this.headPitch = THREE.MathUtils.clamp(this.headPitch + (e.clientY - ly) * speed, -1.3, 1.3);
      } else if (!this.guide && this.walking && (e.buttons || e.pointerType === 'touch')) { const k = (e.pointerType === 'touch' ? 0.005 : 0.0045) / this.zoomK; this.yaw += (e.clientX - lx) * k; this.pitch = THREE.MathUtils.clamp(this.pitch + (e.clientY - ly) * k, -1.3, 1.3); this.dirty = true; }
      lx = e.clientX; ly = e.clientY;
    });
    cv.addEventListener('pointerup', e => { const tap = e.button === 0 && !!down && e.pointerId === down.id && !drag && performance.now() - down.t < 600;
      if (tap && this.show) this.nextShot(); // during the sweep a tap goes on to the next stand (it used to pick the seat under the finger, which ended the sweep)
      else if (tap && this.tapToMove && !this.guide) this.pick(e.clientX, e.clientY); if (down && e.pointerId === down.id) down = null; });
    cv.addEventListener('pointercancel', () => { down = null; });
    window.addEventListener('keydown', e => { if ((e.target as HTMLElement).tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey || !this.canStep(e)) return; this.keys.add(e.key.toLowerCase()); });
    window.addEventListener('keyup', e => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this.keys.clear());
  }

  private pick(cx: number, cy: number) {
    const r = this.canvas.getBoundingClientRect(); const x = (cx - r.left) / r.width, y = (cy - r.top) / r.height;
    const year = this.yearB !== null && x > this.split ? this.yearB : this.yearA;
    const w = this.worlds.get(year); if (!w) return;
    this.ray.setFromCamera(new THREE.Vector2(x * 2 - 1, -(y * 2 - 1)), this.camera);
    if (this.pinsVisible) { const ph = this.ray.intersectObjects(w.pins.children, false); if (ph.length) { this.onPick({ feature: 'photo', year, point: ph[0].point, photoId: ph[0].object.userData.photoId }); return; } }
    const hits = this.ray.intersectObjects(w.root.children.filter(c => c.name !== 'pins'), true).filter(h => { const m = (h.object as THREE.Mesh).material as THREE.Material; return !(m && (m.transparent || m.alphaTest > 0)); });
    if (!this.overlay) { // tap to stand there; roofs and light towers are looked through to the seats or street below
      const hs = hits.filter(h => !/^(roof|lights|scoreboard|videoBoard|flag|skyline)/.test(h.object.userData.feature ?? ''));
      if (hs.length && !this.tween) this.goTo(hs); return;
    }
    for (const h of hits) {
      let o: THREE.Object3D | null = h.object, feature: string | undefined, player: Pick['player'];
      while (o) { feature = feature ?? o.userData.feature; player = player ?? o.userData.player; o = o.parent; }
      if (feature) { this.onPick({ feature, year, point: h.point, player }); return; }
    }
    this.onPick(null);
  }

  private matched: { pos: number[]; look: number[]; hfov: number; roll: number; frameW: () => number } | null = null;
  /** Lock the camera to a photograph's calibrated camera. frameW gives the on-screen width of the photo frame, which spans hfov. */
  setMatch(m: { pos: number[]; look: number[]; hfov: number; roll?: number } | null, frameW: () => number = () => this.canvas.clientWidth) {
    if (!m) { if (this.matched) { this.matched = null; this.free = false; this.camera.up.set(0, 1, 0); this.resize(); } return; }
    this.ring = this.show = this.tween = null; this.expose(); this.walking = false; this.controls.enabled = false; this.free = true; this.onMode(false);
    this.matched = { pos: m.pos, look: m.look, hfov: m.hfov, roll: m.roll || 0, frameW }; this.resize();
  }
  private applyMatch() {
    const m = this.matched!, c = this.camera, h = this.canvas.clientHeight;
    c.clearViewOffset(); c.up.set(0, 1, 0); c.position.set(m.pos[0], m.pos[2], -m.pos[1]); c.lookAt(m.look[0], m.look[2], -m.look[1]); c.rotateZ(THREE.MathUtils.degToRad(m.roll));
    c.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(m.hfov) / 2) * h / Math.max(1, m.frameW())));
    c.updateProjectionMatrix(); this.dirty = true;
  }

  private vw = 1; private vh = 1;
  resize() {
    const p = this.canvas.parentElement!; const w = p.clientWidth, h = p.clientHeight;
    if (w !== this.vw || h !== this.vh) this.quality.scene(performance.now());
    this.vw = w; this.vh = h;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
    if (this.matched) { this.applyMatch(); return; }
    this.lens();
  }
  /** The lens and framing for the current size, without resizing the canvas (cheap enough to run every frame of a move). */
  private lens() {
    if (this.matched) return;
    const w = this.vw, h = this.vh, tw = this.tween;
    // a tall phone screen needs a wider lens to keep the whole park in the frame
    const base = w / h >= 1.2 ? (this.walking || tw?.stand ? 58 : 48) : Math.min(68, THREE.MathUtils.radToDeg(2 * Math.atan(0.5 / (w / h))));
    const fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(base) / 2) / this.zoomK));
    this.camera.fov = this.show ? sweepLens(w / h) : tw ? THREE.MathUtils.lerp(tw.fov0, fov, ease(tw.t)) : fov; // a move widens or narrows the lens as it goes
    // keep the park centred in the part of the window the panels leave free
    const pd = this.padNow;
    if (pd.right || pd.bottom) this.camera.setViewOffset(w, h, pd.right / 2, -pd.bottom / 2, w, h); else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix(); this.dirty = true;
  }

  /** Put a quality step into effect (quality.ts). Never fewer than half the window's own pixels each way, nor on a phone than all of them. */
  private applyQuality(i: number) {
    const q = this.steps[i], pr = Math.max(Math.min(this.basePR, this.coarse ? 1 : 0.5), this.basePR * q.res);
    if (Math.abs(pr - this.renderer.getPixelRatio()) > 1e-3) this.renderer.setPixelRatio(pr);
    const side = Math.max(1024, Math.round(this.baseShadow * q.shadow)), sh = this.sunLight.shadow;
    if (sh.mapSize.x !== side) { sh.mapSize.set(side, side); this.shadowDirty = true; } // three resizes the map when it next draws it
    if (q.lite !== this.liteCrowd) { this.liteCrowd = q.lite; for (const w of this.worlds.values()) crowdDetail(w.root, q.lite); }
    this.nearOn = q.near; if (this.post) this.post.ao = q.ao; this.shadowEvery = q.shadowEvery; this.animMs = q.animMs; this.dirty = true;
  }
  /** Hold one quality step (0 is full), or with null let the frame times choose again. */
  setQuality(level: number | null) { this.quality.fix(level, performance.now()); }
  /** What drawing costs now, for the readout: the last window of frame times, the last drawn frame's draw calls, triangles
   *  and script time, the canvas in device pixels, the shadow map's side, and the quality step. */
  perf() {
    const g = this.quality, gl = this.renderer.getContext();
    return { ...g.stats, ...this.cost, w: gl.drawingBufferWidth, h: gl.drawingBufferHeight, ratio: this.renderer.getPixelRatio(), shadow: this.sunLight.shadow.mapSize.x,
      level: g.level, name: this.steps[g.level].name, auto: g.auto, due: g.due };
  }

  /** The year on screen, for the test page: its first two children are the park and what is round it. */
  worldRoot() { return this.worlds.get(this.yearA)?.root; }

  /** What is held in memory, for the readout and the test page (`?test`): canvases in the page (MB), pictures and shapes on the graphics card. */
  memory() { const m = this.renderer.info.memory; return { canvas: Math.round(paper.held()), textures: m.textures, shapes: m.geometries, programs: this.renderer.info.programs?.length ?? 0, years: [...this.worlds.keys()], light: device.light, redrawn: paper.redrawn }; }

  private frame() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000); this.prev = this.last; this.last = now;
    // the panels' share of the window and the standing zoom ease toward their goals
    const pd = this.padNow, pg = this.pad;
    if (pd.right !== pg.right || pd.bottom !== pg.bottom) {
      const a = 1 - Math.exp(-dt * 10); pd.right += (pg.right - pd.right) * a; pd.bottom += (pg.bottom - pd.bottom) * a;
      if (Math.abs(pg.right - pd.right) < 0.5 && Math.abs(pg.bottom - pd.bottom) < 0.5) { pd.right = pg.right; pd.bottom = pg.bottom; }
      this.lens();
    }
    if (this.zoomK !== this.zoomTo) { this.zoomK += (this.zoomTo - this.zoomK) * (1 - Math.exp(-dt * 14)); if (Math.abs(this.zoomTo - this.zoomK) < 0.002) this.zoomK = this.zoomTo; this.lens(); }
    if (this.guide) {
      this.guideFrame(Math.min(0.25, (now - this.prev) / 1000));
    } else if (this.show) {
      this.shotFrame(Math.min(0.25, (now - this.prev) / 1000));
    } else if (this.ring) {
      this.ringFrame(Math.min(0.25, (now - this.prev) / 1000));
    } else if (this.tween) {
      const tw = this.tween; tw.t = Math.min(1, tw.t + Math.min(0.25, (now - this.prev) / 1000) / tw.dur); const k = ease(tw.t), up = Math.sin(Math.PI * k);
      this.camera.position.lerpVectors(tw.p0, tw.p1, k); this.camera.position.y += tw.lift * up;
      this.camera.rotation.set(THREE.MathUtils.lerp(tw.pitch0, tw.pitch1, k) - tw.dip * up, THREE.MathUtils.lerp(tw.yaw0, tw.yaw1, k), 0, 'YXZ');
      if (tw.t >= 1) { this.tween = null; this.endTween(tw.stand, tw.q1); }
      this.lens();
    } else if (this.walking) {
      const f = (this.keys.has('w') || this.keys.has('arrowup') ? 1 : 0) - (this.keys.has('s') || this.keys.has('arrowdown') ? 1 : 0);
      const s = (this.keys.has('d') ? 1 : 0) - (this.keys.has('a') ? 1 : 0);
      const arrows = !this.keys.has('shift'), turn = (this.keys.has('q') || (arrows && this.keys.has('arrowleft')) ? 1 : 0) - (this.keys.has('e') || (arrows && this.keys.has('arrowright')) ? 1 : 0); // main.ts keeps the plain arrows off the year while standing
      if (turn) { this.yaw += turn * dt * 1.2; this.dirty = true; }
      if (f || s) {
        if (!this.strolled) { this.strolled = true; this.onGo(); } // no longer at the view that is lit
        const sp = (this.keys.has('shift') ? 17 : 6) * dt;
        const p = this.camera.position, mx = (-Math.sin(this.yaw) * f + Math.cos(this.yaw) * s) * sp, mz = (-Math.cos(this.yaw) * f - Math.sin(this.yaw) * s) * sp;
        // walls stop you: nothing solid may lie within a few feet in the direction of travel, at chest height
        const w = this.worlds.get(this.yearA), ml = Math.hypot(mx, mz);
        if (w && ml > 0) {
          const wall = (dx: number, dz: number) => {
            const l = Math.hypot(dx, dz); this.ray.set(new THREE.Vector3(p.x, p.y - 2.2, p.z), new THREE.Vector3(dx / l, 0, dz / l)); this.ray.far = l + 3.5;
            const h = this.ray.intersectObjects([w.root.children[0], w.root.children[1]], true).find(h => { const m = (h.object as THREE.Mesh).material as THREE.Material; return !(m && (m.transparent || m.alphaTest > 0)); });
            this.ray.far = Infinity; return h;
          };
          let dx = mx, dz = mz, h = now < this.ghostUntil ? undefined : wall(dx, dz);
          if (h?.face) { // glance off a wall instead of stopping dead: keep the part of the step that runs along it
            const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); n.y = 0;
            if (n.lengthSq() > 1e-6) { n.normalize(); const k = dx * n.x + dz * n.z; const sx = dx - k * n.x, sz = dz - k * n.z; if (Math.hypot(sx, sz) > ml * 0.25 && !wall(sx, sz)) { dx = sx; dz = sz; h = undefined; } }
          }
          // leaning into a wall for a moment lets you through it, so no pair of walls can shut anyone in
          if (h) { this.pressed += dt; if (this.pressed > 0.8) { this.ghostUntil = now + 700; this.pressed = 0; h = undefined; } } else this.pressed = 0;
          if (!h && (this.groundHit(p.x + dx * 12, p.z + dz * 12) !== null || this.groundHit(p.x, p.z) === null)) { p.x += dx; p.z += dz; } // and the edge of the map stops you
        }
        const gy = this.groundAt(p.x, p.z) + 5.6; p.y += (gy - p.y) * Math.min(1, dt * 10); this.dirty = true; this.onCamera();
      } else this.pressed = 0;
      this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    } else if (this.free) { this.dirty = true; } else { this.controls.update(); const t = this.controls.target; if (t.y !== 0) { this.camera.position.y -= t.y; t.y = 0; } if (this.camera.position.y < 12) this.camera.position.y = 12; }
    // the game loop: one pitch every ten seconds, players and crowd moving with it; drawn at most 30 times a second, and not
    // at all in a hidden tab. `animFreeze` holds it at one moment (renders and the g= link parameter).
    const view = this.dirty; // the view itself has changed (the camera, a fade, the light), as against the scene's clock below
    if ((this.animOn || this.win) && !document.hidden && now - this.lastAnim > this.animMs) {
      const dt = Math.min(0.25, (now - this.lastAnim) / 1000);
      this.lastAnim = now; const t = this.animFreeze ?? (now / 1000) % 10; crowdClock.value = t; crowdPitch.value = t; crowdCheer.value = 0;
      this.cityT = this.cityFreeze ?? this.cityT + dt; walkClock.value = this.cityT;
      for (const y of [this.yearA, this.yearB]) { const c = y !== null ? this.worlds.get(y)?.ctx : undefined; (c?.userData.tick as ((t: number, dt: number) => void) | undefined)?.(this.cityT, dt); if (y !== null) { this.worlds.get(y)?.stroll?.tick(this.cityT); this.worlds.get(y)?.hawk?.tick(this.cityT); } }
      // the players: the featured game where its plays have arrived, otherwise the ten-second loop
      [this.yearA, this.yearB].forEach((y, k) => {
        const w = y !== null ? this.worlds.get(y) : undefined; if (!w) return;
        // after a win the game is over: both sides come off the field, and the caption gives way to the celebration's own
        const at = w.game && w.tickGame ? this.win ? { t: w.game.over + 1 + (this.winFreeze ?? this.cityT - this.win.at), reel: undefined } : this.gameAt(w) : null, fr = at ? w.tickGame!(at.t) : null;
        if (!fr) { w.tick?.(t); if (k === 0) this.onGame(null, null); return; }
        fr.hud.reel = at!.reel;
        if (this.win) { crowdPitch.value = 0; if (k === 0) this.onGame(null, null); return; }
        if (k === 0) { crowdPitch.value = isNaN(fr.rel) || fr.rel > 5.3 ? 0 : 4.6 + fr.rel; crowdCheer.value = fr.cheer; this.onGame(fr, w.game!); }
        this.boards(w, fr, at!.t);
      });
      if (this.win) this.winTick(); else if (this.winLevels.length) { this.winLevels = []; bankLevels([]); }
      this.dirty = true;
      if (++this.shadowN >= this.shadowEvery) { this.shadowN = 0; this.shadowTick = true; } // at lower quality, moving shadows follow less often
    }
    if (this.hand) { if (!this.guide) this.hand.up = false; this.hand.light(this.flood); if (this.hand.tick(dt, this.camera, this.guidePosition * (this.guide ? walkFor(this.viewYear).length : 0), !!this.matched)) this.dirty = true; }
    this.background(dt);
    // with the scene standing still, draw on for a moment after the last move, until the eye (post.ts) has adjusted. While the scene's
    // clock runs there is no need, since it draws 30 pictures a second by itself; asking all the same kept every phone and computer
    // drawing every picture twice, 60 a second with nothing moving; the owner's iPhone took two to three times as long for a frame after
    // some 80 seconds of it, most likely from the heat (test page, 27 December 2026)
    if ((this.animOn || this.win) && !document.hidden) this.settling = false;
    else if (this.post && !navigator.webdriver) { if (this.dirty && !this.settling) this.settle = now + 1600; this.settling = !this.dirty && now < this.settle; if (this.settling) this.dirty = true; }
    // the quality rule times every frame; a change of step it makes here goes into this frame's picture
    this.quality.frame(now, this.dirty, view);
    if (this.every) this.dirty = true;
    if (!this.dirty) return; this.dirty = false;
    if (this.post) this.post.dt = navigator.webdriver ? 0 : Math.min(0.1, (now - this.lastDraw) / 1000); this.lastDraw = now;
    for (let i = 1; i < this.every; i++) { this.shadowTick = true; this.draw(); } if (this.every) this.shadowTick = true;
    this.draw(); this.cost.js = performance.now() - now; this.cost.drawn++;
  }
  /** Draw the year (or the two years, split) as things stand. */
  private draw() {
    const size = this.renderer.getSize(new THREE.Vector2()), info = this.renderer.info; info.reset(); this.sorted();
    if (this.post) this.post.camera = this.camera;
    for (const w of this.worlds.values()) { w.root.visible = false; if (HDR) { const v = this.visOf(w); v.visible = false; v.resolution.z = 0.25 + 0.2 * this.nightK; /* deep shade: near black by day (first-base-grandstand-2012.jpg, aerial-clark-addison-2022.jpg), readable by night */ w.lamps!.visible = false; w.lamps!.resolution.x = 1.15 * this.street; w.lamps!.resolution.z = this.nightK; } w.pins.visible = this.pinsVisible && !this.overlay; }
    const a = this.worlds.get(this.yearA), b = this.yearB !== null ? this.worlds.get(this.yearB) : null;
    for (const w of [a, b]) if (w) { w.outer ??= w.root.getObjectByName('outer-city'); if (w.outer) w.outer.visible = this.camera.position.y > 45; }
    // from the air the near plane moves out: at 1 ft the depth steps are 0.4 ft at 2,500 ft, more than lies between the lawn, the paving
    // and the ground under them, and they came through each other in stripes. Nothing near the park stands over 150 ft
    { const c = this.camera, nr = THREE.MathUtils.clamp((c.position.y - 150) * 0.25, 1, 30); if (c.near < nr * 0.8 || (c.near <= 30 && c.near > nr * 1.25)) { c.near = nr; c.updateProjectionMatrix(); } }
    // the spectators nearest the camera are drawn in detail (seating.ts nearCrowd)
    for (const w of [a, b]) if (w) { if (nearCrowd(w.root, this.camera.position, 0.445 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2)) && !this.animOn) (w.ctx?.userData.tick as ((t: number, dt: number) => void) | undefined)?.(this.cityT, 0); /* walkers held still are drawn for where the camera is now */ turfSee(w.root, this.camera.position, this.nearOn && !this.coarse && !this.overlay); w.stroll?.see(this.camera.position); w.hawk?.see(this.camera.position); if (w.see?.(this.camera) && this.overlay) this.applyOverlay(w); }
    const sm = this.renderer.shadowMap, sun = this.sunLight.shadow; sun.autoUpdate = false; this.aimNear();
    const show = (w: World, on: boolean) => { w.root.visible = on; if (w.vis) w.vis.visible = w.lamps!.visible = on; if (on) this.aimRig(w); };
    if (a && b) {
      this.renderer.setScissorTest(true);
      const sx = Math.round(size.x * this.split);
      // one shadow map serves both halves, so each half draws its own
      const own = (w: World) => { this.sunMap.ready(true, false, w.root); sm.needsUpdate = sun.needsUpdate = true; if (this.nearSun) this.nearSun.shadow.needsUpdate = this.nearSun.shadow.intensity > 0; };
      show(a, true); this.renderer.setScissor(0, 0, sx, size.y); own(a); this.renderer.render(this.scene, this.camera); show(a, false);
      if (this.post) this.post.hold = true;
      show(b, true); this.renderer.setScissor(sx, 0, size.x - sx, size.y); own(b); this.renderer.render(this.scene, this.camera); if (this.post) this.post.hold = false;
      this.renderer.setScissorTest(false); this.shadowDirty = true;
    } else if (a) { const go = this.shadowDirty || this.shadowTick, eye = this.camera.position; show(a, true);
      // the parked cars near the visitor have more to them than the rest, and so have their shadows: the still part once more after a walk
      if (go && still.changed && !this.tween && !this.show && !this.ring && eye.distanceToSquared(this.shadowAt) > 40 * 40) this.shadowDirty = true;
      if (this.shadowDirty) { this.shadowAt.copy(eye); still.changed = false; }
       if (go) this.sunMap.ready(this.shadowDirty, sun.mapSize.x <= 2048, a.root); sun.needsUpdate = go; sm.needsUpdate = go || !!this.nearSun?.shadow.needsUpdate; this.renderer.render(this.scene, this.camera); this.shadowDirty = this.shadowTick = false;
      if (!this.overlay && !this.warmer.idle && this.warmer.step(a.root, this.camera, performance.now(), go)) this.dirty = true; }
    this.cost.calls = info.render.calls; this.cost.tris = info.render.triangles;
    // the detailed people are fetched once the first picture is up (humans.ts); until then the plain figures stand in
    if (a && !this.peopled) { this.peopled = true; if (!device.light) setTimeout(() => loadHumans(this.coarse).then(ok => { if (ok) { this.dirty = this.shadowDirty = true; this.warmer.also = samples(CLOCKS); this.warmer.again(); } }), 60); }
  }
  private peopled = false;
  requestRender() { this.dirty = true; }
  /** Draw the current frame now and copy it into `to` at the canvas's size in CSS pixels: the picture a change of year fades
   *  out from. It has to be copied in the same task as the draw, before the browser clears the drawing buffer. */
  snapshot(to: HTMLCanvasElement) {
    const w = Math.max(1, this.canvas.clientWidth), h = Math.max(1, this.canvas.clientHeight);
    this.draw();
    if (to.width !== w || to.height !== h) { to.width = w; to.height = h; }
    to.getContext('2d')!.drawImage(this.canvas, 0, 0, w, h);
  }
  /** The scoreboards as the game stands (boards.ts): looked at twice a second, repainted when what they show has changed, one board a frame. */
  private boards(w: World, fr: Frame, t: number) {
    if (!w.boards?.length || !w.game || !w.plays) return; const robot = navigator.webdriver;
    if (robot || this.cityT - (w.boardAt ?? -9) > 0.4 || this.cityT < (w.boardAt ?? 0)) { w.boardAt = this.cityT; const now = boardNow(w.game, w.plays, fr, t, w.first ?? 800); if (now.key !== w.now?.key) { w.now = now; w.stale = [...w.boards]; } }
    while (w.stale?.length) { w.stale.shift()!(w.now!); if (!robot) break; }
  }
}

/** Cubic ease in and out, for camera moves. */
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

let pinTex: THREE.Texture | null = null;
function makePin(): THREE.Sprite {
  if (!pinTex) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d')!;
    c.fillStyle = 'rgba(12,18,24,0.82)'; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.fill();
    c.strokeStyle = '#ffd98a'; c.lineWidth = 7; c.stroke();
    c.fillStyle = '#ffd98a'; c.beginPath(); c.roundRect(32, 46, 64, 42, 8); c.fill(); c.fillRect(50, 38, 28, 12);
    c.fillStyle = 'rgba(12,18,24,0.95)'; c.beginPath(); c.arc(64, 67, 13, 0, 7); c.fill();
    pinTex = new THREE.CanvasTexture(cv); pinTex.colorSpace = THREE.SRGBColorSpace;
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pinTex, sizeAttenuation: false, depthTest: false, transparent: true }));
  s.scale.setScalar(matchMedia('(max-width: 820px)').matches ? 0.034 : 0.04); s.renderOrder = 20; return s;
}

/** Everything a subtree draws with: geometries, materials and the textures in them (shader uniforms included). */
function resourcesOf(root: THREE.Object3D, out = new Set<object>()): Set<object> {
  root.traverse(o => {
    const m = o as THREE.Mesh; if (m.geometry) out.add(m.geometry);
    const fig = o.userData.figure as Figure | undefined; if (fig) { out.add(fig.full); if (fig.lite) out.add(fig.lite); } // the crowd's two figures (seating.ts)
    for (const x of (o.userData.spare as THREE.BufferGeometry[] | undefined) ?? []) out.add(x); // a player's other shape, near or far (playerFigure.ts)
    for (const mat of m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : []) {
      out.add(mat);
      for (const v of Object.values(mat)) if ((v as THREE.Texture | null)?.isTexture) out.add(v as THREE.Texture);
      const u = (mat as THREE.ShaderMaterial).uniforms; if (u) for (const x of Object.values(u)) if ((x?.value as THREE.Texture | null)?.isTexture) out.add(x.value as THREE.Texture);
    }
  });
  return out;
}
