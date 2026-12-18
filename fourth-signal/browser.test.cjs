// Run offline against source or TRIAL4_HTML with the Playwright locked by Trial 01.
const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('node:module').createRequire(
  path.resolve(__dirname, '../first-signal/package.json'))('playwright');

let browser;
before(async () => { browser = await chromium.launch({executablePath: process.env.CHROME_BIN || undefined}); });
after(async () => { await browser?.close(); });

async function crew(t, width = 1280, height = 790) {
  // A new context for each device prevents a handover from using shared browser storage.
  const page = await browser.newPage({viewport: {width, height}, locale: 'en-GB',
    hasTouch: true, offline: true, reducedMotion: 'reduce', serviceWorkers: 'block'});
  page.setDefaultTimeout(5000);
  const errors = [];
  const file = pathToFileURL(process.env.TRIAL4_HTML || path.join(__dirname, 'index.html')).href;
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => {
    if (!r.url().startsWith('file:') ||
        (process.env.TRIAL4_HTML && (!r.isNavigationRequest() || r.url() !== file))) {
      errors.push(r.url());
    }
  });
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
  await page.goto(file);
  assert.deepEqual(errors, []);
  const state = async (name, shift) => {
    await page.locator('body[data-state="' + name + '"]').waitFor();
    if (shift) assert.equal(await page.getAttribute('body', 'data-shift'), String(shift));
    const visible = ['card','receive'].includes(name) ? name : 'game';
    for (const id of ['game','card','receive']) {
      assert.equal(await page.isVisible('#' + id), id === visible, id + ' panel during ' + name);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'No horizontal clipping at ' + width + ' px during ' + name);
  };
  const enter = async id => {
    for (let i=0; i<32; i++) {
      if (await page.evaluate(() => document.activeElement.id) === id) return page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
    }
    assert.fail('Tab cannot reach #' + id);
  };
  const tap = id => page.tap('#' + id);
  const choose = async (action, ...ids) => { for (const id of ids) await action(id); };
  const ticket = async code => {
    await state('card');
    assert.equal((await page.innerText('#ticket')).trim(), code);
  };
  const status = () => page.locator('#status').ariaSnapshot();
  await state('ready', 1);
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  assert.equal(await page.getAttribute('#status', 'role'), 'status');
  assert.equal(await page.getByRole('button', {name:'', exact:true}).count(), 0);
  return {page, state, enter, tap, choose, ticket, status};
}

test('Tab and Enter complete a repair with a locked handover and three rejected edits', async t => {
  const {page, state, enter, choose, ticket, status} = await crew(t);
  const keys = (...ids) => choose(enter, ...ids);
  await keys('short','run');
  await state('canopy', 1);
  await keys('fold','run');
  await state('seat', 1);
  await keys('socket','run');
  await ticket('B-21');
  await enter('handover');
  await state('receive');
  for (const id of ['pick31','pick32']) {
    const button = page.locator('#' + id);
    assert.ok(!await button.isVisible() || await button.isDisabled(), 'Cannot swap a locked card');
  }
  await keys('fixed','rear','cab','check'); // Wrong fold belongs to another valid card.
  await state('receive');
  await keys('fixed','rear','tail','check');
  await state('ready', 2);
  await keys('short','run');
  await state('tail', 2);
  await keys('fold','run');
  await ticket('B-32');
  await enter('solo');
  await state('ready', 3);
  await keys('short','run');
  await state('won');
  assert.match(await status(), /\+0\.88\s*m/);
  await enter('reset');
  await state('ready', 1);
  assert.doesNotMatch(await status(), /0\.88/);
});

