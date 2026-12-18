// Run offline against source or TRIAL3_HTML with Trial 01's locked Playwright.
const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('node:module').createRequire(
  path.resolve(__dirname, '../first-signal/package.json'))('playwright');

let browser;
before(async () => { browser = await chromium.launch({executablePath: process.env.CHROME_BIN || undefined}); });
after(async () => { await browser?.close(); });

async function bench(t, width = 1280, height = 790, reducedMotion = 'reduce') {
  const page = await browser.newPage({viewport: {width, height}, locale: 'en-GB',
    hasTouch: true, offline: true, reducedMotion});
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => {
    if (!r.url().startsWith('file:') || (process.env.TRIAL3_HTML && !r.isNavigationRequest())) {
      errors.push(r.url());
    }
  });
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
  await page.goto(pathToFileURL(process.env.TRIAL3_HTML || path.join(__dirname, 'index.html')).href);
  assert.deepEqual(errors, []);
  const state = async expected => {
    await page.locator('#run[data-state="' + expected + '"]').waitFor();
    const sent = expected === 'clear' || expected === 'blocked';
    assert.equal(await page.isVisible('#profile'), sent, 'Radio profile at ' + expected);
    if (!sent) assert.ok(await page.isVisible('#drawing'));
  };
  const fit = async () => assert.ok(await page.evaluate(() =>
    document.documentElement.scrollWidth <= innerWidth &&
    [...document.querySelectorAll('dialog[open]')].every(d => d.scrollWidth <= d.clientWidth)
  ), 'No horizontal clipping at ' + width + ' px');
  const pressed = async (...selected) => {
    for (const id of ['short','tall','front','rear','left','right']) {
      assert.equal(await page.getAttribute('#' + id, 'aria-pressed'), String(selected.includes(id)), id);
    }
  };
  const steps = async (activate, ...expected) => {
    for (const next of expected) { await activate('#run'); await state(next); }
  };
  const log = async count => {
    await page.locator('#log[open]').waitFor();
    assert.equal(await page.locator('#rows tr').count(), count);
    await fit();
    return page.locator('#rows').innerText();
  };
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  assert.equal(await page.getAttribute('#status', 'role'), 'status');
  assert.equal(await page.getByRole('button', {name:'', exact:true}).count(), 0);
  await state('ready');
  await pressed('short','front','right');
  await fit();
  return {page, state, steps, pressed, fit, log};
}

test('Tab and Enter can compare a blocked pulse with a successful build', async t => {
  const {page, state, steps, pressed, log} = await bench(t);
  const enter = async selector => {
    for (let i = 0; i < 30; i++) {
      if (await page.evaluate(s => document.activeElement.matches(s), selector)) {
        return page.keyboard.press('Enter');
      }
      await page.keyboard.press('Tab');
    }
    assert.fail('Tab cannot reach ' + selector);
  };
  const status = () => page.locator('#status').ariaSnapshot();
  await steps(enter, 'packed', 'deployed', 'blocked');
  assert.match(await status(), /−0\.92\s*m/);
  await enter('#tall');
  await state('ready');
  assert.doesNotMatch(await status(), /0\.92/);
  await enter('#rear');
  await enter('#left');
  await pressed('tall','rear','left');
  await steps(enter, 'packed', 'deployed', 'clear');
  assert.match(await status(), /\+0\.88\s*m/);
  await enter('#history');
  const rows = await log(2);
  assert.match(rows, /−0\.92/);
  assert.match(rows, /\+0\.88/);
  await page.keyboard.press('Escape');
  await page.locator('#history:focus').waitFor();
  await state('clear');
});

