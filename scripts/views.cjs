// Render the camera presets the way the view buttons do (engine.setView), so the pre-1923 frame shift and any per-era
// overrides are applied. shot.cjs takes raw coordinates and skips both.
//   node scripts/views.cjs <outdir> <year> <viewId>...    e.g. node scripts/views.cjs /tmp/v 1914 plate upper bleachers waveland
// Needs BASE (a frozen build from scripts/snapshot.sh). W and H set the size (default 800 x 500). Prints each camera in field feet.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [out, year, ...ids] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +(process.env.W || 800), height: +(process.env.H || 500) } });
  p.on('pageerror', e => console.log('[pageerror]', e.message.slice(0, 300)));
  await p.goto((process.env.BASE || 'http://127.0.0.1:5173/app.html') + '#y=' + year + (process.env.G ? '&g=' + process.env.G : '')); await p.reload();
  await p.waitForFunction(() => window.engine && engine.worlds && engine.worlds.size > 0, null, { timeout: 90000 }); await p.waitForTimeout(3500);
  await p.addStyleTag({ content: 'body > :not(#gl):not(#stage), header, nav, #timeline, #panel, #pad { display: none !important }' });
  for (const id of ids) {
    const ok = await p.evaluate(id => { engine.setPad && engine.setPad(0, 0); return engine.setView(id, true); }, id);
    if (ok === false) { console.log('hidden', year + '-' + id, '(no station that year)'); continue; }
    await p.waitForTimeout(2500);
    const c = await p.evaluate(() => { const q = engine.camera.position; return [q.x, -q.z, q.y].map(x => Math.round(x)); });
    await p.locator('#gl').screenshot({ path: path.join(out, year + '-' + id + '.png'), timeout: 180000 }); console.log('wrote', year + '-' + id, 'camera u,v,h =', c.join(','));
  }
  await b.close();
})();
