// Drawing quality that follows the device: when frames come late the picture gets cheaper to draw, and when there is room
// it comes back. No graphics code here, so the rule can be run on made-up frame times (scripts/quality.mts).

/** One step of drawing quality. Step 0 is the picture as it was before there were steps. */
export interface Level {
  name: string;
  /** The canvas's resolution, as a share of the device's own (each way: 0.7 is half the pixels). */
  res: number;
  /** The shadow map's side, as a share of the full one. */
  shadow: number;
  /** Moving things redraw the shadow map on every n-th tick of the scene (the sun, a new year and the like redraw it at once). */
  shadowEvery: number;
  /** Milliseconds between ticks of the scene: players, crowd, trains, traffic. */
  animMs: number;
  /** The crowd drawn with the lighter figure that phones always get (100 to 116 triangles a person for 180 to 216). In 2025
   *  the crowd is 5.4 of the scene's 8.6 million triangles on a desktop, and resolution does nothing for those. */
  lite: boolean;
  /** Contact shading (post.ts), and the finer shadow map round the visitor (light.ts). Never on a phone. */
  ao: boolean; near: boolean;
  /** Frames up to this many ms are not late at this step, though they miss 60 a second: what the next step down gives up is worth
   *  more than the frames it would bring. */
  soft?: number;
}
export const LEVELS: Level[] = [
  { name: 'Full', res: 1, shadow: 1, shadowEvery: 1, animMs: 33, lite: false, ao: true, near: true },
  { name: 'High', res: 0.88, shadow: 1, shadowEvery: 2, animMs: 33, lite: false, ao: true, near: true },
  { name: 'Medium', res: 0.76, shadow: 0.5, shadowEvery: 2, animMs: 33, lite: true, ao: true, near: true },
  { name: 'Low', res: 0.64, shadow: 0.5, shadowEvery: 3, animMs: 33, lite: true, ao: false, near: true },
  { name: 'Lowest', res: 0.54, shadow: 0.25, shadowEvery: 4, animMs: 50, lite: true, ao: false, near: false },
];
/** The steps of a phone, whose full picture is two pixels to each of the window's own (engine.ts basePR). They were the ones above,
 *  from one and a half, and the rule was set by guess; measured on an iPhone (the test page, 26 December 2026) it had gone down to 0.8
 *  of a pixel, a blur, where most places drew 60 a second and what cost was the number of drawings, which a coarser picture does
 *  nothing for. So now a pixel is the least; shadows and the crowd give way first; and from Medium on, 30 a second is enough. */
export const PHONE: Level[] = [
  { name: 'Full', res: 1, shadow: 1, shadowEvery: 1, animMs: 33, lite: false, ao: false, near: false },
  { name: 'High', res: 0.88, shadow: 1, shadowEvery: 2, animMs: 33, lite: false, ao: false, near: false },
  { name: 'Medium', res: 0.75, shadow: 1, shadowEvery: 2, animMs: 33, lite: true, ao: false, near: false, soft: 37 },
  { name: 'Low', res: 0.62, shadow: 0.5, shadowEvery: 3, animMs: 33, lite: true, ao: false, near: false, soft: 37 },
  { name: 'Lowest', res: 0.5, shadow: 0.5, shadowEvery: 4, animMs: 50, lite: true, ao: false, near: false, soft: 37 },
];

/** A frame at 60 a second. Quality is never given up to go faster than this, on a 120 Hz screen either. */
const FRAME = 1000 / 60;
/** Late: a quarter of a window's frames take more than this many times their due (at 60 a second, over 23 ms). */
const LATE = 1.4;
/** On time: three frames in four within this of their due. */
const ON_TIME = 1.12;
/** A frame this long is a pause (a year being built, a tab coming back) unless several come in a row. */
const HITCH = 250, HITCHES = 4;
/** A window: at least this many drawn frames over at least this long. */
const WINDOW_FRAMES = 24, WINDOW_MS = 900;
/** Frames ignored after a change of step or scene, while buffers and shaders settle. */
const SETTLE_MS = 500;
/** On-time windows before a step up is tried, WORSE times as many after each try that fails, to at most MAX_NEED (a try about
 *  every two minutes). At a new place only half of that is forgotten (FORGET): a tour that began afresh at every stop went
 *  up and down again at every stop, and each change of sharpness is seen. More memory than that leaves a light place unsharp
 *  for a quarter of a minute after a dear one. A step up is on trial until TRIAL_OK windows with the view in motion were not late. */
const NEED = 3, MAX_NEED = 128, TRIAL_OK = 3, WORSE = 3, FORGET = 2;
/** A drawn frame shares its time with at most this many undrawn frames after it; and no screen's beat is longer than
 *  MAX_BEAT ms (a phone saving power draws 30 a second). */
const SHARE = 5, MAX_BEAT = 36;

