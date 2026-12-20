import '@fontsource/fraunces/latin-500.css';
import '@fontsource/fraunces/latin-600.css';
import '@fontsource-variable/inter/wght.css';
import './style.css';
import * as THREE from 'three';
import { Engine, Pick, PinSpec } from './scene/engine';
import { VIEWS, viewAt } from './scene/park';
import { V } from './scene/geom';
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
interface Season { year: number; home: string | null; record: [number, number, number]; games: Game[] }
interface Photo { id: string; file: string; thumb: string; width: number; height: number; title: string; year: number; yearApprox: boolean; era: string; description: string; credit: string; license: string; licenseUrl: string | null; sourceUrl: string; viewpoint: string; lookingAt: string }

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const json = async <T>(url: string, fallback: T): Promise<T> => { try { const r = await fetch(url); return r.ok ? await r.json() : fallback; } catch { return fallback; } };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (d: string) => `${MONTHS[+d.slice(4, 6) - 1]} ${+d.slice(6, 8)}`;
const modelYear = (y: number) => Math.max(y, MODEL_FROM);

/** Data and photos are served straight from the repository's public/ folder. */
const BASE = 'public/';

// ---- data -----------------------------------------------------------------------------------
const rawHash = location.hash.slice(1);
const hash = new URLSearchParams(/^\d{4}$/.test(rawHash) ? 'y=' + rawHash : rawHash);
const state = { year: clampYear(+(hash.get('y') ?? LAST_YEAR)), compare: null as number | null, tab: 'history', overlay: false, pins: false, film: false, view: 'aerial' };
const PHONE = () => window.innerWidth <= 820;

function clampYear(y: number) { return Math.max(FIRST_YEAR, Math.min(LAST_YEAR, Math.round(y) || LAST_YEAR)); }

interface Logo { from: number; to: number; file: string; title: string; license: string; sourceUrl: string; note?: string }
interface SeasonSum { team: string; w: number; l: number; t?: number; finish: string | null; gb: number | string | null; manager: string | null; postseason: string | null; awards?: string[];
  hitter: { name: string; avg: string | null; hr: number | null; rbi: number | null; obp?: string | null; slg?: string | null; ops?: string | null; sb?: number | null; g?: number | null; pos?: string | null; num?: number | null } | null;
  pitcher: { name: string; w: number | null; l: number | null; era: string | null; so?: number | null } | null }
const [ctxData, photos, logos, sums] = await Promise.all([json<any>(BASE + 'data/context.json', null), json<Photo[]>(BASE + 'data/photos.json', []).then(a => a.map(p => ({ ...p, file: BASE + p.file, thumb: BASE + p.thumb }))),
  json<Logo[]>(BASE + 'data/logos.json', []), json<Record<string, SeasonSum>>(BASE + 'data/seasons.json', {})]);
