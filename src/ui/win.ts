import type { Engine } from '../scene/engine';
import { WIN } from '../scene/win';

// The W button: the park as it goes after a Cubs win, in the year on show. The song is in copyright, so the recording is not
// copied here and nothing of it is imitated: it plays from Spotify's own player. The player is fetched while the visitor
// explores a year that sings it (`prepare`), so that the song starts with the press: fetched on the press it took five seconds or more, and
// by then a browser may no longer take the press as leave to play (owner, 1 Jan 2027: "I have to press the play button").
// The crowd is a recording of a real one, cheering, not singing: a crowd singing the song would be the song.

const TRACK = '3eCeilhCdaLiz1Aj0hBbtL'; // "Go Cubs Go", Steve Goodman, on "Cubbies Are Rockin'" (Spotify's catalogue), 2:53
const LENGTH = 175;
/** Seconds round the park before the camera goes along the stands: one turn of the circle, which brings the W in lights round
 *  (scene/win.ts SHOW: 75 beats at 99.7 a minute). Standing still, for a visitor who asked for less motion, a shorter look. */
const ROUND = 45, STILL = 15;
/** Seconds the words over the bar stay, time to read the longest of them twice; they come back with another year. */
const READ = 12;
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
  if (y < WIN.flag) return [who, `No W flag and no song yet in ${y}: the crowd just cheers. The flag came soon after the center-field scoreboard of 1937, around 1938, and the sing-along in 2007.`];
  if (y < WIN.white) return [who, `The W flag goes up over the scoreboard, a white W on blue in these years.${y >= WIN.blue ? ' The blue light means a win too.' : ''} The sing-along came in 2007.`];
  if (y < WIN.sing) return [who, `The W flag goes up over the scoreboard.${y >= 1984 ? ' Steve Goodman wrote “Go Cubs Go” in 1984, but the crowd has only sung it after wins since 2007.' : ' The sing-along came in 2007.'}`];
  if (y === EMPTY) return [who, 'The W flag goes up over empty seats: no fans were let in during 2020, so nobody sings this year.'];
  if (y < WIN.lights) return [who, 'The crowd has stayed to sing “Go Cubs Go” after every home win since 2007. The flashing lights joined in 2023.'];
  return [who, '“Go Cubs Go” has been sung after every home win since 2007. The new LED lights first flashed along on April 10, 2023.'];
}

/** The crowd: a recording of a full stadium as its side scores (scripts/crowd-sound.py; two public-domain field recordings, README). It
 *  opens with the roar and settles into steady cheering, which goes round for as long as it is wanted. No claps, no whistles. */
const CROWD = { url: 'public/data/sound/crowd.mp3', from: 14, to: 40 };
let recording: Promise<ArrayBuffer> | null = null;
const crowdFile = () => recording ??= fetch(CROWD.url, { signal: AbortSignal.timeout?.(60000) }).then(r => { if (!r.ok) throw new Error('crowd: ' + r.status); return r.arrayBuffer(); }).catch(e => { recording = null; throw e; });

export interface WinDeps { engine: Engine; year: () => number; goYear: (y: number) => void | Promise<unknown>; reduced: () => boolean; clock: () => void; /** the hour to go back to, given the one it found */ rest: (was: number) => number; clear: () => void; /** take the camera round the park, and afterwards back to where the visitor was */ tour: () => void; back: () => void; /** the camera has been moved from here */ moved: () => void;
  /** the bar at the foot has come, gone or changed */ fit: () => void;
  /** to a seat among the fans, the `n`th of those the year has (false where there is none); round the park again from it; whether the show still has the camera */ sit: (n: number) => boolean; show: () => void; ours: () => boolean }
