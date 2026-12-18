// Exercise both the unpacked source and TRIAL2_HTML with Trial 01's locked Playwright.
const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('node:module').createRequire(
  path.resolve(__dirname, '../first-signal/package.json'))('playwright');

let browser;
before(async () => { browser = await chromium.launch({executablePath: process.env.CHROME_BIN || undefined}); });
after(async () => { await browser?.close(); });

async function trial(t, {noCanvas = false, reduced = false, width = 1280, height = 790} = {}) {
  const page = await browser.newPage({viewport: {width, height}, hasTouch: true, offline: true,
    locale: 'en-GB', reducedMotion: reduced ? 'reduce' : 'no-preference'});
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => {
    if (!r.url().startsWith('file:') || (process.env.TRIAL2_HTML && !r.isNavigationRequest())) {
      errors.push(r.url());
    }
  });
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });

  // Advance simulated time independently of CI speed. Gesture events still use
  // Playwright's browser input path, including focus and dialog behaviour.
  await page.addInitScript(disable => {
    if (disable) HTMLCanvasElement.prototype.getContext = () => null;
    let now = performance.now(), pending = [];
    window.requestAnimationFrame = fn => pending.push(fn);
    window.advanceFrames = ms => {
      for (let i = 0; i < ms; i += 50) {
        now += Math.min(50, ms - i);
        for (const fn of pending.splice(0)) fn(now);
      }
    };
  }, noCanvas);
  const file = process.env.TRIAL2_HTML || path.join(__dirname, 'index.html');
  await page.goto(pathToFileURL(file).href);
  assert.deepEqual(errors, []);
  const tick = ms => page.evaluate(ms => window.advanceFrames(ms), ms);
  const text = id => page.locator('#' + id).textContent();
  const key = name => page.keyboard.press(name);
  const step = async expected => assert.equal(await page.locator('#phase').getAttribute('data-step'), expected);
  const focused = id => page.waitForFunction(id => document.activeElement.id === id, id, {polling: 20});
  const fitWidth = async () => assert.ok(await page.evaluate(() =>
    document.documentElement.scrollWidth <= innerWidth &&
    [...document.querySelectorAll('dialog[open]')].every(d => d.scrollWidth <= d.clientWidth)
  ), 'No horizontal page or dialog clipping at ' + page.viewportSize().width + ' px');
  await tick(100);
  await step('1');
  assert.ok(await page.isDisabled('#send'));
  assert.equal(await page.getByRole('button', {name: '', exact: true}).count(), 0);
  assert.equal(await page.getAttribute('#audio', 'aria-pressed'), 'false');
  return {page, tick, text, key, step, focused, fitWidth};
}

test('Keyboard experiment distinguishes first contact, height and position', async t => {
  const {page, tick, text, key, step, focused} = await trial(t);
  const drive = async (shortcut, west) => {
    await key(shortcut);
    await tick(27000);
    assert.equal(await text('position'), west + '.0 m W');
  };
  await key('m');
  await tick(850);
  // From rest at A with standard grip, 7.250 s reaches 201.420 m west.
  // Another 18 ms at 4 m/s enters the narrow strip that Trial 01 misses.
  await page.keyboard.down('ArrowLeft');
  await tick(7250);
  assert.equal(await text('link'), 'Clear');
  await tick(18);
  await key('p');
  await page.keyboard.up('ArrowLeft');
  assert.equal(await text('position'), '201.5 m W');
  assert.equal(await text('link'), 'Blocked');
  assert.equal(await text('margin'), '<0.01 m');
  assert.match(await text('notice'), /No reply/);
  await step('1');
  await drive('2', 210);
  assert.equal(await text('margin'), '−0.92 m');
  assert.equal(await text('link'), 'Blocked');
  await key('p');
  await key('p');
  await step('1'); // Two tests with the same mast cannot complete the comparison.
  assert.match((await text('explanation')) + (await text('notice')), /13\.6/);
  await page.focus('#mast');
  await key('m');
  await tick(850);
  await focused('mast');
  await step('1');
  assert.equal(await text('margin'), '+0.88 m');
  await key('p');
  await step('2');

  await key('r');
  assert.ok(await page.isVisible('#evidence'));
  assert.match(await text('results'), /0\.92/);
  assert.match(await text('results'), /0\.88/);
  assert.match(await text('counter'), /\+0\.88/);
  await page.click('#bump');
  assert.match(await text('counter'), /−0\.12/);
  await key('Escape');
  assert.equal(await text('margin'), '+0.88 m'); // Counterfactual view must leave play intact.
  await step('2');

  await drive('3', 236);
  assert.equal(await text('margin'), '−2.82 m');
  await key('m');
  await tick(850);
  await key('p');
  await step('2'); // At C, the tall mast must also fail.
  assert.equal(await text('margin'), '−4.48 m');
  assert.match(await text('explanation'), /7\.4 m east.*stereo.*first contact.*52\.0 m east/);
  await key('m');
  await tick(850);
  await key('p');
  await step('3');
  await key('p');
  await step('3');
  await drive('1', 180);
  await key('m');
  await tick(850);
  await key('p');
  await step('3'); // Clear at A with the wrong height.
  await key('m');
  await tick(850);
  await key('p');
  await step('done');
  assert.ok((await text('live')).includes(await text('goal')));
  await page.click('#versions');
  assert.ok(await page.isVisible('#original'));
  assert.match(await page.getAttribute('#original', 'href'), /first-signal\/(?:index\.html)?$/);
  await page.click('#resume');
  await focused('versions');
  await step('done');
  await page.click('#reset');
  await step('1');
  assert.ok(await page.isDisabled('#send'));
  assert.equal(await text('position'), '180.0 m W');
  await page.click('#inspect');
  assert.doesNotMatch(await text('results'), /0\.92|0\.88/);
});

