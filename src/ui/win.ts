import type { Engine } from '../scene/engine';
import { BPM, WIN } from '../scene/win';

// The W button: the park as it goes after a Cubs win, in the year on show. The song is in copyright, so the recording is not
// copied here and nothing of it is imitated: it plays from Spotify's own player, fetched only once the button is pressed.
// The crowd's noise is made here, from noise.

const TRACK = '3eCeilhCdaLiz1Aj0hBbtL'; // "Go Cubs Go", Steve Goodman, on "Cubbies Are Rockin'" (Spotify's catalogue), 2:53
const LENGTH = 175;
interface SpotifyPlayer { play(): void; pause(): void; destroy(): void; addListener(e: string, f: (x: { data: { isPaused: boolean; isBuffering?: boolean; position: number } }) => void): void }
interface SpotifyApi { createController(el: HTMLElement, o: { uri: string; width: string; height: number }, cb: (c: SpotifyPlayer) => void): void }
let api: Promise<SpotifyApi> | null = null;
const spotify = () => api ??= new Promise<SpotifyApi>((ok, no) => {
  (window as unknown as { onSpotifyIframeApiReady: (a: SpotifyApi) => void }).onSpotifyIframeApiReady = ok;
  const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true; s.onerror = () => { api = null; s.remove(); no(new Error('no player')); }; document.head.append(s);
});

const EMPTY = 2020; // no fans were admitted (features.ts, CROWD)
/** What a win looked like that year, in a sentence or two. */
export function winWords(y: number): [string, string] {
  const who = y < 1916 ? 'Chicago wins!' : 'Cubs win!';
  if (y < WIN.flag) return [who, `No W flag and no song yet in ${y}: the crowd just cheers. The flag came with the center-field scoreboard, around 1938, and the sing-along in 2007.`];
  if (y < WIN.white) return [who, `The W flag goes up over the scoreboard, a white W on blue in these years.${y >= WIN.blue ? ' The blue light means a win too.' : ''} The sing-along came in 2007.`];
  if (y < WIN.sing) return [who, `The W flag goes up over the scoreboard.${y >= 1984 ? ' Steve Goodman wrote “Go Cubs Go” in 1984, but the crowd has only sung it after wins since 2007.' : ' The sing-along came in 2007.'}`];
  if (y === EMPTY) return [who, 'The W flag goes up over empty seats: no fans were let in during 2020, so nobody sings this year.'];
  if (y < WIN.lights) return [who, 'The crowd has stayed to sing “Go Cubs Go” after every home win since 2007. The flashing lights joined in 2023.'];
  return [who, '“Go Cubs Go” has been sung after every home win since 2007. The new LED lights first flashed along on April 10, 2023.'];
}

