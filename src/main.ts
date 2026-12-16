import '@fontsource/fraunces/latin-500.css';
import '@fontsource/fraunces/latin-600.css';
import '@fontsource-variable/inter/wght.css';
import './style.css';
import * as THREE from 'three';
import { Engine, Pick, PinSpec } from './scene/engine';
import { VIEWS } from './scene/park';
import { V } from './scene/geom';
import type { Lineup } from './scene/players';
import { FEATURES, TIERS, tierOf } from './data/features';
import { ERAS, EVENTS, FEATURED_GAME, FIRST_YEAR, KEYFRAMES, LAST_YEAR, MODEL_FROM, capacity, dimensions, modelBasis, eraOf, parkName, teamName, tenants } from './data/history';

interface Game { date: string; dh: number; dow: string; vis: string; home: string; vs: number; hs: number; dn: string; att: number | null; mins: number | null; vline: string; hline: string; wp: string; lp: string; sv: string; vsp: string; hsp: string; vmgr: string; hmgr: string; vlu: [string, number][]; hlu: [string, number][] }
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

const [ctxData, photos] = await Promise.all([json<any>(BASE + 'data/context.json', null), json<Photo[]>(BASE + 'data/photos.json', []).then(a => a.map(p => ({ ...p, file: BASE + p.file, thumb: BASE + p.thumb })))]);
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
function featured(y: number): Game | null {
  const s = seasons.get(y); if (!s || !s.games.length) return null;
  const f = FEATURED_GAME[y]; return (f && s.games.find(g => g.date === f.date)) || s.games[0];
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
  (y): Lineup | null => { const g = featured(y); return g ? { home: g.home, vis: g.vis, hlu: g.hlu, vlu: g.vlu, date: g.date } : null; },
  (y) => { const g = featured(y); return { home: 'Chicago', vis: g ? teamName(g.vis).replace(/ \(.*/, '') : 'Visitor' }; },
  pinsFor);
(window as any).engine = engine;

// ---- header ---------------------------------------------------------------------------------
function renderHead() {
  const y = state.year, era = eraOf(y);
  $('#year').textContent = String(y);
  $('#parkname').innerHTML = `${parkName(y)}<small>${esc(era.name)} era, ${era.from}–${era.to === LAST_YEAR ? 'today' : era.to}</small>`;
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
    const era = eraOf(y);
    body.innerHTML = `<h2>${parkName(y)}, ${y}</h2>${factsHtml(y)}<p class="lede">${esc(era.blurb)}</p>
      <div class="key"><span><i style="background:var(--ivy)"></i>Construction</span><span><i style="background:var(--gold)"></i>On the field</span><span><i style="background:#8fb7ff"></i>Club</span></div>` +
      EVENTS.map(e => `<button class="ev ${e.kind} ${e.year > y ? 'future' : ''} ${e.year === y ? 'now' : ''}" data-year="${e.year}"><i class="y">${e.year}</i><i class="dot"></i><b>${esc(e.title)}</b><span>${esc(e.text)}</span></button>`).join('');
    const last = [...body.querySelectorAll('.ev:not(.future)')].pop() as HTMLElement | undefined;
    if (last) body.scrollTop = Math.max(0, last.offsetTop - 150);
  } else if (state.tab === 'season') {
    const s = seasons.get(y);
    if (!s) { body.innerHTML = '<p>Loading season…</p>'; season(y).then(() => state.year === y && state.tab === 'season' && renderPanel()); return; }
    if (!s.games.length) { body.innerHTML = `<h2>${y} season</h2><p>No home games are on record at this park for ${y}.</p>`; return; }
    const club = s.home === 'CHF' ? (y === 1914 ? 'Chicago Federals' : 'Chicago Whales') : 'Chicago Cubs';
    const f = FEATURED_GAME[y], fg = featured(y);
    const att = s.games.reduce((a, g) => a + (g.att ?? 0), 0), nAtt = s.games.filter(g => g.att).length;
    const night = s.games.filter(g => g.dn === 'N').length;
    body.innerHTML = `<h2>${y} ${club}</h2><p class="lede">${s.games.length} home games at ${parkName(y)}${y === 1918 ? '. The World Series home games were played at Comiskey Park.' : '.'}</p>
      <div class="record"><div><b>${s.record[0]}–${s.record[1]}${s.record[2] ? '–' + s.record[2] : ''}</b><span>home record</span></div>
      <div><b>${nAtt > s.games.length / 2 ? Math.round(att / nAtt).toLocaleString() : '—'}</b><span>average crowd</span></div>
      <div><b>${night}</b><span>night games</span></div></div>` +
      (f && fg ? `<div class="feature"><b>On the field in the model: ${fmtDate(fg.date)}</b><p>${esc(f.why)}</p></div>` : fg && y >= MODEL_FROM ? `<div class="feature"><b>On the field in the model: ${fmtDate(fg.date)}</b><p>The home opener, against ${esc(teamName(fg.vis))}. Click a figure for the name in that day’s starting line-up.</p></div>` : '') +
      `<h3>Home schedule and results</h3>` + s.games.map(g => {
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
      }).join('');
  } else if (state.tab === 'photos') {
    const near = photosNear(y), rest = photos.filter(p => !near.includes(p)).sort((a, b) => a.year - b.year);
    const tile = (p: Photo) => `<button class="ph" data-photo="${p.id}"><img loading="lazy" src="${p.thumb}" alt="${esc(p.title)}"><span>${p.yearApprox ? 'c. ' : ''}${p.year} · ${esc(p.title)}</span></button>`;
    body.innerHTML = `<h2>Photographs</h2><p class="lede">${photos.length ? 'Public-domain and Creative Commons photographs. Gold camera pins in the model mark roughly where each was taken.' : 'No photographs have been added yet.'}</p>` +
      (near.length ? `<h3>Around ${y}</h3><div class="grid">${near.sort((a, b) => a.year - b.year).map(tile).join('')}</div>` : photos.length ? `<h3>Around ${y}</h3><p>None within a dozen years of ${y} yet.</p>` : '') +
      (rest.length ? `<h3>Other years</h3><div class="grid">${rest.map(tile).join('')}</div>` : '');
  } else {
    body.innerHTML = `<h2>How we know</h2><p class="lede">Every object in the model carries a tier. Turn on <b>How we know</b> in the ⋯ menu to color the model by tier, then tap any object for its source.</p>` +
      Object.values(TIERS).map(t => `<div class="tier"><i style="background:${t.color}"></i><b>${t.label}</b><span>${esc(t.meaning)}</span></div>`).join('') +
      `<h3>The ${y} model</h3><p>${esc(modelBasis(y))}</p><h3>What this model is</h3><p>A code-built reconstruction, not a scan. Plan shapes come from map outlines and published dimensions; heights and surface details are estimated from photographs. It is accurate in layout and proportion, and deliberately plain where the evidence is thin.</p>
      <h3>Sources</h3><div class="src"><ul>
      <li>Plan outlines and neighborhood: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors, ODbL.</li>
      <li>Schedules, results and line-ups: the information used here was obtained free of charge from and is copyrighted by Retrosheet. Interested parties may contact Retrosheet at <a href="https://www.retrosheet.org" target="_blank" rel="noopener">www.retrosheet.org</a>.</li>
      <li>Dates of construction and alterations: Chicago Cubs ballpark history, the City of Chicago landmark designation report, and Wikipedia’s “History of Wrigley Field”.</li>
      <li>Photographs: credited individually; open any photo for its license and source.</li></ul></div>
      <h3>Not affiliated</h3><p>An independent personal project. Not affiliated with or endorsed by the Chicago Cubs or Major League Baseball.</p>`;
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
    engine.flyTo(V(...vp.pos), V(...vp.look), false, p.viewpoint !== 'aerial'); setView(''); $('#lightbox').hidden = true; $('#panel').classList.remove('open');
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
    engine.setYear(modelYear(y)); renderPanel(); if (state.compare !== null) renderCompare();
  }, 140);
  if (state.tab !== 'season') renderPanel();
}

