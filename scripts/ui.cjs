// Screenshots of the whole page, interface included. shot.cjs and views.cjs hide the interface; this keeps it.
//   node scripts/ui.cjs <outdir> <name> <width>x<height> [hash] [action ...]
//   e.g. BASE=http://127.0.0.1:5210/app.html node scripts/ui.cjs /tmp/ui desk 1440x900 2025 shot:intro click:#q-info wait:1500 shot:panel
// Actions run in order:
//   click:<selector>   a DOM click (a real pointer click times out under software WebGL)
//   hover:<x>,<y>      move the mouse to a point in the page
//   key:<key>          press a key, e.g. key:? or key:ArrowLeft
//   wait:<ms>
//   eval:<js>          run in the page and print the result, e.g. eval:"engine.animOn=false"
//   shot:<suffix>      write <outdir>/<name>-<suffix>.png
// With no actions it writes one screenshot. A width of 820 or less is a touch phone. Each run is a fresh browser, so the
// first-visit hint shows. Needs BASE (a frozen build from scripts/snapshot.sh). Under software WebGL each animated frame
// takes seconds: stop the animation (eval:"engine.animOn=false") before checking behaviour. That also hides the game caption.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [out, name, size, hash = '', ...acts] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const [W, H] = size.split('x').map(Number), phone = W <= 820;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: phone, isMobile: phone });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('[pageerror]', e.message.slice(0, 400)));
  p.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text().slice(0, 300)); });
  await p.goto((process.env.BASE || 'http://127.0.0.1:5173/app.html') + (hash ? '#' + hash : ''));
  await p.waitForFunction(() => window.engine && engine.worlds && engine.worlds.size > 0, null, { timeout: 120000 });
  await p.waitForTimeout(3000);
  const shot = async suf => { await p.screenshot({ path: path.join(out, `${name}${suf ? '-' + suf : ''}.png`), timeout: 180000 }); console.log('wrote', name, suf || ''); };
  if (!acts.length) await shot('');
  for (const a of acts) {
    const i = a.indexOf(':'), k = a.slice(0, i), v = a.slice(i + 1);
    if (k === 'click') await p.evaluate(sel => document.querySelector(sel).click(), v);
    else if (k === 'hover') { const [x, y] = v.split(',').map(Number); await p.mouse.move(x, y, { steps: 2 }); }
    else if (k === 'key') await p.keyboard.press(v);
    else if (k === 'wait') await p.waitForTimeout(+v);
    else if (k === 'eval') console.log('eval:', JSON.stringify(await p.evaluate(v)));
    else if (k === 'shot') await shot(v);
    else console.log('unknown action', a);
  }
  await b.close();
})();