/** The crowd: a roar out of filtered noise that rises and falls, whistles, and hands clapping on the beat, in a big open room. */
export function crowdNoise(ctx: BaseAudioContext, out: AudioNode, rnd: () => number = Math.random) {
  const sr = ctx.sampleRate, buf = (sec: number, ch: number, f: (d: Float32Array, c: number) => void) => { const b = ctx.createBuffer(ch, Math.floor(sec * sr), sr); for (let c = 0; c < ch; c++) f(b.getChannelData(c), c); return b; };
  const gain = (v: number, to: AudioNode) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  const room = ctx.createConvolver(); room.buffer = buf(1.9, 2, d => { for (let i = 0; i < d.length; i++) d[i] = (rnd() * 2 - 1) * Math.exp(-i / sr * 3.4) * (i < sr * 0.02 ? i / (sr * 0.02) : 1); });
  const lid = ctx.createDynamicsCompressor(); lid.threshold.value = -12; lid.ratio.value = 8; lid.attack.value = 0.002; lid.release.value = 0.12; lid.connect(out); const all = gain(0.8, lid), wet = gain(0.55, all); room.connect(wet); const dry = gain(0.75, all), roar = ctx.createGain(); roar.gain.value = 0; roar.connect(dry); roar.connect(room);
  // the roar: noise through the bands where many open voices pile up, each band swelling on its own
  const noise = buf(5.3, 2, d => { let a = 0; for (let i = 0; i < d.length; i++) { a = a * 0.965 + (rnd() * 2 - 1) * 0.26; d[i] = a; } const n = Math.floor(sr * 0.3); for (let i = 0; i < n; i++) { const k = i / n; d[i] = d[i] * k + d[d.length - n + i] * (1 - k); } });
  for (const [hz, q, v, lfo] of [[430, 0.9, 1.0, 0.13], [760, 1.3, 1.5, 0.21], [1180, 1.6, 1.25, 0.34], [2350, 1.4, 0.7, 0.27]]) {
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.loopEnd = 5; s.playbackRate.value = 0.94 + rnd() * 0.12; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; const g = gain(v, roar);
    const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = lfo; og.gain.value = v * 0.28; o.connect(og); og.connect(g.gain); o.start(); s.connect(f); f.connect(g); s.start(0, rnd() * 4);
  }
  // one clap of the whole park: some two hundred pairs of hands, a little apart
  const clap = buf(0.32, 2, d => { for (let k = 0; k < 420; k++) { const t0 = Math.floor((0.09 + (rnd() + rnd() + rnd() - 1.5) * 0.05) * sr), v = (0.25 + rnd()) * 0.09, dec = 260 + rnd() * 500; let lp = 0; for (let i = 0; i < sr * 0.02; i++) { const x = rnd() * 2 - 1; lp += (x - lp) * 0.45; if (t0 + i < d.length) d[t0 + i] += (x * 0.3 + lp) * v * Math.exp(-i / sr * dec * 0.45); } } let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] *= 0.9 / m; });
  const hands = ctx.createGain(); hands.gain.value = 0; hands.connect(dry); hands.connect(room);
  return {
    roar: roar.gain, hands: hands.gain, all: all.gain,
    clap(at: number) { const s = ctx.createBufferSource(); s.buffer = clap; s.playbackRate.value = 0.94 + rnd() * 0.12; s.connect(hands); s.start(Math.max(0, at - 0.09)); },
    whistle(at: number) { const o = ctx.createOscillator(), g = ctx.createGain(), f = 1900 + rnd() * 1100, d = 0.35 + rnd() * 0.4; o.frequency.setValueAtTime(f, at); o.frequency.linearRampToValueAtTime(f * 1.35, at + d * 0.4); o.frequency.linearRampToValueAtTime(f * 0.8, at + d); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.012 + rnd() * 0.012, at + 0.05); g.gain.linearRampToValueAtTime(0, at + d); o.connect(g); g.connect(room); o.start(at); o.stop(at + d + 0.05); },
  };
}

