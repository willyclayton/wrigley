import { setupWin } from './ui/win';
import { setupTest } from './ui/test';
import { device } from './scene/device';
import { spotAt, spotWords } from './scene/sections';
import { setCity, type CityData } from './scene/lowcity';
import { setupSound } from './ui/sound';
import { seatEarly, seatOf, Walk, walkFor } from './scene/arrival';
import { fareFor, fareNote, fareWords } from './data/tickets';
import { boardClub } from './scene/boards';
import '@fontsource/fraunces/latin-500.css';
import '@fontsource/fraunces/latin-600.css';
import '@fontsource-variable/inter/wght.css';
import './style.css';
import * as THREE from 'three';
import { Engine, Pick, PinSpec } from './scene/engine';
import { LEVELS } from './scene/quality';
import { VIEWS, viewAt } from './scene/park';
import { fromEarly, V } from './scene/geom';
import { skyNow, sunsetMinute, type Sky } from './scene/daylight';
import type { Lineup } from './scene/players';
import type { Frame, Game as Plays, PlaysFile } from './scene/plays';
import { ord } from './scene/plays';
import { teamAbbr } from './scene/textures';
import { FEATURES, TIERS, tierOf } from './data/features';
import { KITS, KIT_NOTES, kitsFor, type Kit } from './data/uniforms';
import { peakPick as peakPickOf, pickFeatured } from './data/featured';
import { kitSvg } from './ui/kits';
import { ERAS, EVENTS, FEATURED_GAME, FIRST_YEAR, KEYFRAMES, LAST_YEAR, MODEL_FROM, capacity, crowdShare, dimensions, modelBasis, eraOf, parkName, teamName, tenants } from './data/history';

interface Game { date: string; dh: number; dow: string; vis: string; home: string; vs: number; hs: number; dn: string; att: number | null; mins: number | null; vline: string; hline: string; wp: string; lp: string; sv: string; vsp: string; hsp: string; vmgr: string; hmgr: string; vlu: [string, number][]; hlu: [string, number][];
  /** From Retrosheet's event files, where it knows them (scripts/build-weather.mjs): the sky, rain, temperature (F), first pitch (minutes after midnight). */
  sky?: Sky; precip?: string; temp?: number; start?: number }
interface Season { year: number; home: string | null; record: [number, number, number]; games: Game[]; failed?: boolean }
interface Photo { id: string; file: string; thumb: string; width: number; height: number; title: string; year: number; yearApprox: boolean; era: string; description: string; credit: string; license: string; licenseUrl: string | null; sourceUrl: string; viewpoint: string; lookingAt: string }

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const json = async <T>(url: string, fallback: T): Promise<T> => { try { const r = await fetch(url, { signal: AbortSignal.timeout?.(30000) }); return r.ok ? await r.json() : fallback; } catch { return fallback; } };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (d: string) => `${MONTHS[+d.slice(4, 6) - 1]} ${+d.slice(6, 8)}`;
const modelYear = (y: number) => Math.max(y, MODEL_FROM);

/** Data and photos are served straight from the repository's public/ folder. */
const BASE = 'public/';

// ---- data -----------------------------------------------------------------------------------
const rawHash = location.hash.slice(1);
/** #tour in the address starts the tour, and so does its older name. */
const tourLink = (h: string) => h === 'tour' || h === 'demo';
const hash = new URLSearchParams(/^\d{4}$/.test(rawHash) ? 'y=' + rawHash : rawHash);
const state = { year: clampYear(+(hash.get('y') ?? LAST_YEAR)), compare: null as number | null, tab: 'history', overlay: false, pins: false, film: false, view: 'aerial' };
const PHONE = () => window.innerWidth <= 820;
/** A touch screen with no mouse: gestures rather than keys in the hints. */
const TOUCH = matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;
/** Show a button that stays down as on or off, to the eye and to a screen reader. */
const press = (b: HTMLElement, on: boolean) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); };
const REDUCED = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Resolves once the browser has painted what was just changed: two frames on. Used before work that blocks the page. */
const paint = () => new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r())));


function clampYear(y: number) { return Math.max(FIRST_YEAR, Math.min(LAST_YEAR, Math.round(y) || LAST_YEAR)); }

interface Logo { from: number; to: number; file: string; title: string; license: string; sourceUrl: string; note?: string }
interface SeasonSum { team: string; w: number; l: number; t?: number; finish: string | null; gb: number | string | null; manager: string | null; postseason: string | null; awards?: string[];
  hitter: { name: string; avg: string | null; hr: number | null; rbi: number | null; obp?: string | null; slg?: string | null; ops?: string | null; sb?: number | null; g?: number | null; pos?: string | null; num?: number | null } | null;
  pitcher: { name: string; w: number | null; l: number | null; era: string | null; so?: number | null } | null }
const [cityData, ctxData, photos, logos, sums] = await Promise.all([json<CityData | null>(BASE + 'data/city.json', null), json<any>(BASE + 'data/context.json', null), json<Photo[]>(BASE + 'data/photos.json', []).then(a => a.map(p => ({ ...p, file: BASE + p.file, thumb: BASE + p.thumb }))),
  json<Logo[]>(BASE + 'data/logos.json', []), json<Record<string, SeasonSum>>(BASE + 'data/seasons.json', {})]);
setCity(cityData);
if (!ctxData) throw new Error('The map of the park did not load'); // app.html shows the visitor a way to try again
/** The club's logo in use in a year, from the documented ranges in logos.json (none where no free file exists). */
const logoFor = (y: number) => logos.find(l => y >= l.from && y <= l.to) ?? null;
const seasons = new Map<number, Season>();
const decades = new Map<number, Promise<Record<string, Season> | null>>();
/** Seasons are stored a decade to a file. One that does not load is marked `failed` and asked for again the next time. */
async function season(y: number): Promise<Season> {
  if (!seasons.has(y) || seasons.get(y)!.failed) {
    const d = Math.floor(y / 10) * 10;
    if (!decades.has(d)) decades.set(d, json<Record<string, Season> | null>(`${BASE}data/schedule/${d}s.json`, null));
    const all = await decades.get(d)!;
    if (!all) { decades.delete(d); seasons.set(y, { year: y, home: null, record: [0, 0, 0], games: [], failed: true }); return seasons.get(y)!; }
    for (const k in all) seasons.set(+k, all[k]);
    if (!seasons.has(y) || seasons.get(y)!.failed) seasons.set(y, { year: y, home: null, record: [0, 0, 0], games: [] });
  }
  return seasons.get(y)!;
}
/** The clock a year opens at: the featured game's first pitch, from Retrosheet's event files where they give it. Where they
 *  do not (most games before 1960), a day game is shown at 1:20 pm and a night game at 7:05 pm, the usual Wrigley first
 *  pitches (an assumption for any one game). A featured game remembered for its dusk (1938) is shown at that date's sunset.
 *  Once the clock is moved by hand it stays put. */
let ownClock = false;
function gameClock(y: number): number {
  const g = featured(y); if (!g) return 800;
  if (FEATURED_GAME[y]?.dusk && FEATURED_GAME[y].date === g.date) return Math.round(sunsetMinute(g.date));
  return firstPitch(g);
}
/** When the featured game began, for the crowd on the streets: its first pitch, but for a game shown at dusk (1938) counted
 *  back from sunset by its time of game, as the play by play ends it there (engine anchor 'last'); the last turn at bat
 *  starts about three minutes before the end. */
function gameStart(y: number, g: Game): number {
  if (FEATURED_GAME[y]?.dusk && FEATURED_GAME[y].date === g.date) return Math.round(sunsetMinute(g.date) - (g.mins ?? 135) + 3);
  return firstPitch(g);
}
/** A game's first pitch: Retrosheet's where it is plausible for a day or night game, otherwise 1:20 pm or 7:05 pm. */
function firstPitch(g: Game): number {
  const s = g.start, ok = s !== undefined && (g.dn === 'N' ? s >= 1020 && s <= 1260 : s >= 600 && s <= 1080);
  return ok ? s! : g.dn === 'N' ? 1145 : 800;
}
/** The sky a year opens with: the featured game's, from Retrosheet. Rain with no sky recorded is taken as overcast; with
 *  neither, fair weather (an assumption). Once a sky is picked by hand it stays put. */
let ownSky = false;
function gameSky(y: number): Sky { const g = featured(y); return g?.sky ?? (g?.precip ? 'overcast' : 'sunny'); }
function featured(y: number): Game | null {
  const s = seasons.get(y); if (!s || !s.games.length) return null;
  return pickFeatured(s.games, FEATURED_GAME[y]?.date, peakGame(s));
}
/** The peak-season game (data/featured.ts peakPick), once per season. */
const peaks = new Map<number, { g: Game | null; skyOnly: boolean }>();
function peakPick(s: Season) {
  if (!peaks.has(s.year)) peaks.set(s.year, peakPickOf(s.games));
  return peaks.get(s.year)!;
}
const peakGame = (s: Season) => peakPick(s).g;
const isPeak = (g: Game | null, y: number) => !!g && !FEATURED_GAME[y] && g === peakGame(seasons.get(y)!);
function peakNote(g: Game, y: number): string {
  const vs = esc(teamName(g.vis)); if (!g.att) return `A peak-season day game against ${vs}.`;
  return `A peak-season day game against ${vs}: ${g.att.toLocaleString('en-US')} paid, the most at a July or August day game${peakPick(seasons.get(y)!).skyOnly ? ' whose weather is on record' : ''}.`;
}

/** Where a photo's camera stood, by the manifest's viewpoint keyword: [u, v, height] and what it looks at. */
const VIEWPOINTS: Record<string, { pos: [number, number, number]; look: [number, number, number] }> = {
  'behind-home-upper': { pos: [-104, -104, 62], look: [160, 160, 0] }, 'behind-home-lower': { pos: [-62, -62, 17], look: [160, 160, 5] },
  'third-base-side': { pos: [-110, 70, 34], look: [180, 120, 0] }, 'first-base-side': { pos: [70, -110, 34], look: [120, 180, 0] },
  'field-level': { pos: [20, 20, 6], look: [200, 200, 20] }, 'lf-bleachers': { pos: [60, 372, 30], look: [40, 40, 0] },
  'cf-bleachers': { pos: [300, 296, 40], look: [0, 0, 0] }, 'rf-bleachers': { pos: [366, 150, 32], look: [30, 30, 0] },
  'marquee-exterior': { pos: [-255, -255, 7], look: [-161, -161, 26] }, waveland: { pos: [130, 440, 8], look: [140, 300, 30] },
  sheffield: { pos: [440, 160, 8], look: [330, 180, 30] }, 'west-exterior': { pos: [-330, 60, 8], look: [-200, 60, 30] }, aerial: { pos: [-260, -260, 520], look: [140, 140, 0] },
};
const inOrder = (): Photo[] => [...photos].sort((a, b) => a.year - b.year || a.id.localeCompare(b.id));
function photosNear(y: number): Photo[] { return photos.filter(p => Math.abs(p.year - y) <= (y >= 2006 ? 12 : 14)); }
function pinsFor(y: number): PinSpec[] {
  const seen = new Map<string, number>();
  return photosNear(y).filter(p => VIEWPOINTS[p.viewpoint]).map(p => {
    const k = seen.get(p.viewpoint) ?? 0; seen.set(p.viewpoint, k + 1);
    const b = VIEWPOINTS[p.viewpoint].pos; return { id: p.id, pos: [b[0] + k * 9, b[1] - k * 9, b[2] + 3] as [number, number, number] };
  });
}