test('Touch in German, high mast first, reduced motion and unavailable canvas', async t => {
  const {page, tick, step, text, fitWidth} = await trial(t, {
    noCanvas: true, reduced: true, width: 390, height: 844
  });
  const tap = async selector => { await page.tap(selector); await tick(100); };
  const englishGoal = await text('goal');
  await tap('#language');
  assert.equal(await page.getAttribute('html', 'lang'), 'de');
  assert.notEqual(await text('goal'), englishGoal);
  assert.equal(await page.getByRole('button', {name: '', exact: true}).count(), 0);
  await tap('#mast');
  await tap('#mast');
  await tap('[data-west="210"]');
  await tick(27000);
  await tap('#send');
  await step('1');
  assert.match(await text('margin'), /\+0,88/);
  assert.equal(await text('link'), 'Frei');
  assert.match(await text('live'), /Frei/);
  assert.ok((await text('live')).includes(await text('goal')));
  await tap('#language');
  assert.equal(await text('position'), '210.0 m W');
  assert.equal(await text('margin'), '+0.88 m');
  await tap('#language');
  await tap('#mast');
  await tap('#send');
  await step('2');
  await tap('#mast');
  await tap('[data-west="236"]');
  await tick(27000);
  await tap('#send');
  await step('3');
  await tap('[data-west="210"]');
  await tick(27000);
  await tap('#send');
  await step('done');
  await tap('#inspect');
  await tap('#bump');
  assert.match(await text('counter'), /−0,12/);
  await fitWidth();
  await tap('#close');
  await fitWidth();
  await page.reload();
  await tick(100);
  await step('1');
  assert.ok(await page.isDisabled('#send'));
  assert.equal(await text('position'), '180.0 m W');
});

test('Interrupts park the rover, restore focus and require fresh controls', async t => {
  const {page, tick, text, key, focused, fitWidth} = await trial(t);
  await page.keyboard.down('ArrowLeft');
  await tick(2000);
  assert.ok(parseFloat(await text('speed')) > 0);
  await key('Escape');
  const parked = await text('position');
  await page.keyboard.down('ArrowLeft'); // OS key repeat after parking
  await tick(1100);
  await page.keyboard.up('ArrowLeft');
  assert.equal(await text('position'), parked);

  await key('3');
  await tick(1600);
  await page.click('#notes');
  const stopped = await text('position');
  assert.notEqual(stopped, parked);
  await page.click('#grip');
  assert.equal(await page.getAttribute('#grip', 'aria-pressed'), 'true');
  await tick(2500);
  assert.equal(await text('position'), stopped);
  await key('Escape');
  await focused('notes');
  await tick(1500);
  assert.equal(await text('position'), stopped);

  await page.evaluate(() => {
    window.stick = 0;
    Object.defineProperty(navigator, 'getGamepads', {value: () => [{mapping:'standard', axes: [window.stick], buttons: []}]});
  });
  await tick(100);
  await page.evaluate(() => { window.stick = -1; });
  await tick(1000);
  assert.notEqual(await text('position'), stopped);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  const pause = await text('position');
  await tick(100);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await tick(1000);
  assert.equal(await text('position'), pause);
  await page.evaluate(() => { window.stick = 0; });
  await tick(100);
  await page.evaluate(() => { window.stick = 1; });
  await tick(1000);
  assert.ok(parseFloat(await text('position')) < parseFloat(pause));
  await page.evaluate(() => { window.stick = 0; });
  await page.click('#reset');

  for (const [width, height] of [[320,568], [390,844], [844,390], [1280,790]]) {
    await page.setViewportSize({width, height});
    await tick(100);
    await fitWidth();
    await page.click('#language');
    await fitWidth();
    await page.click('#inspect');
    await fitWidth();
    await page.click('#close');
    await focused('inspect');
    await page.click('#language');
  }
});

