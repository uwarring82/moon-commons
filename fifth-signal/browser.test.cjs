// Run offline against source or TRIAL5_HTML using Trial 01's locked Playwright.
const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('node:module').createRequire(
  path.resolve(__dirname, '../first-signal/package.json'))('playwright');

let browser;
before(async () => { browser = await chromium.launch({executablePath: process.env.CHROME_BIN || undefined}); });
after(async () => { await browser?.close(); });

async function flight(t, {phone = false, clock = false, fragment = ''} = {}) {
  const page = await browser.newPage({locale:'en-GB', offline:true, hasTouch:true,
    viewport:phone ? {width:320,height:568} : {width:1280,height:790},
    reducedMotion:clock ? 'no-preference' : 'reduce', serviceWorkers:'block'});
  page.setDefaultTimeout(5000);
  const errors = [];
  const file = pathToFileURL(process.env.TRIAL5_HTML || path.join(__dirname, 'index.html')).href;
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => {
    if (!r.url().startsWith('file:') ||
        (process.env.TRIAL5_HTML && (!r.isNavigationRequest() || r.url().split('#')[0] !== file))) {
      errors.push(r.url());
    }
  });
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });

  if (phone) await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  // Drive the real controls while advancing just one animation frame per tick.
  if (clock) await page.addInitScript(() => {
    let now = 1000, token = 0;
    const pending = new Map();
    performance.now = () => now;
    window.requestAnimationFrame = fn => { pending.set(++token, fn); return token; };
    window.cancelAnimationFrame = id => pending.delete(id);
    window.step = ms => {
      now += ms;
      const frame = [...pending.values()];
      pending.clear();
      for (const fn of frame) fn(now);
    };
  });
  await page.goto(file + fragment);
  assert.deepEqual(errors, []);
  const state = async (name, time, power) => {
    assert.equal(await page.getAttribute('body','data-state'), name);
    if (time) assert.ok((await page.innerText('#clock')).includes(time), 'Expected clock ' + time);
    if (power) assert.equal((await page.innerText('#power')).replace(/\s+/g,' '), power + ' Wh');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
      [...document.querySelectorAll('dialog[open]')].every(d => d.scrollWidth <= d.clientWidth)),
    'Horizontal overflow during ' + name);
    assert.equal(await page.getByRole('button',{name:'',exact:true}).count(),0);
  };
  const keys = async (...ids) => {
    for (const id of ids) {
      for (let i=0; i<28; i++) {
        if (await page.evaluate(() => document.activeElement.id) === id) break;
        await page.keyboard.press('Tab');
      }
      assert.equal(await page.evaluate(() => document.activeElement.id), id, 'Tab cannot reach #' + id);
      await page.keyboard.press('Enter');
    }
  };
  const tap = async (...ids) => { for (const id of ids) await page.tap('#' + id); };
  const count = event => page.locator('#events li[data-event="' + event + '"]').count();
  assert.equal(await page.getAttribute('#status','role'),'status');
  if (!fragment) {
    await state('ready','00:00:00','100');
    assert.equal(await page.getAttribute('#rapid','aria-pressed'),'true');
  }
  return {page, state, keys, tap, count};
}

test('Keyboard flight stops for a choice and confirms one delivery after two blocked attempts', async t => {
  const {page, state, keys, count} = await flight(t);
  await keys('versions');
  assert.ok(await page.isVisible('#log'));
  const links = await page.locator('#log a').evaluateAll(nodes => nodes.map(a => [a.href,a.target]));
  for (const slug of ['first','second','third','fourth']) {
    assert.ok(links.some(([href,target]) =>
      href === 'https://uwarring82.github.io/moon-commons/' + slug + '-signal/' && target === '_blank'));
  }
  await page.keyboard.press('Escape');
  await keys('real','action','jump');
  await state('choice','48:00:00','52');
  await keys('fast','jump');
  await state('landed','60:00:00','18');
  let previous = await page.innerText('#status');
  for (const id of ['direct','relay']) {
    await keys(id);
    await state('landed','60:00:00','18');
    const status = await page.innerText('#status');
    assert.notEqual(status, previous);
    previous = status;
    assert.equal(await count('sent'),0);
  }
  await keys('wait','relay');
  await state('won','60:30:00','0.5');
  assert.equal(await count('landed'),1);
  assert.equal(await count('sent'),1);
  await keys('action');
  await state('ready','00:00:00','100');
  assert.equal(await count('landed'),0);
  assert.equal(await count('sent'),0);
});

