'use strict';
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('node:module').createRequire(
  path.resolve(__dirname,'../first-signal/package.json'))('playwright');
let browser;
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});});
after(async()=>{await browser?.close();});

async function flight(t,{touch=false,canvas=true,pad=false}={}) {
  const page=await browser.newPage({offline:true,serviceWorkers:'block',reducedMotion:'reduce',
    hasTouch:touch,locale:touch?'de-DE':'en-GB',viewport:touch?{width:320,height:568}:{width:1230,height:800}});
  const file=pathToFileURL(process.env.TRIAL7_HTML||path.join(__dirname,'index.html')).href;
  page.setDefaultTimeout(7500);
  const errors=[];
  t.after(async()=>{await page.close();assert.deepEqual(errors,[]);});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if(!r.url().startsWith('file:')||(process.env.TRIAL7_HTML&&r.url()!==file))errors.push(r.url());
  });
  page.on('requestfailed',r=>errors.push(r.url()));
  if(!canvas)await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null;});
  if(pad)await page.addInitScript(()=>{
    window.pad={mapping:'standard',connected:true,index:0,id:'Trial 07',buttons:[],axes:[0,0,0,0]};
    navigator.getGamepads=()=>[window.pad];
  });
  await page.goto(file);
  const press=async(...ids)=>{
    for(const id of ids){
      if(touch)await page.tap('#'+id);else await page.click('#'+id);
    }
  };
  return {page,press,read:id=>page.innerText('#'+id)};
}

test('A complete watch, camera independence, replay metrics, clean retry and reset',async t=>{
  const {page,press,read}=await flight(t);
  assert.equal(await read('clock'),'00:11:49');
  assert.equal(await page.isVisible('#next'),false);
  await press('one','next','next');
  assert.equal(await read('clock'),'26:44:58');
  await press('moon','look','up','left','chart','window','earth');
  assert.equal(await read('clock'),'26:44:58');
  assert.equal(await page.isVisible('#apply'),true);
  await press('apply','next','measure');
  assert.match(await read('assignment'),/219 km/);
  await press('send','next','measure');
  assert.match(await read('assignment'),/5,405–5,548 km/);
  await press('send','next','next');
  assert.match(await read('telemetry'),/Clear · 26.8°/);
  await press('next','next');
  assert.match(await read('assignment'),/Report sent/);
  await press('compare','swap');
  assert.match(await read('telemetry'),/Hidden · -21.0°/);
  assert.match(await read('assignment'),/Offset at braking\s*1,618 km/);
  await press('epoch','swap');
  assert.match(await read('assignment'),/Offset at braking\s*0 km/);
  await press('leave','retry');
  assert.equal(await read('clock'),'26:44:58');
  assert.equal(await read('count'),'1');
  await press('reset','restart');
  assert.equal(await read('count'),'0');
});

test('German phone, hidden Earth, retained reading, chart and language switch',async t=>{
  const {page,press,read}=await flight(t,{touch:true});
  await press('one','next','next','skip','next','measure');
  assert.match(await read('assignment'),/160 km/);
  await press('chart','window','next','next','measure');
  assert.match(await read('assignment'),/angeschnitten/);
  await press('next','send');
  assert.match(await read('assignment'),/Blockiert/);
  const pos=await page.locator('#view').boundingBox();
  assert.ok(pos.y+pos.height>200);
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
  await press('language','next','next');
  assert.match(await read('assignment'),/No qualifying report/);
  await press('log');
  assert.match(await read('details'),/kept aboard/);
});

test('Apollo 17 keyboard-only text watch with no canvas and report at T−10',async t=>{
  const {page,read}=await flight(t,{canvas:false});
  assert.equal(await page.isVisible('#views'),false);
  assert.match(await read('fallback'),/Earth to Moon/);
  for(const id of ['mission','a17','two','next','next','skip','next','next','measure','next','next','next','send','next']) {
    await page.focus('#'+id);await page.keyboard.press('Enter');
  }
  assert.match(await read('assignment'),/Report sent/);
  assert.match(await read('assignment'),/636 km/);
});

test('Auto playback stops at the decision, 1× pause and modal preserve the time',async t=>{
  const {page,press,read}=await flight(t,{canvas:false});
  await press('one','next','rate','play');
  await page.waitForTimeout(150);
  await press('play');
  assert.equal((await read('pace')).toLowerCase(),'paused');
  await press('rate','play');
  await page.waitForSelector('#apply',{timeout:35000});
  assert.equal(await read('clock'),'26:44:58');
  await press('apply','next','measure','play');
  assert.match(await read('assignment'),/Pause to take/);
  await press('help');
  const current=await read('clock');
  await page.waitForTimeout(220);
  assert.equal(await read('clock'),current);
  await press('close');
  assert.equal((await read('pace')).toLowerCase(),'paused');
  assert.ok(await page.isVisible('#measure'));
});

test('Controller look mode ends on disconnect',async t=>{
  const {page,press,read}=await flight(t,{pad:true});
  await press('look');
  await page.waitForTimeout(140);
  await page.evaluate(()=>{window.pad.axes[2]=.75;});
  await page.waitForFunction(()=>document.querySelector('#focusLabel').innerText.toLowerCase().includes('free'));
  await page.evaluate(()=>{window.pad.connected=false;dispatchEvent(new Event('gamepaddisconnected'));});
  assert.equal(await page.isVisible('#directions'),false);
  assert.equal(await read('clock'),'00:11:49');
});
