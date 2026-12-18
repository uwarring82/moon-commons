'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const Flight = require('./flight.js');
const {start, act, advance, skip, position, track, geometry} = Flight;
const hour = 3600000;
const launch = () => act(start(), 'launch');
const approach = route => act(skip(launch()), route);
const land = route => skip(approach(route));
const actions = ['launch','pause','resume','fast','coast','wait','direct','relay'];

test('H-05.1 preserves checkpoints, battery, position and events across rates and frame sizes', () => {
  assert.equal(Flight.version,'H-05.1');
  for (const [route, end, extra] of [['fast',60,22],['coast',72,0]]) {
    const event = (id,h,wh) => ({id,ms:h*hour,wh});
    const before = [event('launch',0,100),event('cruise',24,76),event('choice',48,52)];
    const after = [...before,event(route,48,52-extra),event('landed',end,100-end-extra)];
    const a = skip(launch());
    assert.equal(a.phase,'choice');
    assert.deepEqual(a.events,before);
    const b = land(route);
    assert.deepEqual(b.events,after);
    assert.equal(b.deliveries,1);
    assert.equal(b.phase,'landed');
    for (const rate of [1,3600,14400]) {
      // One display frame can overshoot both stops. No time carries into
      // the next leg while the visitor considers a choice.
      assert.deepEqual(advance(launch(),100*hour,rate),a);
      assert.deepEqual(advance(approach(route),100*hour,rate),b);
      let state = launch();
      for (let h=1; h<=end; h++) {
        state = advance(state, 17, rate);
        state = advance(state, hour/rate-17, rate);
        assert.equal(state.ms,h*hour);
        assert.equal(state.wh,100-h-(h>48 ? extra : 0));
        assert.equal(state.deliveries,Number(h===end));
        const reference = h<=48 ? advance(launch(),h*hour,1) : advance(approach(route),(h-48)*hour,1);
        assert.deepEqual(state,reference);
        assert.deepEqual(position(state),position(reference));
        if (h===48) {
          assert.deepEqual(state,a);
          state = act(state,route);
        }
      }
      assert.deepEqual(state,b);
    }
  }
});

test('pause, resume and skip respect decision boundaries and never duplicate cargo', () => {
  let s = advance(launch(),24*hour-1,1);
  assert.deepEqual(s.events.map(e => e.id), ['launch']);
  s = act(s,'pause');
  assert.equal(s.phase,'paused');
  assert.equal(advance(s,100*hour,3600),s);
  assert.deepEqual(skip(s),skip(launch()));
  const cruise = advance(act(s,'resume'),1,1);
  assert.deepEqual(cruise.events.map(e => e.id), ['launch','cruise']);
  const mixed = advance(advance(cruise,10000,3600),3500,14400);
  assert.deepEqual(mixed,skip(launch()));
  assert.equal(skip(mixed),mixed);
  for (const route of ['fast','coast']) {
    const branch = act(mixed,route);
    assert.equal(act(branch,'fast'),branch);
    assert.equal(act(branch,'coast'),branch);
    const paused = act(advance(branch,1000,3600),'pause');
    const landed = skip(paused);
    assert.deepEqual(landed,skip(act(paused,'resume')));
    assert.equal(skip(landed),landed);
    assert.equal(advance(landed,hour,1),landed);
    assert.equal(landed.events.filter(e => e.id==='landed').length,1);
    assert.equal(landed.deliveries,1);
  }
});

