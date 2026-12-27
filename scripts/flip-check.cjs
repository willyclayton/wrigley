// Flip through the years twice and watch what the page holds: script memory, canvases, and what is on the graphics card
// (counted at the WebGL calls). The second time round must hold no more than the first. Then take the graphics card away, as a
// phone short of memory does, and see the park built again. Drawing itself is switched off: it changes none of this and is
// slow without a graphics card.
// The phone is the size of the owner's iPhone, since the picture's own buffers are a good part of what it holds.
//   BASE=http://127.0.0.1:5185/app.html node scripts/flip-check.cjs [phone|desktop] [1914,1969,2025]
const { chromium } = require('playwright'); const [kind = 'phone', ys = '1914,1969,2010,2025'] = process.argv.slice(2), phone = kind === 'phone';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const c = await b.newContext(phone ? { viewport: { width: 402, height: 690 }, screen: { width: 402, height: 874 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true } : { viewport: { width: 240, height: 160 } }), p = await c.newPage(), bad = [];
  p.on('pageerror', e => bad.push('page error: ' + e.message)); p.on('crash', () => bad.push('the page died')); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load|CONTEXT_LOST/.test(m.text())) bad.push('console: ' + m.text().slice(0, 200)); });
  await p.route('**/*', r => /^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.request().url()) ? r.continue() : r.abort());
  await p.addInitScript(() => {
    const G = window.__gpu = { mb: 0, peak: 0 }, P = WebGL2RenderingContext.prototype, sizes = new Map(), bound = {}, tex = {}; let unit = 0, rb = null;
    const set = (o, n) => { if (!o) return; G.mb += (n - (sizes.get(o) || 0)) / 1048576; sizes.set(o, n); G.peak = Math.max(G.peak, G.mb); }, on = (n, f) => { const o = P[n]; P[n] = function (...a) { f(a); return o.apply(this, a); }; };
    const bytes = f => ({ 0x8814: 16, 0x881A: 8, 0x822D: 2, 0x8229: 1, 0x822B: 2, 0x81A5: 2 })[f] ?? 4, at = t => tex[unit + ':' + (t >= 0x8515 && t <= 0x851A ? 0x8513 : t)];
    on('bindBuffer', a => { bound[a[0]] = a[1]; }); on('bufferData', a => set(bound[a[0]], typeof a[1] === 'number' ? a[1] : a[4] ? a[4] * a[1].BYTES_PER_ELEMENT : a[1]?.byteLength ?? 0)); on('deleteBuffer', a => set(a[0], 0));
    on('activeTexture', a => { unit = a[0]; }); on('bindTexture', a => { tex[unit + ':' + a[0]] = a[1]; }); on('deleteTexture', a => set(a[0], 0));
    on('texStorage2D', a => set(at(a[0]), a[3] * a[4] * bytes(a[2]) * (a[1] > 1 ? 4 / 3 : 1) * (a[0] === 0x8513 ? 6 : 1))); on('texStorage3D', a => set(at(a[0]), a[3] * a[4] * a[5] * bytes(a[2])));
    on('texImage2D', a => { if (a.length >= 9 && a[1] === 0) set(at(a[0]), a[3] * a[4] * bytes(a[2])); }); on('texImage3D', a => { if (a[1] === 0) set(at(a[0]), a[3] * a[4] * a[5] * bytes(a[2])); });
    on('bindRenderbuffer', a => { rb = a[1]; }); on('renderbufferStorage', a => set(rb, a[2] * a[3] * bytes(a[1]))); on('renderbufferStorageMultisample', a => set(rb, a[1] * a[3] * a[4] * bytes(a[2]))); on('deleteRenderbuffer', a => set(a[0], 0));
    for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) P[n] = () => {};
  });
  await p.goto((process.env.BASE || 'http://127.0.0.1:5173/app.html') + `?light=0#y=${ys.split(',').pop()}&hl=0`); await p.waitForSelector('#loading.done', { state: 'attached', timeout: 60000 }); await p.waitForTimeout(1500);
  const held = async (t, most = phone ? 1 : 2) => {
    await p.evaluate(async () => { for (let i = 0; i < 3; i++) { gc(); await new Promise(r => setTimeout(r, 60)); } });
    const r = await p.evaluate(() => { const m = engine.memory(); return { script: Math.round(performance.memory.usedJSHeapSize / 1048576), canvas: m.canvas, card: Math.round(__gpu.mb), peak: Math.round(__gpu.peak), years: m.years, redrawn: m.redrawn }; });
    console.log(t, `script ${r.script} MB, canvases ${r.canvas} MB, graphics card ${r.card} MB (peak ${r.peak}), years held ${r.years}, drawn again ${r.redrawn}`);
    if (r.years.length > most) bad.push(`${t}: ${r.years.length} years held`); return r;
  };
  const flip = async y => { await p.evaluate(y => { location.hash = `y=${y}&hl=0`; }, y); await p.waitForFunction(y => engine.viewYear === +y && document.querySelector('#building').hidden, y, { timeout: 30000 }); await p.waitForTimeout(700); };
  await held('at the start'); const rounds = [];
  for (const n of [1, 2]) { for (const y of ys.split(',')) await flip(y); await p.waitForTimeout(1500); rounds.push(await held(`round ${n}`)); }
  const [a, z] = rounds; if (z.script > a.script + 25) bad.push(`script memory grew ${z.script - a.script} MB in a round`); if (z.card > a.card + 15) bad.push(`graphics memory grew ${z.card - a.card} MB in a round`);
  // two years side by side, and back to one
  await p.evaluate(y => { location.hash = `y=${y}&c=2025&hl=0`; }, ys.split(',')[0]); await p.waitForFunction(() => engine.yearB === 2025 && document.querySelector('#building').hidden, null, { timeout: 30000 }); await p.waitForTimeout(2500); await held('side by side', 2);
  await flip(ys.split(',').pop()); await p.waitForTimeout(800); const one = await held('back to one'); if (one.card > z.card + (phone ? 15 : 60)) bad.push(`closing the comparison left ${one.card - z.card} MB on the card`);
  // the card is lost and comes back
  const back = await p.evaluate(async () => { const x = document.querySelector('#gl').getContext('webgl2').getExtension('WEBGL_lose_context'), y = engine.viewYear; x.loseContext(); await new Promise(r => setTimeout(r, 400)); x.restoreContext(); await new Promise(r => setTimeout(r, 3500)); return { ok: engine.viewYear === y && engine.worlds.has(y), light: engine.memory().light }; });
  if (!back.ok || !back.light) bad.push('after the graphics card was lost: ' + JSON.stringify(back)); await held('card lost, back, lighter');
  await b.close(); console.log(bad.length ? 'BAD\n' + bad.join('\n') : `ok (${kind})`); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message.slice(0, 300)); process.exit(1); });
