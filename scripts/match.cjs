// Photo-match check: render the model from a photograph's camera and put the two side by side.
//   node scripts/match.cjs <year> <photo path> <out name> <u> <v> <height> <lookU> <lookV> <lookHeight> <hfov deg> [roll deg]
// Coordinates are field feet: origin at today's home plate, +u down the right-field line, +v down the
// left-field line, height above the field. hfov is the horizontal field of view of the photograph.
// Needs the dev server on 127.0.0.1:5173. Writes match/<name>.png (photo | model | 50% blend).
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path');
(async () => {
  const [year, photo, name, ...c] = process.argv.slice(2); const n = c.map(Number); const roll = n[7] || 0;
  const size = JSON.parse(execFileSync('python3', ['-c', 'import sys,json;from PIL import Image;print(json.dumps(Image.open(sys.argv[1]).size))', photo]).toString());
  const W = 1100, H = Math.max(240, Math.min(1400, Math.round(W * size[1] / size[0])));
  const out = process.env.MATCH_OUT || 'match'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.log('[pageerror]', e.message.slice(0, 300)));
  await p.goto('http://127.0.0.1:5173/app.html#y=' + year); await p.waitForFunction(() => window.engine && engine.worlds && engine.worlds.size > 0, null, { timeout: 60000 }); await p.waitForTimeout(3500);
  await p.addStyleTag({ content: 'body > :not(#gl):not(#stage), header, nav, #timeline, #panel, #pad { display: none !important }' });
  await p.evaluate(([n, roll, W, H]) => { const e = engine, cam = e.camera; e.setPad(0, 0); e.free = true; e.walking = false; e.controls.enabled = false;
    cam.position.set(n[0], n[2], -n[1]); cam.up.set(0, 1, 0); cam.lookAt(n[3], n[5], -n[4]); cam.rotateZ(roll * Math.PI / 180);
    cam.aspect = W / H; cam.fov = 2 * Math.atan(Math.tan(n[6] * Math.PI / 360) / cam.aspect) * 180 / Math.PI; cam.near = 0.5; cam.updateProjectionMatrix(); }, [n, roll, W, H]);
  await p.waitForTimeout(2500); const model = path.join(out, name + '-model.png'); await p.locator('#gl').screenshot({ path: model }); await b.close();
  execFileSync('python3', ['-c', `
import sys
from PIL import Image
ph=Image.open(sys.argv[1]).convert('RGB'); m=Image.open(sys.argv[2]).convert('RGB'); ph=ph.resize(m.size)
o=Image.new('RGB',(m.width,m.height*3+8),(255,0,255)); o.paste(ph,(0,0)); o.paste(m,(0,m.height+4)); o.paste(Image.blend(ph,m,0.5),(0,m.height*2+8)); o.save(sys.argv[3])
`, photo, model, path.join(out, name + '.png')]);
  console.log('wrote', path.join(out, name + '.png'), W + 'x' + H);
})();