/** The club's logo in use in a year, from the documented ranges in logos.json (none where no free file exists). */
const logoFor = (y: number) => logos.find(l => y >= l.from && y <= l.to) ?? null;
const seasons = new Map<number, Season>();
const decades = new Map<number, Promise<Record<string, Season>>>();
/** Seasons are stored a decade to a file. */
async function season(y: number): Promise<Season> {
  if (!seasons.has(y)) {
    const d = Math.floor(y / 10) * 10;
    if (!decades.has(d)) decades.set(d, json<Record<string, Season>>(`${BASE}data/schedule/${d}s.json`, {}));
    const all = await decades.get(d)!;
    for (const k in all) seasons.set(+k, all[k]);
    if (!seasons.has(y)) seasons.set(y, { year: y, home: null, record: [0, 0, 0], games: [] });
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
  (y) => { const g = featured(y), h = sums[String(y)]?.hitter ?? null;
    return { home: 'Chicago', vis: g ? teamName(g.vis).replace(/ \(.*/, '') : 'Visitor', year: y, hitter: h,
      line: g ? { vis: g.vis, home: g.home, vline: g.vline, hline: g.hline, vs: g.vs, hs: g.hs, hlu: g.hlu } : null,
      crowd: g ? crowdShare(y, g.att) : undefined, start: g ? gameStart(y, g) : undefined, dur: g?.mins ?? undefined }; },
  pinsFor);
(window as any).engine = engine;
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
  el.hidden = false;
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
  $('#parkname').innerHTML = `${parkName(y)}<small>${esc(era.name)} era, ${era.from}–${era.to === LAST_YEAR ? 'today' : era.to}</small>`;
  const lg = logoFor(y), box = $('#clublogo');
  box.hidden = !lg;
  if (lg) { const img = box.querySelector('img')!; if (img.getAttribute('src') !== BASE + lg.file) img.src = BASE + lg.file; img.alt = lg.title; box.title = `${lg.title}. ${lg.license}.`; box.querySelector('span')!.textContent = `${lg.title}, ${lg.from}–${lg.to >= LAST_YEAR ? 'today' : lg.to}`; }
  renderKitStrip(y);
  renderViews();
}
// ---- uniforms -------------------------------------------------------------------------------
const KIND: Record<Kit['kind'], string> = { home: 'Home', road: 'Road', alt: 'Alternate', special: 'Special' };
const kitYears = (k: Kit) => k.from === k.to ? String(k.from) : `${k.from}–${k.to >= LAST_YEAR ? 'today' : k.to}`;
const kitNum = (y: number) => { const h = sums[String(y)]?.hitter; return h?.num ?? null; };
/** Small drawings of the season's home and road uniforms (and an alternate), beside the logo. */
function renderKitStrip(y: number) {
  const ks = kitsFor(y).filter(k => k.kind !== 'special').slice(0, 3), box = $('#kitstrip'), key = y + ':' + ks.map(k => k.id).join(',');
  box.hidden = !ks.length;
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  box.innerHTML = ks.map(k => `<button data-kit="${k.id}" title="${esc(`${k.label}, ${kitYears(k)}: tap for details`)}">${kitSvg(k, BASE, { cls: 'kit mini', num: kitNum(y) })}<span>${KIND[k.kind]}</span></button>`).join('');
}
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
  $('#tl-eras').innerHTML = ERAS.map((e, i) => `<div class="${e.built ? '' : 'unbuilt'}" style="flex:${e.to - e.from + 1};background-color:${ERA_COLORS[i]}" title="${esc(e.name)}: ${esc(e.blurb)}"></div>`).join('');
  $('#tl-events').innerHTML = EVENTS.map(e => `<i style="left:${pct(e.year)}%" title="${e.year}: ${esc(e.title)}"></i>`).join('') + KEYFRAMES.map(k => `<i class="key" style="left:${pct(k)}%" title="${k}: checked model"></i>`).join('');
  $('#tl-labels').innerHTML = [1920, 1940, 1960, 1980, 2000, 2020].map(y => `<span style="left:${pct(y)}%">${y}</span>`).join('');
  const track = $('#tl-track');
  const at = (e: PointerEvent) => { const r = track.getBoundingClientRect(); setYear(FIRST_YEAR + ((e.clientX - r.left) / r.width) * span); };
  const tl = $('#timeline'), bub = $('#tl-bubble'); let scrub = -1;
  const show = (e: PointerEvent) => { at(e); bub.hidden = false; bub.textContent = String(state.year); bub.style.left = pct(state.year) + '%'; };
  tl.addEventListener('pointerdown', e => { scrub = e.pointerId; tl.setPointerCapture(e.pointerId); show(e); e.preventDefault(); });
  tl.addEventListener('pointermove', e => { if (e.pointerId === scrub) show(e); });
  for (const n of ['pointerup', 'pointercancel']) tl.addEventListener(n, () => { scrub = -1; bub.hidden = true; });
}
function renderTimeline() {
  $('#tl-thumb').style.left = pct(state.year) + '%';
}