async function controller(page, tick) {
  await page.evaluate(() => {
    window.pad = {mapping: 'standard', index: 0, id: 'pad', axes: [0, 0, 0, 0],
      buttons: Array.from({length: 17}, () => ({pressed: false}))};
    window.devices = [window.pad];
    Object.defineProperty(navigator, 'getGamepads', {value: () => window.devices});
  });
  await tick(100);
  const hold = async (buttons, ms = 200, axis = 0) => {
    await page.evaluate(([buttons, axis]) => {
      window.pad.buttons.forEach((b, i) => { b.pressed = buttons.includes(i); });
      window.pad.axes[0] = axis;
    }, [buttons, axis]);
    await tick(ms);
  };
  const press = async index => {
    await hold([index]);
    await hold([], 100);
  };
  return {hold, press};
}

test('Standard gamepad can park at each exact stop and complete the experiment', async t => {
  const {page, step, tick, text, focused} = await trial(t, {noCanvas: true});
  const {press} = await controller(page, tick);
  await press(0);
  await press(13); // Down to B
  await tick(27000);
  assert.equal(await text('position'), '210.0 m W');
  await press(1);
  await press(0);
  await press(1);
  await step('2');
  await press(14); // Left to C
  await tick(27000);
  assert.equal(await text('position'), '236.0 m W');
  await press(1);
  await step('3');
  await press(15); // Right to A
  await tick(27000);
  assert.equal(await text('position'), '180.0 m W');
  await press(1);
  await step('done');
  await press(2);
  assert.ok(await page.isVisible('#evidence'));
  const table = () => page.getByRole('table').ariaSnapshot();
  const recorded = await table();
  assert.match(recorded, /Blocked.*0\.92 m.*Clear.*0\.88 m/);
  assert.match(recorded, /Untested.*Blocked.*2\.82 m/);
  await press(0);
  assert.match(await text('counter'), /Hypothetical ridge.*−0\.12 m.*Blocked/);
  assert.equal(await table(), recorded);
  await press(0);
  assert.match(await text('counter'), /Survey model.*\+0\.88 m.*Clear/);
  await press(1);
  await focused('inspect');
  await step('done');
});

test('Gamepad comparison scrolls in German and held inputs cannot leak into driving', async t => {
  const {page, tick, text, step, focused, fitWidth, key} = await trial(t, {width:844, height:390});
  await page.click('#language');
  const {press, hold} = await controller(page, tick);
  await press(0);
  await press(13);
  await tick(27000);
  await press(1); // Record only the short mast at B.
  await press(0);
  await hold([2], 500);
  assert.ok(await page.isVisible('#evidence'));
  await focused('close');
  await fitWidth();
  assert.match(await page.getByRole('table').ariaSnapshot(), /Blockiert.*0,92 m.*Kein Test/);
  const scroll = () => page.locator('#manual').evaluate(d => d.scrollTop);
  await hold([13, 0]); // No neutral frame since entering the comparison.
  assert.equal(await scroll(), 0);
  assert.match(await text('counter'), /Geländemodell/);
  await hold([]);
  await hold([13], 3000);
  const lower = await scroll();
  assert.ok(lower > 0);
  await hold([12], 500);
  assert.ok(await scroll() < lower);
  await press(0);
  assert.match(await text('counter'), /Hypothetischer Kamm.*−0,12 m.*Blockiert/);
  assert.ok(await page.evaluate(() => {
    const box = document.querySelector('#counter').getBoundingClientRect();
    return box.top >= document.querySelector('dialog .row').getBoundingClientRect().bottom &&
      box.bottom <= document.querySelector('dialog').getBoundingClientRect().bottom;
  }), 'The changed result must be visible below the sticky header');
  await hold([1, 13], 600, -1); // Close should neither send a pulse nor drive.
  await focused('inspect');
  await hold([1], 500, -1);
  await hold([], 500, -1);
  await step('1');
  assert.equal(await text('position'), '210,0 m W');
  assert.equal(await text('margin'), '+0,88 m');
  await hold([]);
  await press(2);
  assert.match(await text('counter'), /Geländemodell/);
  await hold([0]);
  await key('Escape');
  await focused('inspect');
  await hold([1], 500);
  await step('1');
  await hold([]);
  await press(1);
  await step('2');
  await page.click('#notes');
  await press(2);
  assert.ok(await page.isVisible('#instructions'));
  await key('Escape');
  await focused('notes');
});

