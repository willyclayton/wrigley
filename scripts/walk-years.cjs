// The walk in from any year, and the row of views: what the controls do, without drawing (about a minute).
//   BASE=http://127.0.0.1:5181/ node scripts/walk-years.cjs
// scripts/route-check.cjs tests the routes against the built park; scripts/walk-check.cjs takes the pictures.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 780 }, hasTouch: true }), issues = [];
    page.setDefaultTimeout(90000);
    page.on('pageerror', e => issues.push(e.message)); page.on('console', m => { if (m.type() === 'error') issues.push(m.text()); });
    await page.addInitScript(() => { for (const m of ['drawArrays', 'drawElements', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[m] = () => {}; });
    await page.goto(process.env.BASE || 'http://127.0.0.1:5181/');
    await page.waitForSelector('#loading.done', { state: 'attached' });
    const text = s => page.innerText(s), click = s => page.locator(s).click(), arriving = () => page.evaluate(() => document.body.classList.contains('arriving'));
    const built = y => page.waitForFunction(y => engine.viewYear === y && document.querySelector('#building').hidden, y);
    const seek = f => page.locator('#walk-progress').evaluate((el, f) => { el.value = String(+el.max * f); el.dispatchEvent(new Event('input', { bubbles: true })); }, f);
    const at = () => page.evaluate(() => { const e = document.querySelector('#walk-progress'); return +e.value / +e.max; });

    // a year picked at the gate keeps the visitor at the gate
    await click('#walk .year-launch'); await click('#yearpick [data-y="1932"]'); await built(1932);
    assert.ok(await arriving()); assert.equal(await text('#walk .year-launch'), '1932'); assert.equal(await text('#walk-toggle'), 'Walk to my seat');
    assert.match(await text('#walk-note'), /goes up in 1934/); assert.match(await text('#walk-game'), /1932 ·/); assert.match(page.url(), /#y=1932&walk=0$/);
    // and part of the way in, it keeps the place: the same stage of the route of the other park
    for (const [f, title] of [[0.55, /Under the grandstand/], [0.8, /Up the steps/], [1, /Behind home plate/]]) {
      await seek(f); await click('#walk .year-launch'); await click('#yearpick .jumps [data-y="1914"]'); await built(1914);
      assert.match(await text('#walk-title'), title);
      await click('#walk .year-launch'); await click('#yearpick [data-y="1932"]'); await built(1932);
      assert.ok(Math.abs(await at() - f) < 0.02, `came back to ${await at()}, not ${f}`);
    }
    assert.equal(await text('#walk-skip'), 'Start over');
    console.log('A year can be picked anywhere along the walk');

    // one tap on a view leaves the walk and flies there
    const view = async id => { const t = Date.now(); await page.locator(`#views [data-view=${id}]`).click(); await page.waitForFunction(() => !engine.tween); return (Date.now() - t) / 1000; };
    const bleachers = await view('bleachers');
    assert.ok(!await arriving()); assert.equal(await page.getAttribute('#views [data-view=bleachers]', 'aria-pressed'), 'true');
    const back = await view('aerial'); assert.ok(bleachers < 4 && back < 4, `flights took ${bleachers} and ${back} s`);
    assert.equal(await page.locator('#views [data-view=concourse]').isVisible(), true);
    console.log(`Every view is one tap away (flights ${bleachers.toFixed(1)} and ${back.toFixed(1)} s with the tap)`);

    // the dock sets off at once, in the year on screen
    await click('#walk-in'); assert.ok(await arriving()); assert.equal(await text('#walk-toggle'), 'Pause'); assert.equal(await text('#walk .year-launch'), '1932');
    await page.waitForFunction(() => +document.querySelector('#walk-progress').value > 12);
    // changing year while moving goes on moving
    await click('#walk .year-launch'); assert.equal(await page.textContent('#walk-toggle'), 'Resume walk'); await click('#yearpick .jumps [data-y="1988"]'); await built(1988);
    assert.equal(await text('#walk-toggle'), 'Pause'); assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#views')).visibility), 'hidden');
    await page.keyboard.press('Escape'); assert.ok(!await arriving()); assert.equal(await text('#year'), '1988');
    await page.evaluate(() => document.activeElement.blur()); await page.keyboard.press('g'); assert.ok(await arriving());
    const t0 = Date.now(); await page.waitForFunction(() => document.querySelector('#walk-title').textContent === 'Behind home plate'); const took = (Date.now() - t0) / 1000;
    assert.ok(took > 24 && took < 40, `the walk took ${took} s`);
    await click('#walk-toggle'); assert.ok(!await arriving()); assert.equal(await page.getAttribute('#views [data-view=seat]', 'aria-pressed'), 'true');
    console.log(`The walk sets off from the dock and takes ${took.toFixed(0)} s`);
    assert.deepEqual(issues, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