export interface WinDeps { engine: Engine; year: () => number; goYear: (y: number) => void | Promise<unknown>; reduced: () => boolean; clock: () => void; /** the hour to go back to, given the one it found */ rest: (was: number) => number; clear: () => void }
export function setupWin(d: WinDeps) {
  const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!, box = $('#win'), btn = $('#q-win'), { engine } = d;
  let ctx: AudioContext | null = null, snd: ReturnType<typeof crowdNoise> | null = null, beatAt = 0, beatN = 0, timer = 0, quiet = false, on = false, began = 0, wasTime: number | null = null, player: SpotifyPlayer | null = null, song: { at: number; pos: number } | null = null, shown = 0, turn = 0;
  const level = () => { if (!ctx || !snd) return; const t = ctx.currentTime, sings = d.year() >= WIN.sing, still = quiet || d.year() === EMPTY; snd.roar.setTargetAtTime(!on || still ? 0 : song ? 0.08 : 0.2, t, on ? 0.5 : 0.25); snd.hands.setTargetAtTime(!on || still || song || !sings ? 0 : 1.7, t, 0.4); };
  const beats = () => {
    if (!on || !ctx || !snd) return; const now = performance.now();
    if (now - began > LENGTH * 1000) { stop(); return; }
    while (beatAt < ctx.currentTime + 0.35) { beatAt = Math.max(beatAt, ctx.currentTime + 0.02); if (!song && beatN > 5) snd.clap(beatAt); if (!quiet && d.year() !== EMPTY && Math.random() < 0.22) snd.whistle(beatAt + Math.random() * 0.5); beatAt += 60 / BPM; beatN++; }
  };
  const say = () => { const y = d.year(); if (y === shown) return; shown = y; const [h, p] = winWords(y); $('#win-title').textContent = h; $('#win-note').textContent = p; $('#win-now').hidden = y >= WIN.lights; if (on) { music(y >= WIN.sing); night(y >= WIN.lights); level(); } };
  /** The light show needs the dark: the evening comes down in a couple of seconds, and the hour goes back afterwards. */
  const night = (dark: boolean) => {
    const my = ++turn, to = dark ? 1290 : wasTime === null ? null : d.rest(wasTime); if (to === null) return; if (dark && engine.darkness() > 0.98) return; if (dark) wasTime ??= engine.time; else wasTime = null;
    const from = engine.time, t0 = performance.now(), ms = d.reduced() ? 0 : 2400;
    const step = () => { if (my !== turn) return; const k = ms ? Math.min(1, (performance.now() - t0) / ms) : 1; engine.setTime(Math.round(from + (to - from) * k * k * (3 - 2 * k))); d.clock(); if (k < 1) setTimeout(step, 90); };
    step();
  };
  const link = () => { $('#win-song').innerHTML = `<a href="https://open.spotify.com/track/${TRACK}" target="_blank" rel="noopener">Play the song on Spotify</a>`; };
  const music = (want: boolean) => {
    const el = $('#win-song'); if (!want) { player?.destroy(); player = null; song = null; el.innerHTML = ''; el.hidden = true; return; }
    if (player || !el.hidden) return; el.hidden = false; el.innerHTML = '<div></div>'; const slot = el.firstElementChild as HTMLElement, late = window.setTimeout(() => { if (!player && on) link(); }, 7000);
    spotify().then(a => { if (!on || el.hidden || !slot.isConnected) return; a.createController(slot, { uri: 'spotify:track:' + TRACK, width: '100%', height: 80 }, c => {
      clearTimeout(late); if (!on) { c.destroy(); return; } player = c; let asked = false; c.addListener('ready', () => { if (!asked) { asked = true; c.play(); } });
      c.addListener('playback_update', e => { const was = !!song; song = e.data.isPaused || e.data.isBuffering || !(e.data.position > 0) ? null : { at: performance.now(), pos: e.data.position / 1000 }; if (was !== !!song) level(); });
    }); }).catch(() => { clearTimeout(late); if (on) link(); });
  };
  engine.songAt = () => (song ? song.pos + (performance.now() - song.at) / 1000 : null);
  function start() {
    if (on) return; d.clear(); on = true; began = performance.now(); shown = 0; engine.celebrate(true, d.reduced());
    box.hidden = false; btn.setAttribute('aria-pressed', 'true'); document.body.classList.add('winning'); say();
    try { ctx ??= new AudioContext(); void ctx.resume(); snd ??= crowdNoise(ctx, ctx.destination); beatAt = ctx.currentTime + 0.1; beatN = 0; level(); } catch { /* no sound here */ }
    clearInterval(timer); timer = window.setInterval(() => { say(); beats(); }, 120);
  }
  function stop() {
    if (!on) return; const had = box.contains(document.activeElement); on = false; clearInterval(timer); engine.celebrate(false); music(false); night(false); level(); setTimeout(() => { if (!on) void ctx?.suspend(); }, 1500);
    box.hidden = true; btn.setAttribute('aria-pressed', 'false'); document.body.classList.remove('winning'); if (had) btn.focus({ preventScroll: true });
  }
  btn.addEventListener('click', () => (on ? stop() : start())); $('#win-stop').addEventListener('click', stop);
  $('#win-now').addEventListener('click', () => void d.goYear(2025));
  $('#win-sound').addEventListener('click', e => { quiet = !quiet; const b = e.currentTarget as HTMLElement; b.textContent = quiet ? 'Crowd off' : 'Crowd on'; b.setAttribute('aria-pressed', String(!quiet)); level(); });
  return { start, stop, get on() { return on; } };
}
