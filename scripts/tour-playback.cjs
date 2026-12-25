// The tour from its first stop to its last by itself, with a visitor's hands on it on the way.
// BASE=http://127.0.0.1:5185/app.html CHROME=/usr/bin/chromium LAYOUT_ONLY=1 node scripts/tour-playback.cjs   (it lasts as long as the tour)
// PART=1 stops 1 to 8, PART=2 from 8 to the end: run the two side by side and it takes a minute.
// LAYOUT_ONLY=1 stubs the drawing calls, for input and clock checks on software WebGL.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const TITLES = ['Meet at the marquee', 'Under the grandstand', 'Behind home plate', 'On the field', 'In the bleachers', 'Beyond the ivy', 'A rooftop seat', 'Where it began', 'Before it was red', '1970 meets 2025', 'Under the lights', 'Cubs win!', 'Now it’s yours'];
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 740 }, hasTouch: true, reducedMotion: 'no-preference' });
    const errors = []; page.on('pageerror', e => errors.push(e.message)); page.setDefaultTimeout(150000);
    if (process.env.LAYOUT_ONLY === '1') await page.addInitScript(() => { for (const m of ['drawArrays', 'drawElements', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[m] = () => {}; });
    const stop = async n => {
      await page.waitForFunction(i => document.querySelector(`#tour:not([aria-busy]) #tour-stops button:nth-child(${i})[aria-current=true]`) !== null, n);
      assert.equal(await page.innerText('#tour-title'), TITLES[n - 1]); if (n < TITLES.length) assert.equal(await page.innerText('#tour-pause'), 'Pause'); console.log(n, TITLES[n - 1]);
    };
    const progress = () => page.evaluate(() => parseFloat(document.querySelector('#tour-stops [aria-current=true]').style.getPropertyValue('--fill')));
    const advancing = async () => { const was = await progress(); await page.waitForTimeout(450); assert.ok(await progress() > was, 'the tour stood still while the visitor moved'); };
    const state = () => page.evaluate(() => ({ year: engine.viewYear, win: engine.celebrating, ring: engine.circling, dark: engine.darkness(), at: engine.camera.position.toArray() }));
    await page.goto((process.env.BASE || 'http://127.0.0.1:5185/app.html') + '#tour');
    const part = process.env.PART; await stop(1);
    if (part !== '2') {
    const touch = await page.context().newCDPSession(page), gesture = (type, x) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: 238 }] : [] });
    await gesture('touchStart', 80); await gesture('touchMove', 190); await advancing(); await gesture('touchEnd');
    await stop(2);
    await page.setViewportSize({ width: 1200, height: 760 });
    await page.mouse.move(410, 260); await page.mouse.down(); await page.mouse.move(535, 320, { steps: 4 }); await advancing(); await page.mouse.up();
    await page.mouse.wheel(0, -60); await advancing();
    await stop(3);
    await page.click('#tour-pause'); const paused = await progress(); await page.mouse.click(660, 285); await page.waitForTimeout(300); assert.equal(await progress(), paused);
    await page.click('#tour-pause'); await page.click('#tour-next'); // Next goes on at once
    await stop(4); await page.mouse.click(590, 300); await advancing(); // a click on the picture does not move the visitor, or stop the tour
    for (const n of [5, 6, 7]) await stop(n);
    } else { await page.setViewportSize({ width: 1200, height: 760 }); await page.click('#tour-stops button:nth-child(8)'); }
    await stop(8); if (part === '1') { assert.deepEqual(errors, []); return console.log('The first half passed'); }
    let s = await state(); assert.equal(s.year, 1914); assert.equal(s.ring, true); // round the first park
    await page.waitForTimeout(300); await page.mouse.move(600, 260); await page.mouse.down(); await page.mouse.move(660, 270, { steps: 4 }); await page.mouse.up(); assert.equal((await state()).ring, false); await advancing(); // whoever takes hold of it has it
    await stop(9); assert.equal((await state()).year, 1937);
    await stop(10);
    const knob = await page.locator('#divider span').boundingBox(); // during its centered lead-in, before the sweep
    await page.mouse.move(knob.x + knob.width / 2, knob.y + knob.height / 2); await page.mouse.down(); await page.mouse.move(360, 300, { steps: 4 }); await page.mouse.up(); await advancing();
    assert.equal(await page.getAttribute('#divider', 'aria-valuenow'), '30');
    await stop(11); assert.equal((await state()).year, 2025);
    const time = page.locator('#sunset-time'); await time.press('End'); await advancing(); assert.equal(await time.inputValue(), await time.getAttribute('max'));
    await stop(12); s = await state(); assert.equal(s.win, true); assert.equal(s.ring, true); assert.ok(s.dark > 0.5, 'the lights flash after dark');
    await stop(13); s = await state(); assert.equal(s.win, false); assert.ok(s.dark < 0.2);
    await page.waitForTimeout(8500); assert.equal(await page.innerText('#tour-title'), TITLES[12]); // it rests here and does not start again
    assert.equal(await page.isVisible('#tour-pause'), false); await page.click('#tour-next'); await page.waitForSelector('#dock'); assert.equal(await page.isVisible('#tour'), false); assert.equal(await page.innerText('#year'), '2025');
    assert.deepEqual(errors, []); console.log('The whole tour, hands on it, pause, next and the end: passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
