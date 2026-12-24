// A picture drawn in code gives its canvas back once the graphics card has it, and is drawn again if it is wanted again
// (src/scene/canvas.ts). So each must come out the same the second time. Draws every one twice and compares.
//   BASE=http://127.0.0.1:5185/app.html node scripts/paint-check.cjs 1914 1969 2025
const { chromium } = require('playwright');
(async () => {
  const years = process.argv.slice(2).length ? process.argv.slice(2) : ['1914', '1969', '2025']; let bad = 0;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 320, height: 240 } }); p.on('pageerror', e => { bad++; console.log('PAGEERROR', e.message); });
  await p.route('**/*', r => /^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.request().url()) ? r.continue() : r.abort());
  await p.goto(`${process.env.BASE || 'http://127.0.0.1:5173/app.html'}?lq#y=${years[0]}&hl=0`); await p.waitForSelector('#loading.done', { state: 'attached', timeout: 60000 }); await p.evaluate(() => { engine.animOn = false; });
  for (const y of years) {
    await p.evaluate(y => { engine.setYear(+y); }, y); await p.waitForTimeout(800);
    const r = await p.evaluate(() => {
      const T = new Map(), cv = document.createElement('canvas'), c = cv.getContext('2d', { willReadFrequently: true });
      const px = t => { const i = t.source.data; cv.width = i.width; cv.height = i.height; c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; };
      engine.scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const [k, v] of Object.entries(m)) if (v?.isTexture && v.userData.sheet) T.set(v.source.uuid, [v, `${o.userData.feature || o.name || '?'}.${k}`]); });
      const off = []; for (const [t, who] of T.values()) { const a = px(t), w = cv.width, h = cv.height; t.source.data = null; const d = px(t); let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - d[i]); if (a.length !== d.length || s / a.length > 0.02) off.push(`${who} ${w}x${h} ${(s / a.length).toFixed(2)}`); t.source.data = null; }
      return [T.size, off];
    });
    bad += r[1].length; console.log(y, r[0], 'pictures,', r[1].length, 'differ', r[1].slice(0, 20).join('; '));
  }
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message.slice(0, 300)); process.exit(1); });
