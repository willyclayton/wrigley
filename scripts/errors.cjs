// Load the app for one year and print any page errors. Usage: node scripts/errors.cjs <year> (env BASE as for shot.cjs)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 400, height: 300 } });
  p.on('pageerror', e => console.log('[pageerror]', e.stack.slice(0, 1500)));
  await p.goto((process.env.BASE || 'http://127.0.0.1:5173/app.html') + '#y=' + process.argv[2]); await p.waitForTimeout(40000); await b.close();
})();