await Promise.all([season(state.year), season(modelYear(state.year))]);
const engine = new Engine($<HTMLCanvasElement>('#gl'), ctxData,
  (y): Lineup | null => { const g = featured(y); return g ? { home: g.home, vis: g.vis, hlu: g.hlu, vlu: g.vlu, date: g.date, temp: g.temp } : null; },
  (y) => { const g = featured(y);
    return { home: 'Chicago', vis: g ? teamName(g.vis).replace(/ \(.*/, '') : 'Visitor', year: y,
      crowd: g ? crowdShare(y, g.att) : undefined, start: g ? gameStart(y, g) : undefined, dur: g?.mins ?? undefined, date: g?.date }; },
  pinsFor);
(window as any).engine = engine;

// ---- drawing quality and its readout --------------------------------------------------------
// The engine lowers the drawing quality when frames come late and raises it again when there is room (scene/quality.ts).
// In the address, before the #: ?q=0 (full) to ?q=4 (lowest) holds one step, ?q=auto lets an automated browser choose too,
// and ?fps shows what drawing costs on this device. Shift+F shows or hides the same readout. A tap on it goes through the
// steps: automatic, then each step held, then automatic again.
const query = new URLSearchParams(location.search);
if (query.has('q')) engine.setQuality(query.get('q') === 'auto' ? null : THREE.MathUtils.clamp(Math.round(+query.get('q')!) || 0, 0, LEVELS.length - 1));
let perfTimer = 0;
function showPerf(on: boolean) {
  let el = document.querySelector<HTMLElement>('#perf');
  clearInterval(perfTimer);
  if (!on) { el?.remove(); return; }
  if (!el) { el = document.createElement('button'); el.id = 'perf'; el.setAttribute('aria-label', 'Drawing cost. Press to change the quality step'); document.body.append(el); }
  const box = el, big = (n: number) => (n >= 1e6 ? (n / 1e6).toFixed(2) + ' M' : n >= 1e4 ? Math.round(n / 1e3) + ' k' : String(n));
  const draw = () => {
    const p = engine.perf(), cls = !p.ms ? '' : p.p75 <= p.due * 1.12 ? 'ok' : p.p75 > p.due * 1.4 ? 'late' : 'mid';
    box.innerHTML = (p.ms ? `<b class="${cls}">${p.ms.toFixed(1)} ms</b> a frame · 3 in 4 within ${p.p75.toFixed(1)} · worst ${p.worst.toFixed(0)}<br>${p.fps.toFixed(0)} drawn a second · due every ${p.due.toFixed(1)} ms`
      : 'Measuring: needs a second of drawn frames') +
      `<br>script ${p.js.toFixed(1)} ms · ${big(p.calls)} draw calls · ${big(p.tris)} triangles<br>${p.w} × ${p.h} px (× ${p.ratio.toFixed(2)}) · shadow map ${p.shadow}` +
      `<br>Quality <b>${p.name}</b> · ${p.auto ? 'automatic' : 'held'} · tap to change`;
  };
  box.onclick = () => { const p = engine.perf(); engine.setQuality(p.auto ? 0 : p.level + 1 < LEVELS.length ? p.level + 1 : null); draw(); };
  draw(); perfTimer = window.setInterval(draw, 500);
}
if (query.has('fps')) showPerf(true);
window.addEventListener('keydown', e => {
  const tag = (e.target as HTMLElement).tagName;
  if (e.code === 'KeyF' && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') showPerf(!document.querySelector('#perf'));
});
/** The featured game's plays, from Retrosheet's event files (scripts/build-plays.mjs), where the file is for the same game. */
const playsFiles = new Map<number, Promise<PlaysFile | null>>();
engine.playsFor = async y => {
  const g = featured(y); if (!g) return null;
  if (!playsFiles.has(y)) playsFiles.set(y, json<PlaysFile | null>(`${BASE}data/plays/${y}.json`, null));
  const f = await playsFiles.get(y)!; if (!f || f.id !== `${g.home}${g.date}${g.dh || 0}`) return null;
  const dusk = !!FEATURED_GAME[y]?.dusk && FEATURED_GAME[y].date === g.date;
  return { file: f, minutes: g.mins, minute: dusk ? Math.round(sunsetMinute(g.date)) : firstPitch(g), at: dusk ? 'last' : 'first' };
};
/** The caption over the game: inning, outs, count, bases, score, and the last play in words. */
let gameKey = '';
engine.onGame = (f: Frame | null, g: Plays | null) => {
  const el = $('#gamebar');
  if (!f || !g || !engine.animOn) { if (!el.hidden) el.hidden = true; gameKey = ''; return; }
  const h = f.hud, abbr = teamAbbr;
  const vis = featured(modelYear(state.year))?.vis ?? '', home = featured(modelYear(state.year))?.home ?? 'CHN';
  const inn = h.phase === 'pre' ? 'Pregame' : h.phase === 'post' ? 'Final' : `${h.half === 0 ? 'Top' : 'Bot'} ${ord(h.inning)}`;
  const bases = [1, 2, 3].map(b => `<i class="${h.bases[b] ? 'on' : ''}"></i>`).join('');
  const key = [inn, h.outs, h.balls, h.strikes, h.score.join('-'), h.bases.map(b => (b ? 1 : 0)).join(''), h.text, h.reel?.i].join('|');
  if (key === gameKey) return; gameKey = key;
  if (el.hidden) { el.hidden = false; placeGameBar(); }
  el.innerHTML = `<div class="gb-row"><b class="gb-inn">${inn}</b>` +
    (h.phase === 'game' ? `<span class="gb-bases" aria-label="Runners on base">${bases}</span><span class="gb-outs">${h.outs} out${h.outs === 1 ? '' : 's'}</span><span class="gb-count">${h.balls}–${h.strikes}</span>` : '') +
    `<span class="gb-score">${esc(abbr(vis))} <b>${h.score[0]}</b> · ${esc(abbr(home))} <b>${h.score[1]}</b></span></div>` +
    `<div class="gb-text">${h.reel ? `<span class="gb-hl">Highlight ${h.reel.i}/${h.reel.n}</span> ` : ''}${esc(h.text)}</div>` +
    `<div class="gb-src">Play by play: Retrosheet${h.reconstructed ? '. Pitches before 1988 are made up to fit each result' : ''}</div>`;
};

// ---- header ---------------------------------------------------------------------------------
function renderHead() {
  const y = state.year, era = eraOf(y);
  $('#year').textContent = String(y);
  document.querySelectorAll<HTMLElement>('.jumps button').forEach(b=>b.setAttribute('aria-pressed', String(+b.dataset.y! === y)));
  $('#parkname').classList.toggle('usual', parkName(y) === 'Wrigley Field'); $('#parkname').innerHTML = `${parkName(y)}<small>${esc(era.name)} era, ${era.from}–${era.to === LAST_YEAR ? 'today' : era.to}</small>`;
  $('#year').setAttribute('aria-label', `Choose a year, currently ${y}`);
  ($('#year-prev') as HTMLButtonElement).disabled = y <= FIRST_YEAR; ($('#year-next') as HTMLButtonElement).disabled = y >= LAST_YEAR;
  document.title = `${y} · Wrigley Field Through Time`; // the tab, the history and a bookmark say which year
  document.querySelectorAll('#walk .year-launch').forEach(b => { b.textContent = String(y); });
  $('#walk .year-launch').setAttribute('aria-label', `Choose a year, currently ${y}`);
  $('#walk-in').title = `Walk in from ${y < MARQUEE ? 'Clark & Addison' : 'the marquee'} to a seat behind home plate in ${y} (G)`;
  $('#walk-park').textContent = parkName(y);
  if (!$('#yearpick').hidden) document.querySelectorAll<HTMLElement>('#yp-grid button').forEach(b => press(b, +b.dataset.y! === (pickingRight ? state.compare : y)));
  updateDock();
  renderViews();
  placeGameBar();
}
/** The game caption sits centred in the gap between the header and the buttons at the top right. Where that gap is too
 *  narrow (a mid-width window, or the side panel open) it sits under the buttons, below the compare bar when that shows,
 *  and where there is no room for it at all it stands aside. On phones it sits over the viewpoint strip (style.css). */
function placeGameBar() {
  const gb = $('#gamebar'), st = gb.style; if (gb.hidden) return;
  gb.classList.remove('nofit');
  if (PHONE()) { st.left = st.top = st.width = ''; return; }
  const head = $('#head').getBoundingClientRect(), top = $('#top').getBoundingClientRect(), gap = top.left - head.right;
  const cb = $('#comparebar');
  if (gap >= 390 && (cb.hidden || cb.getBoundingClientRect().top > top.bottom + 16)) { const w = Math.min(540, gap - 48); st.width = w + 'px'; st.left = Math.round(head.right + (gap - w) / 2) + 'px'; st.top = '18px'; return; }
  const below = cb.hidden ? top.bottom : cb.getBoundingClientRect().bottom, w = Math.min(400, top.right - head.right - 24);
  if (w < 270) { gb.classList.add('nofit'); return; }
  st.width = w + 'px'; st.left = Math.round(top.right - w) + 'px'; st.top = Math.round(below + 8) + 'px';
}
// ---- uniforms -------------------------------------------------------------------------------
const KIND: Record<Kit['kind'], string> = { home: 'Home', road: 'Road', alt: 'Alternate', special: 'Special' };
const kitYears = (k: Kit) => k.from === k.to ? String(k.from) : `${k.from}–${k.to >= LAST_YEAR ? 'today' : k.to}`;
const kitNum = (y: number) => { const h = sums[String(y)]?.hitter; return h?.num ?? null; };
function kitCard(k: Kit, y: number) {
  const src = k.sources.map(s => s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>` : esc(s.label)).join(' · ');
  return `<div class="kitcard ${k.kind}"><figure>${kitSvg(k, BASE, { title: `${k.label}, ${kitYears(k)}`, num: kitNum(y) })}</figure><div>` +
    `<b>${esc(k.label)}</b><small>${kitYears(k)}${k.worn ? ` · ${esc(k.worn)}` : ''}</small><i class="conf ${k.confidence}">${CONF[k.confidence]}</i>` +
    `<ul>${k.details.map(d => `<li>${esc(d)}</li>`).join('')}</ul>${src ? `<p class="src">${src}</p>` : ''}</div></div>`;
}
const CONF: Record<Kit['confidence'], string> = { photo: 'seen in a dated photo', document: 'from a written source', assumption: 'held from the nearest dated set', unverified: 'not yet checked against a source' };
let allKitsOpen = false;
/** Keep the "every uniform" rows scrolled to the sets of the year, and remember whether the list is open. */
function wireKitRows(body: HTMLElement) {
  const d = body.querySelector('details.allkits') as HTMLDetailsElement | null; if (!d) return;
  const center = () => d.querySelectorAll('.kitrow').forEach(r => { const on = r.querySelector('button.on') as HTMLElement | null; if (on) r.scrollLeft = on.offsetLeft - (r as HTMLElement).clientWidth / 2 + on.offsetWidth / 2; });
  d.addEventListener('toggle', () => { allKitsOpen = d.open; if (d.open) center(); });
  if (d.open) requestAnimationFrame(center);
}
function uniformsHtml(y: number) {
  const ks = kitsFor(y);
  if (!ks.length) return '';
  const rows = (['home', 'road', 'alt', 'special'] as Kit['kind'][]).map(kind => {
    const all = KITS.filter(k => k.kind === kind).sort((a, b) => a.from - b.from);
    return all.length ? `<h4>${KIND[kind]}</h4><div class="kitrow">${all.map(k => `<button class="${y >= k.from && y <= k.to ? 'on' : ''}" data-year="${k.from}" data-kitjump="1" title="${esc(`${k.label}, ${kitYears(k)}`)}">${kitSvg(k, BASE, { cls: 'kit tiny' })}<span>${kitYears(k)}</span></button>`).join('')}</div>` : '';
  }).join('');
  const noRoad = !ks.some(k => k.kind === 'road') ? `<p class="kitnote">No road uniform for ${y} has been found yet.</p>` : '';
  const notes = KIT_NOTES.filter(n => n.year === y);
  const also = notes.length ? `<ul class="kitalso">${notes.map(n => `<li>${esc(n.text)}${n.link ? ` <button data-year="${n.link}" data-kitjump="1">See ${n.link}</button>` : ''}</li>`).join('')}</ul>` : '';
  return `<section id="uniforms"><h3>Uniforms in ${y}</h3><div class="kits">${ks.map(k => kitCard(k, y)).join('')}</div>${noRoad}${also ? `<h4 class="kitalsoh">Also worn in ${y}</h4>${also}` : ''}` +
    `<details class="sched allkits"${allKitsOpen ? ' open' : ''}><summary>Every uniform since 1914 <small>${KITS.length} sets</small></summary>${rows}</details>` +
    `<p class="kitnote">Our own drawings, from dated photographs and written sources; the lettering is set in stock type, so its shape is approximate. The chest number is the season’s top hitter’s.</p></section>`;
}
function factsHtml(y: number) {
  const t = tenants(y).map(t => t.name.replace('Chicago ', '')).join(' · '), dims = dimensions(y);
  return `<div class="facts"><span class="chip">About <b>${capacity(y).toLocaleString()}</b> seats</span>` + (dims ? `<span class="chip">${dims}</span>` : '') + `<span class="chip">${esc(t)}</span></div>`;
}

// ---- timeline -------------------------------------------------------------------------------
const span = LAST_YEAR - FIRST_YEAR;
const pct = (y: number) => ((y - FIRST_YEAR) / span) * 100;
const ERA_COLORS = ['#6d5a47', '#7d6a4c', '#8a7a52', '#4f8a63', '#4d7fa8', '#6b6fb3', '#b3565f'];
function buildTimeline() {
  $('#tl-eras').innerHTML = ERAS.map((e, i) => `<div class="${e.built ? '' : 'unbuilt'}" style="flex:${e.to - e.from + 1};background-color:${ERA_COLORS[i]}" title="${esc(e.name)}, ${e.from}–${e.to === LAST_YEAR ? 'today' : e.to}: ${esc(e.blurb)}"><span>${esc(e.name)}</span></div>`).join('');
  $('#tl-events').innerHTML = EVENTS.map(e => `<i style="left:${pct(e.year)}%" title="${e.year}: ${esc(e.title)}"></i>`).join('') + KEYFRAMES.map(k => `<i class="key" style="left:${pct(k)}%" title="${k}: checked against a photograph of the whole park"></i>`).join('');
  $('#tl-labels').innerHTML = [1920, 1940, 1960, 1980, 2000, 2020].map(y => `<span style="left:${pct(y)}%">${y}</span>`).join('');
  const track = $('#tl-track');
  const yearAt = (e: PointerEvent) => { const r = track.getBoundingClientRect(); return clampYear(FIRST_YEAR + ((e.clientX - r.left) / r.width) * span); };
  const tl = $('#timeline'), bub = $('#tl-bubble'); let scrub = -1;
  const bubble = (y: number, peek: boolean) => { bub.hidden = false; bub.classList.toggle('peek', peek); bub.innerHTML = `${y}<small>${esc(eraOf(y).name)}</small>`; bub.style.left = pct(y) + '%'; };
  // dragging moves the year at once but builds the model only when the finger rests (or lets go): building blocks the page
  const drag = (e: PointerEvent) => { const y = yearAt(e); setYear(y, 450); bubble(y, false); };
  tl.addEventListener('pointerdown', e => { scrub = e.pointerId; document.body.classList.add('scrubbing'); if (PHONE()) document.body.classList.add('tl-only'); // on a telephone the picker then stays away: it came back over the park and hid the year just chosen
    tl.setPointerCapture(e.pointerId); drag(e); e.preventDefault(); tl.focus({ preventScroll: true }); });
  tl.addEventListener('pointermove', e => { if (e.pointerId === scrub) drag(e); else if (e.pointerType === 'mouse' && scrub < 0) bubble(yearAt(e), true); });
  for (const n of ['pointerup', 'pointercancel']) tl.addEventListener(n, e => { if ((e as PointerEvent).pointerId !== scrub) return; scrub = -1; document.body.classList.remove('scrubbing'); bub.hidden = true; flushYear(); });
  tl.addEventListener('pointerleave', () => { if (scrub < 0) bub.hidden = true; });
  // as a slider: the arrow keys work everywhere (below); Home, End and the page keys here
  tl.addEventListener('keydown', e => {
    const to = { Home: FIRST_YEAR, End: LAST_YEAR, PageUp: state.year + 10, PageDown: state.year - 10 }[e.key];
    if (to !== undefined) { e.preventDefault(); setYear(to); }
  });
  // an era's name shows in its band only where it fits
  const fitLabels = () => document.querySelectorAll<HTMLElement>('#tl-eras div').forEach(d => { const r = document.createRange(); r.selectNodeContents(d.firstElementChild!); d.classList.toggle('tight', r.getBoundingClientRect().width + 12 > d.clientWidth); });
  new ResizeObserver(fitLabels).observe($('#tl-eras')); document.fonts?.ready.then(fitLabels);
}
function renderTimeline() {
  $('#tl-thumb').style.left = pct(state.year) + '%';
  const era = eraOf(state.year), tl = $('#timeline');
  tl.setAttribute('aria-valuenow', String(state.year)); tl.setAttribute('aria-valuetext', `${state.year}, ${era.name} era`);
  document.querySelectorAll<HTMLElement>('#tl-eras div').forEach((d, i) => d.classList.toggle('cur', ERAS[i] === era));
}

// ---- panel ----------------------------------------------------------------------------------
function renderPanel() {
  document.querySelectorAll<HTMLElement>('.tabs button[data-tab]').forEach(b => { const on = b.dataset.tab === state.tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
  const body = $('#panel-body'), y = state.year;
  if (body.dataset.tab !== state.tab) { body.scrollTop = 0; body.dataset.tab = state.tab; }
  if (state.tab === 'history') {
    // a short list: every event by its title, with the story told only for where the slider stands
    const era = eraOf(y), past = EVENTS.filter(e => e.year <= y), cur = past.length ? past[past.length - 1].year : -1;
    body.innerHTML = `<h2>${parkName(y)}, ${y}</h2>${factsHtml(y)}<p class="lede">${esc(era.blurb)}</p>` +
      EVENTS.map(e => `<button class="ev ${e.kind} ${e.year > y ? 'future' : ''} ${e.year === cur ? 'now' : ''}" data-year="${e.year}"><i class="y">${e.year}</i><i class="dot"></i><b>${esc(e.title)}</b>${e.year === cur ? `<span>${esc(e.text)}</span>` : ''}</button>`).join('');
    scrollToNow();
  } else if (state.tab === 'season') {
    const s = seasons.get(y);
    if (!s) { body.innerHTML = '<p>Loading season…</p>'; season(y).then(() => state.year === y && state.tab === 'season' && renderPanel()); return; }
    const sum = sums[String(y)], lg = logoFor(y);
    const club = sum?.team ?? (s.home === 'CHF' ? (y === 1914 ? 'Chicago Federals' : 'Chicago Whales') : 'Chicago Cubs');
    const head = `<div class="seasonhead">${lg ? `<img src="${BASE + lg.file}" alt="${esc(lg.title)}" title="${esc(lg.title)}">` : ''}<div><h2>${y} ${esc(club)}</h2>` +
      (sum ? `<p class="lede">${sum.finish ? esc(sum.finish) : ''}${sum.manager ? ` · ${esc(sum.manager)}` : ''}</p>` : '') + `</div></div>`;
    const att = s.games.reduce((a, g) => a + (g.att ?? 0), 0), nAtt = s.games.filter(g => g.att).length;
    const rec = (w: number, l: number, t = 0) => `${w}–${l}${t ? '–' + t : ''}`;
    const tiles: [string, string][] = [];
    if (sum) tiles.push([rec(sum.w, sum.l, sum.t ?? 0), 'record']);
    if (s.games.length) tiles.push([rec(s.record[0], s.record[1], s.record[2]), 'at home']);
    if (s.games.length && nAtt > s.games.length / 2) tiles.push([Math.round(att / nAtt).toLocaleString(), 'average crowd']);
    const h = sum?.hitter, p = sum?.pitcher;
    const lines = [
      sum?.postseason ? `<li><b>Postseason</b> ${esc(sum.postseason)}</li>` : '',
      h ? `<li><b>Top hitter</b> ${esc(h.name)}: ${[h.avg && `${h.avg} AVG`, h.hr != null && `${h.hr} HR`, h.rbi != null && `${h.rbi} RBI`, h.ops && `${h.ops} OPS`].filter(Boolean).join(', ')}</li>` : '',
      p ? `<li><b>Top pitcher</b> ${esc(p.name)}: ${[p.w != null && p.l != null && `${p.w}–${p.l}`, p.era && `${p.era} ERA`].filter(Boolean).join(', ')}</li>` : '',
      sum?.awards?.length ? `<li><b>Awards</b> ${sum.awards.map(esc).join('; ')}</li>` : '',
    ].join('');
    const f = FEATURED_GAME[y], fg = featured(y);
    body.innerHTML = head + `<div class="record">${tiles.map(([b, l]) => `<div><b>${b}</b><span>${l}</span></div>`).join('')}</div>` +
      (lines ? `<ul class="keystats">${lines}</ul>` : '') +
      uniformsHtml(y) +
      (f && fg ? `<div class="feature"><b>On the field in the model: ${fmtDate(fg.date)}</b><p>${esc(f.why)}</p></div>` : fg && y >= MODEL_FROM ? `<div class="feature"><b>On the field in the model: ${fmtDate(fg.date)}</b><p>${isPeak(fg, y) ? peakNote(fg, y) : `The home opener, against ${esc(teamName(fg.vis))}.`}</p></div>` : '') +
      (s.failed ? `<p>The schedule for ${y} could not be loaded. <button class="retry" data-retry="1">Try again</button></p>` : !s.games.length ? `<p>No home games are on record at this park for ${y}.</p>` : `<details class="sched"><summary>Home schedule and results <small>${s.games.length} games</small></summary>` + s.games.map(g => {
        const r = g.hs > g.vs ? 'W' : g.hs < g.vs ? 'L' : 'T';
        const inn = Math.max(g.vline.length, g.hline.length, 9);
        const cells = (l: string) => Array.from({ length: inn }, (_, i) => `<td>${l[i] ?? ''}</td>`).join('');
        const lu = (a: [string, number][]) => a.filter(x => x[0]).map(x => `<div>${esc(x[0])}<em>${['', 'P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF', 'DH'][x[1]] ?? ''}</em></div>`).join('');
        const simple = /^[0-9x]*$/.test(g.vline + g.hline);
        return `<details class="game ${fg && g === fg && y >= MODEL_FROM ? 'star' : ''}"><summary><span class="d">${fmtDate(g.date)}${g.dh ? ' (' + g.dh + ')' : ''}</span><span class="opp">${esc(teamName(g.vis))}</span><span class="sc">${g.hs}–${g.vs}</span><span class="wl ${r}">${r}</span></summary>
          <div class="gd">${simple ? `<table><tr><th></th>${Array.from({ length: inn }, (_, i) => `<th>${i + 1}</th>`).join('')}<th>R</th></tr><tr><td>${esc(teamName(g.vis))}</td>${cells(g.vline)}<td class="tot">${g.vs}</td></tr><tr><td>${esc(teamName(g.home))}</td>${cells(g.hline)}<td class="tot">${g.hs}</td></tr></table>` : ''}
          ${g.dow}, ${g.dn === 'N' ? 'night' : 'day'} game${g.att ? ` · ${g.att.toLocaleString()} paid` : ''}${g.mins ? ` · ${Math.floor(g.mins / 60)}:${String(g.mins % 60).padStart(2, '0')}` : ''}<br>
          ${g.wp && g.wp !== '(none)' ? `W: ${esc(g.wp)} · L: ${esc(g.lp)}${g.sv ? ` · S: ${esc(g.sv)}` : ''}` : ''}
          ${g.hlu[0]?.[0] ? `<div class="lu"><div><h4>${esc(teamName(g.vis))}</h4>${lu(g.vlu)}</div><div><h4>${esc(teamName(g.home))}</h4>${lu(g.hlu)}</div></div>` : ''}</div></details>`;
      }).join('') + `</details>`);
    wireKitRows(body);
  } else if (state.tab === 'photos') {
    // one line from 1914 to today, by decade, with a marker where the year on screen falls
    const all = inOrder(), gap = Math.min(...all.map(p => Math.abs(p.year - y))), at = all.filter(p => p.year <= y).length; let decade = -1, html = '';
    const here = `<div class="ph-now" id="ph-now"><b>${y}</b><span>You are here</span></div>`;
    all.forEach((p, i) => {
      const d = Math.floor(p.year / 10) * 10, open = d !== decade; if (i === at) html += (i ? '</div>' : '') + here + (open ? '' : '<div class="grid">');
      if (open) { if (i && i !== at) html += '</div>'; decade = d; html += `<h3>${d}s</h3><div class="grid">`; }
      html += `<button class="ph${Math.abs(p.year - y) === gap ? ' near' : ''}" data-photo="${p.id}"><img loading="lazy" src="${p.thumb}" alt=""><span><b>${p.yearApprox ? 'c. ' : ''}${p.year}</b>${esc(p.title)}</span></button>`;
    });
    html += '</div>' + (at === all.length ? here : '');
    body.innerHTML = `<h2>Photographs</h2><p class="lede">${all.length ? `${all.length} pictures in order, from ${all[0].year} to ${all[all.length - 1].year}. Tap one to see it large, or to stand where it was taken.` : 'No photographs have been added yet.'}</p>` + (all.length ? html : '');
    if (panelOpen) scrollToPhotos();
  } else {
    body.innerHTML = `<h2>How it’s built</h2><ul class="howto">
      <li>Built in code, not scanned: the plan comes from map outlines and published dimensions, and every part of the park changes with the year.</li>
      <li>Each change is dated from a photograph or document of the time. Where none settles a year, the last state seen is kept.</li>
      <li>Turn on <b>How sure are we?</b> in the ⋯ menu to color the model by how sure it is, then tap anything for its source.</li>
      <li>Seasons, schedules and line-ups come from Retrosheet and Wikipedia; photos are public domain or Creative Commons.</li>
      <li>The crowd, street and train sounds are public-domain field recordings from other places, not from Wrigley. The announcer is a computer voice, not a recording or an imitation of anyone who has had the job, and the organ is played by the computer from tunes long out of copyright (1850 to 1908). The players calling to each other are from “Baseball Game”, recorded at Nickajack Park in Mableton, Georgia by SoundHunter (<a href="https://archive.org/details/aporee_51739_59094" target="_blank" rel="noopener">Radio Aporee</a>, <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>), cut into single calls and filtered.</li>
      <li>The ticket on the walk in carries the price a guide, scorecard or stub gives for that class of seat; from 2016 only averages or starting prices were found, so no price is printed on it. Its row and seat are made up, and a year with no ticket of its own to copy borrows the nearest one’s design.</li></ul>
      <p class="credits">Schedules, results and line-ups: the information used here was obtained free of charge from and is copyrighted by Retrosheet. Interested parties may contact Retrosheet at <a href="https://www.retrosheet.org" target="_blank" rel="noopener">www.retrosheet.org</a>. Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors, ODbL. Building footprints, build years and street center lines beyond the ballpark: <a href="https://data.cityofchicago.org" target="_blank" rel="noopener">City of Chicago Data Portal</a>. An independent project, not affiliated with the Chicago Cubs or Major League Baseball.</p>`;
  }
}

// ---- object card ----------------------------------------------------------------------------
let lastPick: Pick | null = null;
/** Where the first sentence or two of a feature's note ends: the card opens with that, and keeps the rest of the record for
 *  those who ask. A stop after an initial or a short form, or inside brackets, does not end a sentence. */
function leadEnd(note: string) {
  let cut = 0;
  for (const m of note.matchAll(/\.(?=\s+[A-Z“])/g)) {
    const so = note.slice(0, m.index);
    if (/\b(St|Mr|Mrs|Dr|c|No|vs|Jr|Wm|[A-Z])$/.test(so) || so.split('(').length > so.split(')').length) continue;
    cut = m.index + 1; if (cut >= 90) break;
  }
  return !cut || note.length - cut < 60 ? note.length : cut;
}
function showCard(p: Pick | null) {
  const card = $('#card'); lastPick = p;
  if (!p) { card.hidden = true; return; }
  if (p.feature === 'photo') { openPhoto(p.photoId!); return; }
  const f = FEATURES[p.feature]; if (!f) { card.hidden = true; return; }
  const tier = TIERS[tierOf(p.feature, p.year)];
  let title = f.name, extra = '';
  if (p.player) {
    const g = featured(p.year);
    title = p.player.who || p.player.role;
    extra = `<p><b style="color:var(--ink)">${esc(p.player.role)}</b>${p.player.who ? `, ${esc(teamName(p.player.team))}` : ''}${g && p.player.who ? `, starting line-up of ${fmtDate(g.date)}, ${p.year}` : ''}</p>`;
  }
  const cut = leadEnd(f.note);
  const s = p.player ? null : spotAt(p.point, p.feature, p.year); if (s) extra = `<p class="spot">${esc(spotWords(s))}</p>`;
  card.hidden = false; card.scrollTop = 0;
  card.innerHTML = `<button class="x" aria-label="Close">×</button><h4>${esc(title)}</h4>
    <span class="badge"><i style="background:${tier.color}"></i>${tier.label}</span> <span class="badge">${f.from}–${f.to ?? 'today'}</span>${extra}
    <p>${esc(f.note.slice(0, cut))}</p><details><summary>${cut < f.note.length ? 'More, and the sources' : 'Sources'}</summary>${cut < f.note.length ? `<p>${esc(f.note.slice(cut).trim())}</p>` : ''}<p><b style="color:var(--ink)">Source:</b> ${esc(f.source)}</p></details>`;
}
$('#card').addEventListener('click', e => {
  const t = e.target as HTMLElement;
  if (t.classList.contains('x')) showCard(null);
});

// ---- photos ---------------------------------------------------------------------------------
function openPhoto(id: string) {
  const all = inOrder(), i = all.findIndex(x => x.id === id), p = all[i]; if (!p) return;
  const lb = $('#lightbox'), vp = VIEWPOINTS[p.viewpoint], y = state.year, held = (document.activeElement as HTMLElement | null)?.dataset.go; lb.hidden = false;
  const step = (d: -1 | 1) => { const q = all[i + d]; return `<button data-go="${d}" data-id="${q?.id ?? ''}"${q ? '' : ' disabled'} aria-label="${d < 0 ? 'Earlier' : 'Later'} photograph${q ? `, ${q.year}` : ''}">${d < 0 ? '‹ ' : ''}${q ? `${q.yearApprox ? 'c. ' : ''}${q.year}` : d < 0 ? 'First' : 'Last'}${d > 0 ? ' ›' : ''}</button>`; };
  lb.innerHTML = `<a class="full" href="${esc(p.file)}" target="_blank" rel="noopener" title="Open the picture at full size"><img src="${esc(p.file)}" alt="${esc(p.title)}"></a><div><button class="x" aria-label="Close">×</button>
    <div class="lb-step">${step(-1)}<span>${i + 1} of ${all.length}</span>${step(1)}</div>
    <div class="yr">${p.yearApprox ? 'c. ' : ''}${p.year}</div><h4>${esc(p.title)}</h4><p>${esc(p.description)}</p>
    <p>Looking at: ${esc(p.lookingAt)}</p>
    <p class="credit">${esc(p.credit)} · ${p.licenseUrl ? `<a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener">${esc(p.license)}</a>` : esc(p.license)} · <a href="${esc(p.sourceUrl)}" target="_blank" rel="noopener">source</a></p>
    <p class="lb-acts">${vp ? `<button class="act" data-id="${p.id}">Stand here in ${p.year}</button>` : ''}${p.year !== y ? `<button class="act quiet" data-year="${p.year}">See the park in ${p.year}</button>` : ''}</p></div>`;
  if (held) (lb.querySelector<HTMLElement>(`[data-go="${held}"]:not([disabled])`) ?? lb.querySelector<HTMLElement>('.x'))!.focus();
}
$('#lightbox').addEventListener('click', e => {
  const t = e.target as HTMLElement, close = () => { $('#lightbox').hidden = true; };
  if (t.dataset.go) { if (t.dataset.id) openPhoto(t.dataset.id); }
  else if (t.dataset.year) { setYear(+t.dataset.year); close(); if (PHONE()) setPanel(false); }
  else if (t.classList.contains('act')) {
    const p = photos.find(x => x.id === t.dataset.id)!, vp = VIEWPOINTS[p.viewpoint]; setYear(p.year);
    engine.flyTo(V(...vp.pos), V(...vp.look), REDUCED(), p.viewpoint !== 'aerial'); setView(''); close(); if (PHONE()) setPanel(false);
  } else if (t.id === 'lightbox' || t.classList.contains('x')) close();
});

// ---- compare --------------------------------------------------------------------------------
const BUILD_YEARS = new Map(EVENTS.filter(e => e.kind === 'build').map(e => [e.year, e.title] as [number, string]));
function renderCompare() {
  const bar = $('#comparebar'), div = $('#divider'), on = state.compare !== null;
  $('#q-compare').setAttribute('aria-pressed',String(on));
  $('#q-compare').classList.toggle('on', on); $('#menu [data-press=q-compare]').classList.toggle('on', on); document.body.classList.toggle('cmp', on);
  if (state.compare === null) { const had = bar.contains(document.activeElement); bar.hidden = true; div.hidden = true; engine.setCompare(null); renderViews(); if (had) focusOn('#q-compare'); return; }
  bar.hidden = false; div.hidden = false; renderViews();
  const had = bar.contains(document.activeElement) ? Object.entries((document.activeElement as HTMLElement).dataset)[0] : null;
  const side = (k:string, label:string, y:number) =>
    `<button data-side="${k}" aria-haspopup="dialog" aria-label="Choose ${label} year, currently ${y}"><small>${label}</small>${y}</button>`;
  bar.innerHTML = side('a', 'Left', modelYear(state.year)) + `<button class="swap" data-swap="1" title="Swap sides" aria-label="Swap sides">&#8644;</button>` + side('b', 'Right', state.compare) + `<button data-close="1" aria-label="Close comparison">&times;</button>`;
  if (had) bar.querySelector<HTMLElement>(`[data-${had[0]}='${had[1]}']`)?.focus({ preventScroll: true });
  moveSplit(engine.split);
  div.querySelectorAll('.splitlabel').forEach(n => n.remove());
  div.insertAdjacentHTML('beforeend', `<div class="splitlabel l">${modelYear(state.year)}</div><div class="splitlabel r">${state.compare}</div>`);
  placeGameBar();
}
/** Show `y` on the right of the split. With `fade` false the year about to be set on the left brings it in, in a single
 *  crossfade (loadModel), rather than one fade to the same year on both sides and a second to the new left. */
async function setCompare(y: number | null, fade = true) {
  clearMemory();
  state.compare = y === null ? null : Math.max(MODEL_FROM, clampYear(y));
  const c = state.compare;
  if (c !== null) { await season(c); if (state.compare !== c || touring()) return; if (fade) await swapModel(c, () => engine.setCompare(c)); if (!pendingModel && engine.viewYear !== modelYear(state.year)) void loadModel(state.year); } // the left year was still waiting to be built
  renderCompare(); if (!walkingIn()) followView(); fit(); writeHash();
}
/** The pair Compare opened with. While it still stands, closing goes back to the year the visitor came from. */
let comparedFrom: { year: number; other: number } | null = null;
/** Turn the split on with the earlier year on the left, or off. 1938 is not offered: its game is shown at sunset, and one
 *  clock lights both sides. */
function toggleCompare() { win.stop();
  if (state.compare !== null) { closeCompare(); return; }
  engine.split = .5 * (panelOpen && !PHONE() ? freeShare() : 1);
  const y = modelYear(state.year), other = y >= 1960 ? 1937 : LAST_YEAR;
  if (other < y) { comparedFrom = { year: y, other }; setCompare(y, false); setYear(other); } else { comparedFrom = null; setCompare(other); }
}
/** The window's share beside the open panel (fit). */
const freeShare = () => (innerWidth - 390) / innerWidth;
function closeCompare() {
  const from = comparedFrom, back = from && state.compare === from.year && state.year === from.other; comparedFrom = null;
  void setCompare(null); if (back) setYear(from.year, 0);
}
$('#comparebar').addEventListener('click', e => {
  const d = ((e.target as HTMLElement).closest('button') as HTMLElement | null)?.dataset; if (!d || state.compare === null) return;
  if (d.side) openYearPick(true,d.side === 'b');
  else if (d.swap) { const a = modelYear(state.year), b = state.compare; if (a !== b) { setCompare(a, false); setYear(b); } }
  else if (d.close) closeCompare();
});
function moveSplit(fraction:number) {
  const div = $('#divider');
  engine.split = THREE.MathUtils.clamp(fraction,.05,.95);
  div.style.left = engine.split * 100 + '%';
  div.setAttribute('aria-valuenow',String(Math.round(engine.split*100)));
  div.classList.toggle('near-left',engine.split*innerWidth < 92);
  div.classList.toggle('near-right',(1-engine.split)*innerWidth < 92);
  engine.requestRender();
}
{
  const div = $('#divider');
  div.addEventListener('pointerdown', e => {
    if (touring()) manualSplit = true;
    div.setPointerCapture(e.pointerId); e.preventDefault();
  });
  div.addEventListener('pointermove', e => {
    if (div.hasPointerCapture(e.pointerId)) moveSplit(e.clientX/window.innerWidth);
  });
  div.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.stopPropagation(); e.preventDefault();
    if (touring()) manualSplit = true;
    moveSplit(e.key === 'Home' ? .05 : e.key === 'End' ? .95 : engine.split + (e.key === 'ArrowLeft' ? -.05 : .05));
  });
}

// ---- year -----------------------------------------------------------------------------------
/** Change the model under a crossfade: the frame on screen is copied to a canvas over the model, the change is made, and
 *  the copy fades out once the new frame has been drawn. Building a year the engine does not hold blocks the page for up to
 *  a couple of seconds, so the copy dims and says so first, and the build waits until that has been painted. A newer change
 *  that arrives meanwhile takes over. */
let swapping = 0;
async function swapModel(year: number, apply: () => void): Promise<boolean> {
  const token = ++swapping, fade = $<HTMLCanvasElement>('#fade'), build = !engine.hasWorld(year), soft = !REDUCED();
  if (soft || build) { engine.snapshot(fade); fade.classList.remove('go'); fade.hidden = false; }
  if (build) { fade.classList.add('wait'); $('#building span').textContent = `Building ${year}`; $('#building').hidden = false; await paint(); if (token !== swapping) return false; }
  apply();
  if (token !== swapping) return true;
  $('#building').hidden = true; fade.classList.remove('wait');
  if (fade.hidden) return true;
  await paint();
  if (token === swapping) { if (soft) fade.classList.add('go'); else fade.hidden = true; }
  return true;
}
$('#fade').addEventListener('transitionend', () => { const f = $('#fade'); if (f.classList.contains('go')) { f.hidden = true; f.classList.remove('go'); } });

/** Show a year: the header, timeline and panel at once, the model after `wait` ms of rest, so a run of key presses or a
 *  drag along the timeline builds only the year it stops on (flushYear builds it at once). */
let modelTimer = 0, pendingModel: (() => void) | null = null;
function setYear(y: number, wait = 140) {
  y = clampYear(y); if (y === state.year) return;
  state.year = y; renderHead(); renderTimeline(); showCard(null); applyFilm(); writeHash();
  clearTimeout(modelTimer);
  pendingModel = () => { void loadModel(y); };
  modelTimer = window.setTimeout(flushYear, wait);
  if (state.tab !== 'season') renderPanel();
}
function flushYear() { clearTimeout(modelTimer); const f = pendingModel; pendingModel = null; f?.(); }
async function loadModel(y: number) {
  const slow = window.setTimeout(() => { if (state.year === y) { $('#building span').textContent = `Loading ${y}`; $('#building').hidden = false; } }, 250);
  await Promise.all([season(y), season(modelYear(y))]);
  clearTimeout(slow); if (state.year === y) $('#building').hidden = true;
  if (state.year !== y || touring()) return;
  const prev = engine.viewYear, my = modelYear(y);
  const after = () => { if (walkingIn()) syncWalk(true); renderPanel(); renderTime(); if (state.compare !== null) { engine.setCompare(state.compare); renderCompare(); } };
  if (prev === my) { ++swapping; $('#building').hidden = $('#fade').hidden = true; $('#fade').classList.remove('go', 'wait'); after(); return; } // drop a build still waiting for another year
  await swapModel(my, () => { engine.setYear(my); if (!ownSky) engine.setSky(gameSky(my)); if (!ownClock) engine.setTime(gameClock(my)); followView(); after(); });
}
/** The link says what is on screen: the year, and the viewpoint and the other year where they are not the defaults. Only
 *  once the page is up: the render scripts load a link with t=, g= and the like and reload it, and must get it back whole. */
let hashLive = false;
function writeHash() {
  if (!hashLive || touring()) return;
  if (walkingIn()) { try { history.replaceState(history.state, '', `#y=${state.year}&walk=0`); } catch { /* sandboxed frame */ } lastHref = location.href; return; }
  const v = state.view && state.view !== 'aerial' && VIEWS[state.view] ? state.view : '', at = v ? '' : spotInLink();
  // what the visitor set by hand goes into the link too: the hour, the sky, the tab that is open, and the spot stood on where no
  // view is lit (before, a copied link opened on the overview by day whatever was on screen)
  const more: Record<string, string> = { ...(ownClock ? { t: String(Math.round(engine.time)) } : {}), ...(ownSky ? { w: skyNow() } : {}), ...(panelOpen ? { tab: state.tab } : {}), ...(at ? { at } : {}) };
  const h = !v && state.compare === null && !Object.keys(more).length ? String(state.year) : new URLSearchParams({ y: String(state.year), ...(v ? { v } : {}), ...(state.compare !== null ? { c: String(state.compare) } : {}), ...more }).toString();
  try { history.replaceState(history.state, '', '#' + h); } catch { /* sandboxed frame, or too many changes in a short time */ }
  lastHref = location.href;
}
/** Where the visitor stands and looks, for the link: six numbers (feet, then a direction). Nothing while a view is lit or on the way. */
function spotInLink(): string {
  if (!engine.walking || engine.moving || state.view) return '';
  const { pos, look } = engine.viewpoint(), d = look.sub(pos).normalize(); return [pos.x, pos.y, pos.z].map(n => n.toFixed(1)).concat([d.x, d.y, d.z].map(n => n.toFixed(2))).join('_');
}
const spotFrom = (s: string | null) => { const n = (s ?? '').split('_').map(Number); return n.length === 6 && n.every(Number.isFinite) ? n : null; };
function standAt(n: number[]) { const p = new THREE.Vector3(n[0], n[1], n[2]); engine.flyTo(p, new THREE.Vector3(n[3], n[4], n[5]).multiplyScalar(80).add(p), true, true); setView(''); }
/** The link follows a slider or a walk a moment after it rests: browsers allow only so many changes of the address in a short time. */
let hashTimer = 0, lastHref = location.href;
const hashSoon = () => { clearTimeout(hashTimer); hashTimer = window.setTimeout(writeHash, 400); };
const TABS = ['history', 'season', 'photos', 'about']; // as the tabs are named in app.html ("about" is the one labelled Sources)
// ---- the Back button ---------------------------------------------------------------------------
// While something lies over the park (a photograph, a collage, the list of controls, the year picker, the sheet on a telephone)
// one entry of the browser's history is held for it, so that Back, the button on an Android telephone or a swipe from the edge,
// puts it away instead of leaving the site. Years and views do not make entries: Back never walks through them.
const COVERS = ['#help', '#erapic', '#lightbox', '#yearpick'];
let backHeld = false, backLeaving = false, backSkip = false;
const covered = () => COVERS.some(s => !$(s).hidden) || (PHONE() && panelOpen);
function holdBack() {
  if (backLeaving) return; // a step back of our own is on its way: settled when it lands (popstate)
  const c = covered(); if (c === backHeld) return;
  try {
    if (c) { history.pushState({ cover: true }, '', location.href); backHeld = true; lastHref = location.href; }
    else { backHeld = false; if (history.state?.cover) { backLeaving = true; history.back(); } }
  } catch { /* sandboxed frame */ }
}

/** Where to look when a construction event is chosen in the history list. */
const EVENT_VIEW: Record<number, string> = { 1914: 'aerial', 1923: 'aerial', 1927: 'aerial', 1934: 'marquee', 1937: 'plate', 1938: 'plate', 1941: 'plate', 1944: 'plate', 1952: 'plate', 1960: 'marquee', 1968: 'upper', 1970: 'plate', 1988: 'bleachers', 1989: 'infield', 2006: 'wavelandSt', 2015: 'upper', 2017: 'aerial', 2018: 'aerial' };

// ---- views and options ---------------------------------------------------------------------
/** The sign over the corner of Clark and Addison went up in 1934 (features.ts, marquee); before that the corner is the main entrance. */
const MARQUEE = FEATURES.marquee.from, SHORT: Record<string, string> = { seat: 'My seat', marquee: 'Marquee', wavelandSt: 'Waveland', sheffieldSt: 'Sheffield' };
/** The viewpoints stand in one row over the dock, each a tap away: the overview, places in the park, then the streets and
 *  roofs around it. The row scrolls sideways where it does not fit. Keys 1 to 9 and 0 pick the first ten, in the row's order. */
const VIEW_ROW: [string, string[]][] = [['', ['aerial']], ['In the park', ['seat', 'plate', 'infield', 'upper', 'bleachers', 'concourse']], ['Around the block', ['marquee', 'wavelandSt', 'sheffieldSt', 'waveland', 'wrigleyville']]];
const VIEW_IDS = VIEW_ROW.flatMap(([, ids]) => ids);
const VIEW_KEY = (id: string) => { const i = VIEW_IDS.indexOf(id); return i < 9 ? String(i + 1) : i === 9 ? '0' : ''; };
{
  $('#views').innerHTML = VIEW_ROW.map(([name, ids], i) => (i ? `<i class="sep" aria-hidden="true"></i>` : '') +
    `<div class="vgroup" role="group"${name ? ` aria-label="${name}"` : ''}>` + ids.map(id => `<button data-view="${id}" title="${esc(VIEWS[id].label)}${VIEW_KEY(id) ? ` (${VIEW_KEY(id)})` : ''}">${SHORT[id] ?? VIEWS[id].label}</button>`).join('') + `</div>`).join('') + '<button id="rewind" aria-expanded="false" aria-controls="memory" title="The years this view changed, one by one"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>What changed</span></button>';
}
/** Views of things that were not built yet (the concourse under the 1923 stand, the 1927 upper deck) are hidden in earlier years. */
function renderViews() { const y = standYear(''); document.querySelectorAll<HTMLElement>('#views button[data-view]').forEach(b => { b.hidden = !viewAt(b.dataset.view!, y); if (b.dataset.view === 'marquee') { b.textContent = y < MARQUEE ? 'Main entrance' : 'Marquee'; b.title = `${b.textContent} (Clark & Addison)${VIEW_KEY('marquee') ? `, ${VIEW_KEY('marquee')}` : ''}`; } }); rowEnds(); }
function setView(id: string) { state.view = id; markView(id); updateDock(); writeHash(); }
/** Light the view in the row, and bring it into sight. */
function markView(id: string) {
  document.querySelectorAll<HTMLElement>('#views button[data-view]').forEach(b => { const on = b.dataset.view === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  centreView();
}
function centreView(ease = true) {
  const row = $('#views'), on = row.querySelector<HTMLElement>('.on'); if (!on || !row.clientWidth) return;
  row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2, behavior: !ease || REDUCED() ? 'auto' : 'smooth' });
}
/** Fly to a view as it stands in the year being shown (the model may still be catching up), or to the overview where it has none. */
let station = ''; // the era of the view the camera was last sent to (viewAt's key)
/** The year whose stations the camera uses. Side by side it is the earlier one, but for the seats: the stands were raised and the
 *  bleachers rebuilt, so an old seat is inside today's concrete, where today's seat is clear in both pictures. Only the seat
 *  behind the plate before 1923 goes the other way: today's is underneath the old stand. */
const standYear = (id = state.view) => {
  const a = modelYear(state.year), b = state.compare ?? a, first = Math.min(a, b);
  return id === 'bleachers' || (id === 'seat' && first >= 1923) ? Math.max(a, b) : first;
};
function goView(id: string) { let y = standYear(id); if (!engine.setView(id, REDUCED(), y)) { id = 'aerial'; y = standYear(id); engine.setView(id, false, y); } station = viewAt(id, y)!.key; setView(id); }
/** Keep a standing view with the year: when the year moves to another era of the view (another stand, or the pre-1923 diamond),
 *  move to that era's station; where the view has no station, go back to the overview. Orbit and walking are left alone. */
function followView() {
  if (walkingIn()) { retrace(engine.viewYear); return; }
  const id = state.view, y = standYear(); if (!id || VIEWS[id]?.orbit) return;
  const v = viewAt(id, y);
  if (!v) goView('aerial'); else if (v.key !== station) { engine.setView(id, true, y); station = v.key; }
}
$('#views').addEventListener('click', e => { const v = (e.target as HTMLElement).dataset.view; if (v) { if (walkingIn()) finishWalk(false); goView(v); } });
// the row fades at an end that has more to show
const rowEnds = () => { const r = $('#views'); r.classList.toggle('more-l', r.scrollLeft > 4); r.classList.toggle('more-r', r.scrollLeft < r.scrollWidth - r.clientWidth - 4); };
$('#views').addEventListener('scroll', rowEnds, { passive: true }); new ResizeObserver(rowEnds).observe($('#views'));
// a mouse wheel over the row moves it sideways
$('#views').addEventListener('wheel', e => { const row = $('#views'); if (e.deltaX || row.scrollWidth <= row.clientWidth) return; e.preventDefault(); row.scrollLeft += e.deltaY; }, { passive: false });
engine.onGo = () => setView('');
// where the visitor sits, said very quietly under the park's name: the section, aisle or kind of seat of that year (scene/sections.ts)
const spotKey = new THREE.Vector3(1e9, 0, 0); let spotYear = 0, spotLine = '';
function whereAmI(): string { const f = engine.walking && !engine.moving ? engine.under() : null, s = f && spotAt(f.point, f.feature, engine.viewYear); return s ? spotWords(s) : ''; }
setInterval(() => {
  const c = engine.camera.position; if (engine.moving || engine.circling || (!engine.walking && !spotLine) || (engine.walking && spotYear === engine.viewYear && spotKey.distanceTo(c) < 2.5) || document.hidden) return;
  spotKey.copy(c); spotYear = engine.viewYear; if (engine.walking && !state.view) hashSoon(); const w = whereAmI(); if (w !== spotLine) { spotLine = w; const e = $('#spot'); if (w) e.textContent = w; e.classList.toggle('on', !!w); }
}, 500);
function setWalk(on: boolean) { if (!on && standing()) goView('aerial'); }
const standing = () => engine.walking || state.view !== 'aerial'; // at a view, or on the way to one
function legend() { const h = $('#hint'); h.hidden = false; h.innerHTML = `<div class="legend">${(Object.keys(TIERS) as (keyof typeof TIERS)[]).filter(k => Object.keys(FEATURES).some(f => tierOf(f, state.year) === k)).map(k => TIERS[k]).map(t => `<span><i style="background:${t.color}"></i>${t.label}</span>`).join('')}</div>`; }
$('#q-compare').addEventListener('click', () => { closeMenu(); toggleCompare(); });
$('#t-score').onclick = () => {
  const active = document.body.classList.toggle('score-open');
  $('#t-score').classList.toggle('on', active);
  $('#t-score').setAttribute('aria-pressed', String(active));
  closeMenu(); placeGameBar();
  if (active && $('#gamebar').hidden) { // nothing to show: the switch does not stay on over an empty picture
    document.body.classList.remove('score-open'); $('#t-score').classList.remove('on'); $('#t-score').setAttribute('aria-pressed', 'false'); toast('There is no score to show right now.');
  }
};

// ---- era pictures: one stitched photograph per structural era ----
interface EraSrc { title: string; year: number | string; credit: string; license: string; sourceUrl?: string; rect: [number, number, number, number] }
interface EraPic { id: string; from: number; to: number; label: string; image: string; width: number; height: number; note: string; gaps: string; license?: string; sources: EraSrc[] }
let eraPics: EraPic[] = [];
let eraIdx = 0;
function showEra(i: number) {
  eraIdx = (i + eraPics.length) % eraPics.length; const e = eraPics[eraIdx], img = $('#ep-img') as HTMLImageElement;
  img.src = BASE + e.image; img.width = e.width; img.height = e.height; ($('#ep-wrap') as HTMLElement).style.setProperty('--ar', String(e.width / e.height));
  $('#ep-years').textContent = e.from === e.to ? String(e.from) : e.from + '–' + e.to; $('#ep-label').textContent = e.label;
  $('#ep-hot').innerHTML = e.sources.map((s, k) => `<i data-k="${k}" style="left:${s.rect[0] / e.width * 100}%;top:${s.rect[1] / e.height * 100}%;width:${s.rect[2] / e.width * 100}%;height:${s.rect[3] / e.height * 100}%"></i>`).join('');
  $('#ep-cap').hidden = true; $('#erapic').hidden = false;
  const sc = $('#ep-scroll'); requestAnimationFrame(() => { sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2; sc.scrollTop = 0; });
}
void json<EraPic[]>(BASE + 'data/eras.json', []).then(a => { eraPics = a; $('#t-eras').hidden = !a.length; }); // the page does not wait for it
{
  $('#t-eras').addEventListener('click', () => { closeMenu(); const i = eraPics.findIndex(e => state.year >= e.from && state.year <= e.to); showEra(i < 0 ? eraPics.reduce((b, e, k) => Math.abs(e.from - state.year) < Math.abs(eraPics[b].from - state.year) ? k : b, 0) : i); });
  $('#ep-prev').addEventListener('click', () => showEra(eraIdx - 1)); $('#ep-next').addEventListener('click', () => showEra(eraIdx + 1));
  $('#ep-x').addEventListener('click', () => { $('#erapic').hidden = true; });
  $('#ep-hot').addEventListener('click', ev => {
    const k = (ev.target as HTMLElement).dataset.k, cap = $('#ep-cap'); if (k === undefined) { cap.hidden = true; return; }
    const s = eraPics[eraIdx].sources[+k]; cap.hidden = false;
    cap.innerHTML = `<b>${esc(String(s.title))}</b> · ${esc(String(s.year))}<br><span>${esc(s.credit)} · ${s.sourceUrl ? `<a href="${esc(s.sourceUrl)}" target="_blank" rel="noopener">${esc(s.license)}</a>` : esc(s.license)}</span>`;
  });
}
/** Back to the button something was opened from, or to the menu where that button is kept on a phone. */
const focusOn = (id: string) => { const e = $(id); (e.offsetWidth ? e : $('#more')).focus({ preventScroll: true }); };
const closeMenu = () => { $('#menu').hidden = true; $<HTMLDetailsElement>('#menu-rest').open = false; $('#more').setAttribute('aria-expanded', 'false'); };
$('#more').addEventListener('click', () => { const m = $('#menu'); closeTime(); hideToast(); m.hidden = !m.hidden; $('#more').setAttribute('aria-expanded', String(!m.hidden)); });
// the menu of a phone holds what stands along the foot of a larger screen: each item presses that button
$('#menu').addEventListener('click', e => { const id = (e.target as HTMLElement).dataset.press; if (id) { closeMenu(); $('#' + id).click(); } });
$('#menu-rest').addEventListener('toggle', e => { const d = e.currentTarget as HTMLDetailsElement; if (d.open) d.scrollIntoView({ block: 'start', behavior: REDUCED() ? 'auto' : 'smooth' }); }); // on a low screen what it opened lay out of sight
$('#gl').addEventListener('pointerdown', () => { closeMenu(); closeTime(); if (PHONE()) setPanel(false); });
// Closing the menu or the picker brings the dock and the row of views back, perhaps right under the finger: the click that
// ends the press must not land on them.
let pressedOn: HTMLElement | null = null;
document.addEventListener('click', e => { const p = pressedOn, t = e.target as Node; pressedOn = null; if (e.detail && p && p !== t && !p.contains(t) && !t.contains(p)) { e.preventDefault(); e.stopPropagation(); } }, true);
/** A finger that comes down on the picture just beside a control was meant for the control: in the gap between the row of views
 *  and the dock, under or beside the dock, in the strip of the top bar, on the score's caption. Such a tap sent the visitor 10 to
 *  20 ft off and put out the view that was lit, with no way back (seen on a telephone, 24 Dec 2026). A drag there still turns the view. */
const besideControl = (e: PointerEvent) => {
  const box = (s: string) => { const el = $(s); return el.getClientRects().length ? el.getBoundingClientRect() : null; }, foot = box('#views') ?? box('#dock'), top = box('#top'), g = box('#gamebar');
  return (!!foot && e.clientY > foot.top - 12) || (!!top && e.clientY < top.bottom + 12) || (!!g && e.clientX > g.left - 8 && e.clientX < g.right + 8 && e.clientY > g.top - 8 && e.clientY < g.bottom + 8);
};
// a press anywhere outside an open menu closes it
document.addEventListener('pointerdown', e => {
  const t = e.target as HTMLElement;
  // the press that puts something away must not also send the camera somewhere (engine.ts reads this when the press ends)
  engine.tapToMove = !touring() && ['#menu', '#timebox', '#yearpick'].every(s => $(s).hidden) && !(PHONE() && panelOpen) && !(e.pointerType !== 'mouse' && t === $('#gl') && besideControl(e));
  pressedOn = engine.tapToMove || touring() ? null : t;
  if (!$('#menu').hidden && !t.closest('#menu, #more')) closeMenu();
  if (!$('#timebox').hidden && !t.closest('#timebox, #q-time')) closeTime();
}, true);
async function copyLink(tour:boolean) {
  closeMenu();
  if (!tour) { hashLive = true; writeHash(); }
  const link = new URL(location.href);
  link.searchParams.delete('fps'); link.searchParams.delete('q'); // the measuring settings stay with whoever set them
  if (tour) link.hash = 'tour';
  try {
    await navigator.clipboard.writeText(link.href);
    toast(tour ? 'Tour link copied' : 'View link copied', 2600);
  } catch {
    toast(`<input class="linkbox" aria-label="Copy link" readonly value="${esc(link.href)}">`, 9000);
    $<HTMLInputElement>('#toast input').select();
  }
}
$('#t-link').onclick = () => void copyLink(false);
$('#tour-link').onclick = () => void copyLink(true);
$('#t-help').addEventListener('click', () => { closeMenu(); openHelp(true); });
/** A photographic tint for the selected year: black-and-white plates, early colour, warm print film. */
function applyFilm() { const y = state.year, c = $('#gl').classList; c.remove('film-a', 'film-b', 'film-c', 'film-d'); if (state.film) c.add(y < 1936 ? 'film-a' : y < 1958 ? 'film-b' : y < 1996 ? 'film-c' : 'film-d'); }
$('#t-film').addEventListener('click', () => { state.film = !state.film; press($('#t-film'), state.film); applyFilm(); closeMenu(); });
$('#t-accuracy').addEventListener('click', () => { state.overlay = !state.overlay; engine.setOverlay(state.overlay); press($('#t-accuracy'), state.overlay); document.body.classList.toggle('acc', state.overlay); if (state.overlay) legend(); else { $('#hint').hidden = true; showCard(null); } closeMenu(); });
$('#t-reel').addEventListener('click', () => { engine.setHighlights(!engine.highlights); press($('#t-reel'), engine.highlights); closeMenu(); });
$('#t-game').addEventListener('click', () => { engine.animOn = !engine.animOn; press($('#t-game'), engine.animOn); if (!engine.animOn) engine.onGame(null, null); engine.requestRender(); closeMenu(); });
$('#t-pins').addEventListener('click', () => { state.pins = !state.pins; engine.setPins(state.pins); press($('#t-pins'), state.pins); closeMenu(); });
// ---- year picker: the big year opens a grid of every season ----
const shortcuts = [1914,1937,1970,1988,2016,2025];
const jumpButtons = shortcuts.map(y => '<button data-y="'+y+'">'+y+'</button>').join('');
$('#yearpick .jumps').innerHTML = jumpButtons;
// at the start of the walk: the same park gate in another year, a tap away
$('#dock').insertAdjacentHTML('afterbegin','<div class="jumps">'+jumpButtons+'</div>');
let pickingRight = false;
function jumpYear(y:number) {
  const right = pickingRight && state.compare !== null;
  openYearPick(false);
  if (right) { void setCompare(y); $('#comparebar [data-side=b]')?.focus({ preventScroll: true }); return; }
  clearMemory(); closeTime(); showCard(null);
  if (panelOpen) setPanel(false);
  if (walkingIn()) { // the walk goes on, in the year picked
    if (y !== state.year) setYear(y, 0); else if (resumeWalk) { resumeWalk = false; walkButton.click(); }
    walkButton.focus({ preventScroll: true });
    return;
  }
  if (!state.view && y < 1923 !== state.year < 1923) goView('aerial'); // the same spot in another year, but not across the move of the stand
  setYear(y,0);
  $('#year').focus({preventScroll:true});
}
for (const group of document.querySelectorAll<HTMLElement>('.jumps,#yp-grid')) {
  group.onclick = e => {
    const y = (e.target as HTMLElement).dataset.y;
    if (y) jumpYear(+y);
  };
}
document.querySelectorAll<HTMLElement>('.year-launch').forEach(b => b.onclick = () => {
  if (!$('#yearpick').hidden) { dismissYearPick(); return; }
  resumeWalk = false;
  if (walkingIn() && playing) { walkButton.click(); resumeWalk = true; }
  openYearPick(true);
});
function renderYearPick() {
  const selected = pickingRight ? state.compare : state.year;
  $('#yearpick .yp-heading strong').textContent = state.compare === null ? 'Jump to a year' : pickingRight ? 'Right side' : 'Left side';
  document.querySelectorAll<HTMLElement>('#yearpick .jumps button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.y! === selected)));
  let h = '';
  for (let d = Math.floor(FIRST_YEAR / 10) * 10; d <= LAST_YEAR; d += 10) {
    h += `<div class="yp-row"><b>${d}s</b>`;
    for (let y = d; y < d + 10; y++) h += y < FIRST_YEAR || y > LAST_YEAR ? '<i></i>' : `<button data-y="${y}" aria-pressed="${y === selected}" class="${y === selected ? 'on' : ''} ${BUILD_YEARS.has(y) ? 'yk' : ''}"${BUILD_YEARS.has(y) ? ` title="${esc(BUILD_YEARS.get(y)!)}"` : ''}>${y}</button>`;
    h += '</div>';
  }
  $('#yp-grid').innerHTML = h;
}
function openYearPick(open: boolean, right = false) {
  pickingRight = open && right;
  document.body.classList.toggle('choose-right',pickingRight);
  const p = $('#yearpick'); p.hidden = !open; document.body.classList.remove('tl-only');
  document.querySelectorAll('.year-launch').forEach(b => b.setAttribute('aria-expanded',String(open)));
  $('#year').setAttribute('aria-expanded', String(open));
  if (!open) return;
  closeMenu(); closeTime(); clearMemory(); if (panelOpen) setPanel(false); renderYearPick(); ($('#yp-in') as HTMLInputElement).value = '';
  if (!PHONE() && !walkingIn()) p.style.top = Math.round($('#year').getBoundingClientRect().bottom + 6) + 'px'; else p.style.top = '';
  requestAnimationFrame(() => { const on = p.querySelector('.yp-row button.on') as HTMLElement | null; on?.scrollIntoView({ block: 'center' }); if (!TOUCH && !PHONE() && !p.hidden) ($('#yp-in') as HTMLInputElement).focus(); });
}
/** Close the picker without choosing. A walk that it paused goes on. */
function dismissYearPick() {
  if ($('#yearpick').hidden) return;
  openYearPick(false);
  if (walkingIn() && resumeWalk) { resumeWalk = false; walkButton.click(); }
}
$('#year').addEventListener('click', () => { if ($('#yearpick').hidden) openYearPick(true); else dismissYearPick(); });
// one year back or on, beside the year: what the arrow keys do from the overview, for a mouse or a thumb
$('#year-prev').onclick = () => setYear(state.year - 1); $('#year-next').onclick = () => setYear(state.year + 1);
$('#yp-x').addEventListener('click', dismissYearPick);
$('#yearpick form').onsubmit = e => { e.preventDefault(); jumpYear($<HTMLInputElement>('#yp-in').valueAsNumber); };
$('#yp-in').addEventListener('input', e => { const v = +(e.target as HTMLInputElement).value; const b = $('#yp-grid').querySelector(`[data-y="${v}"]`) as HTMLElement | null; $('#yp-grid').querySelectorAll('.yp-row button.on').forEach(x => x.classList.remove('on')); if (b) { b.classList.add('on'); b.scrollIntoView({ block: 'nearest' }); } });
document.addEventListener('pointerdown', e => { const t = e.target as HTMLElement; if (!$('#yearpick').hidden && !t.closest('#yearpick, #timeline') && !t.closest('#year,.year-launch')) dismissYearPick(); });
/** The year of the history event before or after this one (Shift with an arrow). */
function eventStep(dir: 1 | -1): number {
  const ys = [...new Set(EVENTS.map(e => e.year))].sort((a, b) => a - b);
  return (dir > 0 ? ys.find(y => y > state.year) : ys.reverse().find(y => y < state.year)) ?? (dir > 0 ? LAST_YEAR : FIRST_YEAR);
}
window.addEventListener('keydown', e => {
  const tag = (e.target as HTMLElement).tagName;
  const slider = (e.target as HTMLInputElement).type === 'range'; // a slider keeps its own keys and leaves the rest; a text box keeps all but Escape
  if ((slider ? /^(Arrow|Home|End|Page)/.test(e.key) : tag === 'INPUT' && e.key !== 'Escape') || tag === 'SELECT' || tag === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
  // the one key that works on every screen, but not under a dialog; while the park celebrates it is the caption's own crowd button
  if (e.key.toLowerCase() === 'm' && !e.shiftKey && $('#help').hidden && $('#yearpick').hidden && !(touring() && chapterList.open)) { if (win.on) $('#win-sound').click(); else sound.toggle(); return; }
  if (touring()) {
    if (chapterList.open) return;
    if (e.key === 'Escape') endTour();
    if (e.key === 'ArrowRight') void tourStop(tourIndex+1);
    if (e.key === 'ArrowLeft') void tourStop(Math.max(0,tourIndex-1));
    if (e.code === 'Space' && tag !== 'BUTTON') { e.preventDefault(); pauseTour(!tourPaused); }
    return;
  }
  if (!$('#yearpick').hidden) {
    if (e.key === 'Escape') { dismissYearPick(); return; }
    if (e.target !== $('#timeline') || !e.key.startsWith('Arrow')) return; // the timeline under the picker still steps
  }
  const numbered = !e.shiftKey && /^[0-9]$/.test(e.key) ? VIEW_IDS.find(v => VIEW_KEY(v) === e.key && viewAt(v, standYear(v))) : undefined;
  if (walkingIn()) {
    if (e.key === 'Escape') finishWalk();
    else if (numbered) { finishWalk(false); goView(numbered); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault(); seekWalk(distance + (e.key === 'ArrowRight' ? 5 : -5));
    } else if (e.code === 'Space' && tag !== 'BUTTON') { e.preventDefault(); walkButton.click(); }
    return;
  }
  // Escape closes the topmost thing open, and last of all brings a standing camera back to the overview
  if (e.key === 'Escape') {
    // what lies over everything first (the dialogs), then the small things that open from the bar, then the celebration and the
    // card of changes, then the sheet, the view, the comparison. (Before, the celebration and "What changed" went first even from
    // behind a dialog or an open menu, and Escape in "What changed" also went back to the year it began in, which its own x does not.)
    if (!$('#help').hidden) openHelp(false); else if (!$('#erapic').hidden) $('#erapic').hidden = true; else if (!$('#lightbox').hidden) $('#lightbox').hidden = true;
    else if (!$('#yearpick').hidden) dismissYearPick(); else if (!$('#menu').hidden) closeMenu(); else if (!$('#timebox').hidden) closeTime(); else if (!$('#card').hidden) showCard(null);
    else if (win.on) win.stop(); else if (!$('#memory').hidden) $('#mem-x').click();
    else if (panelOpen) setPanel(false); else if (standing()) setWalk(false); else if (state.compare !== null) closeCompare(); else if (state.overlay) $('#t-accuracy').click();
    return;
  }
  const arrow = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
  if (arrow && !$('#lightbox').hidden) { $('#lightbox').querySelector<HTMLElement>(`[data-go="${arrow}"]:not([disabled])`)?.click(); e.preventDefault(); return; } // the earlier or later photograph
  if (!$('#help').hidden || !$('#lightbox').hidden || !$('#erapic').hidden) return;
  // standing somewhere, the up and down arrows walk (engine.ts), so left and right turn, as Q and E do: they used to change the
  // year under a visitor who was only steering. With Shift they still go to the history's next event, and from the overview the year.
  if (arrow && engine.walking && !e.shiftKey && !(e.target as HTMLElement).closest('#timeline, #panel')) { e.preventDefault(); return; }
  if (arrow) { setYear(e.shiftKey ? eventStep(arrow as 1 | -1) : state.year + arrow); e.preventDefault(); return; }
  const k = e.key.toLowerCase();
  if (k === '?' || (k === '/' && e.shiftKey)) openHelp(true);
  else if (k === 'h') { closeMenu(); closeTime(); setPanel(!panelOpen); }
  else if (k === 'c') toggleCompare();
  else if (k === 't') $('#q-time').click();
  else if (k === 'g' && !e.shiftKey) startWalk(true);
  else if (numbered) goView(numbered);
});

// ---- controls dialog ----------------------------------------------------------------------------
function openHelp(open: boolean) {
  const h = $('#help'); h.hidden = !open; if (!open) return;
  closeMenu(); closeTime(); hideToast();
  const row = (k: string, v: string) => `<dt>${k}</dt><dd>${v}</dd>`;
  const kb = (...ks: string[]) => ks.map(x => `<kbd>${x}</kbd>`).join('');
  $('#help-body').innerHTML = TOUCH
    ? `<section><h4>Moving around</h4><dl>${row('Drag', 'Turn around the park')}${row('Pinch', 'Zoom in and out')}${row('Two-finger drag', 'Slide across the map')}${row('Tap the model', 'Stand there and look around')}${row('The row of views', 'Fly straight to any of them')}${row('The ⋯ menu', 'The tour, the walk in, Compare, sound and light')}</dl></section>` +
      `<section><h4>Going through time</h4><dl>${row('Tap the year', 'Pick any season, or slide along the timeline')}${row('History', 'What changed, the season, photos')}</dl></section>`
    : `<section><h4>Moving around</h4><dl>${row('Drag', 'Turn around the park')}${row('Scroll', 'Zoom in and out')}${row('Right-drag', 'Slide across the map')}${row('Click the model', 'Stand there and look around')}${row(kb('W', 'A', 'S', 'D'), 'Walk, while standing')}${row(kb('Q') + ' ' + kb('E'), 'Turn, while standing')}${row(kb('Shift'), 'Run, with a walking key')}${row(kb('G'), 'Walk in, from the street to a seat')}${row(kb('1') + '–' + kb('0'), 'Viewpoints, also in the row at the foot')}${row('The W flag button', 'The Cubs win: flag, song and lights')}${row(kb('M'), 'Ballpark sound on or off')}${row(kb('←') + ' ' + kb('→'), 'Turn, while standing')}${row(kb('Space'), 'Pause the tour, or the walk in')}${row(kb('Esc'), 'Close what is open, then back to the overview')}</dl></section>` +
      `<section><h4>Going through time</h4><dl>${row(kb('←') + ' ' + kb('→'), 'Year before or after, from the overview; the arrows beside the year do it anywhere')}${row(kb('Shift') + ' ' + kb('←') + ' ' + kb('→'), 'Previous or next event in the history')}${row('Click the year', 'Pick any season')}${row(kb('H'), 'History, season, photos and sources')}${row(kb('C'), 'Compare two years side by side')}${row(kb('T'), 'Time of day and sky')}${row(kb('Shift') + ' ' + kb('F'), 'Frame rate and drawing quality')}${row(kb('?'), 'This list')}</dl></section>`;
  ($('#help .help-card') as HTMLElement).focus({ preventScroll: true });
}
$('#help').addEventListener('click', e => { const t = e.target as HTMLElement; if (t.id === 'help' || t.closest('.x')) openHelp(false); });

// ---- toasts: short hints over the bottom of the model ------------------------------------------
let toastTimer = 0;
function toast(html: string, ms = 5000) {
  const t = $('#toast'); clearTimeout(toastTimer);
  t.innerHTML = html; t.classList.remove('out'); t.hidden = false;
  if (ms) toastTimer = window.setTimeout(hideToast, ms);
}
function hideToast() { const t = $('#toast'); if (t.hidden) return; clearTimeout(toastTimer); t.classList.add('out'); toastTimer = window.setTimeout(() => { t.hidden = true; t.classList.remove('out'); }, 220); }
$('#toast').addEventListener('click', e => { if ((e.target as HTMLElement).tagName !== 'INPUT') hideToast(); });
document.querySelector('.tabs')!.addEventListener('click', e => { const t = (e.target as HTMLElement).dataset.tab; if (!t) return; state.tab = t; setPanel(true); renderPanel(); writeHash(); });
$('#panel-toggle').addEventListener('click', () => setPanel(false));
$('#panel-x').addEventListener('click', () => setPanel(false));
$('#q-info').addEventListener('click', () => { closeMenu(); closeTime(); setPanel(!panelOpen); });
/** Bring the event for the slider's year to the middle of the History list (once the panel is laid out). */
function scrollToNow() { requestAnimationFrame(() => { const n = document.querySelector('#panel-body .ev.now') as HTMLElement | null; if (n && n.offsetParent) n.scrollIntoView({ block: 'center' }); }); }
/** Bring the place of the year on screen to the top third of the Photos list. */
function scrollToPhotos() { requestAnimationFrame(() => { const n = $('#ph-now'), b = $('#panel-body'); if (n?.offsetParent) b.scrollTop += n.getBoundingClientRect().top - b.getBoundingClientRect().top - b.clientHeight * 0.3; }); }
/** The History / Season / Photos / Sources panel starts closed; the History button in the top bar opens it. */
let panelOpen = false, panelTimer = 0;
/** The panel slides in from the side (from the bottom on phones) and out again before it is hidden; the park slides over
 *  with it so it stays centred in the space left free. */
function setPanel(open: boolean) {
  if (open) { clearMemory(); openYearPick(false); }
  if (open !== panelOpen && !PHONE() && state.compare !== null) moveSplit(open ? engine.split * freeShare() : engine.split / freeShare());
  panelOpen = open; const p = $('#panel'); clearTimeout(panelTimer);
  if (open) { p.hidden = false; void p.offsetWidth; p.classList.add('open'); if (state.tab === 'history') scrollToNow(); else if (state.tab === 'photos') scrollToPhotos(); hideToast(); }
  else { p.classList.remove('open'); panelTimer = window.setTimeout(() => { if (!panelOpen) p.hidden = true; }, REDUCED() ? 0 : 320); }
  document.body.classList.toggle('panel-open', open); $('#q-info').classList.toggle('on', open); $('#q-info').setAttribute('aria-expanded', String(open));
  fit(!REDUCED()); placeGameBar(); writeHash(); holdBack();
}
$('#top').addEventListener('transitionend', e => { if (e.target === $('#top')) placeGameBar(); });

// ---- time of day ------------------------------------------------------------------------------
const clock = (m: number) => { const h = Math.floor(m / 60) % 24, mm = String(Math.round(m % 60)).padStart(2, '0'); return `${(h + 11) % 12 + 1}:${mm} ${h < 12 ? 'am' : 'pm'}`; };
function renderTime() {
  const m = engine.time, y = modelYear(state.year), dark = engine.darkness();
  $('#tb-clock').textContent = clock(m); $('#q-time-label').textContent = clock(m);
  $('#q-time').classList.toggle('night', dark > 0.5);
  ($('#tb-range') as HTMLInputElement).value = String(m);
  const g = featured(y), lights = dark < 0.2 ? '' : y < 1988 ? 'No lights: Wrigley had no lights until 8/8/88' : 'Lights on (installed 1988)';
  $('#tb-note').textContent = lights || (g ? `Sun of ${fmtDate(g.date)}${ownClock ? '' : `, ${g.dn === 'N' ? 'night' : 'day'} game`}` : '');
  const sky = skyNow(), wx = g && !ownSky ? [g.sky ?? (g.precip ? '' : 'sky not recorded'), g.precip, g.temp ? `${g.temp}\u00b0F` : ''].filter(Boolean).join(', ') : '';
  $('#tb-sky-note').textContent = g && !ownSky ? `At the game: ${wx}` : '';
  document.querySelectorAll<HTMLElement>('#timebox [data-w]').forEach(b => press(b, b.dataset.w === (ownSky ? sky : 'game')));
  document.querySelectorAll<HTMLElement>('#timebox [data-t]').forEach(b => press(b, b.dataset.t === (ownClock ? String(m) : 'game')));
}
function setSkyBy(w: Sky) { ownSky = true; engine.setSky(w); renderTime(); hashSoon(); }
// the W: the park after a win (ui/win.ts); it leaves the hour as it found it
let before: { id: string; year: number; pos: THREE.Vector3; look: THREE.Vector3; stand: boolean } | null = null, circled = new THREE.Vector3();
const win = setupWin({ engine, year: () => engine.yearA, goYear: y => setYear(y), reduced: REDUCED, clock: renderTime, fit: () => fit(true),
  rest: was => (ownClock ? was : gameClock(engine.yearA)), clear: () => { closeMenu(); closeTime(); showCard(null); if (state.compare !== null) closeCompare(); },
  tour: () => { before = { id: state.view, year: standYear(), ...engine.viewpoint() }; engine.circle(REDUCED()); setView(''); circled = engine.viewpoint().pos.clone(); }, // where it is going: standing still, the camera has not moved yet
  moved: () => { circled = engine.viewpoint().pos.clone(); },
  // a seat among the fans while they celebrate (the ticket's own behind the plate, then the bleachers and the upper deck); the show again from it; whether the show still has the camera
  sit: n => { const ids = ['seat', 'bleachers', 'upper'].filter(id => viewAt(id, standYear(id))); if (!ids.length) return false; const id = ids[n % ids.length]; goView(id); if (engine.camera.aspect < 1 && id !== 'upper') engine.lookDown(0.2); return true; }, // on a tall screen half the picture was sky, and the fans were under the bar
  show: () => { engine.circle(REDUCED()); setView(''); circled = engine.viewpoint().pos.clone(); },
  ours: () => !state.view && (engine.circling || (REDUCED() && engine.camera.position.distanceTo(circled) < 1)),
  // back to where they were, unless they have since gone somewhere else of their own accord
  back: () => {
    const b = before; before = null; if (!b || state.view || !(engine.circling || (REDUCED() && engine.camera.position.distanceTo(circled) < 1))) return;
    if (b.id && b.year !== standYear(b.id)) goView(b.id); else { engine.flyTo(b.pos, b.look, REDUCED(), b.stand); if (b.id) setView(b.id); }
  } });
// the ballpark sound and its switch, on every screen that has a row at the top (ui/sound.ts); it listens to the game on the field
const sound = setupSound({ engine, year: () => engine.yearA, share: y => { const g = featured(y); return (g && crowdShare(y, g.att)) ?? 0.7; }, toast });
(window as any).sound = sound; (window as any).win = win; // for the checks
{ const caption = engine.onGame; engine.onGame = (f, g) => { caption(f, g); sound.game(engine.animOn ? f : null); }; }
function setTime(m: number) { ownClock = true; engine.setTime(m); renderTime(); hashSoon(); }
const closeTime = () => { $('#timebox').hidden = true; $('#q-time').classList.remove('on'); $('#q-time').setAttribute('aria-expanded', 'false'); };
$('#q-time').addEventListener('click', () => { const b = $('#timebox'); closeMenu(); b.hidden = !b.hidden; $('#q-time').classList.toggle('on', !b.hidden); $('#q-time').setAttribute('aria-expanded', String(!b.hidden)); if (!b.hidden && !TOUCH) $('#tb-range').focus({ preventScroll: true }); }); // its slider was 27 presses of Tab away
$('#tb-range').addEventListener('input', e => setTime(+(e.target as HTMLInputElement).value));
$('#timebox').addEventListener('click', e => {
  const w = (e.target as HTMLElement).dataset.w;
  if (w) { if (w === 'game') { ownSky = false; engine.setSky(gameSky(modelYear(state.year))); renderTime(); hashSoon(); } else setSkyBy(w as Sky); return; }
  const t = (e.target as HTMLElement).dataset.t; if (!t) return;
  if (t === 'game') { ownClock = false; engine.setTime(gameClock(modelYear(state.year))); renderTime(); hashSoon(); } else setTime(+t);
});
$('#panel-body').addEventListener('click', e => {
  if ((e.target as HTMLElement).dataset.retry) { const y = state.year; void season(y).then(() => { if (state.year === y) renderPanel(); }); return; }
  const ev = (e.target as HTMLElement).closest('.ev') as HTMLElement | null;
  if (ev && !ev.dataset.kitjump) { const y = +ev.dataset.year!; setYear(y); if (PHONE()) setPanel(false); if (EVENT_VIEW[y] && y >= MODEL_FROM) goView(EVENT_VIEW[y]); }
  const kj = (e.target as HTMLElement).closest('[data-kitjump]') as HTMLElement | null;
  if (kj) { setYear(+kj.dataset.year!); requestAnimationFrame(() => document.getElementById('uniforms')?.scrollIntoView({ block: 'start' })); return; }
  const ph = (e.target as HTMLElement).closest('.ph') as HTMLElement | null; if (ph) openPhoto(ph.dataset.photo!);
});
engine.canStep = e => !['#help', '#lightbox', '#erapic', '#yearpick'].some(s => !$(s).hidden) && !(e.target as HTMLElement).closest('#panel');
engine.onPick = p => { if (!touring()) showCard(p); };

// One continuous walk from the street to a seat, in whatever year is on screen. The progress control can also be used as
// a manual scrubber, including for visitors who prefer still views.
const walkButton = $('#walk-toggle'), progress = $<HTMLInputElement>('#walk-progress');
let way: Walk = walkFor(modelYear(state.year)); // the route of the year on screen: 1914-22, 1927-59 and the rest differ
let distance = 0, playing = false, chapter = -1, stride = 0, resumeWalk = false;
const walkingIn = () => document.body.classList.contains('arriving');
/** What the visitor passes, true of the year being walked. Dates are those of the history list and of features.ts. */
function walkText(stage: number, y: number): [string, string] {
  const early = y < 1923;
  switch (stage) {
    case 0: return [y < MARQUEE ? 'Main entrance (Clark & Addison)' : 'Marquee (Clark & Addison)',
      y === 1914 ? 'Charles Weeghman’s new park went up in about two months and opened on April 23, 1914.'
      : y === 1915 ? 'The Chicago Whales won the Federal League title this year. The league folded that winter.'
      : y < 1920 ? 'The Cubs moved here from the West Side Grounds in April 1916.'
      : early ? 'William Wrigley Jr. now controls the club, and Weeghman Park has become Cubs Park.'
      : y < 1934 ? 'No marquee yet. The first sign over this entrance goes up in 1934.'
      : y < 1938 ? 'The marquee went up in 1934, in light green.'
      : y < 1960 ? 'The marquee started out green in 1934. By about 1938 it was dark blue.'
      : y < 2025 ? 'The marquee dates from 1934. It has been red since 1960, by most accounts.'
      : 'The first marquee went up here in 1934, in light green.'];
    case 1: return early
      ? ['Under the grandstand', 'The first grandstand is a steel frame with seats on top. A 1914 photograph shows a low wall with a row of openings closing its street side on Addison.']
      : ['Main concourse', 'For the 1923 season the old grandstand was cut into pieces and rolled apart to make room.'];
    case 2: return ['Up the steps', early ? 'An April 1914 photograph shows stair openings like this one on the third-base side.'
      : 'These steps lead to the aisle between the box seats and the grandstand.'];
    case 3: return [early ? 'The box seats' : 'Lower grandstand', early
      ? 'Home plate is about 40 feet east of today’s spot. It moves in the 1923 rebuild.'
      : 'Home plate moved about 40 feet west in the 1923 rebuild.'];
    default: return ['Behind home plate',
      y === 1914 ? 'Two old seminary buildings still stand just beyond the left-field fence.'
      : early ? 'Wooden bleachers have filled left field since 1915, where the seminary stood.'
      : y < 1927 ? 'Steel bleachers went up in left and right field in 1923.'
      : y < 1937 ? 'The upper deck reached around the third-base side in 1927 and the first-base side in 1928.'
      : y < 1988 || y === 2025 ? 'The hand-operated scoreboard and the first ivy arrived in 1937.'
      : y < 2015 ? 'Six light banks went up on the roof in 1988. The scoreboard and the ivy date from 1937.'
      : 'The video boards arrived in 2015. The hand-operated scoreboard has been here since 1937.'];
  }
}
/** The ticket for the featured game, for the seat the walk ends in: it comes up in the visitor's hand on the way to the gate, and goes down
 *  before they pass under the stand. `peek`: they have asked to see it. */
let peek = false, stubYear = 0;
function readyTicket() {
  const y = engine.viewYear, g = featured(y), fare = fareFor(y), button = $('#walk-ticket');
  button.textContent = fareWords(y); button.title = fareNote(y) || 'Look at your ticket'; $<HTMLButtonElement>('#walk-ticket').disabled = !fare || !g;
  if (!fare || !g || stubYear === y) return; stubYear = y;
  const at = y < 1923 ? fromEarly(V(...seatEarly)) : V(...seatOf(y)), lg = logoFor(y), logo = lg && fare.look !== 'stub' && fare.look !== 'plain' ? new Image() : null;
  const make = () => { if (stubYear !== y) return; engine.ticket.set({ fare, year: y, date: g.date, dow: g.dow, start: firstPitch(g), visitor: boardClub(g.vis, y), game: seasons.get(y)!.games.indexOf(g) + 1, num: spotAt(at, 'lowerDeck', y)?.num ?? '', logo: logo?.naturalWidth ? logo : null, park: parkName(y) }); engine.requestRender(); };
  if (logo && lg) { logo.onload = logo.onerror = make; logo.src = BASE + lg.file; } else make();
}
/** Feet from the start between which the ticket is up. */
const ticketFrom = 7, ticketTo = () => way.gate - 14;
function syncTicket() {
  const up = stubYear === engine.viewYear && !!fareFor(engine.viewYear) && (peek || (distance > ticketFrom && distance < ticketTo()));
  if (stubYear) engine.ticket.up = up; document.body.classList.toggle('ticket-up', up); $('#walk-ticket').setAttribute('aria-pressed', String(peek));
}
$('#walk-ticket').onclick = () => { peek = !peek; if (peek) readyTicket(); syncTicket(); engine.requestRender(); };
function syncWalk(fresh = false) {
  const left = way.length - distance;
  const next = left < 0.01 ? 4 : left < way.top - 3 ? 3 : left < way.foot + 2.5 ? 2 : distance > way.gate + 4 ? 1 : 0;
  const gate = !playing && distance === 0, changed = fresh || chapter !== next || gate !== document.body.classList.contains('at-gate');
  if (changed) {
    chapter = next;
    const [title, note] = gate ? [parkName(state.year), ''] : walkText(chapter, state.year); // before setting off, the park's name is enough
    $('#walk-title').innerHTML = esc(title).replace(/\(.*\)$/, '<span>$&</span>'); $('#walk-note').textContent = note;
    const g = featured(state.year); // the game on the field, from Retrosheet
    readyTicket();
    $('#walk-game').textContent = g ? `${fmtDate(g.date)}, ${state.year} · ${teamName(g.vis)} at ${teamName(g.home)}` : '';
  }
  if (playing && peek && distance > ticketTo()) peek = false;
  syncTicket();
  progress.value = String(distance);
  progress.style.setProperty("--progress", (distance / way.length * 100) + "%");
  if (!changed && playing && walkButton.textContent === 'Pause') return;
  progress.setAttribute('aria-valuetext', $('#walk-title').textContent! + ', ' + Math.round(distance / way.length * 100) + '%');
  walkButton.textContent = playing ? 'Pause' : chapter === 4 ? 'Explore from here' :
    distance === 0 ? `Walk into ${state.year}` : REDUCED() ? 'Next stop' : 'Resume walk';
  $('#walk-skip').hidden = !playing && distance === 0;
  $('#walk-skip').textContent = chapter === 4 ? 'Start over' : 'Skip to seat';
  $('#walk-tour').hidden = playing || distance !== 0;
  document.body.classList.toggle('in-motion', playing); document.body.classList.toggle('at-gate', gate); document.body.classList.toggle('at-seat', !playing && chapter === 4);
}
/** Feet per second at a distance from the seat: a brisk walk in, slower on the stairs, along the aisle and sitting down. */
function paceAt(left: number) {
  const k: [number, number][] = [[0, 1.5], [3, 2.6], [9, 4.3], [way.top, 5.2], [way.foot, 6], [way.foot + 16, 9.2]];
  const past = way.length - left; if (past > ticketFrom && past < ticketTo() && fareFor(engine.viewYear)) return 6.2; // slower while reading the ticket
  for (let i = 1; i < k.length; i++) if (left < k[i][0]) return THREE.MathUtils.mapLinear(left, k[i - 1][0], k[i][0], k[i - 1][1], k[i][1]);
  return k[k.length - 1][1];
}
function walkClock(seconds: number) {
  if (playing && !document.hidden && seconds > 0) {
    stride += (paceAt(way.length - distance) - stride) * (1 - Math.exp(-4 * seconds)); // no jolt on setting off or slowing
    distance = Math.min(way.length, distance + stride * seconds);
    if (distance === way.length) playing = false;
    syncWalk();
  }
  return distance / way.length;
}
function setPlaying(on: boolean) { playing = on; stride = 0; }
function seekWalk(feet: number) {
  distance = THREE.MathUtils.clamp(feet, 0, way.length);
  setPlaying(false);
  engine.guideWalk(walkClock);
  syncWalk();
}
/** The year on screen has changed during the walk: go on from the same place on that year's route. */
function retrace(year: number) {
  const from = way, to = walkFor(year), marks = (w: Walk) => [0, w.gate, w.length - w.foot, w.length - w.top, w.length];
  const a = marks(from), b = marks(to), i = Math.max(1, a.findIndex(d => distance <= d + 1e-6));
  distance = from === to ? distance : THREE.MathUtils.clamp(THREE.MathUtils.mapLinear(distance, a[i - 1], a[i], b[i - 1], b[i]), 0, to.length);
  way = to; progress.max = String(way.length);
  if (resumeWalk && chapter !== 4 && !REDUCED()) setPlaying(true);
  resumeWalk = false;
  engine.guideWalk(walkClock, true);
  syncWalk(true);
}
/** Go to the street corner in the year being shown. `go` sets off at once, for a visitor who has asked to walk in. */
function startWalk(go = false) { win.stop();
  closeMenu(); closeTime(); clearMemory(); hideToast(); showCard(null);
  if (panelOpen) setPanel(false);
  if (state.compare !== null) void setCompare(null);
  document.body.classList.add('arriving');
  $('#walk').hidden = false;
  engine.setPins(false);
  if (state.overlay) engine.setOverlay(false);
  way = walkFor(engine.viewYear || modelYear(state.year));
  progress.max = String(way.length); resumeWalk = false;
  fit(); seekWalk(0); syncWalk(true); markView('');
  if (go && !REDUCED()) { setPlaying(true); syncWalk(); }
  if (go) walkButton.focus({ preventScroll: true });
  writeHash();
}
/** Leave the walk. With `keep` the camera stays where the walk stopped; without, the caller is about to move it. */
/** Said once in a browser, the first time the visitor is free to move. */
function firstLook() { if (touring()) return;
  try { if (localStorage.getItem('wrigley-looked')) return; localStorage.setItem('wrigley-looked', '1'); } catch { return; }
  toast(TOUCH ? 'Drag to look · tap a spot to stand there' : 'Drag to look around · click a spot to stand there · Esc for the overview', 8000);
}
function finishWalk(keep = true) {
  setPlaying(false);
  peek = false; document.body.classList.remove('ticket-up');
  engine.guideWalk(null);
  document.body.classList.remove('arriving', 'in-motion');
  $('#walk').hidden = true;
  engine.setPins(state.pins);
  if (state.overlay) engine.setOverlay(true);
  fit(); placeGameBar(); firstLook();
  if (!keep) return;
  const view = chapter === 4 ? 'seat' : distance === 0 ? 'marquee' : '';
  station = viewAt(view, engine.viewYear)?.key ?? '';
  setView(view);
  focusOn('#walk-in');
}
walkButton.onclick = () => {
  if (chapter === 4) return finishWalk();
  if (REDUCED()) {
    seekWalk([way.gate + 18, way.length - way.foot + 7, way.length - way.top + 10, way.length].find(d => d > distance + 0.1) ?? way.length);
  } else {
    setPlaying(!playing);
    if (playing) engine.guideWalk(walkClock, true);
    syncWalk();
  }
};
progress.oninput = () => seekWalk(progress.valueAsNumber);
$('#walk-skip').onclick = () => { seekWalk(chapter === 4 ? 0 : way.length); if ($('#walk-skip').hidden) walkButton.focus({ preventScroll: true }); };
$('#walk-exit').onclick = () => finishWalk();
$('#walk-in').onclick = () => startWalk(true);


// What changed here: every dated change that shows from the spot the visitor stands at, one button a year, with the year before each
// to compare. The row of views stays in reach, and the list goes with the view.
const CHANGES: Record<string, number[]> = {
  aerial: [1914, 1923, 1927, 1937, 1988, 2006, 2015, 2017, 2018], wrigleyville: [1914, 1923, 1927, 1937, 1988, 2006, 2015, 2017, 2018],
  seat: [1914, 1923, 1937, 1944, 1952, 1970, 2006, 2015], plate: [1914, 1923, 1937, 1944, 1952, 1970, 2006, 2015], upper: [1927, 1937, 1944, 1952, 1970, 2006, 2015],
  infield: [1914, 1923, 1927, 1988, 1989], bleachers: [1937, 1952, 1988, 1989], marquee: [1914, 1934, 1960],
  wavelandSt: [1914, 1923, 1937, 2006, 2015], sheffieldSt: [1914, 1923, 1937, 2006, 2015], waveland: [1937, 1944, 1970, 1988, 2006, 2015],
};
/** The visitor's own spot, inside the park or out, has no list made for it: the changes anyone would see. */
const ANYWHERE = [1914, 1923, 1927, 1937, 1988, 2006, 2015];
let memory: { origin: number; year: number } | null = null;
const changesHere = () => (state.view === 'concourse' ? [] : CHANGES[state.view] ?? ANYWHERE).filter(y => !state.view || viewAt(state.view, y));
const changeText = (y: number) => EVENTS.find(e => e.year === y && e.kind === 'build')!;
/** The change the year on screen comes after: the last one up to it, or the first of all. The year before a change belongs to that change while it is being compared. */
function changeNow(list: number[]) { const y = state.year; if (memory && list.includes(memory.year) && (y === memory.year || y === memory.year - 1)) return memory.year; return [...list].reverse().find(c => c <= y) ?? list[0]; }
function updateDock() {
  const list = changesHere(), chip = $('#rewind'); chip.hidden = $('#menu [data-press=rewind]').hidden = !list.length; rowEnds();
  if (!memory) return; if (!list.length) { clearMemory(); return; }
  const now = changeNow(list), i = list.indexOf(now), e = changeText(now), before = state.year === now - 1, first = now === FIRST_YEAR; memory.year = now;
  $('#mem-year').textContent = String(now); $('#memory h2').textContent = e.title; $('#memory p').textContent = e.text;
  ($('#mem-prev') as HTMLButtonElement).disabled = i === 0; ($('#mem-next') as HTMLButtonElement).disabled = i === list.length - 1;
  const years = list.map(y => `<button data-change="${y}" title="${esc(changeText(y).title)}" aria-pressed="${y === now}">${y}</button>`).join(''), row = $('#mem-years');
  if (row.dataset.list !== list.join()) { row.dataset.list = list.join(); row.innerHTML = years; } else row.querySelectorAll<HTMLElement>('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.change! === now)));
  const on = row.querySelector<HTMLElement>('[aria-pressed=true]'); if (on) row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2 });
  $('#alternate').hidden = first; $('#alternate').textContent = state.year === now ? `Before: ${now - 1}` : `${before ? 'After' : 'Go to'}: ${now}`;
  const back = $('#return-year'); back.hidden = memory.origin === state.year; back.textContent = `Back to ${memory.origin}`;
  document.body.style.setProperty('--mem-h', `${$('#memory').offsetHeight}px`);
}
function clearMemory() { if (!memory) return; memory = null; $('#memory').hidden = true; $('#rewind').setAttribute('aria-expanded', 'false'); centreView(false); rowEnds(); }
/** Put the list away and go back to the year it was opened in. */
function leaveMemory() { if (!memory) return; const origin = memory.origin; clearMemory(); if (state.year !== origin) setYear(origin, 0); focusOn('#rewind'); }
$('#rewind').onclick = () => {
  if (memory) { clearMemory(); focusOn('#rewind'); return; }
  showCard(null); memory = { origin: state.year, year: 0 }; $('#memory').hidden = false; $('#rewind').setAttribute('aria-expanded', 'true'); updateDock();
  $('#mem-years [aria-pressed=true]').focus({ preventScroll: true });
};
const goChange = (y: number) => { if (!memory) return; memory.year = y; if (state.year === y) updateDock(); else setYear(y, 0); };
$('#mem-years').onclick = e => { const y = (e.target as HTMLElement).dataset.change; if (y) goChange(+y); };
for (const [id, d] of [['#mem-prev', -1], ['#mem-next', 1]] as const) $(id).onclick = () => { const list = changesHere(), y = list[list.indexOf(changeNow(list)) + d]; if (y) goChange(y); };
$('#alternate').onclick = () => { if (memory) { const y = memory.year; setYear(state.year === y ? y - 1 : y, 0); } };
$('#return-year').onclick = leaveMemory;
$('#mem-x').onclick = () => { clearMemory(); focusOn('#rewind'); };
new ResizeObserver(() => { if (memory) document.body.style.setProperty('--mem-h', `${$('#memory').offsetHeight}px`); }).observe($('#memory'));

// The tour: one button, and everything on the site goes by in about two minutes, a line of words to each stop. It drives the
// same camera, clock and split renderer as the explorer, so at any stop the visitor can stay and look round. (There were three
// guides, a walk, a "Ballpark tour" and a "Demo"; the owner asked for one: "Make it simple for people to get the full tour of
// everything on the site. Simply", 24 Dec 2026. The walk in is still there for its own sake.)
// The route excerpts are in feet along the walk; those inside are counted back from the seat. Let a loading stop finish before timing it.
type Chapter = { photo:string; view:string; title:string; note:string; seconds:number; year?:number;
  walk?:[number,number]; settle?:number; pan?:number; compare?:boolean; night?:boolean; win?:boolean; last?:boolean };
const walk25 = walkFor(LAST_YEAR);
const chapters: Chapter[] = [
  {photo:'marquee-snapshot-1939',view:'marquee',title:'Meet at the marquee',note:'Start at Clark and Addison. Drag at any time to look around.',seconds:6,walk:[0,27]},
  {photo:'aerial-postcard-tichnor',view:'concourse',title:'Under the grandstand',note:'Cross the concourse and follow the light up the stairs.',seconds:7,walk:[walk25.length-walk25.foot-44.5,walk25.length-walk25.foot-2.5]},
  {photo:'cubs-park-crowd-panorama-1929',view:'seat',title:'Behind home plate',note:'The field opens up just past the last step. Settle in and watch the next pitch.',seconds:16,walk:[walk25.length-walk25.foot-2.5,walk25.length],settle:5},
  {photo:'home-plate-action-1930',view:'plate',title:'On the field',note:'This is a real game from the season, play by play, with the real lineups on the boards.',seconds:8,pan:10},
  {photo:'grandstand-from-right-1997',view:'bleachers',title:'In the bleachers',note:'Sit above the ivy in the outfield and look back at home plate.',seconds:7,pan:-16},
  {photo:'bleacher-gate-2007',view:'wavelandSt',title:'Beyond the ivy',note:'On Waveland Avenue, even a spot on the sidewalk comes with a chance to catch a home run.',seconds:6,pan:14},
  {photo:'left-field-rooftops-1978',view:'waveland',title:'A rooftop seat',note:'Look back over the left-field bleachers from across Waveland Avenue.',seconds:6,pan:-12},
  {photo:'federal-league-park-panorama-1914',view:'aerial',title:'Where it began',note:'In 1914 this was Weeghman Park: one deck of seats, no ivy, no marquee.',seconds:8,year:1914},
  {photo:'aerial-linen-postcard-1950',view:'marquee',title:'Before it was red',note:'The marquee went up in 1934. It was green at first.',seconds:7,year:1937},
  {photo:'cubs-reds-1970',view:'upper',title:'1970 meets 2025',note:'Compare any two years. Drag the divider to see the outfield change.',seconds:9,compare:true},
  {photo:'night-from-rooftop-2004',view:'upper',title:'Under the lights',note:'Wrigley’s first night game began on August 8, 1988. Rain stopped it in the fourth inning.',seconds:11,night:true},
  {photo:'marquee-cubs-win-2024',view:'aerial',title:'Cubs win!',note:'The crowd sings, the W flags go up and the lights flash. Press W any time to see it again.',seconds:14,win:true},
  {photo:'aerial-clark-addison-2022',view:'aerial',title:'Now it’s yours',note:'Pick any year from 1914 to 2025, a view, or any spot in the park to stand on. History has the photos, the games and the stories.',seconds:7,last:true},
];
const touring = () => !$('#tour').hidden;
let tourIndex = 0, tourPaused = false, elapsed = 0, tourFrame = 0, tourToken = 0;
let savedClock = 0, savedSplit = .5, savedYear = LAST_YEAR, savedView = 'aerial', tourBusy = false;
// Hand off the individual control until the next chapter, never the playback clock.
let manualSplit = false, manualLight = false;
const stops = $('#tour-stops');
const chapterList = $<HTMLDialogElement>('#chapter-list');
const sunsetTime = $<HTMLInputElement>('#sunset-time');
let resumeAfterMenu = false;
$('#tour-chapters').onclick = () => {
  if (tourBusy) return;
  resumeAfterMenu = !tourPaused;
  pauseTour(true);
  closeChapterPhoto();
  chapterList.showModal();
  chapterList.querySelector<HTMLElement>('[aria-current=true]')?.focus();
};
$('#chapter-close').addEventListener('click', () => chapterList.close());
chapterList.onclose = () => {
  if (resumeAfterMenu && touring()) pauseTour(false);
  resumeAfterMenu = false;
};
chapterList.onclick = e => {
  if (e.target === chapterList) chapterList.close();
};
// Short captions for the tour. The Photos tab retains full catalog notes, which the photographs not named here show.
const captions: Record<string,string> = {
  'marquee-snapshot-1939': 'The marquee advertises two September dates against Cincinnati. The family album places this snapshot around 1939.',
  'aerial-postcard-tichnor': 'Trace the grandstand from the corner of Clark and Addison. The new center-field scoreboard dates this view to 1937 or later.',
  'home-plate-action-1930': 'On April 22, Frankie Frisch takes off from the batter’s box as Cubs catcher Gabby Hartnett watches.',
  'cubs-reds-1970': 'A view from under the upper deck in May, the month crews added the basket along the outfield wall.',
  'bleacher-gate-2007': 'At Waveland and Sheffield, the expanded bleachers rise above the corner entrance.',
  'left-field-rooftops-1978': 'Look beyond the left-field bleachers. These Waveland Avenue houses predate the rooftop clubs.',
  'night-from-rooftop-2004': 'From across the street on May 24, the banks of lights outline the grandstand roof.',
  'federal-league-park-panorama-1914': 'Only one deck of seats surrounded home plate in the park’s first season. Look for the original scoreboard on the left-field wall.',
};
const archiveBack = $('#archive-back');
const chapterPhoto = $('#chapter-photo');
function closeChapterPhoto() {
  archiveBack.hidden = chapterPhoto.hidden = true;
  $('#chapter-heading').textContent = 'The tour';
}
function browsePhoto(p:Photo, from:HTMLButtonElement) {
  $('#chapter-heading').textContent = (p.yearApprox ? 'Circa ' : '') + p.year;
  chapterPhoto.innerHTML = `
    <a href="${esc(p.file)}" target="_blank" rel="noopener" aria-label="Open full resolution image">
      <img src="${esc(p.file)}" alt="${esc(p.title)}">
    </a>
    <h3>${esc(p.title)}</h3><p>${esc(captions[p.id] ?? p.description)}</p>
    <p class="photo-credit">${esc(p.credit)} · ${p.licenseUrl
      ? `<a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener">${esc(p.license)}</a>`
      : esc(p.license)} · <a href="${esc(p.sourceUrl)}" target="_blank" rel="noopener">Source</a></p>
    `;
  archiveBack.hidden = chapterPhoto.hidden = false;
  chapterList.scrollTop = 0;
  archiveBack.onclick = () => { closeChapterPhoto(); from.focus(); };
  archiveBack.focus({preventScroll:true});
}
chapterList.oncancel = e => {
  if (!chapterPhoto.hidden) { e.preventDefault(); archiveBack.click(); }
};
function setSunset(minutes:number) {
  const m = Math.round(minutes);
  if (engine.time !== m) engine.setTime(m);
  sunsetTime.value = String(m);
  const label = clock(m);
  sunsetTime.setAttribute('aria-valuetext',label);
  $('#sunset output').textContent = label;
}
sunsetTime.onpointerdown = () => { manualLight = true; };
sunsetTime.oninput = () => {
  manualLight = true;
  setSunset(sunsetTime.valueAsNumber);
};
chapters.forEach((chapter,i) => {
  const button = document.createElement('button');
  button.title = chapter.title;
  button.setAttribute('aria-label',chapter.title);
  button.onclick = () => void tourStop(i);
  stops.append(button);
  const item = document.createElement('button');
  item.innerHTML = `<span>${i+1}</span><strong>${esc(chapter.title)}</strong><small>${chapter.seconds}s</small>`;
  item.onclick = () => {
    resumeAfterMenu = false;
    chapterList.close();
    pauseTour(REDUCED());
    void tourStop(i);
  };
  const row = document.createElement('div');
  item.className = 'chapter-play';
  row.append(item);
  const p = photos.find(photo => photo.id === chapter.photo);
  if (p) {
    const card = document.createElement('button');
    card.className = 'chapter-thumb';
    card.setAttribute('aria-label',`Open the old photograph, ${p.year}, ${p.title}`);
    card.title = p.title;
    card.innerHTML = `<img loading="lazy" src="${esc(p.thumb)}" alt=""><b>${p.year}</b>`;
    card.onclick = () => browsePhoto(p,card);
    row.append(card);
  }
  chapterList.querySelector('nav')!.append(row);
});
function pauseTour(pause:boolean) {
  tourPaused = pause; $('#tour').classList.toggle('paused', pause);
  if (pause) $('#tour').classList.remove('clear-field');
  $('#tour-pause').textContent = pause ? 'Play' : 'Pause';
}
function startTour() { win.stop();
  $('#tour').hidden = false; // before the walk ends, so that its first hint waits until the tour is over
  if (walkingIn()) finishWalk();
  openYearPick(false); closeTime(); closeMenu(); clearMemory(); showCard(null); hideToast();
  if (panelOpen) setPanel(false);
  savedClock = engine.time; savedSplit = engine.split; savedYear = state.year; savedView = state.view || 'aerial';
  tourIndex = 0;
  clearTimeout(modelTimer); pendingModel = null;
  engine.tapToMove = false;
  document.body.classList.add('showcase');
  engine.setOverlay(false); engine.setPins(false);
  $('#gl').classList.remove('film-a','film-b','film-c','film-d');
  pauseTour(REDUCED());
  fit();
  $('#tour-pause').focus({preventScroll:true}); // not on Exit: Space presses the button that has the focus, and ended the tour
  void tourStop(0);
}
async function tourStop(index:number) {
  if (!touring() || tourBusy) return;
  if (index >= chapters.length) return endTour(true);
  const chapter = chapters[index], year = chapter.compare ? 1970 : chapter.year ?? LAST_YEAR;
  const token = ++tourToken;
  cancelAnimationFrame(tourFrame);
  tourBusy = true;
  $('#tour').setAttribute('aria-busy','true');
  await Promise.all([season(year),season(LAST_YEAR)]);
  if (token !== tourToken) return;
  // A cut on the stairs breaks the field reveal. Continue the same camera
  // and head orientation only when the prior clip actually reached its end.
  const joined = chapter.walk && chapters[tourIndex].walk?.[1] === chapter.walk[0]
    && elapsed >= chapters[tourIndex].seconds && !REDUCED();
  const enter = () => {
    if (token !== tourToken) return;
    tourIndex = index; elapsed = 0;
    manualSplit = manualLight = false;
    $('#tour').classList.remove('clear-field');
    if (!joined) engine.guideWalk(null);
    engine.celebrate(false);
    state.year = year; if (!ownSky) engine.setSky(gameSky(year));
    state.compare = chapter.compare ? LAST_YEAR : null;
    engine.setCompare(null);
    if (engine.viewYear !== year) engine.setYear(year);
    if (chapter.compare) engine.setCompare(LAST_YEAR);
    $('#sunset').hidden = !chapter.night;
    if (chapter.night) {
      const dusk = Math.round(sunsetMinute());
      sunsetTime.min = String(dusk-68);
      sunsetTime.max = String(dusk+60);
      setSunset(REDUCED() ? +sunsetTime.max : +sunsetTime.min);
    } else { const m = chapter.win ? Math.round(sunsetMinute())+60 : 800; if (engine.time !== m) engine.setTime(m); }
    engine.split = .5;
    renderCompare();
    if (chapter.walk) {
      const [a,b] = chapter.walk;
      engine.guideWalk(() => {
        if (REDUCED()) return (chapter.settle ? b : (a+b)/2) / walk25.length;
        const t = Math.min(1,elapsed/(chapter.seconds-(chapter.settle ?? 0)));
        // Ease into the last few feet so the camera comes to rest in the seat.
        const u = chapter.settle ? t + t*t*t*(1-t) : t;
        return (a + (b-a)*u)/walk25.length;
      }, !!joined);
    } else engine.setView(chapter.view,true,year);
    if (VIEWS[chapter.view].orbit && !REDUCED()) engine.circle(false, true); // from above it goes slowly round, until the visitor takes hold
    station = viewAt(chapter.view,year)!.key;
    setView(chapter.view);
    if (chapter.win) { engine.celebrate(true,REDUCED()); if (REDUCED()) engine.circle(true); } else win.hear(false);
    $('#tour-title').textContent = chapter.title;
    $('#tour-note').textContent = chapter.note;
    $('#tour-count').textContent = 'Tour   /   '+(index+1)+' of '+chapters.length+'   ·   '+(chapter.compare?'Compare years':year);
    $('#tour-pause').hidden = !!chapter.last; $('#tour').classList.toggle('last', !!chapter.last);
    $('#tour-next').textContent = chapter.last ? 'Start exploring' : 'Next';
    $('#tour-take').textContent = chapter.last ? 'Watch again' : 'Stay here';
    chapterList.querySelectorAll('.chapter-play').forEach((b,i) => b.setAttribute('aria-current',String(i === index)));
    [...stops.children].forEach((b,i) => {
      b.setAttribute('aria-current',String(i === index));
      (b as HTMLElement).style.setProperty('--fill',i < index ? '100%' : '0%');
    });
  };
  if (joined) enter(); else await swapModel(year,enter);
  if (token !== tourToken) return;
  tourBusy = false;
  $('#tour').removeAttribute('aria-busy');
  let last = performance.now();
  const tick = (now:number) => {
    if (token !== tourToken) return;
    const dt = THREE.MathUtils.clamp((now-last)/1000,0,.25);
    last = now;
    if (!tourPaused && !document.hidden) {
      const prev = elapsed/chapter.seconds;
      elapsed = Math.min(chapter.seconds,elapsed+dt);
      const t = elapsed/chapter.seconds;
      (stops.children[index] as HTMLElement).style.setProperty('--fill', (t*100)+'%');
      if (chapter.win) win.hear(sound.on);
      if (chapter.settle) {
        $('#tour').classList.toggle('clear-field',elapsed > 3.4);
      }
      if (chapter.pan && !REDUCED()) {
        const amount = THREE.MathUtils.smoothstep(t,.08,.94)-THREE.MathUtils.smoothstep(prev,.08,.94);
        engine.panStanding(THREE.MathUtils.degToRad(chapter.pan)*amount);
      }
      if (chapter.night && !manualLight && !REDUCED()) {
        const minute = THREE.MathUtils.lerp(+sunsetTime.min,+sunsetTime.max,Math.min(1,t/.82));
        if (Math.round(minute) !== engine.time) setSunset(minute);
      }
      if (chapter.compare && !manualSplit && !REDUCED()) {
        // Start and end centered, easing to a stop at each extreme.
        const phase = THREE.MathUtils.smoothstep(t,.05,.95);
        moveSplit(.5+.32*Math.sin(phase*Math.PI*2));
      }
      if (t >= 1) { if (!chapter.last) void tourStop(index+1); return; } // at the end it rests
    }
    tourFrame = requestAnimationFrame(tick);
  };
  tourFrame = requestAnimationFrame(tick);
}
function endTour(keep = false) {
  if (!touring()) return;
  ++tourToken; ++swapping;
  cancelAnimationFrame(tourFrame);
  tourBusy = false;
  if (chapterList.open) chapterList.close();
  $('#tour').hidden = true;
  engine.tapToMove = true;
  $('#tour').removeAttribute('aria-busy');
  $('#building').hidden = $('#fade').hidden = true;
  $('#fade').classList.remove('go','wait');
  document.body.classList.remove('showcase');
  engine.guideWalk(null); engine.celebrate(false); win.hear(false);
  if (!keep) {
    state.compare = null; engine.setCompare(null);
    engine.split = savedSplit;
    if (engine.viewYear === 1970 && chapters[tourIndex].compare) {
      engine.setYear(LAST_YEAR);
      engine.setView('upper',true);
    }
    state.year = engine.viewYear;
  }
  if (keep && (chapters[tourIndex].night || chapters[tourIndex].win)) ownClock = true;
  else engine.setTime(ownClock ? savedClock : gameClock(state.year));
  if (!ownSky) engine.setSky(gameSky(state.year));
  engine.setPins(state.pins); engine.setOverlay(state.overlay);
  applyFilm(); renderHead(); renderTimeline(); renderPanel(); renderTime(); renderCompare(); fit(); writeHash();
  if (!keep) { // back to the year and the view it was started from
    setYear(savedYear, 0); const y = modelYear(savedYear), v = viewAt(savedView, y); if (!v) savedView = 'aerial';
    engine.setView(savedView, true, y); station = v?.key ?? ''; setView(savedView);
  }
  else if (engine.circling) goView(chapters[tourIndex].view); // it was going round: the plain view from above, still
  firstLook(); focusOn('#tour-launch');
}
$('#tour-launch').onclick = $('#walk-tour').onclick = startTour;
$('#tour-exit').onclick = () => endTour();
$('#tour-pause').onclick = () => pauseTour(!tourPaused);
$('#tour-next').onclick = () => void tourStop(tourIndex+1);
$('#tour-take').onclick = () => {
  if (tourBusy) return; const { last, win: won } = chapters[tourIndex];
  if (last) { pauseTour(REDUCED()); void tourStop(0); return; }
  endTour(true);
  if (won) win.start(); // stay for the celebration, with its own bar
};

// ---- go -------------------------------------------------------------------------------------
function fit(ease = false) {
  // during the celebration: in the middle of what the year at the top and the bar at the foot leave free
  if (document.body.classList.contains('winning')) { const bar = $('#win-bar').getBoundingClientRect(), top = $('#year').getBoundingClientRect(); return engine.setPad(0, Math.max(0, innerHeight - bar.top - (top.height ? top.bottom : 0)), ease); }
  if (touring()) return engine.setPad(0,94); if (walkingIn()) return engine.setPad(0, 58); const wide = !PHONE(); engine.setPad(wide && panelOpen ? 390 : 0, wide ? 42 : 24, ease); }
fit(); window.addEventListener('resize', () => { fit(); placeGameBar(); centreView(false); });
buildTimeline(); renderHead(); renderTimeline(); renderPanel();
$('#load-msg').textContent = `Building the park as it stood in ${modelYear(state.year)}`; await paint();
engine.setYear(modelYear(state.year)); engine.setSky(gameSky(modelYear(state.year))); engine.setTime(gameClock(modelYear(state.year)));
engine.setPins(state.pins); for (const [id, on] of [['#t-pins', state.pins], ['#t-film', false], ['#t-accuracy', false], ['#t-game', true], ['#t-reel', true]] as [string, boolean][]) press($(id), on);
setView('aerial');
if (!rawHash && !query.has('test')) startWalk();
if (hash.has('walk')) { startWalk(); const at = +hash.get('walk')! / 100; if (at > 0) seekWalk(at * way.length); } // walk=<percent of the way in>
// a link that asks for what cannot be shown (a year out of range, a view not built yet, a tab that does not exist) opens on the
// nearest thing that can, says so, and has its address put right once the page is up
let mended = !!hash.get('y') && +hash.get('y')! !== state.year;
if (hash.get('v') && engine.setView(hash.get('v')!, true)) { setView(hash.get('v')!); station = viewAt(hash.get('v')!, engine.viewYear)!.key; }
else if (hash.get('v')) { mended = true; const v = VIEWS[hash.get('v')!]; if (v) toast(`No ${esc(v.label.toLowerCase())} view in ${state.year}. Showing the whole park.`, 6000); }
else if (spotFrom(hash.get('at'))) standAt(spotFrom(hash.get('at'))!);
if (+hash.get('c')! > 0) setCompare(+hash.get('c')!);
if (TABS.includes(hash.get('tab') ?? '')) { state.tab = hash.get('tab')!; renderPanel(); setPanel(true); } else if (hash.get('tab')) mended = true;
if (hash.get('t') && Number.isFinite(+hash.get('t')!)) { ownClock = true; engine.setTime(+hash.get('t')!); }
if (['sunny', 'cloudy', 'overcast'].includes(hash.get('w') ?? '')) { ownSky = true; engine.setSky(hash.get('w') as Sky); }
if (hash.get('k') !== null) engine.cityFreeze = Math.max(0, +hash.get('k')!); // hold the city (trains, traffic, people) at one moment
if (hash.get('g') !== null) { const g = +hash.get('g')!; engine.gameFreeze = g; engine.animFreeze = ((g % 10) + 10) % 10; } // hold the game (seconds on its clock; the ten-second loop where there are no plays) at one moment
renderTime();
if (hash.get('hl') === '0') $('#t-reel').click(); // the whole game rather than its biggest plays
if (hash.get('acc')) $('#t-accuracy').click();
if (hash.get('film')) $('#t-film').click();
void THREE;
window.addEventListener('hashchange', () => {
  if (backSkip) { backSkip = false; return; } // a step back of our own (below), not a link
  const h = location.hash.slice(1), q = new URLSearchParams(/^\d{4}$/.test(h) ? 'y=' + h : h), v = q.get('v');
  if (touring()) endTour();
  if (tourLink(h)) { startTour(); return; }
  if (walkingIn() && !q.has('walk')) finishWalk();
  if (q.get('y')) setYear(+q.get('y')!);
  if (q.has('walk')) { const at = +q.get('walk')! / 100; if (!walkingIn()) startWalk(); if (at > 0) seekWalk(at * way.length); return; }
  if (!q.get('y')) return;
  const c = +q.get('c')! || null, id = v && VIEWS[v] ? v : 'aerial', spot = v ? null : spotFrom(q.get('at'));
  if (spot) standAt(spot); else if (id !== state.view) goView(id);
  if (c !== state.compare) { comparedFrom = null; void setCompare(c); }
  if (q.get('t') && Number.isFinite(+q.get('t')!)) setTime(+q.get('t')!);
  if (['sunny', 'cloudy', 'overcast'].includes(q.get('w') ?? '')) setSkyBy(q.get('w') as Sky);
  if (TABS.includes(q.get('tab') ?? '')) { state.tab = q.get('tab')!; renderPanel(); setPanel(true); }
});
// ---- the Back button: what it does when it is pressed (holdBack, by the link's own code above, says when an entry is held) ----
window.addEventListener('popstate', () => {
  const ours = backLeaving; if (!ours && !backHeld) return; // a real step between two links: hashchange obeys it
  backLeaving = false;
  if (!ours) { // Back was pressed with something open: put the topmost away
    backHeld = false;
    if (!$('#help').hidden) openHelp(false); else if (!$('#erapic').hidden) $('#erapic').hidden = true; else if (!$('#lightbox').hidden) $('#lightbox').hidden = true;
    else if (!$('#yearpick').hidden) dismissYearPick(); else if (panelOpen) setPanel(false);
  }
  // the entry underneath may name an older year or view: it is made to say what is on screen, and is not obeyed as a link
  if (location.href !== lastHref) { backSkip = true; writeHash(); }
  holdBack();
});
for (const s of COVERS) new MutationObserver(holdBack).observe($(s), { attributeFilter: ['hidden'] });
{ // where the focus goes when something closes; what lies behind a full-screen dialog is out of reach meanwhile
  const homes: Record<string, string> = { '#yearpick': '#walk:not([hidden]) .year-launch, #year', '#menu': '#more', '#timebox': '#more', '#panel': '#q-info', '#help': '#more', '#lightbox': '#q-info', '#erapic': '#more' };
  const modal: Record<string, string> = { '#help': '.help-card', '#lightbox': '.x', '#erapic': '#ep-x' }, from: Record<string, HTMLElement | undefined> = {};
  const seen = (x: HTMLElement | undefined) => !!x?.isConnected && x.getClientRects().length > 0 && getComputedStyle(x).visibility !== 'hidden';
  addEventListener('focusin', e => { for (const s in homes) if ($(s).hidden) from[s] = e.target as HTMLElement; });
  for (const s in homes) new MutationObserver(() => {
    const el = $(s), open = !el.hidden, act = document.activeElement;
    if (s in modal) { for (const c of document.body.children) if (c !== el) (c as HTMLElement).inert = open; if (open) el.querySelector<HTMLElement>(modal[s])?.focus({ preventScroll: true }); }
    if (open || (act && act !== document.body && !el.contains(act) && seen(act as HTMLElement))) return;
    [from[s], ...document.querySelectorAll<HTMLElement>(homes[s])].find(seen)?.focus({ preventScroll: true });
  }).observe($(s), { attributeFilter: ['hidden'] });
}
// the gold ring marks the place for a keyboard: after a finger it stayed on the menu button, or on Pause in the tour
addEventListener('pointerdown', e => document.documentElement.classList.toggle('by-touch', e.pointerType === 'touch'), true); addEventListener('keydown', () => document.documentElement.classList.remove('by-touch'), true);
$('#gl').addEventListener('webglcontextlost', () => toast('The picture was lost for a moment. It is being redrawn, a little more simply.', 6000));
requestAnimationFrame(() => {
  $('#loading').classList.add('done');
  // someone who came by a link never leaves the walk, where the first hint is given: they get it once the park is in sight
  if (!mended && rawHash && !tourLink(rawHash) && !hash.has('walk') && !query.has('test')) setTimeout(() => { if (!walkingIn() && !touring() && $('#toast').hidden) firstLook(); }, 1200);
});
hashLive = true;
if (mended) writeHash();
if (query.has('test')) setupTest({ engine, year: y => setYear(y, 0), view: goView, compare: y => { void setCompare(y); }, time: setTime, win: on => { if (on !== win.on) $('#q-win').click(); }, places: Object.keys(VIEWS).filter(k => viewAt(k, LAST_YEAR)), label: id => VIEWS[id].label.toLowerCase() });
else if (device.died) toast('The page ran out of memory and closed. The park is now drawn a little more simply on this device.', 8000);
if (tourLink(rawHash)) startTour();