/** What the last window measured, for the readout: the middle frame, the frame three in four are within (the one the rule
 *  goes by), the 95th percentile, and frames drawn a second. */
export interface Stats { ms: number; p75: number; worst: number; fps: number }

/**
 * Chooses the step from how long drawn frames take to come round.
 *
 * - The measure: from the start of a drawn frame to the start of the next drawn one, shared equally with the undrawn
 *   frames between (the scene tick draws 30 a second, every other frame on most screens). Not the drawn frame's own
 *   interval alone: a browser hands the picture to the graphics card and comes straight back, so a card that is behind
 *   can hold up the frame after instead.
 * - What is due is a frame at 60 a second, or the screen's own beat where that is slower (50 Hz; a phone saving power at
 *   30 a second). The beat is read where it can be, from frames with nothing drawn in the three before them.
 * - A late window steps down; very late, two steps.
 * - If the steps down, all the way to the last, made frames no shorter, something that quality does not touch sets the
 *   pace (script, or a beat that could not be read). That pace is then taken as due, and the quality given up is put back.
 * - A run of on-time windows steps up, on trial. If the step up turns out late it is undone, and the next try waits
 *   twice as long.
 * - A step up tried while the view rests (only the scene tick drawing) is for the rest: as soon as the view moves, the
 *   step that held in motion comes back, before any frame is late. So a device that can afford more at rest than in
 *   motion shows a sharper picture whenever the view has been still for a few seconds.
 */
export class Governor {
  level = 0;
  /** False holds the step where it is (a step forced from the link, or an automated browser). */
  auto = true;
  stats: Stats = { ms: 0, p75: 0, worst: 0, fps: 0 };
  /** The screen's beat, ms, once read (0 before); and a pace found by stepping down. */
  beat = 0; private pace = 0; private rests: number[] = [];
  /** The pace taken as due, ms. */
  get due() { return Math.max(FRAME, this.beat, this.pace, this.slow); }
  /** A pace that will do, ms, where the camera goes round slowly by itself: a sharp picture is then worth more than 60 frames a second. */
  slow = 0;
  // the frame before this one; the drawn frame not yet measured, with the undrawn frames since; undrawn frames in a row
  // and view-drawn frames in a row
  private last = 0; private open: { t: number; k: number; view: boolean } | null = null; private still = 0; private run = 0;
  // the window: its samples, how many came from frames the view drew, and when it began
  private buf: number[] = []; private views = 0; private t0 = 0; private quiet = 0; private hitches = 0;
  private good = 0; private need = NEED; private restNeed = NEED;
  /** A step up on trial: the step that held in motion, the windows in motion passed since, and whether it was tried at rest. */
  private trial: { from: number; ok: number; rest: boolean } | null = null;
  /** The last step down, until the next window says whether it helped; and the run of steps down that did not. */
  private dropped: { from: number; ms: number } | null = null; private idle = 0; private idleFrom = 0;
  // (fields set in the body, not parameter properties, so node can run this file as it stands)
  private apply: (level: number) => void; private steps: number; private levels: Level[];
  constructor(apply: (level: number) => void, levels = LEVELS) { this.apply = apply; this.levels = levels; this.steps = levels.length; }
  /** Late at a step: over this many ms. */
  private limit(level: number) { return Math.max(this.due * LATE, this.levels[level].soft ?? 0); }

  /** Hold one step, or (null) go back to choosing. */
  fix(level: number | null, now: number) {
    this.auto = level === null; this.trial = this.dropped = null; this.idle = 0; this.good = 0;
    if (level !== null) this.go(Math.max(0, Math.min(this.steps - 1, level)), now);
  }
  /** The scene changed (another year, the split, the window's size, a new place to stand): try for better again soon. */
  scene(now: number) { this.buf.length = 0; this.quiet = now + SETTLE_MS; this.good = 0; const again = (n: number) => Math.max(NEED, n / FORGET); this.need = again(this.need); this.restNeed = again(this.restNeed); this.dropped = null; this.idle = 0; }

  /** Once for every frame the browser asks for: the time at its start, whether it draws, and whether it draws because the
   *  view changed (the camera moved, a year faded in) and not only because the scene's clock ticked. */
  frame(now: number, draws: boolean, view = draws) {
    const gap = this.last ? now - this.last : 0; this.last = now;
    if (gap && this.still >= 3) this.rest(gap); // the card has had three frames to catch up: this gap is the screen's beat
    const o = this.open;
    if (draws) {
      this.still = 0; this.open = { t: now, k: 0, view };
      this.run = view ? this.run + 1 : 0;
      // the view drew three frames running: it is moving, and a step up only ever tried at rest goes back
      if (this.run === 3 && this.trial && this.trial.rest && this.auto) { const to = this.trial.from; this.trial = null; this.good = 0; this.go(to, now); }
      else if (o) this.sample((now - o.t) / (o.k + 1), now, o.view, o.t);
    } else {
      this.still++; this.run = 0;
      if (o && ++o.k > SHARE) this.open = null; // drawn on its own and then nothing: it says little
    }
  }

