// Run against a frozen build with BASE=http://127.0.0.1:5181/ node scripts/tour-check.cjs
// Set CHROME for system Chromium. LAYOUT_ONLY=1 skips GPU draws for slow CI.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME, args:['--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({viewport:{width:375,height:710},hasTouch:true,reducedMotion:'reduce'});
    const issues = [];
    page.setDefaultTimeout(240000);
    page.on('pageerror',e=>issues.push(e.message));
    page.on('console',m=>{ if (m.type()==='error' && !/spotify/.test(m.location().url)) issues.push(m.text()); });
    if (process.env.LAYOUT_ONLY === '1') {
      await page.addInitScript(() => {
        for (const method of ['drawArrays','drawElements','drawElementsInstanced','drawArraysInstanced']) {
          WebGL2RenderingContext.prototype[method] = () => {};
        }
      });
    }
    const click = selector=>page.locator(selector).click();
    const ready = async () => {
      await page.locator('#tour:not([aria-busy])').waitFor();
      await page.waitForSelector('#building',{state:'hidden'});
    };
    await page.goto(process.env.BASE || 'http://127.0.0.1:5181/');
    await page.locator('#loading.done').waitFor({state:'attached'});
    await click('#walk-tour');
    await ready();
    assert.equal(await page.innerText('#tour-pause'),'Play');
    await click('#tour-chapters');
    assert.equal(await page.locator('#chapter-list .chapter-thumb').count(),13);
    for (let i=0;i<13;i++) {
      await page.locator('.chapter-thumb').nth(i).click();
      await page.waitForFunction(()=>document.querySelector('#chapter-photo img')?.naturalWidth>0);
      assert.ok(await page.locator('#chapter-photo .photo-credit a').count());
      await click('#archive-back');
    }
    await page.keyboard.press('Escape');
    await page.locator('#chapter-list').waitFor({state:'hidden'});
    assert.equal(await page.innerText('#tour-pause'),'Play');
    await click('#tour-stops button:nth-child(11)');
    await ready();
    const sunset = page.locator('#sunset-time');
    assert.equal(await sunset.inputValue(),await sunset.getAttribute('max'));
    await sunset.press('Home');
    assert.equal(await sunset.inputValue(),await sunset.getAttribute('min'));
    console.log('Every old photograph and twilight controls passed');
    await click('#tour-stops button:nth-child(10)');
    await ready();
    assert.equal(await page.innerText('#tour-title'),'1970 meets 2025');
    await page.locator('#divider').press('ArrowRight');
    assert.equal(await page.getAttribute('#divider','aria-valuenow'),'55');
    await click('#tour-take');
    assert.equal(await page.innerText('#year'),'1970');
    await click('#comparebar [data-side=b]');
    await click('#yearpick .jumps [data-y="1914"]');
    await page.waitForFunction(()=>document.querySelector('.splitlabel.r')?.textContent==='1914');
    await click('#comparebar [data-close]');
    await click('#year');
    await click('#yearpick .jumps [data-y="1914"]');
    assert.equal(await page.innerText('#year'),'1914');
    await click('#year');
    await page.fill('#yp-in','1970');
    await page.locator('#yp-in').press('Enter');
    assert.equal(await page.innerText('#year'),'1970');
    console.log('Phone year jumps, reduced motion and comparison passed');
    await page.setViewportSize({width:1280,height:800});
    for (const year of ['1914','1970']) {
      await click('#dock .jumps [data-y="'+year+'"]');
      assert.equal(await page.innerText('#year'),year);
    }
    await click('#tour-launch');
    await ready();
    await click('#tour-stops button:last-child');
    await ready();
    assert.equal(await page.innerText('#tour-next'),'Start exploring');
    await click('#tour-take'); // Watch again
    await ready();
    assert.equal(await page.innerText('#tour-title'),'Meet at the marquee');
    await click('#tour-stops button:nth-child(12)');
    await ready();
    assert.equal(await page.evaluate(()=>engine.celebrating),true);
    await click('#tour-take'); // Stay here, for the celebration with its own bar
    await page.locator('#win').waitFor();
    assert.equal(await page.evaluate(()=>engine.celebrating),true);
    await click('#win-stop');
    assert.equal(await page.evaluate(()=>engine.celebrating),false);
    assert.deepEqual(issues,[]);
    console.log('Desktop shortcuts and the end of the tour passed');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
