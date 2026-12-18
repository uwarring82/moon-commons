// Run with Node and Playwright installed. Set CHROME_BIN for a local Chromium.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const path = require('node:path');

test('offline First Signal exercise, controls, pause and restart', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_BIN || undefined});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:1280,height:790},hasTouch:true});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', request => {
    if (!request.url().startsWith('file:')) errors.push(request.url());
  });
  // Supply successive frame times to exercise the same physics loop without
  // depending on the test runner's frame rate or real-time waits for a drive.
  await page.addInitScript(() => {
    let time = performance.now(), nextFrame;
    window.requestAnimationFrame = fn => { nextFrame = fn; };
    window.tick = ms => {
      for (let n = 0; n < ms; n += 50) nextFrame(time += 50);
    };
  });
  await page.goto(pathToFileURL(process.env.TRIAL_HTML || path.join(__dirname,'index.html')).href);
  assert.deepEqual(errors,[]);
  const tick = ms => page.evaluate(ms => window.tick(ms),ms);
  const read = id => page.locator('#'+id).textContent();
  const shot = async name => {
    if (process.env.SHOTS) await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')});
  };
  const button = selector => page.locator(selector).evaluate(el=>el.click());
  const key = name => page.keyboard.press(name);
  await tick(100);
  assert.equal(await read('link'),'No mast');
  assert.ok(await page.locator('#send').isDisabled());
  await key('m');
  assert.equal(await read('margin'),'+1.50 m');
  await key('2');
  await tick(15000);
  assert.equal(await read('position'),'210.0 m W');
  assert.equal(await read('margin'),'−0.92 m');
  await key('p');
  assert.match(await read('notice'),/No reply/);
  await tick(800);
  await shot('midway');
  await key('r');
  await tick(150);
  assert.equal(await page.locator('#profile').getAttribute('aria-pressed'),'true');
  await shot('ridge');
  await key('r');
  await page.locator('#mast').focus();
  await key('m');
  await tick(800);
  assert.equal(await read('margin'),'+0.88 m');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'mast');
  await key('p');
  assert.match(await read('goal'),/test from C/);
  await button('[data-west="236"]');
  await tick(15000);
  assert.equal(await read('position'),'236.0 m W');
  assert.equal(await read('margin'),'−2.82 m');
  await button('#send');
  assert.match(await read('notice'),/No reply/);
  await tick(1000);
  await shot('wall');
  await button('[data-west="210"]');
  await tick(15000);
  await button('#send');
  assert.match(await read('goal'),/Challenge complete/);
  await button('#resetRun');
  assert.equal(await read('link'),'No mast');
  assert.equal(await read('position'),'180.0 m W');

  await page.keyboard.down('ArrowLeft');
  await tick(2300);
  await page.keyboard.up('ArrowLeft');
  await tick(4000);
  assert.equal(await read('speed'),'0.0 m/s');
  assert.ok(parseFloat(await read('position'))>183);
  // A held arrow can repeat after parking or selecting a guided stop.
  await key('m');
  for (const command of ['p', 'Escape']) {
    await page.keyboard.down('ArrowLeft');
    await tick(900);
    await key(command);
    const atRest = await read('position');
    await page.keyboard.down('ArrowLeft');
    await tick(850);
    assert.equal(await read('speed'),'0.0 m/s',command+' must keep the rover parked');
    assert.equal(await read('position'),atRest);
    await page.keyboard.up('ArrowLeft');
  }
  await page.keyboard.down('ArrowRight');
  await key('3');
  await page.keyboard.down('ArrowRight');
  await tick(1800);
  await page.keyboard.up('ArrowRight');
  assert.equal(await page.locator('[data-west="236"]').evaluate(el=>el.classList.contains('target')),true);
  await button('#notes');
  const parked=await read('position');
  await tick(3000);
  assert.equal(await read('position'),parked);
  assert.equal(await read('speed'),'0.0 m/s');
  await key('Escape');
  await page.waitForFunction(()=>document.activeElement.id==='notes',null,{polling:25,timeout:2000});

  // Keep the rover parked until a held stick has returned to neutral.
  await page.evaluate(()=>{
    window.stick=0;
    Object.defineProperty(navigator,'getGamepads',{value:()=>[{axes:[window.stick],buttons:[]}]});
  });
  await tick(100);
  await page.evaluate(()=>{window.stick=-1;});
  await tick(1200);
  assert.ok(parseFloat(await read('speed'))>0);
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  const pause = await read('position');
  await tick(500);
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await tick(900);
  assert.equal(await read('position'),pause);
  await page.evaluate(()=>{window.stick=0;});
  await tick(100);
  await page.evaluate(()=>{window.stick=1;});
  await tick(1200);
  assert.ok(parseFloat(await read('position'))<parseFloat(pause));
  await page.evaluate(()=>{window.stick=0;});

  await page.setViewportSize({width:390,height:844});
  await button('#resetRun');
  await tick(100);
  await page.tap('#mast');
  await page.tap('[data-west="210"]');
  await tick(15000);
  assert.equal(await read('link'),'Blocked');
  await page.tap('#mast');
  await tick(800);
  assert.equal(await read('link'),'Clear');
  await page.tap('#send');
  await tick(1000);
  await shot('mobile');
  for(const [width,height] of [[320,568],[390,844],[844,390],[1280,790]]) {
    await page.setViewportSize({width,height});
    await tick(100);
    assert.ok(await page.evaluate(()=>document.body.scrollWidth <= innerWidth));
  }
  assert.deepEqual(errors,[]);
});
