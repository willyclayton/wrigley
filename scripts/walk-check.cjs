// Run against a frozen Pages build. BASE=http://127.0.0.1:5181/ node scripts/walk-check.cjs
// Requires Playwright and Chromium. Set CHROME to use a system executable.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

async function check(browser, width, height) {
  const page = await browser.newPage({viewport: {width, height}, hasTouch: width < 600});
  page.set_default_timeout(240000);
  const issues = [];
  page.on('pageerror', e => issues.push(e.message));
  // WebGL program compilation failures can leave a working UI and missing meshes.
  page.on('console', m => { if (m.type() === 'error') issues.push(m.text()); });
  await page.goto(process.env.BASE || 'http://127.0.0.1:5181/');
  await page.waitForSelector('#loading.done', {state: 'attached'});
  const out = process.env.OUT || '/tmp/wrigley-walk';
  fs.mkdirSync(out, {recursive:true});
  for (const [feet, title] of [[0,'Clark & Addison'], [164,'Main concourse'], [190,'Up the steps'], [220,'Lower grandstand'], [Infinity,'Behind home plate']]) {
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
    await check(browser,390,740);
    await check(browser,1120,660);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