test('German touch flight can find a later relay window without the canvas', async t => {
  const {page, state, tap, count} = await flight(t,{phone:true});
  await tap('language');
  assert.equal(await page.getAttribute('html','lang'),'de');
  await tap('versions');
  await state('ready');
  await tap('close','real','action','jump');
  await state('choice','48:00:00','52');
  await tap('coast','jump','relay');
  await state('landed','72:00:00','28');
  await tap(...Array(7).fill('wait'));
  await state('landed','75:30:00','17,5');
  await page.tap('#record > summary');
  await tap('save');
  const link = page.locator('#bookmark');
  assert.ok(await link.isVisible());
  assert.equal(await link.getAttribute('target'),'_blank');
  const bookmark = new URL(await link.getAttribute('href'), page.url());
  assert.ok(bookmark.hash);
  assert.equal(bookmark.href.split('#')[0], page.url().split('#')[0]);
  // A second device has no access to the first device's storage or DOM.
  const copy = await flight(t,{fragment:bookmark.hash});
  await copy.state('landed','75:30:00','17.5');
  await copy.tap('relay');
  await copy.state('won','75:30:00','1.5');
  assert.equal(await copy.count('landed'),1);
  assert.equal(await copy.count('sent'),1);
  await state('landed','75:30:00','17,5');
  await page.tap('#record > summary');
  await tap('relay');
  await state('won','75:30:00','1,5');
  await tap('language');
  await state('won','75:30:00','1.5');
  assert.equal(await count('landed'),1);
  await page.reload();
  await state('ready','00:00:00','100');
});

test('Changing speed and pausing cannot spend time twice or skip the approach decision', async t => {
  const {page, state, keys, count} = await flight(t,{clock:true});
  const tick = ms => page.evaluate(ms => window.step(ms),ms);
  await tick(0);
  await keys('real','action');
  await tick(0);
  await tick(2000);
  await state('flying','00:00:02');
  await keys('action','hour');
  await tick(90000);
  await state('paused','00:00:02');
  await keys('action');
  await tick(0);
  await tick(1000);
  await state('flying','01:00:02');
  await keys('rapid');
  await tick(20000);
  await state('choice','48:00:00','52');
  assert.equal(await count('landed'),0);
  await keys('fast');
  await tick(0);
  await tick(20000);
  await state('landed','60:00:00','18');
  await tick(20000);
  assert.equal(await count('landed'),1);
});

test('A controller can skip a paused leg, miss the window and restart', async t => {
  const {page, state, count} = await flight(t);
  await page.evaluate(() => {
    const buttons = Array.from({length:17}, () => ({pressed:false}));
    const pad = {index:0, id:'trial', mapping:'standard', axes:[0,0,0,0], buttons};
    Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
    window.press = async i => {
      for (const down of [true,false]) {
        buttons[i].pressed = down;
        for (let frame=0; frame<2; frame++) await new Promise(requestAnimationFrame);
      }
    };
  });
  await page.locator('#padHint').waitFor();
  const press = i => page.evaluate(i => window.press(i),i);
  const choose = async id => {
    for (let i=0; i<24; i++) {
      if (await page.evaluate(() => document.activeElement.id) === id) return press(0);
      await press(15);
    }
    assert.fail('D-pad cannot reach #' + id);
  };
  for (const id of ['real','action','action']) await choose(id);
  await state('paused');
  for (const id of ['jump','fast','jump','wait','wait']) await choose(id);
  await state('empty','61:00:00','15');
  assert.equal(await count('landed'),1);
  assert.equal(await count('sent'),0);
  await choose('reset');
  await state('ready','00:00:00','100');
});

test('Small screens keep both route choices and both send buttons in view', async t => {
  const {page, tap, state} = await flight(t);
  await page.setViewportSize({width:320,height:568});
  await tap('language','real','action','jump');
  await state('choice');
  const fits = async id => {
    const rect = await page.locator('#'+id).boundingBox();
    assert.ok(rect.y>=-1 && rect.y+rect.height<=page.viewportSize().height+1, id+' in viewport');
  };
  await fits('fast');
  await fits('coast');
  await page.setViewportSize({width:568,height:320});
  await tap('fast','jump');
  await state('landed');
  await fits('wait');
  await fits('direct');
  await fits('relay');
});

test('Opening a bookmark in the same tab stops playback and rejects an impossible receipt', async t => {
  const {page, state, tap, count} = await flight(t);
  await tap('real','action');
  await page.evaluate(() => { location.hash='H-05.1~fast~217800000~landed~3600'; });
  await page.locator('body[data-state=landed]').waitFor();
  await state('landed','60:30:00','16.5');
  assert.equal(await count('landed'),1);
  await tap('relay');
  await state('won','60:30:00','0.5');
  await page.evaluate(() => { location.hash='H-05.1~fast~216000000~won~3600'; });
  await page.locator('body[data-state=ready]').waitFor();
  await state('ready','00:00:00','100');
  assert.ok(await page.isVisible('#restore'));
  assert.equal(await count('sent'),0);
  await tap('reset');
  assert.equal(new URL(page.url()).hash,'');
});
