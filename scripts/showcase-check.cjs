// Run against a frozen build with BASE=http://127.0.0.1:5181/ node scripts/showcase-check.cjs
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
    page.on('console',m=>{ if (m.type()==='error') issues.push(m.text()); });
    if (process.env.LAYOUT_ONLY === '1') {
      await page.addInitScript(() => {
        for (const method of ['drawArrays','drawElements','drawElementsInstanced','drawArraysInstanced']) {
          WebGL2RenderingContext.prototype[method] = () => {};
        }
      });
    }
    const click = selector=>page.locator(selector).click();
    const ready = async () => {
      await page.locator('#demo:not([aria-busy])').waitFor();
      await page.waitForSelector('#building',{state:'hidden'});
    };
    await page.goto(process.env.BASE || 'http://127.0.0.1:5181/');
    await page.locator('#loading.done').waitFor({state:'attached'});
    await click('#walk-demo');
    await ready();
    assert.equal(await page.innerText('#demo-pause'),'Play');
    await click('#demo-stops button:nth-child(4)');
    await ready();
    assert.equal(await page.innerText('#demo-title'),'1970 meets 2025');
    await page.locator('#divider').press('ArrowRight');
    assert.equal(await page.getAttribute('#divider','aria-valuenow'),'55');
    await click('#demo-take');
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
    await click('#demo-launch');
    await ready();
    await click('#demo-stops button:last-child');
    await ready();
    await click('#demo-archive [data-archive=photos]');
    await page.locator('#panel.open [data-tab=photos].on').waitFor();
    assert.deepEqual(issues,[]);
    console.log('Desktop shortcuts and archive handoff passed');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
