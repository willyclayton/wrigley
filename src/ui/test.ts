// The test page: add ?test to the address. It flips the years, stands in every place, turns the lights on, compares two years
// and runs the W celebration, timing each, and gives the results as text to copy. Each step is written down before it is
// tried, so when the browser ends the page (which is what is being tested for) the next load says at which step, and goes on
// from the one after. Nothing is sent anywhere.
import type { Engine } from '../scene/engine';
import { device } from '../scene/device';

export interface TestDeps { engine: Engine; year(y: number): void; view(id: string): void; compare(y: number | null): void; time(m: number): void; win(on: boolean): void; places: string[]; label(id: string): string }
interface Run { at: number; doing: string | null; lines: string[]; died: number; done: boolean }
const KEY = 'wrigley.test', MOST = 5; // after so many deaths there is nothing more to learn
const keep = (r: Run) => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch { /* then a crash is not remembered */ } };
const kept = (): Run | null => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') as Run | null; } catch { return null; } };
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms)), frame = () => new Promise<number>(r => requestAnimationFrame(r));

/** What the browser says of the device. */
function about(engine: Engine): string[] {
  const gl = engine.renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info'), n = navigator as Navigator & { deviceMemory?: number };
  return [navigator.userAgent, `${screen.width} x ${screen.height} at ${devicePixelRatio}, window ${innerWidth} x ${innerHeight}, ${n.hardwareConcurrency ?? '?'} cores, memory ${n.deviceMemory ? n.deviceMemory + ' GB' : 'not said'}`,
    `graphics: ${ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)}, biggest picture ${gl.getParameter(gl.MAX_TEXTURE_SIZE)}`,
    `build ${/v=(\w+)/.exec(document.querySelector<HTMLScriptElement>('script[src*="app.js"]')?.src ?? '')?.[1] ?? 'dev'}`];
}

