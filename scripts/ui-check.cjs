// What the controls do in awkward moments, without drawing (about a minute). Each check is a fault found in the interface
// test of 23 December 2026.   BASE=http://127.0.0.1:5181/ node scripts/ui-check.cjs [pattern]
// The pattern picks checks by name, so that the parts can run side by side: 'year|compare', '^(?!.*(year|compare))'.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.BASE || 'http://127.0.0.1:5181/', only = new RegExp(process.argv[2] || '');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--enable-unsafe-swiftshader'] }); let bad = 0;
  const open = async (hash, size = [1280, 800], before) => {
    const phone = size[0] < 900 && size[2] !== 'mouse', c = await browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: phone, isMobile: phone }), p = await c.newPage();
    p.setDefaultTimeout(60000); p.issues = []; p.on('pageerror', e => p.issues.push(e.message));
    await p.addInitScript(() => { for (const m of ['drawArrays', 'drawElements', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[m] = () => {}; });
    if (before) await before(p);
    await p.goto(BASE + hash); if (!before?.fails) await p.waitForSelector('#loading.done', { state: 'attached' });
    p.has = s => p.evaluate(s => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.opacity !== '0'; }, s);
    p.press = s => p.evaluate(s => { const e = document.querySelector(s); e.focus(); e.click(); }, s);
    p.focused = () => p.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id || a.className || a.tagName; });
    p.cam = () => p.evaluate(() => engine.camera.position.toArray().map(Math.round));
    p.still = () => p.waitForFunction(() => !engine.tween);
    p.built = y => p.waitForFunction(y => engine.viewYear === y && document.querySelector('#building').hidden, y);
    return p;
  };
  const check = async (name, f) => { if (!only.test(name)) return; const t = Date.now(); let pages = []; const o = async (...a) => { const p = await open(...a); pages.push(p); return p; };
    try { await f(o); for (const p of pages) assert.deepEqual(p.issues, []); console.log(`ok   ${name} (${((Date.now() - t) / 1000).toFixed(0)} s)`); } catch (e) { bad++; console.log(`FAIL ${name}: ${e.message.split('\n').slice(0, 6).join(' ')}`); }
    for (const p of pages) await p.context().close(); };

  await check('a tap that closes a menu leaves the camera alone', async o => {
    const p = await o('#y=1945', [390, 844]); await p.still(); const at = await p.cam();
    for (const s of ['#more', '#year']) { await p.press(s); const y = s === '#year' ? await p.evaluate(() => { const a = document.querySelector('#yearpick').getBoundingClientRect().bottom, b = document.querySelector('#timeline').getBoundingClientRect().top; if (b - a < 8) throw new Error('no park to tap'); return (a + b) / 2; }) : 400; await p.touchscreen.tap(200, y); await p.waitForTimeout(300); assert.deepEqual(await p.cam(), at); }
    assert.equal(await p.has('#yearpick'), false); assert.equal(await p.has('#menu'), false);
  });
  await check('compare: closing returns to the year it began in, by daylight', async o => {
    const p = await o('#y=2025'); await p.press('#q-compare'); await p.built(1937); assert.ok(await p.evaluate(() => engine.darkness()) < 0.2);
    await p.press('#comparebar [data-swap]'); await p.waitForTimeout(400); assert.equal(await p.evaluate(() => document.activeElement.dataset.swap), '1');
    await p.press('#comparebar [data-swap]'); await p.built(1937); await p.press('#comparebar [data-close]'); await p.built(2025); assert.equal(await p.focused(), 'q-compare');
  });
  await check('compare: a standing view uses the earlier year', async o => {
    const p = await o('#y=2025&c=1914&v=seat'); await p.waitForFunction(() => engine.worlds.has(1914)); await p.waitForTimeout(400); const both = await p.cam();
    await p.press('#comparebar [data-close]'); await p.waitForTimeout(400); const now = await p.cam(); assert.notDeepEqual(both, now);
    const q = await o('#y=1914&v=seat'); assert.deepEqual(await q.cam(), both);
  });
  await check('Escape works from every slider, and closes one thing at a time', async o => {
    const p = await o('#y=1945&walk=30'); await p.focus('#walk-progress'); await p.press('#walk .year-launch'); await p.waitForTimeout(200); await p.focus('#yp-in');
    await p.keyboard.press('Escape'); assert.equal(await p.has('#yearpick'), false); assert.equal(await p.has('#walk'), true); assert.equal(await p.focused(), 'year-launch');
    await p.focus('#walk-progress'); await p.keyboard.press('Escape'); assert.equal(await p.has('#walk'), false);
    await p.press('#more'); await p.press('#q-time'); await p.focus('#tb-range'); await p.keyboard.press('Escape'); assert.equal(await p.has('#timebox'), false); assert.equal(await p.focused(), 'more');
  });
  await check('focus returns when things close, and dialogs hold it', async o => {
    const p = await o('#y=1945'); await p.press('#more'); await p.press('#t-help'); assert.equal(await p.focused(), 'help-card'); assert.ok(await p.evaluate(() => document.querySelector('#top').inert));
    await p.keyboard.press('Escape'); assert.equal(await p.focused(), 'more'); assert.ok(!await p.evaluate(() => document.querySelector('#top').inert));
    await p.press('#q-info'); await p.press('[data-tab=photos]'); await p.press('.ph'); assert.equal(await p.focused(), 'x'); await p.keyboard.press('Escape'); assert.equal(await p.focused(), 'ph');
    await p.press('#panel-x'); await p.waitForTimeout(500); assert.equal(await p.focused(), 'q-info');
  });
  await check('letters do nothing under the year picker, and it follows the timeline', async o => {
    const p = await o('#y=2025'); await p.press('#year'); await p.focus('#timeline'); await p.keyboard.press('Home'); assert.equal(await p.textContent('#yp-grid .on'), '1914');
    for (const k of ['g', 'c', 'h']) await p.keyboard.press(k); assert.equal(await p.has('#walk'), false); assert.equal(await p.has('#comparebar'), false); assert.equal(await p.has('#panel'), false);
  });
  await check('a cancelled year picker lets the walk go on', async o => {
    const p = await o('#y=1945'); await p.press('#walk-in'); await p.waitForFunction(() => +document.querySelector('#walk-progress').value > 0); await p.press('#walk .year-launch'); assert.equal(await p.textContent('#walk-toggle'), 'Resume walk'); await p.press('#yp-x'); assert.equal(await p.textContent('#walk-toggle'), 'Pause');
  });
  await check('a look aside eases back by the end of the walk', async o => {
    const p = await o('#y=1945'); await p.press('#walk-in'); await p.mouse.move(600, 300); await p.mouse.down(); await p.mouse.move(100, 300, { steps: 8 }); await p.mouse.up();
    const yaw = () => p.evaluate(() => engine.headYaw), a = await yaw(); assert.ok(Math.abs(a) > 1, `turned ${a}`); await p.waitForTimeout(6000); assert.ok(Math.abs(await yaw()) < 0.12);
    await p.press('#walk-toggle'); await p.mouse.down(); await p.mouse.move(300, 300, { steps: 8 }); await p.mouse.up(); const b = await yaw(); await p.waitForTimeout(700); assert.equal(await yaw(), b);
  });
  await check('a schedule that fails says so and can be asked for again', async o => {
    let down = true; const p = await o('#y=1951', [1280, 800], p => p.route('**/1950s.json', r => down ? r.abort() : r.continue()));
    await p.press('#q-info'); await p.press('[data-tab=season]'); await p.waitForSelector('[data-retry]'); down = false; await p.press('[data-retry]'); await p.waitForSelector('#panel-body .sched'); assert.equal(await p.locator('[data-retry]').count(), 0);
  });
  await check('a slow schedule shows that the year is loading', async o => {
    const p = await o('#y=2025', [1280, 800], p => p.route('**/1950s.json', async r => { await new Promise(s => setTimeout(s, 2500)); await r.continue(); }));
    await p.press('#year'); await p.press('#yp-grid [data-y="1955"]'); await p.waitForFunction(() => /1955/.test(document.querySelector('#building:not([hidden])')?.textContent ?? '')); await p.built(1955);
  });
  await check('a page that cannot start says so', async o => {
    const no = p => p.route('**/context.json', r => r.abort()); no.fails = true; const p = await o('#y=1945', [390, 844], no);
    await p.waitForSelector('#load-retry:not([hidden])'); assert.match(await p.textContent('#load-msg'), /could not be loaded/); p.issues.length = 0;
  });
  await check('links opened in the same tab are obeyed whole', async o => {
    const p = await o('#y=2025'); await p.evaluate(() => { location.hash = '#y=1960&c=1914'; }); await p.built(1960); await p.waitForSelector('#comparebar [data-side=b]:has-text("1914")');
    await p.evaluate(() => { location.hash = '#y=1945&walk=50'; }); await p.built(1945); await p.waitForFunction(() => { const e = document.querySelector('#walk-progress'); return Math.abs(e.value / e.max - 0.5) < 0.02; });
    const q = await o('#y=1945&c=abc&t=abc'); assert.equal(await q.has('#comparebar'), false); assert.match(await q.textContent('#tb-clock'), /\d:\d\d/);
  });
  await check('the header and the model agree after quick changes of year', async o => {
    const p = await o('#y=2025'), agree = async (y, c = null) => { await p.waitForFunction(([y, c]) => engine.viewYear === y && engine.yearB === c && document.querySelector('#building').hidden && document.querySelector('#fade').hidden, [y, c]); assert.equal(await p.textContent('#year'), String(y)); if (c) assert.equal(await p.textContent('.splitlabel.l'), String(y)); };
    await p.press('#dock [data-y="1970"]'); await p.waitForTimeout(20); await p.press('#dock [data-y="2025"]'); await p.waitForTimeout(3500); await agree(2025);
    await p.press('#dock [data-y="1937"]'); await p.waitForTimeout(15); await p.press('#q-compare'); await p.waitForTimeout(3500); await agree(1937, 2025); await p.press('#comparebar [data-close]');
    for (const ms of [120, 155, 170]) { const y = await p.evaluate(() => engine.viewYear); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(ms); await p.keyboard.press('c'); await p.waitForTimeout(2500); await agree(y + 1, 2025); await p.press('#comparebar [data-close]'); }
  });
  await check('Escape puts away the panel, then the view, then the comparison', async o => {
    const p = await o('#y=1945&v=plate&c=2025'); await p.waitForFunction(() => engine.worlds.has(2025)); await p.waitForTimeout(300); await p.press('#q-info'); const lit = () => p.evaluate(() => document.querySelector('#views .on')?.dataset.view ?? '');
    await p.keyboard.press('Escape'); assert.equal(await p.evaluate(() => document.body.classList.contains('panel-open')), false); assert.equal(await lit(), 'plate');
    await p.keyboard.press('Escape'); assert.equal(await lit(), 'aerial'); assert.equal(await p.has('#comparebar'), true); await p.keyboard.press('Escape'); assert.equal(await p.has('#comparebar'), false);
  });
  await check('a year picked from a spot, in the tour, or in the walk keeps the place', async o => {
    const p = await o('#y=1945&v=plate'); await p.keyboard.down('w'); await p.waitForTimeout(500); await p.keyboard.up('w'); await p.waitForTimeout(100); assert.equal(await p.evaluate(() => document.querySelectorAll('#views .on').length), 0); const at = await p.cam();
    await p.press('#dock [data-y="1970"]'); await p.built(1970); assert.deepEqual(await p.cam(), at);
    await p.press('#t-tour'); await p.press('#tour-next'); const t = await p.textContent('#tour-title'); await p.press('#tour .year-launch'); await p.press('#yearpick .jumps [data-y="1988"]'); await p.built(1988); await p.waitForFunction(() => document.querySelector('#tour-year').textContent === '1988'); assert.equal(await p.textContent('#tour-title'), t);
    await p.press('#tour-exit'); await p.press('#walk-in'); await p.keyboard.press('4'); assert.equal(await p.has('#walk'), false); assert.equal(await p.evaluate(() => document.querySelector('#views .on').dataset.view), 'infield');
  });
  await check('leaving the demo goes back to where it began', async o => {
    const p = await o('#y=1937&v=bleachers'); await p.press('#demo-launch'); await p.waitForSelector('#demo:not([aria-busy])'); await p.waitForTimeout(500); await p.press('#demo-exit'); await p.built(1937); assert.equal(await p.evaluate(() => document.querySelector('#views .on').dataset.view), 'bleachers'); assert.match(p.url(), /y=1937&v=bleachers/);
  });
  await check('history jumps show the view they name', async o => {
    const p = await o('#y=1945'), lit = () => p.evaluate(() => document.querySelector('#views .on')?.dataset.view);
    await p.press('#q-info'); for (const [y, v] of [[1934, 'marquee'], [1960, 'marquee'], [1988, 'bleachers'], [1989, 'infield']]) { await p.press(`.ev[data-year="${y}"]`); await p.built(y); assert.equal(await lit(), v, String(y)); }
  });
  await check('what changed here: every year of the view, one step at a time, and the way back', async o => {
    const p = await o('#y=1945&v=marquee'), at = () => p.evaluate(() => [engine.viewYear, document.querySelector('#mem-year').textContent, document.querySelector('#alternate').textContent, [...document.querySelectorAll('#mem-years button')].map(b => (b.getAttribute('aria-pressed') === 'true' ? '*' : '') + b.textContent).join(' ')].join(' | '));
    await p.press('#rewind'); assert.ok(await p.has('#memory')); assert.ok(await p.has('#views')); assert.equal(await at(), '1945 | 1934 | Go to: 1934 | 1914 *1934 1960');
    await p.press('#mem-next'); await p.built(1960); assert.equal(await at(), '1960 | 1960 | Before: 1959 | 1914 1934 *1960'); assert.ok(await p.evaluate(() => document.querySelector('#mem-next').disabled));
    await p.press('#alternate'); await p.built(1959); assert.equal(await at(), '1959 | 1960 | After: 1960 | 1914 1934 *1960'); await p.press('#mem-years button'); await p.built(1914); assert.ok(await p.evaluate(() => document.querySelector('#mem-prev').disabled));
    await p.press('#views [data-view=plate]'); await p.waitForTimeout(300); assert.match(await at(), /1937/); assert.ok(await p.has('#memory')); await p.press('#return-year'); await p.built(1945); await p.press('#mem-x'); assert.equal(await p.has('#memory'), false); assert.ok(await p.has('#dock'));
  });
  await check('photographs stand in order of year, with a mark where the year on screen falls', async o => {
    const p = await o('#y=1984'), look = () => p.evaluate(() => { const l = [...document.querySelectorAll('#panel-body .ph, #panel-body .ph-now')].map(e => [+/\d{4}/.exec(e.querySelector('b').textContent)[0], e.id === 'ph-now']), i = l.findIndex(x => x[1]), n = document.querySelector('#ph-now').getBoundingClientRect(), b = document.querySelector('#panel-body').getBoundingClientRect(); return { n: l.length, sorted: l.every((x, k) => !k || x[0] >= l[k - 1][0] || l[k - 1][1]), here: l[i][0], seen: n.top >= b.top && n.bottom <= b.bottom }; });
    await p.press('#q-info'); await p.press('[data-tab=photos]'); await p.waitForTimeout(300); assert.deepEqual(await look(), { n: 37, sorted: true, here: 1984, seen: true });
    await p.press('#dock [data-y="1937"]'); await p.built(1937); await p.waitForTimeout(300); assert.deepEqual(await look(), { n: 37, sorted: true, here: 1937, seen: true });
    await p.press('.ph.near'); const yr = () => p.evaluate(() => +/\d{4}/.exec(document.querySelector('#lightbox .yr').textContent)[0]), y0 = await yr(); await p.press('#lightbox [data-go="1"]'); assert.ok(await yr() >= y0); assert.equal(await p.evaluate(() => document.activeElement.dataset.go), '1');
  });
  await check('the scoreboards show the man at bat, the count and the score of the game on the field', async o => {
    for (const y of [1914, 1988, 2025]) { const p = await o('#y=' + y + '&v=seat'); await p.waitForFunction(y => engine.worlds.get(y)?.game, y);
      for (const k of [0.1, 0.5, 0.9]) { const r = await p.evaluate(async ([y, k]) => { const w = engine.worlds.get(y), g = w.game, a = g.pas[Math.floor(g.pas.length * k)]; engine.gameFreeze = a.t0 + 1; await new Promise(r => setTimeout(r, 500)); const f = g.frame(a.t0 + 1).hud, n = w.now; return [[n.bat.name, n.balls, n.strikes, n.outs, ...n.score, n.line.map(l => l.reduce((s, x) => s + x, 0)).join('-')], [f.batter, f.balls, f.strikes, f.outs, ...f.score, f.score.join('-')], n.pairs.length, w.stale.length]; }, [y, k]); assert.deepEqual(r[0], r[1], String(y)); assert.ok(r[2] > 0); assert.equal(r[3], 0); } }
  });
  await check('nothing hangs out of the window or lies on something else', async o => {
    const p = await o('#y=1945'); // one page, turned and resized: that finds what a turned phone leaves behind as well
    for (const size of [[390, 844], [360, 640], [844, 390], [667, 375], [820, 1180], [900, 600], [1280, 800]]) {
      await p.setViewportSize({ width: size[0], height: size[1] }); await p.waitForTimeout(300);
      const boxes = (what, ids) => p.evaluate(([what, ids]) => { const out = [], r = ids.map(s => [s, document.querySelector(s)]).filter(([, e]) => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map(([s, e]) => [s, e.getBoundingClientRect()]);
        for (const [s, b] of r) if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) out.push(`${what}: ${s} is out of the window (${[b.left, b.top, b.right, b.bottom].map(Math.round)} of ${innerWidth}x${innerHeight})`);
        for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const [a, b] = [r[i][1], r[j][1]], x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (x > 1 && y > 1) out.push(`${what}: ${r[i][0]} and ${r[j][0]} overlap by ${Math.round(x)}x${Math.round(y)}`); }
        return out; }, [what, ids]);
      const faults = [], all = ['#year', '#parkname', '#top', '#views', '#dock', '#timebox', '#comparebar', '#card', '#yearpick', '#panel', '#gamebar', '#menu'].filter(s => s !== '#menu');
      faults.push(...await boxes('explorer', all));
      await p.press('#more'); await p.press('#q-time'); await p.waitForTimeout(250); faults.push(...await boxes('light', all)); await p.press('#more'); await p.press('#more');
      await p.evaluate(() => engine.onPick({ feature: 'lowerDeck', year: 1945, point: engine.camera.position.clone() })); await p.waitForTimeout(300); faults.push(...await boxes('card', ['#card', '#top', '#year'])); assert.ok(await p.has('#card .x')); await p.press('#card .x');
      await p.press('#rewind'); await p.waitForTimeout(400); faults.push(...await boxes('what changed', [...all.filter(s => s !== '#gamebar'), '#memory'])); await p.press('#mem-x');
      await p.press('#q-compare'); await p.waitForFunction(() => engine.worlds.has(2025)); await p.waitForTimeout(400); faults.push(...await boxes('compare', all)); await p.press('#comparebar [data-close]');
      await p.press('#walk-in'); await p.press('#walk-toggle'); await p.waitForTimeout(400); faults.push(...await boxes('walk', ['#walk .tour-head span', '#walk .tour-head .year-launch', '#walk .tour-head .sound', '#walk-exit', '#walk-title', '#walk-progress', '#walk-toggle', '#walk-skip', '#views'])); await p.press('#walk-exit');
      assert.deepEqual(faults, [], size.join('x'));
    }
  });
  await check('the W starts the celebration, follows the year, and puts everything back', async o => {
    const p = await o('#y=2025&v=seat'), on = () => p.evaluate(() => engine.celebrating), time = () => p.evaluate(() => engine.time), t0 = await time(), note = () => p.evaluate(() => document.querySelector('#win-note').textContent);
    const at = t => p.evaluate(t => { engine.winFreeze = t; engine.winTick(); const w = engine.worlds.get(engine.yearA).root, seen = n => { const o = w.getObjectByName(n); return !!o && o.visible; }; return { pennants: seen('standings'), hands: seen('handFlags') }; }, t);
    await p.press('#q-win'); assert.equal(await on(), true); await p.waitForFunction(() => engine.darkness() > 0.98); assert.match(await note(), /since 2007.*2023/); assert.equal(await p.has('#win-now'), false); assert.deepEqual(await at(12), { pennants: false, hands: true });
    await p.evaluate(() => { document.querySelector('.jumps [data-y="1970"]').click(); }); await p.built(1970); await p.waitForFunction(() => /white W on blue/.test(document.querySelector('#win-note').textContent)); assert.equal(await on(), true); assert.equal(await p.has('#win-now'), true); await p.waitForFunction(() => engine.darkness() < 0.1); assert.equal((await at(12)).hands, false);
    await p.press('#win-now'); await p.built(2025); await p.waitForFunction(() => engine.darkness() > 0.98);
    await p.keyboard.press('Escape'); assert.equal(await on(), false); assert.equal(await p.has('#win'), false); await p.waitForFunction(t => engine.time === t, t0);
    assert.deepEqual(await p.evaluate(() => { const w = engine.worlds.get(2025).root; return [w.getObjectByName('standings').visible, w.getObjectByName('standings').position.y, w.getObjectByName('handFlags').visible, engine.winLevels.length]; }), [true, 0, false, 0]);
    await p.press('#q-win'); await p.press('#walk-in'); assert.equal(await on(), false);
  });
  await check('the W circles the park, hands over to a drag, and goes back to the seat', async o => {
    const p = await o('#y=2025&v=seat'), at = () => p.evaluate(() => engine.camera.position.toArray()), ring = () => p.evaluate(() => engine.circling), lit = () => p.evaluate(() => document.querySelector('#views .on')?.dataset.view ?? ''), away = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
    await p.waitForFunction(() => engine.walking); const seat = await at(); assert.equal(await lit(), 'seat');
    await p.press('#q-win'); assert.equal(await ring(), true); assert.equal(await lit(), '');
    // all the way round: never lower than the light towers, always outside the walls, always looking at the field
    const round = await p.evaluate(() => { const out = []; for (let i = 0; i < 48 * 30; i++) { engine.ringFrame(1 / 30); const c = engine.camera, q = c.position, d = q.clone(); c.getWorldDirection(d); const k = -q.y / d.y; if (engine.ring.t > 4) out.push([q.y, Math.hypot(q.x - 140, -q.z - 140), Math.hypot(q.x + d.x * k - 140, -(q.z + d.z * k) - 140), engine.ring.a]); } return out; });
    assert.ok(round.every(r => r[0] > 200 && r[1] > 500 && r[2] < 5), 'the circle leaves its line'); assert.ok(round.at(-1)[3] - round[0][3] > 6, 'less than a turn in 48 s');
    await p.keyboard.press('Escape'); await p.waitForFunction(() => engine.walking && !engine.circling); assert.ok(away(await at(), seat) < 0.5); assert.equal(await lit(), 'seat');
    await p.press('#q-win'); await p.waitForFunction(() => engine.ring && engine.ring.t > 3.7); await p.mouse.move(640, 420); await p.mouse.down(); await p.mouse.move(700, 430, { steps: 4 }); await p.mouse.up();
    assert.equal(await ring(), false); assert.equal(await p.evaluate(() => engine.celebrating), true); await p.keyboard.press('Escape'); assert.ok(away(await at(), seat) > 300, 'taken away from where the visitor had gone');
    await p.press('#q-win'); await p.press('#views [data-view="plate"]'); assert.equal(await ring(), false); assert.equal(await p.evaluate(() => engine.celebrating), true); assert.equal(await lit(), 'plate'); await p.keyboard.press('Escape'); assert.equal(await lit(), 'plate');
  });
  // No part of the picture may flash more than three times in a second (WCAG 2.3.1); with less motion asked for it may not flash.
  await check('one button for the whole celebration: round the park, then along the stands at a section a second, then the park again', async o => {
    const p = await o('#y=2025&v=seat'); await p.still(); const seat = await p.cam(), lens = () => p.evaluate(() => [engine.renderer.toneMappingExposure, engine.camera.fov].map(x => +x.toFixed(3))), lens0 = await lens(), hour = await p.evaluate(() => engine.time); assert.equal(await p.has('#win-sit'), false); await p.press('#q-win');
    assert.equal(await p.evaluate(() => !!document.querySelector('#win-crowd')), false, 'no second button for the crowd'); assert.equal(await p.has('#win-sit'), true); assert.equal(await p.has('#win-next'), false); assert.equal(await p.evaluate(() => engine.showing), false, 'it begins round the park');
    // the park has had its turn: the camera goes to the stands by itself
    await p.evaluate(() => win.skip(60)); await p.waitForFunction(() => engine.showing); await p.waitForFunction(() => document.querySelector('#win-next').getClientRects().length); const eye = () => p.evaluate(() => engine.camera.position.toArray()), far = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
    await p.waitForTimeout(1200); const a = await eye(); await p.waitForTimeout(600); const b = await eye(); assert.ok(far(a, b) > 0.5, 'it moves: ' + far(a, b).toFixed(2));
    // each stretch goes along the stand at a section (32 ft) a second, from well back, with three sections or more across the picture
    const sw = await p.evaluate(() => engine.show.list.map(s => { let L = 0, back = 1e9, side = 0; const mid = v => Math.hypot(v.x - 120, v.z + 120); for (let i = 1; i < s.look.length; i++) L += s.look[i].distanceTo(s.look[i - 1]); s.look.forEach((q, i) => { back = Math.min(back, q.distanceTo(s.eye[i])); side += (mid(q) - mid(s.eye[i])) / s.look.length; }); return [L / s.s, back, side, s.s]; }));
    assert.ok(sw.length >= 4); for (const [v, back, side, secs] of sw) { assert.ok(v > 27 && v < 37, 'ft/s along the stand: ' + v.toFixed(1)); assert.ok(back > 105, 'ft back from the stand: ' + back.toFixed(0)); assert.ok(side > 60, 'the camera on the field side of the stand: ' + side.toFixed(0)); assert.ok(secs >= 3, 'no stretch under three seconds: ' + secs.toFixed(1)); }
    const across = await p.evaluate(() => 2 * 150 * Math.tan(engine.camera.fov * Math.PI / 360) * engine.camera.aspect); assert.ok(across > 95, 'ft of stand across the picture: ' + across.toFixed(0));
    const at = () => p.evaluate(() => engine.show.i), i0 = await at(); await p.press('#win-next'); assert.equal(await at(), (i0 + 1) % sw.length, 'Next stand goes on one stretch'); assert.equal(await p.textContent('#win-sit'), 'Sit with the fans');
    // a tap on the picture goes on too, and does not end the sweep (it used to pick the seat under the finger and fly there)
    await p.evaluate(() => { const c = engine.renderer.domElement, r = c.getBoundingClientRect(), o = { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 1, button: 0, isPrimary: true, bubbles: true, pointerType: 'mouse' }; c.dispatchEvent(new PointerEvent('pointerdown', o)); c.dispatchEvent(new PointerEvent('pointerup', o)); c.dispatchEvent(new MouseEvent('click', o)); });
    assert.equal(await p.evaluate(() => engine.showing), true, 'a tap keeps the sweep'); assert.equal(await at(), (i0 + 2) % sw.length, 'and goes on one stand'); assert.notDeepEqual(await lens(), lens0, 'the sweep has its own lens');
    // every stand has been along: back round the park without being asked, and Stop puts the visitor back in the seat
    await p.evaluate(() => { for (let k = 0; k < 4000 && engine.showLaps < 1; k++) engine.shotFrame(0.25); }); await p.waitForFunction(() => !engine.showing && engine.circling); assert.equal(await p.has('#win-next'), false);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.still(); assert.deepEqual(await p.cam(), seat); assert.equal(await p.has('#win-sit'), false); await p.waitForFunction(h => engine.time === h, hour); assert.deepEqual(await lens(), lens0, 'exposure and lens put back, once the evening has lifted again');
    // whoever takes the camera keeps it: no sweep starts over a visitor who has dragged the park round
    await p.press('#q-win'); await p.waitForFunction(() => engine.ring && engine.ring.t > 3.7); await p.mouse.move(640, 420); await p.mouse.down(); await p.mouse.move(700, 430, { steps: 4 }); await p.mouse.up(); await p.evaluate(() => win.skip(90)); await p.waitForTimeout(500); assert.equal(await p.evaluate(() => engine.showing), false, 'the visitor has the camera'); await p.keyboard.press('Escape');
    const q = await o('#y=2020&v=seat'); await q.press('#q-win'); await q.waitForTimeout(400); assert.equal(await q.has('#win-sit'), false); await q.evaluate(() => win.skip(90)); await q.waitForTimeout(400); assert.equal(await q.evaluate(() => engine.showing), false, 'no fans were let in: nothing to go along');
  });
  await check('the celebration with less motion: the park stands still, then each view of the stands for its five seconds, and Stop goes back to the seat', async o => {
    const p = await o('#y=2025&v=seat'); await p.emulateMedia({ reducedMotion: 'reduce' }); await p.still(); const seat = await p.cam(); await p.press('#q-win'); await p.evaluate(() => win.skip(20)); await p.waitForFunction(() => engine.showing);
    const eye = () => p.evaluate(() => engine.camera.position.toArray()), a = await eye(); await p.waitForTimeout(700); const b = await eye(); assert.ok(Math.hypot(...a.map((x, i) => x - b[i])) < 0.01, 'it stands still');
    // the sweep's own clock stepped through more than a lap: how long each view stays (one cut short used to flash by)
    const views = await p.evaluate(() => { const seen = []; let last = null, n = 0; for (let k = 0; k < 1600; k++) { engine.shotFrame(0.25); const key = engine.camera.position.toArray().map(x => x.toFixed(1)).join(); if (key === last) n++; else { if (last !== null) seen.push(n * 0.25); last = key; n = 1; } } return seen.slice(1); });
    assert.ok(views.length > 8, 'views: ' + views.length); assert.ok(views.every(v => Math.abs(v - 5) < 0.3), 'each for five seconds: ' + views.map(v => v.toFixed(1)).join(' '));
    await p.waitForFunction(() => !engine.showing); await p.still(); await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.still(); assert.deepEqual(await p.cam(), seat, 'back at the seat');
  });
  await check('sit with the fans: a seat among them while they sing, another seat, and back to the show', async o => {
    const p = await o('#y=2025'); await p.still(); await p.press('#q-win'); await p.waitForFunction(() => engine.circling); await p.press('#win-sit'); await p.still(); await p.waitForFunction(() => engine.walking);
    const lit = () => p.evaluate(() => document.querySelector('#views .on')?.dataset.view ?? ''), spot = () => p.evaluate(() => engine.camera.position.toArray().map(x => Math.round(x)));
    assert.equal(await lit(), 'seat'); assert.equal(await p.evaluate(() => engine.celebrating), true, 'the fans go on celebrating'); assert.equal(await p.textContent('#win-sit'), 'Back to show'); assert.equal(await p.getAttribute('#win-sit', 'aria-pressed'), 'true');
    // nothing takes the camera away from someone sitting down, however long they stay
    const a = await spot(); await p.evaluate(() => win.skip(120)); await p.waitForTimeout(500); assert.equal(await p.evaluate(() => engine.showing || engine.circling), false, 'left in the seat'); assert.deepEqual(await spot(), a);
    // they can look about from it
    const dir = () => p.evaluate(() => { const d = engine.camera.getWorldDirection(engine.camera.position.clone()); return [d.x, d.z]; }), d0 = await dir(); await p.mouse.move(640, 300); await p.mouse.down(); await p.mouse.move(420, 300, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(300); const d1 = await dir();
    assert.ok(Math.hypot(d0[0] - d1[0], d0[1] - d1[1]) > 0.1, 'a drag looks round'); assert.deepEqual(await spot(), a, 'without leaving the seat');
    assert.match(await p.textContent('#win-next'), /^Another seat/); await p.press('#win-next'); await p.still(); assert.equal(await lit(), 'bleachers'); await p.press('#win-next'); await p.still(); assert.equal(await lit(), 'upper'); await p.press('#win-next'); await p.still(); assert.equal(await lit(), 'seat');
    await p.press('#win-sit'); await p.waitForFunction(() => engine.circling); assert.equal(await lit(), ''); assert.equal(await p.textContent('#win-sit'), 'Sit with the fans'); assert.equal(await p.has('#win-next'), false);
    // Stop from the seat leaves the visitor in it
    await p.press('#win-sit'); await p.still(); await p.keyboard.press('Escape'); await p.waitForTimeout(400); assert.equal(await p.evaluate(() => engine.celebrating), false); assert.equal(await lit(), 'seat'); assert.equal(await p.evaluate(() => document.body.classList.contains('filming')), false);
    // 1914 has a seat and bleachers but no upper deck
    const q = await o('#y=1914'); await q.still(); await q.press('#q-win'); await q.press('#win-sit'); await q.still(); await q.press('#win-next'); await q.still(); assert.equal(await q.evaluate(() => document.querySelector('#views .on')?.dataset.view ?? ''), 'bleachers'); await q.press('#win-next'); await q.still(); assert.equal(await q.evaluate(() => document.querySelector('#views .on')?.dataset.view ?? ''), 'seat');
  });
  await check('a ticket comes up in the hand on the way to the gate, with the price of its year', async o => {
    for (const [y, words, off] of [[1914, /^Box seat: \$1$/], [1984, /^Field box: \$8$/], [2025, /^Tickets from about \$\d+$/], [2020, /^No tickets/, true]]) {
      const p = await o(`#y=${y}&walk=0`), at = f => p.evaluate(async f => { const r = document.querySelector('#walk-progress'), w = engine.walkFor(engine.viewYear); r.value = String(f < 0 ? w.gate + f : f); r.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(q => setTimeout(q, 200)); return engine.ticket.up; }, f);
      const b = await p.evaluate(() => { const b = document.querySelector('#walk-ticket'); return [b.textContent, b.disabled]; }); assert.match(b[0], words); assert.equal(b[1], !!off);
      assert.equal(await at(2), false); assert.equal(await at(20), !off); assert.equal(await at(-8), false); assert.equal(await at(100), false);
      if (!off) { await p.press('#walk-ticket'); assert.equal(await p.evaluate(() => engine.ticket.up), true); await p.press('#walk-ticket'); assert.equal(await p.evaluate(() => engine.ticket.up), false); }
    }
  });
  const seated = async (o, l) => { for (const [y, v, want] of l) { const p = await o(`#y=${y}&v=${v}`); await p.waitForFunction(() => document.querySelector('#spot').classList.contains('on')); assert.equal(await p.textContent('#spot'), want); await p.context().close(); } };
  await check('a quiet line says which section you sit in, and goes when you leave the stands', async o => {
    await seated(o, [[2025, 'bleachers', 'Left field bleachers']]);
    const p = await o('#y=2025&v=seat'); await p.waitForFunction(() => document.querySelector('#spot').classList.contains('on')); assert.equal(await p.textContent('#spot'), 'Section 117 · Field box, behind home plate');
    await p.press('#views [data-view="aerial"]'); await p.waitForFunction(() => !document.querySelector('#spot').classList.contains('on'));
  });
  await check('a seat before the sections had known numbers has a name but no number', async o => { await seated(o, [[1914, 'seat', 'Box seat, behind home plate'], [1945, 'bleachers', 'Left field bleachers']]); });
  await check('sellers stand on the streets by year, across from the park since 2006, none in 2020', async o => {
    const p = await o('#y=2025');
    const r = await p.evaluate(() => { const l = []; engine.worlds.get(2025).ctx.traverse(m => { if (m.userData.feature === 'streetVendors') l.push(m.name || m.type); }); return l.length; }); assert.ok(r >= 3, 'goods, bags and the cart: ' + r);
    const q = await o('#y=2020'); assert.equal(await q.evaluate(() => { let n = 0; engine.worlds.get(2020).ctx.traverse(m => { if (m.userData.feature === 'streetVendors') n++; }); return n; }), 0);
  });
  await check('the light show keeps under three flashes a second', async o => {
    for (const [calm, round] of [[false, false], [false, true], [true, false]]) {
      const p = await o('#y=2025&v=seat', [1280, 800], calm ? p => p.emulateMedia({ reducedMotion: 'reduce' }) : undefined); await p.press('#q-win');
      const worst = await p.evaluate(round => { const S = []; for (let t = 5; t < 80; t += 1 / 60) { if (round) { engine.cityT += 1 / 60; engine.ringFrame(1 / 60); } else engine.winFreeze = t; engine.winTick(); const l = engine.winLevels; S.push([...l, l.reduce((a, b) => a + b) / 6]); }
        let most = 0; for (let k = 0; k < 7; k++) { const ups = []; let lo = S[0][k], hi = lo, up = true; S.forEach((r, i) => { const x = r[k]; if (up) { hi = Math.max(hi, x); if (x < hi - 0.1) { up = false; lo = x; } } else { lo = Math.min(lo, x); if (x > lo + 0.1) { up = true; hi = x; ups.push(i); } } }); ups.forEach((a, i) => { most = Math.max(most, ups.slice(i).filter(b => b - a < 60).length); }); } return most; }, round);
      assert.ok(calm ? worst <= 1 : worst >= 1 && worst <= 3, `${worst} flashes in a second${calm ? ' with reduced motion' : ''}`);
    }
  });
  await check('the celebration caption fits beside the controls', async o => {
    const p = await o('#y=2016&v=seat', [1280, 800]); await p.press('#q-win');
    for (const size of [[1280, 800], [1024, 768], [768, 1024], [844, 390], [667, 375], [390, 844], [360, 740]]) {
      await p.setViewportSize({ width: size[0], height: size[1] }); await p.waitForTimeout(400);
      const hit = await p.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), w = r('#win-bar'), out = []; if (w.left < 0 || w.right > innerWidth || w.bottom > innerHeight) out.push('off the screen'); for (const s of ['#year', '#top', '#views', '#dock']) { const q = r(s); if (q.width && !(q.right <= w.left || w.right <= q.left || q.bottom <= w.top || w.bottom <= q.top)) out.push(s); } return out; });
      assert.deepEqual(hit, [], size.join('x'));
    }
  });
  // On the owner's telephone the caption, with Spotify's player in it, covered the park (24 Dec 2026). The player cannot be reached
  // from here, so a box of the height the page asks for stands in; with the short link in its place the fault did not show.
  await check('the celebration leaves the park in sight on a telephone, with the player in the bar', async o => {
    for (const [w, h] of [[390, 670], [360, 640]]) {
      const p = await o('#y=2025', [w, h], async p => { await p.route(/open\.spotify\.com\/embed\/iframe-api/, r => r.fulfill({ contentType: 'text/javascript', body: `window.onSpotifyIframeApiReady({ createController(el, o, cb) { const d = document.createElement('div'); d.id = 'stand-in'; d.style.height = o.height + 'px'; el.replaceWith(d); cb({ play() {}, destroy() { d.remove(); }, addListener() {} }); } });` })); });
      await p.press('#q-win'); await p.waitForSelector('#stand-in'); assert.equal(await p.focused(), 'win-stop'); assert.equal(await p.has('#dock'), false); assert.equal(await p.has('#win-note'), true);
      const bar = () => p.evaluate(() => { const r = document.querySelector('#win-bar').getBoundingClientRect(); return { top: r.top / innerHeight, bottom: innerHeight - r.bottom, rows: new Set([...document.querySelectorAll('#win-bar button')].filter(b => b.getClientRects().length).map(b => Math.round(b.getBoundingClientRect().top))).size }; });
      const ok = async s => { await p.waitForTimeout(150); const b = await bar(); assert.ok(b.top > 0.72, `${s} at ${w}: the bar starts ${(b.top * 100).toFixed(0)} % down`); assert.ok(b.bottom >= 0 && b.bottom < 30, s + ': at the foot'); assert.equal(b.rows, 1, `${s} at ${w}: buttons in one row`); };
      await ok('park');
      // the park fills the picture: the corners of the field reach across most of the width, all of it between the year and the bar
      const seen = await p.evaluate(() => { engine.padNow = { ...engine.pad }; engine.lens(); engine.ring.a = Math.PI / 4; engine.ring.t = 9; engine.ringFrame(0); engine.camera.updateMatrixWorld(true); const V = engine.camera.position.constructor, at = (u, v) => { const q = new V(u, 0, -v).project(engine.camera); return [(q.x + 1) / 2, (1 - q.y) / 2]; }; return [[0, 0], [330, 0], [0, 330], [270, 270]].map(q => at(...q)); });
      assert.ok(Math.abs(seen[1][0] - seen[2][0]) > 0.75, 'pole to pole across the picture: ' + seen); assert.ok(seen.every(q => q[1] > 0.12 && q[1] < 0.76), 'above the bar: ' + seen.map(q => q[1].toFixed(2)));
      // the light on the field through a whole round of the show: never much under a half
      const low = await p.evaluate(() => { let m = 9; for (let t = 6; t < 60; t += 0.15) { engine.winFreeze = t; engine.winTick(); m = Math.min(m, ...engine.winLevels); } engine.winFreeze = null; return m; }); assert.ok(low >= 0.44, 'light on the field at its lowest: ' + low.toFixed(2));
      await p.evaluate(() => win.skip(60)); await p.waitForFunction(() => engine.showing); await ok('sweep'); await p.press('#win-sit'); await p.still(); await ok('seat'); await p.keyboard.press('Escape'); assert.equal(await p.has('#dock'), true);
    }
    const q = await o('#y=2025', [390, 670]); await q.press('#q-win'); await q.waitForFunction(() => getComputedStyle(document.querySelector('#win-cap')).visibility === 'hidden', null, { timeout: 25000 }); // the words go by themselves, and come back with another year
    await q.press('#year-prev'); await q.waitForFunction(() => getComputedStyle(document.querySelector('#win-cap')).visibility === 'visible');
  });
  await check('from the gate, a tap on a year moves the walk there', async o => {
    const p = await o(''), text = q => p.textContent(q); assert.equal(await text('#walk-title'), 'Marquee (Clark & Addison)'); assert.equal(await text('#walk-toggle'), 'Walk into 2025'); assert.equal(await text('#views [data-view=marquee]'), 'Marquee');
    await p.press('#walk-years [data-y="1937"]'); await p.built(1937); assert.equal(await text('#walk-title'), 'Marquee (Clark & Addison)'); assert.equal(await text('#walk-toggle'), 'Walk into 1937'); assert.match(p.url(), /#y=1937&walk=0$/); assert.match(await text('#walk-game'), /1937/);
    await p.press('#walk-years [data-y="1914"]'); await p.built(1914); assert.equal(await text('#walk-title'), 'Main entrance (Clark & Addison)'); assert.equal(await text('#views [data-view=marquee]'), 'Main entrance');
    await p.press('#walk-any'); await p.waitForFunction(() => { const e = document.querySelector('#yearpick'); return !e.hidden && getComputedStyle(e).opacity === '1'; }, null, { timeout: 8000 }); // it fades in await p.press('#yp-grid [data-y="1945"]'); await p.built(1945); await p.press('#walk-toggle'); await p.waitForFunction(() => +document.querySelector('#walk-progress').value > 2); assert.equal(await p.has('#walk-years'), false); assert.equal(await p.has('#walk-progress'), true);
  });
  await check('vendors work the aisles: by year, clear of the walk and the views, none in 2020', async o => {
    const p = await o('#y=1984&v=seat'), all = {}; for (const y of [1914, 1925, 1945, 1984, 2020, 2025]) all[y] = await p.evaluate(async y => {
      engine.setYear(y); while (!engine.worlds.get(y)) await new Promise(r => setTimeout(r, 60)); await new Promise(r => setTimeout(r, 300)); const h = engine.worlds.get(y).hawk; let near = 1e9; if (!h) return null; const w = engine.walkFor(y), q = engine.camera.position.clone(), d = q.clone(), way = []; for (let i = 0; i <= 400; i++) { w.pose(i / 400, q, d); way.push(q.clone()); }
      const seen = new Set(); let step = 0, was = null; for (let t = 0; t < 120; t += 0.5) { h.tick(t); const s = h.spots(); s.forEach((v, i) => { const m = q.clone().set(v.at[0], v.at[2] + 5, -v.at[1]); h.group.localToWorld(m); for (const a of way) near = Math.min(near, a.distanceTo(m)); if (was) step = Math.max(step, Math.hypot(v.at[0] - was[i].at[0], v.at[1] - was[i].at[1])); seen.add(v.deck); }); was = s; }
      return { n: h.spots().length, loads: [...new Set(h.spots().map(s => s.load))], decks: [...seen], near, step }; }, y);
    assert.equal(all[2020].n, 0); for (const y of [1914, 1925, 1945, 1984, 2025]) { const a = all[y]; assert.ok(a.n >= 4 && a.near > 6 && a.step < 2, JSON.stringify([y, a])); assert.ok(a.loads.includes('peanuts') && a.decks.length >= 2, JSON.stringify([y, a])); }
    assert.ok(all[1984].decks.includes('upperDeck') && !all[1925].decks.includes('upperDeck'));
  });
  // The sound switch. A real click, not the page's own: a browser gives no sound without one.
  const flick = p => p.locator('.sound:visible').first().click(), gain = (p, k, lo, hi) => p.waitForFunction(([k, lo, hi]) => { const b = sound.state.bus; return b && b[k] >= lo && b[k] <= hi; }, [k, lo, hi]), files = p => p.evaluate(() => performance.getEntriesByType('resource').filter(r => /data\/sound\//.test(r.name)).map(r => r.name.split('/').pop()));
  await check('the sound switch: silent until pressed, goes by the place, gives way to the W, and is remembered', async o => {
    const p = await o('#y=1984&v=seat'), state = () => p.locator('.sound:visible').first().getAttribute('aria-checked'); assert.equal(await state(), 'false'); assert.deepEqual(await files(p), []); assert.equal(await p.evaluate(() => sound.state.ctx), null);
    await flick(p); assert.equal(await state(), 'true'); await p.waitForFunction(() => sound.state.beds.includes('murmur')); await gain(p, 'bowl', 0.95, 1); await gain(p, 'murmur', 0.2, 1); assert.equal(await p.evaluate(() => sound.state.mix.place), 'seats'); assert.ok((await p.evaluate(() => sound.state.bus.outside)) < 0.05);
    await p.waitForFunction(() => sound.state.heard.some(h => /^pa:[a-z-]{5}\d{3}$/.test(h[0]))); // the announcer has named a batter
    const ft = await files(p); for (const f of ['1984.mp3', '1984.json', 'near.mp3', 'calls.mp3', 'bat.mp3']) assert.ok(ft.includes(f), f + ' in ' + ft.join(' ')); // the batters, the seats around, the players calling (nobody selling)
    await p.waitForFunction(() => sound.state.heard.some(h => h[0] === 'call') && sound.state.heard.some(h => /^(riff|rally|ballgame|camptown|daisy|fellow|rag)/.test(h[0]))); // between pitches: a call on the field, a few bars of the organ
    await p.press('#views [data-view="marquee"]'); await gain(p, 'outside', 0.95, 1); await gain(p, 'bowl', 0, 0.4); assert.equal(await p.evaluate(() => sound.state.mix.place), 'street'); await p.waitForFunction(() => sound.state.heard.some(h => /^car/.test(h[0])));
    await p.press('#q-win'); await gain(p, 'master', 0, 0.02); assert.equal(await p.has('#top .sound'), false); await p.keyboard.press('m'); assert.equal(await p.textContent('#win-sound'), 'Crowd off'); await p.keyboard.press('Escape'); await gain(p, 'master', 0.95, 1);
    await p.keyboard.press('m'); assert.equal(await state(), 'false'); await p.waitForFunction(() => sound.state.ctx === null); await p.keyboard.press('m'); assert.equal(await state(), 'true');
    await p.reload(); await p.waitForSelector('#loading.done', { state: 'attached' }); assert.equal(await state(), 'true'); assert.equal(await p.evaluate(() => sound.state.ctx), null); await p.mouse.click(640, 400); await p.waitForFunction(() => sound.state.running === 'running'); assert.equal(await state(), 'true');
  });
  await check('the sound on the way in, and by year', async o => {
    const p = await o('#y=1945');
    const way = await p.evaluate(() => [1914, 1930, 1945, 1984, 2025].map(y => { const w = engine.walkFor(y), q = engine.camera.position.clone(), d = q.clone(), out = []; for (let i = 0; i <= 200; i++) { w.pose(i / 200, q, d); out.push(sound.state.at(q.x, -q.z, q.y, y)); } let jump = 0; for (let i = 1; i < out.length; i++) jump = Math.max(jump, Math.abs(out[i].bowl - out[i - 1].bowl), Math.abs(out[i].outside - out[i - 1].outside)); const places = out.map(m => m.place).filter((x, i, a) => x !== a[i - 1]); return { y, places, jump: +jump.toFixed(2), step: +(w.length / 200).toFixed(1) }; }));
    for (const w of way) { assert.equal(w.places[0], 'street', JSON.stringify(w)); assert.equal(w.places.at(-1), 'seats', JSON.stringify(w)); assert.ok(w.places.length <= 4 && w.jump < 0.5, JSON.stringify(w)); }
    const horn = y => p.evaluate(y => sound.state.speakers(y), y), [meg, old, now] = [await horn(1925), await horn(1935), await horn(2025)]; assert.ok(meg.high < old.high && old.high < now.high && meg.level < now.level);
    assert.match(await p.evaluate(() => sound.state.passing(1920).join(' ')), /hooves.*tram/); assert.doesNotMatch(await p.evaluate(() => sound.state.passing(1980).join(' ')), /hooves|tram|oldcar/);
    // each named spot is what it looks like
    for (const [y, v, want] of [[1945, 'bleachers', 'seats'], [1945, 'concourse', 'concourse'], [1945, 'infield', 'seats'], [2025, 'upper', 'seats'], [2025, 'concourse', 'concourse'], [2025, 'seat', 'seats'], [2025, 'marquee', 'street'], [2025, 'waveland', 'street'], [2025, 'aerial', 'above'], [1914, 'bleachers', 'seats']]) {
      const got = await p.evaluate(async ([y, v]) => { engine.setView(v, true, y); await new Promise(r => setTimeout(r, 80)); while (engine.tween) await new Promise(r => setTimeout(r, 40)); const c = engine.camera.position; return sound.state.at(c.x, -c.z, c.y, y).place; }, [y, v]); assert.equal(got, want, `${v} in ${y}`); }
  });
  await check('sounds that fail to load say so and switch off', async o => {
    const p = await o('#y=1984&v=seat', [390, 844], async p => { await p.route('**/data/sound/**', r => r.abort()); }); await flick(p); await p.waitForFunction(() => /did not load/.test(document.querySelector('#toast').textContent)); assert.equal(await p.locator('.sound:visible').first().getAttribute('aria-checked'), 'false');
  });
  // Getting around: three reviews of the navigation (keyboard, telephone, first visit), 24 December 2026.
  await check('Back puts away what is open, and does not leave the site', async o => {
    const p = await o('#y=1984&v=seat'); await p.still(); await p.press('#year'); await p.waitForFunction(() => !document.querySelector('#yearpick').hidden); await p.waitForTimeout(200); await p.goBack(); await p.waitForFunction(() => document.querySelector('#yearpick').hidden); assert.match(p.url(), /#y=1984&v=seat$/, 'still on the page, same view');
    // put away by its own means, the entry kept for Back is given up again: nothing piles up
    const n0 = await p.evaluate(() => history.length); for (let k = 0; k < 3; k++) { await p.press('#year'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(350); } assert.equal(await p.has('#yearpick'), false); assert.ok(await p.evaluate(() => history.length) <= n0 + 1, 'entries: ' + await p.evaluate(() => history.length) + ' from ' + n0); assert.match(p.url(), /#y=1984&v=seat$/);
    // on a telephone the sheet is the thing in the way
    const q = await o('#y=1984', [390, 844]); await q.press('#q-info'); await q.waitForFunction(() => document.body.classList.contains('panel-open')); await q.goBack(); await q.waitForFunction(() => !document.body.classList.contains('panel-open')); assert.match(q.url(), /#(y=)?1984/);
  });
  await check('a link keeps the hour, the open tab and the spot stood on, and a broken one is mended', async o => {
    const p = await o('#y=2025&v=seat&t=1290'); await p.still(); assert.equal(await p.evaluate(() => Math.round(engine.time)), 1290);
    await p.press('#views [data-view="plate"]'); await p.still(); await p.waitForFunction(() => /v=plate/.test(location.hash)); assert.match(await p.evaluate(() => location.hash), /t=1290/, 'the hour stays in the link');
    // a spot of the visitor's own choosing
    await p.mouse.click(640, 430); await p.waitForFunction(() => /at=/.test(location.hash), null, { timeout: 20000 }); await p.still(); await p.waitForTimeout(900); const link = await p.evaluate(() => location.hash), here = await p.evaluate(() => engine.camera.position.toArray());
    const q = await o(link); await q.still(); const there = await q.evaluate(() => engine.camera.position.toArray()); assert.ok(Math.hypot(...here.map((x, i) => x - there[i])) < 1, 'the same spot from ' + link + ': ' + there.map(x => x.toFixed(1))); assert.equal(await q.evaluate(() => Math.round(engine.time)), 1290, 'and the same hour');
    const r = await o('#y=1800&v=nonsense&tab=foo'); await r.waitForFunction(() => !/nonsense|foo|1800/.test(location.hash)); assert.match(await r.evaluate(() => location.hash), /^#(y=)?1914$/);
    const s = await o('#y=1950&tab=about'); assert.equal(await s.evaluate(() => document.body.classList.contains('panel-open')), true); assert.equal(await s.evaluate(() => document.querySelector('.tabs .on')?.dataset.tab), 'about'); assert.match(await s.evaluate(() => location.hash), /tab=about/);
  });
  await check('the arrows beside the year step it from anywhere; the arrow keys turn the head while standing', async o => {
    const p = await o('#y=2024&v=seat'); await p.still(); assert.equal(await p.has('#year-prev'), true); await p.press('#year-next'); await p.waitForFunction(() => document.querySelector('#year').textContent.includes('2025'));
    assert.equal(await p.evaluate(() => document.querySelector('#year-next').disabled), true, 'no year after the last'); assert.match(await p.title(), /^2025 · /); assert.equal(await p.evaluate(() => document.querySelector('#views .on')?.dataset.view), 'seat', 'still in the seat');
    const dir = () => p.evaluate(() => { const d = engine.camera.getWorldDirection(engine.camera.position.clone()); return Math.atan2(d.x, d.z); }); await p.evaluate(() => document.activeElement?.blur()); await p.still(); const a = await dir();
    await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(600); await p.keyboard.up('ArrowLeft'); const b = await dir(); assert.ok(Math.abs(a - b) > 0.05, 'the head turns: ' + (a - b).toFixed(3)); assert.ok((await p.textContent('#year')).includes('2025'), 'and the year stays');
    await p.keyboard.press('Escape'); await p.waitForFunction(() => !engine.walking); await p.keyboard.press('ArrowLeft'); await p.waitForFunction(() => document.querySelector('#year').textContent.includes('2024'));
  });
  await check('a thumb that just misses a button does not send the visitor walking', async o => {
    const p = await o('#y=2025&v=seat', [390, 844]); await p.still(); const at = await p.cam(), top = await p.evaluate(() => Math.min(document.querySelector('#views').getBoundingClientRect().top, document.querySelector('#dock').getBoundingClientRect().top));
    await p.touchscreen.tap(200, top - 6); await p.waitForTimeout(700); await p.still(); assert.deepEqual(await p.cam(), at, 'stayed in the seat'); assert.equal(await p.evaluate(() => document.querySelector('#views .on')?.dataset.view), 'seat');
  });
  await browser.close(); process.exitCode = bad ? 1 : 0; if (bad) console.log(`${bad} failed`);
})().catch(e => { console.error(e); process.exitCode = 1; });