export function setupWin(d: WinDeps) {
  const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!, box = $('#win'), btn = $('#q-win'), { engine } = d;
  let ctx: AudioContext | null = null, tape: AudioBuffer | null = null, playing: { src: AudioBufferSourceNode; gain: GainNode } | null = null, timer = 0, quiet = false, on = false, began = 0, wasTime: number | null = null, player: SpotifyPlayer | null = null, song: { at: number; pos: number } | null = null, shown = 0, turn = 0, seated = false, seatN = 0, parkSince = 0, read = 0, lent = false;
  // under the song the crowd is a bed; on its own it carries the moment
  const level = () => { if (ctx && playing) playing.gain.gain.setTargetAtTime((!on && !lent) || quiet || d.year() === EMPTY ? 0 : song ? 0.42 : 0.9, ctx.currentTime, on || lent ? 0.35 : 0.3); };
  const crowd = async () => {
    try {
      ctx ??= new AudioContext(); void ctx.resume(); tape ??= await ctx.decodeAudioData((await crowdFile()).slice(0)); if ((!on && !lent) || playing) return;
      const src = ctx.createBufferSource(), gain = ctx.createGain(); src.buffer = tape; src.loop = true; src.loopStart = CROWD.from; src.loopEnd = CROWD.to; gain.gain.value = 0; src.connect(gain).connect(ctx.destination); src.start(); playing = { src, gain }; level();
    } catch (e) { console.info('no crowd sound', e); }
  };
  const hush = () => { const p = playing; if (!p || !ctx) return; level(); playing = null; p.src.stop(ctx.currentTime + 1.8); };
  const say = () => { const y = d.year(); if (y === shown) return; shown = y; const [h, p] = winWords(y); $('#win-title').textContent = h; $('#win-note').textContent = p; $('#win-now').hidden = y >= WIN.lights; const cap = $('#win-cap'); cap.classList.remove('gone'); clearTimeout(read); read = window.setTimeout(() => cap.classList.add('gone'), READ * 1000); shots(); if (on) { music(y >= WIN.sing); night(y >= WIN.lights); level(); } };
  /** The light show needs the dark: the evening comes down in a couple of seconds, and the hour goes back afterwards. */
  const night = (dark: boolean) => {
    const my = ++turn, to = dark ? 1290 : wasTime === null ? null : d.rest(wasTime); if (to === null) return; if (dark && engine.darkness() > 0.98) return; if (dark) wasTime ??= engine.time; else wasTime = null;
    const from = engine.time, t0 = performance.now(), ms = d.reduced() ? 0 : 2400;
    const step = () => { if (my !== turn) return; engine.lightMoves(); const k = ms ? Math.min(1, (performance.now() - t0) / ms) : 1; engine.setTime(Math.round(from + (to - from) * k * k * (3 - 2 * k))); d.clock(); if (k < 1) setTimeout(step, 90); };
    step();
  };
  const link = () => { $('#win-song').innerHTML = `<a href="https://open.spotify.com/track/${TRACK}" target="_blank" rel="noopener">Play the song on Spotify</a>`; };
  /** Spotify's player, made out of sight and waiting. `ready`: it will take an order to play. */
  let ready = false, making = 0;
  const make = () => {
    const el = $('#win-song'); if (making || player) return; const my = ++made; making = my; el.innerHTML = '<div></div>'; const slot = el.firstElementChild as HTMLElement;
    spotify().then(a => { if (making !== my || !slot.isConnected) return; a.createController(slot, { uri: 'spotify:track:' + TRACK, width: '100%', height: 80 }, c => {
      if (making !== my) { c.destroy(); return; } player = c; c.addListener('ready', () => { if (player !== c) return; ready = true; if (on && !el.hidden) play(); });
      c.addListener('playback_update', e => { if (player !== c || !on) return; const was = !!song; song = e.data.isPaused || e.data.isBuffering || !(e.data.position > 0) ? null : { at: performance.now(), pos: e.data.position / 1000 }; if (song) heard = true; if (was !== !!song) level(); });
    }); }).catch(() => { if (making === my) { making = 0; if (on && !el.hidden) link(); } });
  };
  let made = 0, heard = false, again = 0;
  /** Play, and ask again if nothing is heard: a player just made sometimes lets the first order go by. */
  const play = () => { heard = false; clearInterval(again); let n = 0; player?.play(); again = window.setInterval(() => { if (heard || !on || !player || ++n > 3) { clearInterval(again); return; } player.play(); }, 1500); };
  const drop = () => { clearInterval(again); making = 0; ready = false; player?.destroy(); player = null; song = null; const el = $('#win-song'); el.innerHTML = ''; el.hidden = true; };
  /** On the page but not seen (style.css, `.wait`): a browser does not load a player in a box that is not laid out. */
  const prepare = () => { if (!on && d.year() >= WIN.sing && d.year() !== EMPTY) { box.classList.add('wait'); box.inert = true; make(); } };
  const music = (want: boolean) => {
    const el = $('#win-song'); if (!want) { drop(); return; }
    if (!el.hidden) return; el.hidden = false; make(); if (ready) play(); else setTimeout(() => { if (!player && on && !el.hidden) { making = 0; link(); } }, 7000);
  };
  engine.songAt = () => (song ? song.pos + (performance.now() - song.at) / 1000 : null);
  function start() {
    if (on) return; d.clear(); on = true; began = parkSince = performance.now(); seated = false; shown = 0; engine.celebrate(true, d.reduced()); d.tour();
    box.classList.remove('wait'); box.inert = false; box.hidden = false; if (document.activeElement === btn) $('#win-stop').focus({ preventScroll: true }); /* the W goes with the dock */ btn.setAttribute('aria-pressed', 'true'); document.body.classList.add('winning'); say();
    void crowd();
    clearInterval(timer); timer = window.setInterval(() => { say(); direct(); if (next.hidden === (engine.showing || seated)) shots(); if (performance.now() - began > LENGTH * 1000) stop(); }, 120);
  }
  function stop() {
    if (!on) return; const had = box.contains(document.activeElement); on = seated = false; clearInterval(timer); engine.celebrate(false); d.back(); music(false); setTimeout(prepare, 2500); night(false); hush(); setTimeout(() => { if (!on) void ctx?.suspend(); }, 2000);
    box.hidden = true; btn.setAttribute('aria-pressed', 'false'); document.body.classList.remove('winning', 'filming'); if (had) btn.focus({ preventScroll: true });
  }
  // The camera's part, all from the one button: once round the park, then along the stands as television sweeps them (a section
  // a second; a tap on the picture goes on to the next stand: engine.ts, pointerup), then round the park again. Two buttons for one
  // celebration were one too many for the owner ("Make it one", 24 Dec 2026). Whoever takes the camera, by a drag or a view, keeps it.
  const sitBtn = $('#win-sit'), next = $('#win-next');
  const film = (go: boolean) => { if (go) engine.crowdShow(d.reduced()); else { engine.circle(d.reduced()); parkSince = performance.now(); } d.moved(); shots(); };
  const shots = () => { const s = engine.showing, none = d.year() === EMPTY; $('#win-sound').hidden = none; next.hidden = !(s || seated); next.textContent = seated ? 'Another seat \u203a' : 'Next stand \u203a'; sitBtn.hidden = none; sitBtn.textContent = seated ? 'Back to show' : 'Sit with the fans'; sitBtn.setAttribute('aria-pressed', String(seated)); const f = on && (s || seated); if (f !== document.body.classList.contains('filming')) { document.body.classList.toggle('filming', f); d.fit(); } };
  /** With the caption's clock: from the park to the stands after one turn, and back when every stand has been along. */
  const direct = () => {
    if (seated || d.year() === EMPTY) return;
    if (engine.showing) { if (engine.showLaps > 0) film(false); }
    else if (d.ours() && performance.now() - parkSince > (d.reduced() ? STILL : ROUND) * 1000) { film(true); if (!engine.showing) parkSince = performance.now(); } // a year with no stand to go along: the park again
  };
  // "allow me to sit with fans": a seat among them while they sing, to look about from; the same button goes back to the show
  // (behind the plate first; "Another seat" goes on to the bleachers and the upper deck, where the year has them)
  sitBtn.addEventListener('click', () => { if (seated) { seated = false; d.show(); parkSince = performance.now(); } else if (d.sit(seatN = 0)) seated = true; shots(); });
  next.addEventListener('click', () => { if (seated) d.sit(++seatN); else engine.nextShot(); });
  new ResizeObserver(() => d.fit()).observe($('#win-bar')); // the player arrives late, and the bar comes and goes with the show
  btn.addEventListener('click', () => (on ? stop() : start())); $('#win-stop').addEventListener('click', stop);
  $('#win-now').addEventListener('click', () => void d.goYear(2025));
  $('#win-sound').addEventListener('click', e => { quiet = !quiet; const b = e.currentTarget as HTMLElement; b.textContent = quiet ? 'Crowd off' : 'Crowd on'; b.setAttribute('aria-pressed', String(!quiet)); level(); });
  // got ready from the visitor's second tap or so on, or as soon as the menu with the button opens or the pointer comes to the dock
  const soon = () => { if (!document.body.classList.contains('arriving')) prepare(); };
  document.addEventListener('pointerdown', () => setTimeout(soon, 1500)); $('#more').addEventListener('click', soon); $('#dock').addEventListener('pointerenter', soon); btn.addEventListener('focus', soon);
  return { start, stop, prepare, get on() { return on; }, get seated() { return on && seated; }, /** the crowd alone, for the tour's look at the celebration */ hear: (want: boolean) => { if (want === lent) return; lent = want; if (lent) { quiet = false; void crowd(); } else if (!on) hush(); }, /** for the renders: bring the bar up to date */ look: shots, /** for the checks: go to the stands or the park now; let so many seconds of the park's turn pass */ film, skip: (s: number) => { parkSince -= s * 1000; } };
}