test('A fresh German touch session can rebuild the second crew’s card offline', async t => {
  const sender = await crew(t);
  await sender.choose(sender.tap, 'socket','run');
  await sender.ticket('B-21');
  await sender.choose(sender.tap, 'solo','fold','run');
  await sender.ticket('B-32');
  const code = (await sender.page.innerText('#ticket')).trim();
  const {page, state, tap, choose, status} = await crew(t, 320, 568);
  await tap('language');
  assert.equal(await page.getAttribute('html', 'lang'), 'de');
  await tap('incoming');
  await state('receive');
  await tap('pick' + code.slice(2));
  await choose(tap, 'telescopic','rear','cab','check'); // Already repaired, unlike the card.
  await state('receive');
  await choose(tap, 'fixed','rear','cab','check');
  await state('ready', 3);
  await choose(tap, 'short','run');
  await state('won');
  assert.match(await status(), /\+0,88\s*m/);
  await tap('language');
  await state('won');
  assert.match(await status(), /\+0\.88\s*m/);
  await page.reload();
  await state('ready', 1);
  await sender.ticket('B-32');
  await choose(tap, 'language','socket','run');
  await state('card');
  const card = await page.locator('#ticket').boundingBox();
  assert.ok(card.y >= 0 && card.y + card.height <= 568);
  assert.equal(await page.innerText('#ticket'), 'B-21');
});

test('Reversing the socket change uses a shift, even when the kit looks new again', async t => {
  const {page, state, tap, choose, ticket} = await crew(t, 844, 390);
  await choose(tap, 'socket','run');
  await ticket('B-21');
  await choose(tap, 'solo','socket','run');
  await ticket('B-31');
  await choose(tap, 'solo','socket','run');
  await state('exhausted');
  await tap('reset');
  await state('ready', 1);
  await choose(tap, 'incoming','pick31','fixed','rear','tail','check');
  await state('receive');
  await choose(tap, 'fixed','middle','tail','check');
  await state('ready', 3);
  await choose(tap, 'socket','run');
  await state('exhausted');
  assert.doesNotMatch(await page.innerText('#status'), /\+0\.88/);
});

test('A standard controller skips disabled controls and recovers focus after a handover', async t => {
  const {page, state, ticket} = await crew(t);
  await page.evaluate(() => {
    const buttons = Array.from({length:17}, () => ({pressed:false}));
    const pad = {index:0, id:'trial', mapping:'standard', axes:[0,0,0,0], buttons};
    Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
    window.press = async i => {
      for (const down of [true,false]) {
        buttons[i].pressed = down;
        for (let frame=0; frame<3; frame++) await new Promise(requestAnimationFrame);
      }
    };
  });
  await page.locator('#padHint').waitFor();
  const press = i => page.evaluate(i => window.press(i), i);
  const focus = () => page.evaluate(() => document.activeElement.id || document.activeElement.tagName);
  for (const id of ['short','socket','fold','SUMMARY']) {
    await press(15);
    assert.equal(await focus(),id);
  }
  await press(14);
  await press(14);
  await press(0);
  await press(15);
  await press(15);
  assert.equal(await focus(),'run');
  await press(0);
  await ticket('B-21');
  await page.evaluate(() => document.activeElement.blur());
  await press(15);
  assert.equal(await focus(),'handover');
  await press(0);
  await state('receive');
  await page.evaluate(() => document.activeElement.blur());
  await press(0);
  assert.equal(await focus(),'fixed');
  assert.equal(await page.getAttribute('#fixed','aria-pressed'),'false');
});

test('Restart stops motion, and the print view exposes only the handover card', async t => {
  const {page, state, ticket} = await crew(t);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(() => {
    for (const id of ['socket','run','reset']) document.getElementById(id).click();
  });
  await state('ready',1);
  await page.click('#short');
  await page.click('#run');
  await state('canopy',1);
  await page.click('#socket');
  await page.click('#run');
  await ticket('B-21');
  await page.emulateMedia({media:'print'});
  assert.equal(await page.isVisible('#manifest'),true);
  assert.equal(await page.isVisible('#handover'),false);
  assert.equal(await page.isVisible('header'),false);
  assert.deepEqual(await page.locator('#manifest dd').allTextContents(),['Fixed','Rear','Tail']);
  await page.emulateMedia({media:'screen'});
  await page.click('#handover');
  await page.click('#fixed');
  await page.click('#reset');
  await state('ready',1);
  assert.equal(await page.textContent('#ticket'),'');
  await page.click('#incoming');
  assert.equal(await page.locator('#receive [aria-pressed=true]').count(),0);
});
