'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const Watch=require('./watch.js');

function approach(id,route) {
  const w=new Watch(id);
  w.advance(Infinity);
  assert.equal(w.time,w.p.insert);
  w.predict(id===11?1:2);
  w.predict(2);
  assert.equal(w.prediction,Math.floor(w.turns));
  w.advance(Infinity);
  assert.equal(w.time,w.p.ignite);
  w.advance(Infinity);
  assert.equal(w.time,w.mid);
  w.advance(Infinity);
  assert.equal(w.time,w.mid);
  w.choose(route);
  w.choose(!route);
  assert.equal(w.route,route);
  w.advance(Infinity);
  assert.equal(w.end-w.time,3600);
  return w;
}

test('Both missions gate predictions and stop at every event even on a large jump',()=>{
  for(const id of [11,17]) for(const route of [true,false]){
    const a=approach(id,route),b=approach(id,route);
    for(const lead of [45,30,15,10,0]) {
      a.advance(Infinity);
      while(b.time<a.time)b.advance(1);
      assert.equal(a.time,a.end-60*lead);
      assert.deepEqual(a.observe(),b.observe());
    }
    assert.equal(a.stage,'finish');
    assert.equal(a.next,null);
    a.advance(32);a.measure();a.send();
    assert.equal(a.log.length,2);
  }
});

test('A provisional report does not count until a qualifying interval is transmitted',()=>{
  const w=approach(11,true);
  w.send();
  assert.equal(w.log.length,2);
  assert.equal(w.measure().width,219);
  w.measure();
  assert.equal(w.send().status,'sent');
  w.send();
  assert.equal(w.log.length,4);
  assert.equal(w.firstReport,undefined);
  w.advance(Infinity);
  assert.equal(w.measure().width,143);
  const a=w.send();
  assert.equal(w.firstReport,a);
  w.advance(Infinity); w.measure(); w.send();
  assert.equal(w.firstReport,a);
  assert.equal(a.reading.time,w.end-2700);
});

test('Clipping preserves the last good sighting. A later blockage prevents a delayed report',()=>{
  const w=approach(11,false);
  const a=w.measure();
  assert.equal(a.width,160);
  w.advance(Infinity);w.advance(Infinity);
  assert.equal(w.measure().clipped,true);
  assert.equal(w.lastValid,a);
  w.advance(600);
  assert.equal(w.send().status,'uncertain');
  w.advance(Infinity);
  assert.equal(w.send().status,'held');
  assert.equal(w.firstReport,undefined);
  const replay=w.replay();
  assert.equal(replay.time,w.mid);
  assert.equal(replay.log.length,1);
  assert.equal(replay.route,null);
  assert.equal(replay.lastValid,undefined);
});

test('The T−10 communication outcome changes with the chosen mission and course',()=>{
  for(const id of [11,17]) for(const route of [true,false]) {
    const w=approach(id,route);
    w.advance(Infinity);w.measure();
    for(let i=0;i<3;i++)w.advance(Infinity);
    assert.equal(w.end-w.time,600);
    const ok=route===(id===11);
    assert.equal(w.send().status,ok?'sent':'held');
    assert.equal(!!w.firstReport,ok);
  }
});

test('Tour resolves the restart and finite injection. No hidden time passes at a crew gate',()=>{
  const w=new Watch(11);
  w.tick(30,false);assert.equal(w.time,w.p.insert);
  w.predict(1);
  w.tick(1,true);assert.equal(w.time,w.p.insert+1);
  w.tick(500,false);assert.equal(w.time,w.p.ignite);
  w.tick(6,false);assert.equal(w.time,w.p.tli);
  w.tick(1,false);assert.equal(w.time,w.p.tli+325);
  w.tick(50,false);assert.equal(w.time,w.mid);
  w.tick(1e6,true);assert.equal(w.time,w.mid);
});
