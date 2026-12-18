'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {tick,plan,observe,phase,rate}=require('./timeline.js');

test('An arbitrarily long frame cannot bypass the decision or run past braking',()=>{
  for (const id of [11,17]) {
    const {mid,end}=Sky06[id];
    for (const real of [true,false]) {
      assert.equal(tick(id,0,1e8,real,'open'),mid);
      assert.equal(tick(id,mid,1e8,real,'open'),mid);
      for(const path of ['adjust','skip']) assert.equal(tick(id,mid,1e8,real,path),end);
    }
    for (const [i,t] of plan(id).entries()) assert.equal(phase(id,t),i);
  }
});

test('The flight tour changes rate at physical times independent of frame duration',()=>{
  for (const id of [11,17]) {
    const {mid,end}=Sky06[id];
    for(const [a,b,route] of [[0,mid,'open'],[mid,end,'adjust'],[mid,end,'skip']]) {
      let t=a;
      for(let j=1;j<=600;j++) {
        t=tick(id,t,.1,false,route);
        const oneFrame=tick(id,a,j/10,false,route);
        assert(Math.abs(t-oneFrame)<1e-6);
        assert(Math.abs(tick(id,a,t-a,true,route)-t)<1e-6);
      }
      assert.equal(t,b);
      const corrected=route!=='skip';
      assert.deepEqual(observe(id,t,corrected),observe(id,b,corrected));
    }
    const [,,ignite,tli]=plan(id);
    assert.equal(rate(id,ignite,false),36);
    assert.equal(rate(id,tli+650,false),14400);
    assert.equal(rate(id,tli+650,true),1);
  }
});
