// Exercise the source and TRIAL6_HTML offline with Trial 01's locked Playwright.
const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('node:module').createRequire(
  path.resolve(__dirname, '../first-signal/package.json'))('playwright');

let browser;
before(async () => { browser = await chromium.launch({executablePath:process.env.CHROME_BIN || undefined}); });
after(async () => { await browser?.close(); });

async function flight(t, {phone=false, canvas=true, manual=false}={}) {
  const page=await browser.newPage({locale:'en-GB', offline:true, hasTouch:true,
    viewport:phone ? {width:320,height:568} : {width:1280,height:790},
    reducedMotion:manual ? 'no-preference' : 'reduce', serviceWorkers:'block'});
  page.setDefaultTimeout(5000);
  const errors=[];
  const file=pathToFileURL(process.env.TRIAL6_HTML || path.join(__dirname,'index.html')).href;
  page.on('pageerror', e=>errors.push(e.message));
  page.on('request', r=>{
    if (!r.url().startsWith('file:') ||
      (process.env.TRIAL6_HTML && (!r.isNavigationRequest() || r.url()!==file))) errors.push(r.url());
  });
  t.after(async ()=>{ await page.close(); assert.deepEqual(errors,[]); });
  if (!canvas) await page.addInitScript(()=>{ HTMLCanvasElement.prototype.getContext=()=>null; });
  // Control browser frame times, including long gaps. Leave the flight code intact.
  if (manual) await page.addInitScript(()=>{
    let now=1000, token=0;
    const pending=new Map();
    performance.now=()=>now;
    window.requestAnimationFrame=fn=>{ pending.set(++token,fn); return token; };
    window.cancelAnimationFrame=id=>pending.delete(id);
    window.step=ms=>{
      now+=ms;
      const frame=[...pending.values()];
      pending.clear();
      for (const fn of frame) fn(now);
    };
  });
  await page.goto(file);
  const check=async (phase,clock,route='open')=>{
    assert.deepEqual(errors,[]);
    assert.equal(await page.getAttribute('body','data-phase'),String(phase));
    assert.equal(await page.getAttribute('body','data-route'),route);
    if (clock) assert.ok((await page.innerText('#clock')).includes(clock),'Expected elapsed '+clock);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
      [...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth)),
    'Horizontal overflow during phase '+phase);
    assert.equal(await page.getByRole('button',{name:'',exact:true}).count(),0);
    for (const id of ['e5','e6']) assert.equal(await page.isDisabled('#'+id),route==='open');
  };
  const reading=async (km,kmps)=>{
    const value=async id=>Number((await page.innerText('#'+id)).match(/[0-9]+(?:[.,][0-9]+)?/)[0].replace(',','.'));
    assert.ok(Math.abs((await value('height'))-km)<1,'Expected height near '+km+' km');
    assert.ok(Math.abs((await value('speed'))-kmps)<.006,'Expected speed near '+kmps+' km/s');
  };
  const keys=async (...ids)=>{
    for (const id of ids) {
      for (let i=0;i<40;i++) {
        if (await page.evaluate(()=>document.activeElement.id)===id) break;
        await page.keyboard.press('Tab');
      }
      assert.equal(await page.evaluate(()=>document.activeElement.id),id,'Tab cannot reach #'+id);
      await page.keyboard.press('Enter');
    }
  };
  const tap=async (...ids)=>{ for (const id of ids) await page.tap('#'+id); };
  const step=ms=>page.evaluate(ms=>window.step(ms),ms);
  await check(0,'00:00:00');
  assert.equal(await page.isVisible('#map'),canvas);
  return {page,check,keys,tap,step,reading};
}

