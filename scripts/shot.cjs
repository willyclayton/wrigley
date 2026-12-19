// Render the model from given cameras.  node scripts/shot.cjs <outdir> <year>[@<minutes after midnight>][~sunny|cloudy|overcast][%<city seconds>][^<game seconds>]:<name>:<u>,<v>,<h>,<lookU>,<lookV>,<lookH>[,<vfov>] ...
// Field feet: origin at home plate, +u down the right-field line, +v down the left-field line. Needs the dev server on 127.0.0.1:5173.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [out, ...shots] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const W = +(process.env.W || 1280), H = +(process.env.H || 800);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.log('[pageerror]', e.message.slice(0, 400)));
  p.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text().slice(0, 300)); });
  let cur = null;
  for (const s of shots) {
    const [year, name, cam] = s.split(':'); const n = cam.split(',').map(Number);
    if (year !== cur) {
      const yy = year.slice(0, 4), tt = (/@(\d+)/.exec(year) || [])[1], ww = (/~(\w+)/.exec(year) || [])[1], kk = (/%([\d.]+)/.exec(year) || [])[1], gg = (/\^(-?[\d.]+)/.exec(year) || [])[1] ?? process.env.G;
      await p.goto((process.env.BASE || 'http://127.0.0.1:5173/app.html') + '#y=' + yy + (tt ? '&t=' + tt : '') + (ww ? '&w=' + ww : '') + (kk ? '&k=' + kk : '') + (gg ? '&g=' + gg : '')); await p.reload();
      await p.waitForFunction(() => window.engine && engine.worlds && engine.worlds.size > 0, null, { timeout: 90000 }); await p.waitForTimeout(3500);
      await p.addStyleTag({ content: 'body > :not(#gl):not(#stage), header, nav, #timeline, #panel, #pad { display: none !important }' }); cur = year;
    }
    await p.evaluate(([n]) => { const e = engine, cam = e.camera; e.setPad(0, 0); e.free = true; e.walking = false; e.controls.enabled = false;
      cam.position.set(n[0], n[2], -n[1]); cam.up.set(0, 1, 0); cam.lookAt(n[3], n[5], -n[4]); cam.fov = n[6] || 50; cam.near = 0.5; cam.updateProjectionMatrix(); }, [n]);
    await p.waitForTimeout(1500); await p.locator('#gl').screenshot({ path: path.join(out, year + '-' + name + '.png'), timeout: 180000 }); console.log('wrote', year + '-' + name);
  }
  await b.close();
})();