// ---- panel ----------------------------------------------------------------------------------
function renderPanel() {
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', (b as HTMLElement).dataset.tab === state.tab));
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
      (!s.games.length ? `<p>No home games are on record at this park for ${y}.</p>` : `<details class="sched"><summary>Home schedule and results <small>${s.games.length} games</small></summary>` + s.games.map(g => {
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
    const near = photosNear(y), rest = photos.filter(p => !near.includes(p)).sort((a, b) => a.year - b.year);
    const tile = (p: Photo) => `<button class="ph" data-photo="${p.id}"><img loading="lazy" src="${p.thumb}" alt="${esc(p.title)}"><span>${p.yearApprox ? 'c. ' : ''}${p.year} · ${esc(p.title)}</span></button>`;
    body.innerHTML = `<h2>Photographs</h2><p class="lede">${photos.length ? 'Public-domain and Creative Commons photographs. Gold camera pins in the model mark roughly where each was taken.' : 'No photographs have been added yet.'}</p>` +
      (near.length ? `<h3>Around ${y}</h3><div class="grid">${near.sort((a, b) => a.year - b.year).map(tile).join('')}</div>` : photos.length ? `<h3>Around ${y}</h3><p>None within a dozen years of ${y} yet.</p>` : '') +
      (rest.length ? `<h3>Other years</h3><div class="grid">${rest.map(tile).join('')}</div>` : '');
  } else {
    body.innerHTML = `<h2>How it’s built</h2><ul class="howto">
      <li>Built in code, not scanned: the plan comes from map outlines and published dimensions, and every part of the park is a function of the year.</li>
      <li>Each change is dated from a photograph or document of the time. Where none settles a year, the last state seen is kept.</li>
      <li>Turn on <b>How we know</b> in the ⋯ menu to colour the model by how sure it is, then tap anything for its source.</li>
      <li>Seasons, schedules and line-ups come from Retrosheet and Wikipedia; photos are public domain or Creative Commons.</li></ul>
      <p class="credits">Schedules, results and line-ups: the information used here was obtained free of charge from and is copyrighted by Retrosheet. Interested parties may contact Retrosheet at <a href="https://www.retrosheet.org" target="_blank" rel="noopener">www.retrosheet.org</a>. Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors, ODbL. An independent project, not affiliated with the Chicago Cubs or Major League Baseball.</p>`;
  }
}

// ---- object card ----------------------------------------------------------------------------
let lastPick: Pick | null = null;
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
  card.hidden = false;
  card.innerHTML = `<button class="x" aria-label="Close">×</button><h4>${esc(title)}</h4>
    <span class="badge"><i style="background:${tier.color}"></i>${tier.label}</span> <span class="badge">${f.from}–${f.to ?? 'today'}</span>${extra}
    <p>${esc(f.note)}</p><p><b style="color:var(--ink)">Source:</b> ${esc(f.source)}</p>`;
}
$('#card').addEventListener('click', e => {
  const t = e.target as HTMLElement;
  if (t.classList.contains('x')) showCard(null);
});

// ---- photos ---------------------------------------------------------------------------------
function openPhoto(id: string) {
  const p = photos.find(x => x.id === id); if (!p) return;
  const lb = $('#lightbox'); lb.hidden = false;
  const vp = VIEWPOINTS[p.viewpoint];
  lb.innerHTML = `<img src="${p.file}" alt="${esc(p.title)}"><div><button class="x" aria-label="Close">×</button>
    <div class="yr">${p.yearApprox ? 'c. ' : ''}${p.year}</div><h4>${esc(p.title)}</h4><p>${esc(p.description)}</p>
    <p>Looking at: ${esc(p.lookingAt)}</p>
    <p class="credit">${esc(p.credit)} · ${p.licenseUrl ? `<a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener">${esc(p.license)}</a>` : esc(p.license)} · <a href="${esc(p.sourceUrl)}" target="_blank" rel="noopener">source</a></p>
    ${vp ? `<button class="act" data-id="${p.id}">Stand where this was taken</button>` : ''}</div>`;
}
$('#lightbox').addEventListener('click', e => {
  const t = e.target as HTMLElement;
  if (t.classList.contains('act')) {
    const p = photos.find(x => x.id === t.dataset.id)!; const vp = VIEWPOINTS[p.viewpoint];
    if (Math.abs(p.year - state.year) > 12) setYear(p.year);
    engine.flyTo(V(...vp.pos), V(...vp.look), false, p.viewpoint !== 'aerial'); setView(''); $('#lightbox').hidden = true; if (PHONE()) setPanel(false);
  } else if (t.id === 'lightbox' || t.classList.contains('x')) $('#lightbox').hidden = true;
});

// ---- compare --------------------------------------------------------------------------------
const BUILD_YEARS = new Map(EVENTS.filter(e => e.kind === 'build').map(e => [e.year, e.title] as [number, string]));
function yearOptions(sel: number) {
  let h = '';
  for (let y = MODEL_FROM; y <= LAST_YEAR; y++) h += `<option value="${y}"${y === sel ? ' selected' : ''}>${y}${BUILD_YEARS.has(y) ? ' · ' + esc(BUILD_YEARS.get(y)!) : ''}</option>`;
  return h;
}
function renderCompare() {
  const bar = $('#comparebar'), div = $('#divider'), on = state.compare !== null;
  $('#q-compare').classList.toggle('on', on); document.body.classList.toggle('cmp', on);
  if (state.compare === null) { bar.hidden = true; div.hidden = true; engine.setCompare(null); return; }
  bar.hidden = false; div.hidden = false;
  const side = (k: string, label: string, y: number) => `<div class="side"><small>${label}</small><button data-${k}="-1" aria-label="${label}: earlier year">&#8249;</button><select data-sel="${k}" aria-label="${label} year">${yearOptions(y)}</select><button data-${k}="1" aria-label="${label}: later year">&#8250;</button></div>`;
  bar.innerHTML = side('a', 'Left', modelYear(state.year)) + `<button class="swap" data-swap="1" title="Swap sides" aria-label="Swap sides">&#8644;</button>` + side('b', 'Right', state.compare) + `<button data-close="1" aria-label="Close comparison">&times;</button>`;
  div.style.left = engine.split * 100 + '%';
  div.querySelectorAll('.splitlabel').forEach(n => n.remove());
  div.insertAdjacentHTML('beforeend', `<div class="splitlabel l">${modelYear(state.year)}</div><div class="splitlabel r">${state.compare}</div>`);
}
async function setCompare(y: number | null) {
  state.compare = y === null ? null : Math.max(MODEL_FROM, clampYear(y));
  if (state.compare !== null) { await season(state.compare); engine.setCompare(state.compare); }
  renderCompare(); fit();
}
/** Turn the split on with the earlier year on the left, or off. */
function toggleCompare() {
  if (state.compare !== null) { setCompare(null); return; }
  const y = modelYear(state.year), other = y >= 1960 ? 1938 : LAST_YEAR;
  if (other < y) { setCompare(y); setYear(other); } else setCompare(other);
}
$('#comparebar').addEventListener('click', e => {
  const d = ((e.target as HTMLElement).closest('button') as HTMLElement | null)?.dataset; if (!d || state.compare === null) return;
  if (d.a) setYear(state.year + +d.a); else if (d.b) setCompare(state.compare + +d.b);
  else if (d.swap) { const a = modelYear(state.year), b = state.compare; setCompare(a); setYear(b); }
  else if (d.close) setCompare(null);
});
$('#comparebar').addEventListener('change', e => { const t = e.target as HTMLSelectElement; if (t.dataset.sel === 'a') setYear(+t.value); else if (t.dataset.sel === 'b') setCompare(+t.value); });
{
  const div = $('#divider');
  div.addEventListener('pointerdown', e => { div.setPointerCapture(e.pointerId); e.preventDefault(); });
  div.addEventListener('pointermove', e => { if (!div.hasPointerCapture(e.pointerId)) return; engine.split = Math.max(0.05, Math.min(0.95, e.clientX / window.innerWidth)); div.style.left = engine.split * 100 + '%'; engine.requestRender(); });
}

// ---- year -----------------------------------------------------------------------------------
let modelTimer = 0;
function setYear(y: number) {
  y = clampYear(y); if (y === state.year) return;
  state.year = y; renderHead(); renderTimeline(); showCard(null); applyFilm();
  try { history.replaceState(null, '', '#' + y); } catch { /* sandboxed frame */ }
  clearTimeout(modelTimer);
  modelTimer = window.setTimeout(async () => {
    await Promise.all([season(y), season(modelYear(y))]);
    if (state.year !== y) return;
    const prev = engine.viewYear; engine.setYear(modelYear(y)); if (!ownSky) engine.setSky(gameSky(modelYear(y))); if (!ownClock) engine.setTime(gameClock(modelYear(y))); followView(prev, modelYear(y)); renderPanel(); renderTime(); if (state.compare !== null) renderCompare();
  }, 140);
  if (state.tab !== 'season') renderPanel();
}

/** Where to look when a construction event is chosen in the history list. */
const EVENT_VIEW: Record<number, string> = { 1938: 'plate', 1941: 'plate', 1944: 'plate', 1952: 'plate', 1965: 'marquee', 1970: 'plate', 1988: 'upper', 1989: 'upper', 2006: 'upper', 2015: 'upper', 2017: 'aerial', 2018: 'aerial' };

// ---- views and options ---------------------------------------------------------------------
$('#views').innerHTML = Object.entries(VIEWS).map(([id, v]) => `<button data-view="${id}">${v.label}</button>`).join('');
/** Views of things that were not built yet (the concourse under the 1923 stand, the 1927 upper deck) are hidden in earlier years. */
function renderViews() { const y = modelYear(state.year); document.querySelectorAll<HTMLElement>('#views button').forEach(b => { b.hidden = !viewAt(b.dataset.view!, y); }); }
function setView(id: string) { state.view = id; document.querySelectorAll('#views button').forEach(b => { const on = (b as HTMLElement).dataset.view === id; b.classList.toggle('on', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }); }
/** Fly to a view as it stands in the year being shown (the model may still be catching up), or to the overview where it has none. */
let station = ''; // the era of the view the camera was last sent to (viewAt's key)
function goView(id: string) { const y = modelYear(state.year); if (!engine.setView(id, false, y)) { id = 'aerial'; engine.setView(id, false, y); } station = viewAt(id, y)!.key; setView(id); }
/** Keep a standing view with the year: when the year moves to another era of the view (another stand, or the pre-1923 diamond),
 *  move to that era's station; where the view has no station, go back to the overview. Orbit and walking are left alone. */
function followView(prev: number, next: number) {
  const id = state.view; if (!id || VIEWS[id]?.orbit || prev === next) return;
  const v = viewAt(id, next);
  if (!v) goView('aerial'); else if (v.key !== station) { engine.setView(id, true, next); station = v.key; }
}
$('#views').addEventListener('click', e => { const v = (e.target as HTMLElement).dataset.view; if (v) goView(v); });
engine.onGo = () => setView('');
engine.onMode = standing => { $('#pad').hidden = !standing; };
{ // hold an arrow to walk; the model's own taps and drags are untouched
  const pad = $('#pad'); let held = '';
  const stop = () => { if (held) engine.hold(held, false); held = ''; };
  pad.addEventListener('pointerdown', e => { const k = (e.target as HTMLElement).dataset.k; if (!k) return; stop(); held = k; engine.hold(k, true); try { pad.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ } e.preventDefault(); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, stop);
  pad.addEventListener('contextmenu', e => e.preventDefault());
}
function setWalk(on: boolean) { if (!on && engine.walking) goView('aerial'); }
function legend() { const h = $('#hint'); h.hidden = false; h.innerHTML = `<div class="legend">${Object.values(TIERS).map(t => `<span><i style="background:${t.color}"></i>${t.label}</span>`).join('')}</div>`; }
$('#q-compare').addEventListener('click', toggleCompare);

// ---- era pictures: one stitched photograph per structural era ----
interface EraSrc { title: string; year: number | string; credit: string; license: string; sourceUrl?: string; rect: [number, number, number, number] }
interface EraPic { id: string; from: number; to: number; label: string; image: string; width: number; height: number; note: string; gaps: string; license?: string; sources: EraSrc[] }
const eraPics = await json<EraPic[]>(BASE + 'data/eras.json', []);
let eraIdx = 0;
function showEra(i: number) {
  eraIdx = (i + eraPics.length) % eraPics.length; const e = eraPics[eraIdx], img = $('#ep-img') as HTMLImageElement;
  img.src = BASE + e.image; img.width = e.width; img.height = e.height; ($('#ep-wrap') as HTMLElement).style.setProperty('--ar', String(e.width / e.height));
  $('#ep-years').textContent = e.from === e.to ? String(e.from) : e.from + '–' + e.to; $('#ep-label').textContent = e.label;
  $('#ep-hot').innerHTML = e.sources.map((s, k) => `<i data-k="${k}" style="left:${s.rect[0] / e.width * 100}%;top:${s.rect[1] / e.height * 100}%;width:${s.rect[2] / e.width * 100}%;height:${s.rect[3] / e.height * 100}%"></i>`).join('');
  $('#ep-cap').hidden = true; $('#erapic').hidden = false;
  const sc = $('#ep-scroll'); requestAnimationFrame(() => { sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2; sc.scrollTop = 0; });
}
if (eraPics.length) {
  $('#t-eras').hidden = false;
  $('#t-eras').addEventListener('click', () => { closeMenu(); const i = eraPics.findIndex(e => state.year >= e.from && state.year <= e.to); showEra(i < 0 ? eraPics.reduce((b, e, k) => Math.abs(e.from - state.year) < Math.abs(eraPics[b].from - state.year) ? k : b, 0) : i); });
  $('#ep-prev').addEventListener('click', () => showEra(eraIdx - 1)); $('#ep-next').addEventListener('click', () => showEra(eraIdx + 1));
  $('#ep-x').addEventListener('click', () => { $('#erapic').hidden = true; });
  $('#ep-hot').addEventListener('click', ev => {
    const k = (ev.target as HTMLElement).dataset.k, cap = $('#ep-cap'); if (k === undefined) { cap.hidden = true; return; }
    const s = eraPics[eraIdx].sources[+k]; cap.hidden = false;
    cap.innerHTML = `<b>${esc(String(s.title))}</b> · ${esc(String(s.year))}<br><span>${esc(s.credit)} · ${s.sourceUrl ? `<a href="${esc(s.sourceUrl)}" target="_blank" rel="noopener">${esc(s.license)}</a>` : esc(s.license)}</span>`;
  });
}
const closeMenu = () => { $('#menu').hidden = true; $('#more').setAttribute('aria-expanded', 'false'); };
$('#more').addEventListener('click', () => { const m = $('#menu'); m.hidden = !m.hidden; $('#more').setAttribute('aria-expanded', String(!m.hidden)); });
$('#gl').addEventListener('pointerdown', () => { closeMenu(); closeTime(); if (PHONE()) setPanel(false); });
/** A photographic tint for the selected year: black-and-white plates, early colour, warm print film. */
function applyFilm() { const y = state.year, c = $('#gl').classList; c.remove('film-a', 'film-b', 'film-c', 'film-d'); if (state.film) c.add(y < 1936 ? 'film-a' : y < 1958 ? 'film-b' : y < 1996 ? 'film-c' : 'film-d'); }
$('#t-film').addEventListener('click', () => { state.film = !state.film; $('#t-film').classList.toggle('on', state.film); applyFilm(); closeMenu(); });
$('#t-accuracy').addEventListener('click', () => { state.overlay = !state.overlay; engine.setOverlay(state.overlay); $('#t-accuracy').classList.toggle('on', state.overlay); if (state.overlay) legend(); else { $('#hint').hidden = true; showCard(null); } closeMenu(); });
$('#t-reel').addEventListener('click', () => { engine.setHighlights(!engine.highlights); $('#t-reel').classList.toggle('on', engine.highlights); closeMenu(); });
$('#t-game').addEventListener('click', () => { engine.animOn = !engine.animOn; $('#t-game').classList.toggle('on', engine.animOn); if (!engine.animOn) engine.onGame(null, null); engine.requestRender(); closeMenu(); });
$('#t-pins').addEventListener('click', () => { state.pins = !state.pins; engine.setPins(state.pins); $('#t-pins').classList.toggle('on', state.pins); closeMenu(); });
// ---- year picker: the big year opens a grid of every season ----
function renderYearPick() {
  let h = '';
  for (let d = Math.floor(FIRST_YEAR / 10) * 10; d <= LAST_YEAR; d += 10) {
    h += `<div class="yp-row"><b>${d}s</b>`;
    for (let y = d; y < d + 10; y++) h += y < FIRST_YEAR || y > LAST_YEAR ? '<i></i>' : `<button data-y="${y}" class="${y === state.year ? 'on' : ''} ${BUILD_YEARS.has(y) ? 'yk' : ''}"${BUILD_YEARS.has(y) ? ` title="${esc(BUILD_YEARS.get(y)!)}"` : ''}>${y}</button>`;
    h += '</div>';
  }
  $('#yp-grid').innerHTML = h;
}
function openYearPick(open: boolean) {
  const p = $('#yearpick'); p.hidden = !open; $('#year').setAttribute('aria-expanded', String(open));
  if (!open) return;
  closeMenu(); closeTime(); renderYearPick(); ($('#yp-in') as HTMLInputElement).value = '';
  if (!PHONE()) p.style.top = Math.round($('#year').getBoundingClientRect().bottom + 6) + 'px'; else p.style.top = '';
  requestAnimationFrame(() => { const on = p.querySelector('.yp-row button.on') as HTMLElement | null; on?.scrollIntoView({ block: 'center' }); if (!PHONE()) ($('#yp-in') as HTMLInputElement).focus(); });
}
$('#year').addEventListener('click', () => openYearPick($('#yearpick').hidden === true));
$('#yp-x').addEventListener('click', () => openYearPick(false));
$('#yp-grid').addEventListener('click', e => { const y = (e.target as HTMLElement).dataset.y; if (y) { setYear(+y); openYearPick(false); } });
$('#yp-in').addEventListener('keydown', e => { if (e.key === 'Enter') { const v = +(e.target as HTMLInputElement).value; if (v >= FIRST_YEAR && v <= LAST_YEAR) { setYear(v); openYearPick(false); } } if (e.key === 'Escape') openYearPick(false); });
$('#yp-in').addEventListener('input', e => { const v = +(e.target as HTMLInputElement).value; const b = $('#yp-grid').querySelector(`[data-y="${v}"]`) as HTMLElement | null; $('#yp-grid').querySelectorAll('.yp-row button.on').forEach(x => x.classList.remove('on')); if (b) { b.classList.add('on'); b.scrollIntoView({ block: 'nearest' }); } });
document.addEventListener('pointerdown', e => { const t = e.target as HTMLElement; if (!$('#yearpick').hidden && !t.closest('#yearpick') && !t.closest('#year')) openYearPick(false); });
$('#prev').addEventListener('click', () => setYear(state.year - 1));
$('#next').addEventListener('click', () => setYear(state.year + 1));
window.addEventListener('keydown', e => {
  if ((e.target as HTMLElement).tagName === 'INPUT') return;
  if (e.key === 'Escape') { if (!$('#yearpick').hidden) openYearPick(false); else if (!$('#erapic').hidden) $('#erapic').hidden = true; else if (!$('#lightbox').hidden) $('#lightbox').hidden = true; else if (!$('#card').hidden) showCard(null); else setWalk(false); }
  if (e.key === 'ArrowLeft') setYear(state.year - 1); if (e.key === 'ArrowRight') setYear(state.year + 1);
});
document.querySelector('.tabs')!.addEventListener('click', e => { const t = (e.target as HTMLElement).dataset.tab; if (!t) return; state.tab = t; setPanel(true); renderPanel(); });
$('#kitstrip').addEventListener('click', e => {
  if (!(e.target as HTMLElement).closest('[data-kit]')) return;
  closeMenu(); closeTime(); state.tab = 'season'; setPanel(true); renderPanel();
  requestAnimationFrame(() => document.getElementById('uniforms')?.scrollIntoView({ block: 'start' }));
});
$('#panel-toggle').addEventListener('click', () => setPanel(false));
$('#panel-x').addEventListener('click', () => setPanel(false));
$('#q-info').addEventListener('click', () => { closeMenu(); closeTime(); setPanel(!panelOpen); });
/** Bring the event for the slider's year to the middle of the History list (once the panel is laid out). */
function scrollToNow() { requestAnimationFrame(() => { const n = document.querySelector('#panel-body .ev.now') as HTMLElement | null; if (n && n.offsetParent) n.scrollIntoView({ block: 'center' }); }); }
/** The History / Season / Photos / Sources panel starts closed; the History button in the top bar opens it. */
let panelOpen = false;
function setPanel(open: boolean) {
  panelOpen = open; const p = $('#panel');
  if (open) { p.hidden = false; requestAnimationFrame(() => p.classList.add('open')); if (state.tab === 'history') scrollToNow(); } else { p.classList.remove('open'); if (!PHONE()) p.hidden = true; else setTimeout(() => { if (!panelOpen) p.hidden = true; }, 320); }
  document.body.classList.toggle('panel-open', open); $('#q-info').classList.toggle('on', open); $('#q-info').setAttribute('aria-expanded', String(open));
  fit();
}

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
  document.querySelectorAll<HTMLElement>('#timebox [data-w]').forEach(b => b.classList.toggle('on', b.dataset.w === (ownSky ? sky : 'game')));
}
function setSkyBy(w: Sky) { ownSky = true; engine.setSky(w); renderTime(); }
function setTime(m: number) { ownClock = true; engine.setTime(m); renderTime(); }
const closeTime = () => { $('#timebox').hidden = true; $('#q-time').classList.remove('on'); $('#q-time').setAttribute('aria-expanded', 'false'); };
$('#q-time').addEventListener('click', () => { const b = $('#timebox'); closeMenu(); b.hidden = !b.hidden; $('#q-time').classList.toggle('on', !b.hidden); $('#q-time').setAttribute('aria-expanded', String(!b.hidden)); });
$('#tb-range').addEventListener('input', e => setTime(+(e.target as HTMLInputElement).value));
$('#timebox').addEventListener('click', e => {
  const w = (e.target as HTMLElement).dataset.w;
  if (w) { if (w === 'game') { ownSky = false; engine.setSky(gameSky(modelYear(state.year))); renderTime(); } else setSkyBy(w as Sky); return; }
  const t = (e.target as HTMLElement).dataset.t; if (!t) return;
  if (t === 'game') { ownClock = false; engine.setTime(gameClock(modelYear(state.year))); renderTime(); } else setTime(+t);
});
$('#panel-body').addEventListener('click', e => {
  const ev = (e.target as HTMLElement).closest('.ev') as HTMLElement | null;
  if (ev && !ev.dataset.kitjump) { const y = +ev.dataset.year!; setYear(y); if (PHONE()) setPanel(false); if (EVENT_VIEW[y] && y >= MODEL_FROM) goView(EVENT_VIEW[y]); }
  const kj = (e.target as HTMLElement).closest('[data-kitjump]') as HTMLElement | null;
  if (kj) { setYear(+kj.dataset.year!); requestAnimationFrame(() => document.getElementById('uniforms')?.scrollIntoView({ block: 'start' })); return; }
  const ph = (e.target as HTMLElement).closest('.ph') as HTMLElement | null; if (ph) openPhoto(ph.dataset.photo!);
});
engine.onPick = showCard;

// ---- go -------------------------------------------------------------------------------------
function fit() { const wide = !PHONE(); engine.setPad(wide && panelOpen ? 390 : 0, wide ? 130 : 150); }
fit(); window.addEventListener('resize', fit);
buildTimeline(); renderHead(); renderTimeline(); renderPanel();
engine.setYear(modelYear(state.year)); engine.setSky(gameSky(modelYear(state.year))); engine.setTime(gameClock(modelYear(state.year)));
engine.setPins(state.pins); $('#t-pins').classList.toggle('on', state.pins);
setView('aerial');
if (hash.get('v') && engine.setView(hash.get('v')!, true)) { setView(hash.get('v')!); station = viewAt(hash.get('v')!, engine.viewYear)!.key; }
if (hash.get('c')) setCompare(+hash.get('c')!);
if (hash.get('tab')) { state.tab = hash.get('tab')!; renderPanel(); setPanel(true); }
if (hash.get('t')) { ownClock = true; engine.setTime(+hash.get('t')!); }
if (['sunny', 'cloudy', 'overcast'].includes(hash.get('w') ?? '')) { ownSky = true; engine.setSky(hash.get('w') as Sky); }
if (hash.get('k') !== null) engine.cityFreeze = Math.max(0, +hash.get('k')!); // hold the city (trains, traffic, people) at one moment
if (hash.get('g') !== null) { const g = +hash.get('g')!; engine.gameFreeze = g; engine.animFreeze = ((g % 10) + 10) % 10; } // hold the game (seconds on its clock; the ten-second loop where there are no plays) at one moment
renderTime();
if (hash.get('hl') === '0') $('#t-reel').click(); // the whole game rather than its biggest plays
if (hash.get('acc')) $('#t-accuracy').click();
if (hash.get('film')) $('#t-film').click();
void THREE;
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (/^\d{4}$/.test(h)) setYear(+h); });
requestAnimationFrame(() => $('#loading').classList.add('done'));
