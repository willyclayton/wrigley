// Run against a frozen Pages build. BASE=http://127.0.0.1:5181/ node scripts/walk-check.cjs [390|1120]
// It draws, which is slow without a graphics card: give a width to run the two sizes side by side.
// Requires Playwright and Chromium. Set CHROME to use a system executable.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

async function check(browser, width, height) {
  const page = await browser.newPage({viewport: {width, height}, hasTouch: width < 600});
  page.setDefaultTimeout(240000);
  const issues = [];
  page.on('pageerror', e => issues.push(e.message));
  // WebGL program compilation failures can leave a working UI and missing meshes.
  page.on('console', m => { if (m.type() === 'error') issues.push(m.text()); });
  await page.goto(process.env.BASE || 'http://127.0.0.1:5181/');
  await page.waitForSelector('#loading.done', {state: 'attached'});
  await page.evaluate(() => { engine.animOn = false; }); // one frame for each picture, not one after another; scripts/errors.cjs runs the moving park
  const out = process.env.OUT || '/tmp/wrigley-walk';
  fs.mkdirSync(out, {recursive:true});
  for (const [feet, title] of [[0,'Marquee (Clark & Addison)'], [164,'Main concourse'], [190,'Up the steps'], [220,'Lower grandstand'], [Infinity,'Behind home plate']]) {
    await page.locator('#walk-progress').evaluate((el, d) => {
      el.value = String(Math.min(+el.max, d));
      el.dispatchEvent(new Event('input', {bubbles:true}));
    }, feet);
    assert.equal(await page.innerText('#walk-title'), title);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.screenshot({path: path.join(out, width + '-' + feet + '.png')});
    assert.deepEqual(issues, []);
    console.log(width, title);
  }
  await page.close();
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME, args:['--enable-unsafe-swiftshader']});
  try {
    for (const [w, h] of [[390, 740], [1120, 660]]) if (!process.argv[2] || +process.argv[2] === w) await check(browser, w, h);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