test('German touch replay can compare both departures and repeat a lunar approach', async t=>{
  const {page,check,tap,reading}=await flight(t,{phone:true});
  await tap('language');
  assert.equal(await page.getAttribute('html','lang'),'de');
  await tap('e1');
  await check(1,'00:11:49');
  const orbit=await page.innerText('#projection');
  // Same mission time. Each projection must actually redraw the chart.
  const snapshot=()=>page.locator('#map').evaluate(canvas=>{
    const preview=document.createElement('canvas');
    preview.width=36; preview.height=20;
    preview.getContext('2d').drawImage(canvas,0,0,36,20);
    return preview.toDataURL();
  });
  const image=await snapshot();
  await tap('frameSide');
  assert.notEqual(await page.innerText('#projection'),orbit);
  assert.notEqual(await snapshot(),image);
  await tap('frameEarth','e2');
  await check(2,'02:44:16');
  await tap('e3','frameTransfer');
  await check(3,'02:50:13');
  await tap('m17');
  await check(0,'00:00:00');
  await tap('real','e1');
  await check(1,'00:11:52');
  await tap('e2');
  await check(2,'03:12:36');
  await tap('e3');
  await check(3,'03:18:37');
  await reading(314,10.837);
  await tap('e4');
  await check(4,'35:29:59');
  await tap('skip','e5','frameMoon');
  await check(5,'85:14:22','skip');
  await tap('e6');
  await check(6,'86:14:22','skip');
  await reading(24,2.541);
  await tap('retry');
  await check(4,'35:29:59');
  await tap('adjust','e6');
  await check(6,'86:14:22','adjust');
  await reading(142,2.472);
  await page.tap('summary');
  await check(6,'86:14:22','adjust');
  await tap('reset');
  await check(0,'00:00:00');
});

test('Keyboard and text alone reach the decision, arrival and all five earlier trials', async t=>{
  const {page,check,keys,reading}=await flight(t,{canvas:false});
  await keys('versions');
  assert.ok(await page.isVisible('#log'));
  const links=await page.locator('#log a').evaluateAll(nodes=>nodes.map(a=>[a.href,a.target]));
  for (const slug of ['first','second','third','fourth','fifth']) {
    assert.ok(links.some(([href,target])=>
      href==='https://uwarring82.github.io/moon-commons/'+slug+'-signal/' && target==='_blank'));
  }
  await page.keyboard.press('Escape');
  await keys('real','play','jump');
  await check(1,'00:11:49');
  await keys('e3');
  await reading(334,10.834);
  await keys('jump');
  await check(4,'26:44:58');
  await keys('adjust','e6');
  await check(6,'75:49:50','adjust');
  await reading(161,2.515);
  await keys('m17');
  await check(0,'00:00:00');
});

test('Scrubbing by keyboard stops at midcourse and seeking back removes the old choice', async t=>{
  const {page,check,keys,reading}=await flight(t);
  const slider=page.locator('#slider');
  await keys('real','e3');
  await slider.press('End');
  await check(4,'26:44:58');
  await slider.press('End');
  await check(4,'26:44:58');
  await keys('skip','e6');
  await check(6,'75:49:50','skip');
  await reading(621,2.309);
  await keys('e1');
  await check(1,'00:11:49');
  await slider.press('ArrowRight');
  assert.equal(await slider.getAttribute('aria-valuetext'),await page.innerText('#clock'));
  await slider.press('Home');
  await check(1,'00:11:49');
});

test('Pausing freezes a 1× flight and long frames stop for the correction decision', async t=>{
  const {page,check,step,keys}=await flight(t,{manual:true});
  await step(0);
  await keys('real','play');
  await step(0);
  await step(1990);
  await check(0,'00:00:01');
  await step(15); // Less than one display interval. Pause must include this time.
  await keys('play','auto');
  await step(90000);
  await check(0,'00:00:02');
  await keys('play');
  await step(0);
  for (let i=0;i<8;i++) await step(600000);
  await check(4,'26:44:58');
  for (const id of ['adjust','skip']) assert.ok(await page.isVisible('#'+id));
  await keys('skip');
  await step(0);
  for (let i=0;i<4;i++) await step(600000);
  await check(6,'75:49:50','skip');
});

test('The standard controller can reach both alternatives and reset the flight', async t=>{
  const {page,check,step}=await flight(t,{manual:true});
  await page.evaluate(()=>{
    const buttons=Array.from({length:17},()=>({pressed:false}));
    const pad={index:0,id:'test',mapping:'standard',axes:[0,0,0,0],buttons};
    Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
    window.press=i=>{
      for (const down of [true,false]) {
        buttons[i].pressed=down;
        window.step(16);
      }
    };
  });
  await step(16);
  assert.ok(await page.isVisible('#padHint'));
  const choose=async id=>page.evaluate(id=>{
    for (let i=0;i<40;i++) {
      if (document.activeElement.id===id) return window.press(0);
      window.press(15);
    }
    throw Error('D-pad cannot reach #'+id);
  },id);
  for (const id of ['real','e4','skip','e6']) await choose(id);
  await check(6,'75:49:50','skip');
  for (const id of ['retry','adjust','e6']) await choose(id);
  await check(6,'75:49:50','adjust');
  await choose('reset');
  await check(0,'00:00:00');
});