export function setupTest(d: TestDeps) {
  const { engine } = d, box = document.createElement('section'); box.id = 'test'; box.setAttribute('aria-label', 'Test this device');
  box.innerHTML = '<b></b><p aria-live="polite"></p><i class="bar"><i></i></i><textarea readonly hidden aria-label="Results"></textarea><div><button class="go"></button><button class="copy" hidden>Copy results</button></div>'; document.body.append(box);
  const el = <T extends HTMLElement>(s: string) => box.querySelector<T>(s)!, say = (h: string, p: string, k: number) => { el('b').textContent = h; el('p').textContent = p; el('.bar i').style.width = Math.round(k * 100) + '%'; };
  const loaded = performance.now();
  /** Watch the frames for `ms`: how long half of them and nearly all of them took, and how much of the first was the page's own work
   *  (handing over the drawings and moving the people), which a coarser picture does nothing for. */
  const watch = async (ms: number) => {
    const t: number[] = [], js: number[] = []; let was = await frame(); const end = was + ms;
    while (was < end) { const now = await frame(); if (now - was < 20e3) { t.push(now - was); js.push(engine.perf().js); } was = now; }
    t.sort((a, b) => a - b); js.sort((a, b) => a - b); return t.length ? [t[t.length >> 1], t[Math.floor(t.length * 0.95)], js[js.length >> 1]] : [0, 0, 0];
  };
  const held = () => { const m = engine.memory(), h = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory; return `${m.years.length} held, ${m.textures} pictures, ${m.shapes} shapes, ${m.canvas} MB canvas${h ? `, ${Math.round(h.usedJSHeapSize / 1e6)} MB script` : ''}${m.light ? ', light' : ''}`; };
  const flip = (y: number, round: string): [string, () => Promise<string>] => [`${y}${round}`, async () => {
    const t = performance.now(); d.year(y); while (engine.viewYear !== y) { await sleep(30); if (performance.now() - t > 40e3) return 'never came'; } await frame(); await frame();
    const s = (performance.now() - t) / 1000; await sleep(1500); return `${s.toFixed(1)} s, ${held()}`;
  }];
  const look = (name: string, set: () => void, rest = 700): [string, () => Promise<string>] => [name, async () => { set(); await sleep(rest); const [m, w, js] = await watch(2300), p = engine.perf(); return `${m.toFixed(0)} ms a frame (script ${js.toFixed(0)}), slow ones ${w.toFixed(0)}, ${(p.tris / 1e6).toFixed(1)} M triangles, ${p.calls} calls, ${p.w} x ${p.h}, ${p.name}`; }];
  /** One place at the sharpest step, the middle one and the last, held: what the picture's sharpness costs here. */
  const steady = (id: string): [string, () => Promise<string>] => [`${d.label(id)}, held`, async () => {
    d.view(id); await sleep(700); const out: string[] = [];
    for (const q of [0, 2, 4]) { engine.setQuality(q); await sleep(500); const [m, w, js] = await watch(1500), p = engine.perf(); out.push(`${p.name} ${p.w} x ${p.h} ${m.toFixed(0)} ms (script ${js.toFixed(0)}), slow ones ${w.toFixed(0)}`); }
    engine.setQuality(0); engine.setQuality(null); return out.join('; ');
  }];
  /** Left alone for a while: where the picture settles. */
  const settle = (id: string): [string, () => Promise<string>] => [`${d.label(id)}, left alone`, async () => { d.view(id); const was = performance.now(), seen: string[] = []; while (performance.now() - was < 12e3) { const n = engine.perf().name; if (seen[seen.length - 1] !== n) seen.push(n); await sleep(200); } const [m, w] = await watch(1200), p = engine.perf(); return `${seen.join(' > ')}, ${p.w} x ${p.h}, ${m.toFixed(0)} ms, slow ones ${w.toFixed(0)}`; }];
  const steps: [string, () => Promise<string>][] = [
    ['open', async () => `${(loaded / 1000).toFixed(1)} s, ${held()}`],
    ...[1914, 1937, 1969, 1988, 2008, 2025].map(y => flip(y, '')), ...[1914, 1969, 2025].map(y => flip(y, ' again')),
    ...d.places.map(id => look(d.label(id), () => d.view(id))),
    ...d.places.filter(id => id === 'seat' || id === 'wrigleyville').map(id => look(d.label(id) + ' again', () => d.view(id))),
    ...['aerial', 'seat', 'upper'].map(steady), settle('aerial'), settle('marquee'),
    look('night, upper deck', () => { d.view('upper'); d.time(1260); }),
    look('the W celebration', () => d.win(true), 5000),
    look('two years side by side', () => { d.win(false); d.time(800); d.view('aerial'); d.compare(1937); }, 6000),
    ['close the compare', async () => { d.compare(null); await sleep(1500); return held(); }],
  ];
  const show = (r: Run) => {
    say(r.done ? r.died ? `Finished. The page was ended ${r.died === 1 ? 'once' : r.died + ' times'}` : 'Finished with no crash' : 'Stopped', 'Copy the results and paste them in the chat.', 1);
    const t = el<HTMLTextAreaElement>('textarea'); t.hidden = false; t.value = r.lines.join('\n'); el('.copy').hidden = el('.go').hidden = false; el('.go').textContent = 'Run it again';
  };
  const run = async (r: Run) => {
    el('.go').hidden = el('.copy').hidden = true; el('textarea').hidden = true; try { await (navigator as Navigator & { wakeLock?: { request(k: string): Promise<unknown> } }).wakeLock?.request('screen'); } catch { /* the screen may dim, then */ }
    const oops = (e: ErrorEvent | PromiseRejectionEvent) => { r.lines.push('  error: ' + ('message' in e ? e.message : String(e.reason)).slice(0, 200)); keep(r); }; addEventListener('error', oops); addEventListener('unhandledrejection', oops);
    const gone = () => { r.lines.push('  the graphics card was taken away'); keep(r); }; engine.renderer.domElement.addEventListener('webglcontextlost', gone);
    for (let i = r.at; i < steps.length; i++) {
      const [name, go] = steps[i]; r.at = i; r.doing = name; keep(r); say('Testing this device', `${name} (${i + 1} of ${steps.length})`, i / steps.length);
      while (document.visibilityState !== 'visible') await sleep(300);
      try { r.lines.push(`${name}: ${await go()}`); } catch (e) { r.lines.push(`${name}: failed, ${String(e).slice(0, 200)}`); }
    }
    r.done = true; r.doing = null; keep(r); removeEventListener('error', oops); removeEventListener('unhandledrejection', oops); engine.renderer.domElement.removeEventListener('webglcontextlost', gone); show(r);
  };
  el('.go').onclick = () => { void run({ at: 0, doing: null, lines: [...about(engine), `light from the start: ${device.light ? 'yes' : 'no'}`], died: 0, done: false }); };
  el('.copy').onclick = async () => { const t = el<HTMLTextAreaElement>('textarea'); try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); } el('.copy').textContent = 'Copied'; setTimeout(() => { el('.copy').textContent = 'Copy results'; }, 1800); };
  const was = kept();
  if (was && !was.done && was.doing) { // the page went while this step was under way
    was.died++; was.lines.push(`${was.doing}: THE PAGE WAS ENDED HERE`); was.doing = null; was.at++; keep(was);
    if (was.died < MOST && was.at < steps.length) { void run(was); return; } was.done = was.at >= steps.length; keep(was); show(was); return;
  }
  el('.go').textContent = 'Start the test'; say('Test this device', 'It flips the years and visits every place, which takes about three minutes. Keep the page in sight. If the page crashes, open the same link again and it goes on.', 0);
  if (was?.done) { show(was); el('b').textContent = 'The last test on this device'; }
}