test('both fixed itineraries interpolate through their knots and stay outside the Moon until touchdown', () => {
  assert.deepEqual(position(start()),[-216,0]);
  assert.deepEqual(position(skip(launch())),[-36,20]);
  assert.notDeepEqual(position(advance(approach('coast'),hour,1)), position(advance(approach('fast'),hour,1)));
  for (const route of ['fast','coast']) {
    const points = track(route);
    assert.deepEqual(points.slice(0,track().length),track());
    assert.deepEqual(position(land(route)),geometry(start()).station);
    for (let i=1; i<points.length; i++) {
      const [a,x,y] = points[i-1], [b,u,v] = points[i];
      assert.ok(b>a);
      assert.deepEqual(position({route, ms:a*hour}),[x,y]);
      const mid = position({route,ms:(a+b)*hour/2});
      assert.ok(Math.hypot(mid[0]-(x+u)/2,mid[1]-(y+v)/2)<1e-12);
      // A quadratic minimum checks the entire segment, including between frames.
      const dx=u-x, dy=v-y;
      const t=Math.max(0,Math.min(1,-(dx*x+dy*y)/(dx*dx+dy*dy)));
      if (i===points.length-1) assert.equal(t,1);
      else assert.ok(Math.hypot(x+t*dx,y+t*dy)>1);
    }
  }
});

test('local horizon, Earth limb and direct obstruction agree with angular geometry', () => {
  const g = geometry(start());
  assert.deepEqual(g.earth,[-220,0]);
  assert.deepEqual(g.station,[Math.SQRT1_2,Math.SQRT1_2]);
  assert.deepEqual(g.relay,[2,0]);
  for (let deg=0; deg<360; deg++) {
    const state = {ms:deg*50000};
    const view = geometry(state);
    assert.equal(view.angle,deg);
    assert.ok(Math.abs(Math.hypot(...view.relay)-2)<1e-12);
    // For two exterior points, visibility requires their angular separation
    // to be smaller than the sum of their horizon half-angles.
    assert.equal(view.uplink,deg<105 || deg>345);
    assert.equal(view.downlink,Math.abs(180-deg)<60+Math.acos(1/220)*180/Math.PI);
    assert.equal(view.direct,false);
    assert.deepEqual(geometry({ms:state.ms+5*hour}),view);
  }
});

test('all reachable half-hour windows, blocked sends, exact energy threshold and terminal states', () => {
  for (const [route, windows, reserve] of [['fast',[[60.5,0.5]],15],['coast',[[75.5,1.5],[76,0]],14.5]]) {
    const wins = [];
    let state = land(route);
    while (state.phase==='landed') {
      assert.equal(act(state,'direct'),state);
      const sent = act(state,'relay');
      if (sent.phase==='won') {
        wins.push([sent.ms/hour,sent.wh]);
        assert.equal(sent.events.at(-1).id,'sent');
        assert.equal(sent.deliveries,1);
        for (const action of actions) assert.equal(act(sent,action),sent);
      } else assert.equal(sent,state);
      const next = act(state,'wait');
      assert.equal(next.wh,state.wh-1.5);
      assert.equal(next.ms,state.ms+hour/2);
      assert.deepEqual(position(next),geometry(next).station);
      state = next;
    }
    assert.deepEqual(wins,windows);
    assert.equal(state.phase,'empty');
    assert.equal(state.wh,reserve);
    assert.equal(state.deliveries,1);
    assert.deepEqual(state.events.slice(-2).map(e => e.id),['wait','empty']);
    for (const action of actions) assert.equal(act(state,action),state);
  }
});

test('state, recorded events and reference samples are immutable, invalid timing is rejected', () => {
  assert.equal(Flight,globalThis.Flight);
  const parcel = land('coast');
  for (const item of [Flight,parcel,parcel.events,...parcel.events,track('fast'),...track('coast'),
    position(parcel),geometry(parcel),geometry(parcel).station,geometry(parcel).relay,geometry(parcel).earth]) {
    assert.ok(Object.isFrozen(item));
  }
  assert.throws(() => { parcel.events[0].wh = 0; },TypeError);
  assert.throws(() => track('unknown'),RangeError);
  for (const dt of [-1,NaN,Infinity,1.1,'1']) assert.throws(() => advance(launch(),dt,1),RangeError);
  for (const rate of [0,2,Infinity,'3600']) assert.throws(() => advance(launch(),1,rate),RangeError);
  const ready = start();
  assert.equal(advance(ready,1,1),ready);
  assert.equal(skip(ready),ready);
});