/** Where to look when a construction event is chosen in the history list. */
const EVENT_VIEW: Record<number, string> = { 1938: 'plate', 1941: 'plate', 1944: 'plate', 1952: 'plate', 1965: 'marquee', 1970: 'plate', 1988: 'upper', 1989: 'upper', 2006: 'upper', 2015: 'upper', 2017: 'aerial', 2018: 'aerial' };

// ---- views and options ---------------------------------------------------------------------
$('#views').innerHTML = Object.entries(VIEWS).map(([id, v]) => `<button data-view="${id}">${v.label}</button>`).join('');
function setView(id: string) { state.view = id; document.querySelectorAll('#views button').forEach(b => { const on = (b as HTMLElement).dataset.view === id; b.classList.toggle('on', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }); }
function goView(id: string) { engine.setView(id); setView(id); }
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

// ---- photo match: the photograph laid over the model, seen from the photograph's own camera ----
interface Match { photo: string; year: number; pos: number[]; look: number[]; hfov: number; roll?: number; quality?: string; title: string; credit: string; license: string; sourceUrl?: string; w: number; h: number }
const matches: Match[] = [];
{
  const meta = new Map<string, { title: string; credit: string; license: string; sourceUrl?: string }>();
  for (const p of await json<any[]>(BASE + 'data/photos.json', [])) meta.set('public/' + p.file, p);
  for (const e of await json<any[]>(BASE + 'data/eras.json', [])) for (const s of e.sources) if (!meta.has(s.file)) meta.set(s.file, s);
  const extra = await json<Record<string, any>>(BASE + 'data/matches/extra.json', {}); for (const k in extra) meta.set(k, extra[k]);
  const sets = await Promise.all(['early', 'park', 'context'].map(n => json<any[]>(BASE + 'data/matches/' + n + '.json', [])));
  // only photographs with a recorded public-domain / Creative Commons credit are shown
  for (const m of sets.flat()) { const k = meta.get(m.photo); if (k && m.quality !== 'rough' && m.pos && m.look && m.hfov) matches.push({ ...m, photo: extra[m.photo]?.file ?? m.photo, title: k.title, credit: k.credit, license: k.license, sourceUrl: k.sourceUrl, w: 0, h: 0 }); }
  matches.sort((a, b) => a.year - b.year);
}
let matchIdx = -1;
function frameSize() { const m = matches[matchIdx], W = innerWidth, H = innerHeight, ar = m && m.w ? m.w / m.h : 1.5; return W / H > ar ? [H * ar, H] : [W, W / ar]; }
function layoutMatch() { const f = $('#mt-frame') as HTMLElement, [w, h] = frameSize(); f.style.width = w + 'px'; f.style.height = h + 'px'; engine.resize(); }
function showMatch(i: number) {
  matchIdx = (i + matches.length) % matches.length; const m = matches[matchIdx], img = $('#mt-img') as HTMLImageElement;
  if (state.compare !== null) setCompare(null); if (state.year !== m.year) setYear(m.year);
  document.body.classList.add('matching'); $('#match').hidden = false; $('#lightbox').hidden = true;
  $('#mt-year').textContent = String(m.year); $('#mt-title').textContent = m.title;
  $('#mt-credit').innerHTML = `${esc(m.credit)} · ${m.sourceUrl ? `<a href="${esc(m.sourceUrl)}" target="_blank" rel="noopener">${esc(m.license)}</a>` : esc(m.license)}`;
  img.onload = () => { m.w = img.naturalWidth; m.h = img.naturalHeight; layoutMatch(); }; img.src = m.photo;
  engine.setPad(0, 0); engine.setMatch(m, () => frameSize()[0]); layoutMatch();
}
function closeMatch() { if (matchIdx < 0) return; matchIdx = -1; document.body.classList.remove('matching'); $('#match').hidden = true; engine.setMatch(null); fit(); goView('aerial'); }
if (matches.length) {
  $('#q-photo').hidden = false;
  $('#q-photo').addEventListener('click', () => showMatch(matches.reduce((b, m, k) => Math.abs(m.year - state.year) < Math.abs(matches[b].year - state.year) ? k : b, 0)));
  $('#mt-prev').addEventListener('click', () => showMatch(matchIdx - 1)); $('#mt-next').addEventListener('click', () => showMatch(matchIdx + 1)); $('#mt-x').addEventListener('click', closeMatch);
  const mix = $('#mt-mix') as HTMLInputElement, setMix = () => { ($('#mt-img') as HTMLElement).style.opacity = String(+mix.value / 100); }; mix.addEventListener('input', setMix); setMix();
  addEventListener('resize', () => { if (matchIdx >= 0) layoutMatch(); });
}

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
$('#gl').addEventListener('pointerdown', () => { closeMenu(); if (PHONE()) $('#panel').classList.remove('open'); });
/** A photographic tint for the selected year: black-and-white plates, early colour, warm print film. */
function applyFilm() { const y = state.year, c = $('#gl').classList; c.remove('film-a', 'film-b', 'film-c', 'film-d'); if (state.film) c.add(y < 1936 ? 'film-a' : y < 1958 ? 'film-b' : y < 1996 ? 'film-c' : 'film-d'); }
$('#t-film').addEventListener('click', () => { state.film = !state.film; $('#t-film').classList.toggle('on', state.film); applyFilm(); closeMenu(); });
$('#t-accuracy').addEventListener('click', () => { state.overlay = !state.overlay; engine.setOverlay(state.overlay); $('#t-accuracy').classList.toggle('on', state.overlay); if (state.overlay) legend(); else { $('#hint').hidden = true; showCard(null); } closeMenu(); });
$('#t-pins').addEventListener('click', () => { state.pins = !state.pins; engine.setPins(state.pins); $('#t-pins').classList.toggle('on', state.pins); closeMenu(); });
$('#prev').addEventListener('click', () => setYear(state.year - 1));
$('#next').addEventListener('click', () => setYear(state.year + 1));
window.addEventListener('keydown', e => {
  if ((e.target as HTMLElement).tagName === 'INPUT') return;
  if (e.key === 'Escape') { if (matchIdx >= 0) closeMatch(); else if (!$('#erapic').hidden) $('#erapic').hidden = true; else if (!$('#lightbox').hidden) $('#lightbox').hidden = true; else if (!$('#card').hidden) showCard(null); else setWalk(false); }
  if (e.key === 'ArrowLeft') setYear(state.year - 1); if (e.key === 'ArrowRight') setYear(state.year + 1);
});
document.querySelector('.tabs')!.addEventListener('click', e => { const t = (e.target as HTMLElement).dataset.tab; if (!t) return; const p = $('#panel'); if (PHONE() && p.classList.contains('open') && t === state.tab) { p.classList.remove('open'); return; } state.tab = t; p.classList.add('open'); renderPanel(); });
$('#panel-toggle').addEventListener('click', () => $('#panel').classList.toggle('open'));
$('#panel-body').addEventListener('click', e => {
  const ev = (e.target as HTMLElement).closest('.ev') as HTMLElement | null;
  if (ev) { const y = +ev.dataset.year!; setYear(y); if (PHONE()) $('#panel').classList.remove('open'); if (EVENT_VIEW[y] && y >= MODEL_FROM) goView(EVENT_VIEW[y]); }
  const ph = (e.target as HTMLElement).closest('.ph') as HTMLElement | null; if (ph) openPhoto(ph.dataset.photo!);
});
engine.onPick = showCard;

// ---- go -------------------------------------------------------------------------------------
function fit() { const wide = !PHONE(); engine.setPad(wide ? 390 : 0, wide ? 130 : 150); }
fit(); window.addEventListener('resize', fit);
buildTimeline(); renderHead(); renderTimeline(); renderPanel();
engine.setYear(modelYear(state.year));
engine.setPins(state.pins); $('#t-pins').classList.toggle('on', state.pins);
setView('aerial');
if (hash.get('v')) { engine.setView(hash.get('v')!, true); setView(hash.get('v')!); }
if (hash.get('c')) setCompare(+hash.get('c')!);
if (hash.get('tab')) { state.tab = hash.get('tab')!; renderPanel(); }
if (hash.get('acc')) $('#t-accuracy').click();
if (hash.get('film')) $('#t-film').click();
void THREE;
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (/^\d{4}$/.test(h)) setYear(+h); });
requestAnimationFrame(() => $('#loading').classList.add('done'));