  /** A gap between frames that is the screen's beat, give or take. The beat is a low one of the last thirty, since
   *  anything in the way can only make a gap longer. */
  private rest(ms: number) {
    if (ms > MAX_BEAT) return;
    this.rests.push(ms); if (this.rests.length > 30) this.rests.shift();
    if (this.rests.length >= 8) this.beat = this.rests.slice().sort((a, b) => a - b)[Math.floor(this.rests.length * 0.1)];
  }

  /** One drawn frame, begun at `from`, came round in `ms`; `view` when the view drew it and not the scene's clock alone. */
  private sample(ms: number, now: number, view: boolean, from: number) {
    if (this.beat && ms < this.beat * 0.9) this.rest(ms); // no frame comes round faster than the beat: it was read too long
    if (ms > HITCH) {
      this.buf.length = 0;
      // one long frame is a pause; a run of them is how fast this device draws
      if (++this.hitches < HITCHES) { this.quiet = now + SETTLE_MS; return; }
      this.hitches = 0; this.stats = { ms, p75: ms, worst: ms, fps: 1000 / ms };
      if (this.auto) this.decide(ms, now, true);
      return;
    }
    this.hitches = 0;
    if (from < this.quiet) return;
    if (!this.buf.length) { this.t0 = from; this.views = 0; }
    this.buf.push(ms); if (view) this.views++;
    if (this.buf.length < WINDOW_FRAMES || now - this.t0 < WINDOW_MS) return;
    const s = this.buf.slice().sort((a, b) => a - b), at = (q: number) => s[Math.min(s.length - 1, Math.floor(s.length * q))];
    this.stats = { ms: at(0.5), p75: at(0.75), worst: at(0.95), fps: 1000 * s.length / (now - this.t0) };
    const moving = this.views * 2 >= s.length; this.buf.length = 0;
    if (this.auto) this.decide(this.stats.p75, now, moving);
  }

  /** `ms`: the frame three in four of the window were within. `moving`: the view drew most of them, which is the test a
   *  step up has to pass to be kept in motion. */
  private decide(ms: number, now: number, moving: boolean) {
    // frames well inside a pace that was taken as due: nothing else is setting it after all
    if (this.pace && ms < this.pace * 0.8) this.pace = 0;
    // Did the last step down buy anything? A run of them that did not, down to the last step: the pace is set by something
    // quality does not touch, so take it as due and put the quality back.
    if (this.dropped) {
      const d = this.dropped; this.dropped = null;
      if (ms > d.ms * 0.92) { if (!this.idle++) this.idleFrom = d.from; } else this.idle = 0;
      // (or down to a step where the same frames will do)
      if (this.idle && (this.level >= this.steps - 1 || ms > this.due * LATE && ms <= this.limit(this.level))) { this.pace = ms; this.idle = 0; this.good = 0; this.go(this.idleFrom, now); return; }
    }
    const due = this.due, late = ms > this.limit(this.level), onTime = ms <= due * ON_TIME;
    if (late) {
      this.good = 0;
      const tr = this.trial;
      if (tr && tr.rest && !moving) { // too much even with the view at rest: one step back, and wait longer before the next
        this.restNeed = Math.min(MAX_NEED, this.restNeed * WORSE);
        if (this.level + 1 >= tr.from) this.trial = null;
        this.go(Math.min(tr.from, this.level + 1), now); return;
      }
      if (tr) { // the step up was too much: back to the step that held, and wait longer before the next
        this.need = Math.min(MAX_NEED, this.need * WORSE); this.trial = null; this.go(tr.from, now); return;
      }
      if (this.level >= this.steps - 1) return;
      this.dropped = { from: this.level, ms };
      this.go(Math.min(this.steps - 1, this.level + (ms > due * 2.6 ? 2 : 1)), now);
      return;
    }
    this.idle = 0;
    if (this.trial && moving && ++this.trial.ok >= TRIAL_OK) { this.trial = null; this.need = NEED; } // the step up held
    // a window that is merely not late counts a third, and nothing if it would be late a step up
    this.good += onTime ? 1 : !this.level || ms <= this.limit(this.level - 1) ? 1 / 3 : 0;
    if (this.good >= (moving ? this.need : this.restNeed) && this.level > 0) {
      // a second step up before the first has held keeps the step to go back to
      this.good = 0; this.trial = { from: this.trial ? this.trial.from : this.level, ok: 0, rest: this.trial ? this.trial.rest : !moving };
      this.go(this.level - 1, now);
    }
  }

  private go(level: number, now: number) {
    if (level === this.level) return;
    this.level = level; this.buf.length = 0; this.quiet = now + SETTLE_MS; this.apply(level);
  }
}
