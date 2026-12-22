// BASE=http://127.0.0.1:5181/ CHROME=/usr/bin/chromium node scripts/demo-playback.cjs
// Use LAYOUT_ONLY=1 for input and clock checks on software-rendered CI.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({viewport:{width:390,height:740},hasTouch:true,reducedMotion:'no-preference'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(150000);
    if (process.env.LAYOUT_ONLY === '1') {
      await page.addInitScript(() => {
        for (const method of ['drawArrays','drawElements','drawElementsInstanced','drawArraysInstanced']) {
          WebGL2RenderingContext.prototype[method] = () => {};
        }
      });
    }
    const chapter = async n => {
      await page.waitForFunction(i => document.querySelector('#demo:not([aria-busy]) #demo-stops button:nth-child('+i+')[aria-current=true]') !== null,n);
      assert.equal(await page.innerText('#demo-pause'),'Pause');
      console.log(n,await page.innerText('#demo-title'));
    };
    const progress = () => page.evaluate(()=>parseFloat(document.querySelector('#demo-stops [aria-current=true]').style.getPropertyValue('--fill')));
    const advancing = async () => {
      const before = await progress();
      await page.waitForTimeout(450);
      assert.ok(await progress()>before,'Playback stalled during interaction');
    };
    await page.goto((process.env.BASE || 'http://127.0.0.1:5181/')+'#demo');
    await chapter(1);
    const touch = await page.context().newCDPSession(page);
    const gesture = (type,x) => touch.send('Input.dispatchTouchEvent',{type,touchPoints:x ? [{x,y:238}]:[]});
    await gesture('touchStart',80);
    await gesture('touchMove',190);
    await advancing();
    await gesture('touchEnd');
    await chapter(2);
    await page.setViewportSize({width:1200,height:760});
    await page.mouse.move(410,260);
    await page.mouse.down();
    await page.mouse.move(535,320,{steps:4});
    await advancing();
    await page.mouse.up();
    await page.mouse.wheel(0,-60);
    await advancing();
    await chapter(3);
    await page.click('#demo-pause');
    const paused = await progress();
    await page.mouse.click(660,285);
    await page.waitForTimeout(300);
    assert.equal(await progress(),paused);
    await page.click('#demo-pause');
    await chapter(4);
    // Grab the handle during its centered lead-in, before the animated sweep.
    const knob = await page.locator('#divider span').boundingBox();
    await page.mouse.move(knob.x+knob.width/2,knob.y+knob.height/2);
    await page.mouse.down();
    await page.mouse.move(360,300,{steps:4});
    await page.mouse.up();
    await advancing();
    assert.equal(await page.getAttribute('#divider','aria-valuenow'),'30');
    await chapter(5);
    await page.mouse.click(590,300);
    await advancing();
    await chapter(6);
    await chapter(7);
    const time = page.locator('#sunset-time');
    await time.press('End');
    await advancing();
    assert.equal(await time.inputValue(),await time.getAttribute('max'));
    await chapter(8);
    await chapter(1);
    await page.click('#demo-exit');
    await page.waitForSelector('#dock');
    assert.deepEqual(errors,[]);
    console.log('Continuous gestures, explicit pause, loop and exit passed');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