test('Small screens and switching controllers require no unintentional input', async t => {
  const {page, tick, text, fitWidth, focused} = await trial(t, {width:320, height:568});
  const {press, hold} = await controller(page, tick);
  const hint = page.locator('.pilot .padHint');
  assert.ok(await hint.isVisible());
  await press(0);
  await press(2);
  await fitWidth();
  await press(2);
  await focused('inspect');
  const scroll = async value => {
    await page.evaluate(v => { window.pad.axes[3] = v; }, value);
    await tick(3000);
    return page.evaluate(() => scrollY);
  };
  assert.equal(await scroll(-1), 0);
  assert.ok(await scroll(1) > 0);
  await scroll(0);
  assert.equal(await text('position'), '180.0 m W');
  await page.evaluate(() => {
    window.pad.index = 1;
    window.devices = [{...window.pad, mapping:'', index:0}, window.pad];
  });
  await hold([0]); // A newly selected slot with an already-held mast button.
  assert.equal(await text('height'), '1.5 m');
  await hold([]);
  await press(0);
  assert.equal(await text('height'), '3.5 m');
  await page.evaluate(() => {
    window.devices = [];
    window.dispatchEvent(new Event('gamepaddisconnected'));
  });
  await tick(100);
  assert.ok(await hint.isHidden());
  await page.evaluate(() => { window.devices = [null, window.pad]; });
  await hold([2]);
  assert.ok(!(await page.isVisible('#manual')));
  await hold([]);
  await press(2);
  assert.ok(await page.isVisible('#evidence'));
});

test('B and C remain playable by Tab and Enter with letter and digit shortcuts off', async t => {
  const {page, tick, text, key, step, focused} = await trial(t, {noCanvas: true});
  const tabTo = async id => {
    for (let i = 0; i < 24; i++) {
      if (await page.evaluate(() => document.activeElement.id) === id) return;
      await key('Tab');
    }
    assert.fail('Tab cannot reach #' + id);
  };
  const button = async id => { await tabTo(id); await key('Enter'); };
  const chooseStop = async (position, west, label) => {
    await button(position);
    await tick(27000);
    assert.equal(await text('position'), label);
    assert.equal(await page.getAttribute('#' + position, 'aria-current'), 'true');
    assert.match(await live(), new RegExp(west));
  };
  const live = () => page.getByRole('status').ariaSnapshot();

  await button('notes');
  await focused('close');
  assert.match(await page.getByRole('dialog').ariaSnapshot(),
    /button "Letter and digit shortcuts" \[pressed\]/);
  await button('shortcuts');
  assert.doesNotMatch(await page.getByRole('dialog').ariaSnapshot(),
    /button "Letter and digit shortcuts" \[pressed\]/);
  await key('Escape');
  await focused('notes');
  assert.equal(await page.getAttribute('#mast', 'aria-keyshortcuts'), null);
  assert.equal(await page.getAttribute('#east', 'aria-keyshortcuts'), 'ArrowRight');
  for (const k of ['m', '1', '2', '3', 'p', 'r']) await key(k);
  await tick(27000);
  assert.equal(await text('position'), '180.0 m W');
  assert.ok(await page.isDisabled('#send'));
  assert.ok(!(await page.locator('#manual').isVisible()));

  await button('mast');
  await chooseStop('stopB', '210', '210.0 m W');
  await button('send');
  assert.match(await live(), /No reply/);
  await button('mast');
  await key('p'); // A disabled shortcut cannot complete the height comparison.
  await step('1');
  await button('send');
  await step('2');
  assert.match(await live(), /Reply received/);
  await button('inspect');
  await focused('close');
  await key('Escape');
  await focused('inspect');

  await button('language');
  assert.equal(await page.getAttribute('html', 'lang'), 'de');
  await chooseStop('stopC', '236', '236,0 m W');
  await button('send');
  await step('3');
  assert.match(await live(), /Keine Antwort/);
  await chooseStop('stopB', '210', '210,0 m W');
  await button('send');
  await step('done');
  assert.match(await live(), /Antwort erhalten.*Bei B half die Höhe/s);

  await button('reset');
  await key('m');
  assert.ok(await page.isDisabled('#send'), 'Restart keeps shortcut preference');
  await button('notes');
  assert.match(await page.getByRole('dialog').ariaSnapshot(), /button "Buchstaben- und Ziffernkürzel"/);
  await button('shortcuts');
  await key('Escape');
  await focused('notes');
  assert.equal(await page.getAttribute('#mast', 'aria-keyshortcuts'), 'M');
  await key('m');
  assert.ok(await page.isEnabled('#send'));
});
