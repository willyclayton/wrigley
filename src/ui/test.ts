// The test page: add ?test to the address. It flips the years, stands in every place, turns the lights on, compares two years
// and runs the W celebration, timing each; takes one part of the picture away after another, to see what each costs; and times
// the same view early, late and after a rest, to see whether the device has slowed. It gives the results as text to copy. Each
// step is written down before it is tried, so when the browser ends the page (which is what is being tested for) the next load
// says at which step, and goes on from the one after. Nothing is sent anywhere.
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
  /** Watch the frames for `ms`: how long half of them and nearly all of them took, how much of the first was the page's own work
   *  (handing over the drawings and moving the people), which a coarser picture does nothing for, and the pictures drawn in a second. */
  const watch = async (ms: number) => {
    const t: number[] = [], js: number[] = [], n = engine.perf().drawn; let was = await frame(); const from = was, end = was + ms;
    while (was < end) { const now = await frame(); if (now - was < 20e3) { t.push(now - was); js.push(engine.perf().js); } was = now; }
    t.sort((a, b) => a - b); js.sort((a, b) => a - b); const rate = (engine.perf().drawn - n) / (was - from) * 1000; return t.length ? [t[t.length >> 1], t[Math.floor(t.length * 0.95)], js[js.length >> 1], rate, (was - from) / t.length] : [0, 0, 0, 0, 0];
  };
  /** What one picture costs, in ms: three are drawn in every frame, so that waiting for the screen hides nothing; and the mean, since
   *  any one frame is a whole number of the screen's beats. */
  const TIMES = 3, price = async (ms = 900) => { engine.every = TIMES; await sleep(250); const [, , js, , mean] = await watch(ms); engine.every = 0; return [mean / TIMES, js / TIMES]; }, two = ([m, js]: number[]) => `${m.toFixed(1)} (script ${js.toFixed(1)})`;
  const held = () => { const m = engine.memory(), h = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory; return `${m.years.length} held, ${m.textures} pictures, ${m.shapes} shapes, ${m.canvas} MB canvas${h ? `, ${Math.round(h.usedJSHeapSize / 1e6)} MB script` : ''}${m.light ? ', light' : ''}`; };
  const flip = (y: number, round: string): [string, () => Promise<string>] => [`${y}${round}`, async () => {
    const t = performance.now(); d.year(y); while (engine.viewYear !== y) { await sleep(30); if (performance.now() - t > 40e3) return 'never came'; } await frame(); await frame();
    const s = (performance.now() - t) / 1000; await sleep(1500); return `${s.toFixed(1)} s, ${held()}`;
  }];
  const look = (name: string, set: () => void, rest = 700): [string, () => Promise<string>] => [name, async () => { set(); await sleep(rest); const [m, w, js, n] = await watch(1700), p = engine.perf(); return `${m.toFixed(0)} ms a frame (script ${js.toFixed(0)}), slow ones ${w.toFixed(0)}, ${n.toFixed(0)} pictures a second, ${(p.tris / 1e6).toFixed(1)} M triangles, ${p.calls} calls, ${p.w} x ${p.h}, ${p.name}`; }];
  /** One place at the sharpest step, the middle one and the last: what one picture costs, and so what its sharpness does. */
  const steady = (id: string): [string, () => Promise<string>] => [`${d.label(id)}, one picture`, async () => {
    d.view(id); await sleep(700); const out: string[] = [];
    for (const q of [0, 2, 4]) { engine.setQuality(q); await sleep(300); const c = await price(), p = engine.perf(); out.push(`${p.name} ${p.w} x ${p.h} ${two(c)}`); }
    return out.join('; ') + ' ms';
  }];
  /** The same place at the same step at different moments of the test: a phone that has grown hot takes longer for the same picture. */
  const began = performance.now(), again = (when: string, first?: () => Promise<void>): [string, () => Promise<string>] => [`the same again, ${when}`, async () => {
    await first?.(); d.view('seat'); engine.setQuality(2); await sleep(700); const c = await price(); engine.setQuality(0); engine.setQuality(null); return `${two(c)} ms, ${Math.round((performance.now() - began) / 1000)} s after loading`;
  }];
  /** One place with one part after another left out: what each part costs. */
  type Draw = typeof engine.renderer.renderBufferDirect; type Thing = { o: import('three').Object3D; m: import('three').Material; shadow: boolean; screen: boolean };
  const up = (o: Thing['o'], f: (o: Thing['o']) => boolean) => { for (let p: Thing['o'] | null = o; p; p = p.parent) if (f(p)) return true; return false; }, inst = (t: Thing) => !!(t.o as { isInstancedMesh?: boolean }).isInstancedMesh;
  const stands = (t: Thing) => inst(t) && !!(t.o.userData.crowd || t.o.userData.figure || t.o.userData.spare || t.o.name === 'crowd'), team = (t: Thing) => up(t.o, p => p.name === 'players'), kids = () => engine.worldRoot()?.children ?? [];
  const PARTS: [string, (t: Thing) => boolean][] = [
    ['shadows', t => t.shadow], ['the finish (glow, haze, corners)', t => t.screen], ['the crowd', t => !t.shadow && stands(t)], ['the players', t => !t.shadow && team(t)],
    ['the park', t => !t.shadow && !t.screen && !stands(t) && !team(t) && up(t.o, p => p === kids()[0])], ['the streets', t => !t.shadow && !stands(t) && up(t.o, p => p === kids()[1])], ['the far city', t => up(t.o, p => p === kids()[3])],
    ['see-through things', t => !t.shadow && !t.screen && t.m.transparent], ['everything', () => true],
  ];
  const parts = (id: string): [string, () => Promise<string>] => [`${d.label(id)}, without`, async () => {
    d.view(id); engine.setQuality(0); await sleep(700); const r = engine.renderer, was: Draw = r.renderBufferDirect, out: string[] = [], base = await price(700), all = engine.perf();
    try {
      for (const [name, is] of PARTS) {
        r.renderBufferDirect = ((cam, sc, g, m, o, gr) => { const flat = !!(cam as { isOrthographicCamera?: boolean }).isOrthographicCamera, shadow = flat && o.castShadow; if (is({ o, m, shadow, screen: flat && !shadow })) return; was.call(r, cam, sc, g, m, o, gr); }) as Draw;
        const c = await price(700), p = engine.perf(); out.push(`${name} ${two(c)} for ${all.calls - p.calls} drawings and ${((all.tris - p.tris) / 1e6).toFixed(2)} M triangles`);
      }
    } finally { r.renderBufferDirect = was; }
    return `nothing ${two(base)} ms, ${all.calls} drawings\n  ${out.join('\n  ')}\n  nothing once more ${two(await price(700))}`;
  }];
  /** Left alone for a while: where the picture settles. */
  const settle = (id: string): [string, () => Promise<string>] => [`${d.label(id)}, left alone`, async () => { engine.setQuality(0); engine.setQuality(null); d.view(id); const was = performance.now(), seen: string[] = []; while (performance.now() - was < 12e3) { const n = engine.perf().name; if (seen[seen.length - 1] !== n) seen.push(n); await sleep(200); } const [m, w, , n] = await watch(1200), p = engine.perf(); return `${seen.join(' > ')}, ${p.w} x ${p.h}, ${m.toFixed(0)} ms, slow ones ${w.toFixed(0)}, ${n.toFixed(0)} pictures a second`; }];
  const steps: [string, () => Promise<string>][] = [
    ['open', async () => `${(loaded / 1000).toFixed(1)} s, ${held()}`],
    ...[1914, 1969, 2025].map(y => flip(y, '')),
    again('at first'),
    ...d.places.map(id => look(d.label(id), () => d.view(id))),
    again('after every place'),
    ...['aerial', 'seat'].map(steady), ...['aerial', 'seat'].map(parts),
    again('after the hardest part'), again('after ten seconds of rest', async () => { engine.animOn = false; await sleep(10e3); engine.animOn = true; }),
    settle('aerial'), settle('seat'),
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
  el('.go').textContent = 'Start the test'; say('Test this device', 'It visits every place and then draws a few of them over and over, which takes about two and a half minutes. The picture will flicker and parts of it will go missing for a while. Keep the page in sight. If the page crashes, open the same link again and it goes on.', 0);
  if (was?.done) { show(was); el('b').textContent = 'The last test on this device'; }
}