test('German touch controls distinguish packing, canopy and radio failures at 320 px', async t => {
  const {page, steps, state, fit, log} = await bench(t, 320, 568);
  const tap = selector => page.tap(selector);
  await tap('#language');
  assert.equal(await page.getAttribute('html', 'lang'), 'de');
  await tap('#left');
  await steps(tap, 'seat');
  await fit();
  await tap('#tall');
  await tap('#right');
  await steps(tap, 'packed', 'canopy');
  await fit();
  await tap('#rear');
  await state('ready');
  await steps(tap, 'tail');
  await fit();
  await tap('#left');
  await steps(tap, 'packed', 'deployed', 'clear');
  assert.match(await page.innerText('#status'), /\+0,88\s*m/);
  await tap('#short');
  await steps(tap, 'packed', 'deployed', 'blocked');
  assert.match(await page.innerText('#status'), /−0,92\s*m/);
  await fit();
  await tap('#history');
  assert.match(await log(5), /−0,92/);
  await tap('#close');
  await tap('#language');
  await tap('#history');
  assert.match(await log(5), /−0\.92/);
});

test('Changes invalidate checks, repeat attempts stay unique, restart and reload clear the log', async t => {
  const {page, steps, state, pressed, log} = await bench(t, 844, 390, 'no-preference');
  const click = selector => page.click(selector);
  await steps(click, 'packed');
  await click('#rear');
  await state('ready');
  await steps(click, 'packed', 'deployed');
  await click('#left');
  await state('ready');
  await click('#front');
  await steps(click, 'seat');
  await click('#right');
  await steps(click, 'packed', 'deployed', 'blocked');
  await click('#left');
  await steps(click, 'seat');
  await click('#history');
  await log(2);
  await click('#close');
  await click('#reset');
  await state('ready');
  await pressed('short','front','right');
  await click('#tall');
  await click('#rear');
  await steps(click, 'tail');
  await click('#history');
  await log(1);
  await page.reload();
  await state('ready');
  await pressed('short','front','right');
  await click('#left');
  await steps(click, 'seat');
  await click('#history');
  await log(1);
});

test('An open log receives the canopy result and a new build cancels motion', async t => {
  const {page, state, log} = await bench(t, 1280, 790, 'no-preference');
  const start = () => page.evaluate(() => {
    for (const id of ['tall','run','run']) document.getElementById(id).click();
  });
  await start();
  await page.click('#history');
  await page.locator('#rows tr').waitFor();
  assert.match(await log(1), /Canopy/);
  await page.click('#close');
  await page.click('#run');
  await start();
  await page.click('#short');
  await state('ready');
  await page.click('#run');
  await page.click('#run');
  await state('deployed');
  assert.equal(await page.innerText('#count'), '1');
});

test('A standard controller can build, pulse and check the log without held presses leaking', async t => {
  const {page, state, log} = await bench(t);
  await page.evaluate(() => {
    window.pad = {index:0, id:'trial', mapping:'standard', axes:[0,0,0,0],
      buttons:Array.from({length:17}, () => ({pressed:false}))};
    Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]});
  });
  const hold = i => page.evaluate(async i => {
    window.pad.buttons.forEach((b,j) => { b.pressed = i===j; });
    for (let frame=0; frame<3; frame++) await new Promise(requestAnimationFrame);
  },i);
  const press = async i => { await hold(i); await hold(-1); };
  const choose = async id => {
    for (let attempts=0; attempts<18; attempts++) {
      if (await page.evaluate(() => document.activeElement.id) === id) return press(0);
      await press(15);
    }
    assert.fail('D-pad cannot reach '+id);
  };
  await hold(-1);
  await choose('tall');
  await choose('rear');
  await choose('left');
  await choose('run');
  await state('packed');
  await press(0);
  await state('deployed');
  await press(0);
  await state('clear');
  await choose('history');
  await log(1);
  await hold(1);
  await page.locator('#history:focus').waitFor();
  await hold(0);
  assert.ok(!(await page.isVisible('#log')));
  await state('clear');
});

test('Short landscape windows keep the current test and result reachable', async t => {
  const {page, state, fit} = await bench(t, 667, 375);
  await page.tap('#language');
  for (const outcome of ['packed','deployed','blocked']) {
    await page.tap('#run');
    await state(outcome);
    await fit();
    const [status, run] = await Promise.all(['#status','#run'].map(id => page.locator(id).boundingBox()));
    assert.ok(status.y >= 0 && run.y + run.height <= 376);
  }
});
