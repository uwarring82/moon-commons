'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const launch=require('./launch.js');
const {state,legs,moon,moonV,sub,norm}=require('./coast.js');
const ft=.0003048, nm=1.852;
const near=(x,y,tol)=>assert.ok(Math.abs(x-y)<=tol,`${x} differs from ${y} by more than ${tol}`);
const angle=(r,v)=>Math.asin(r.reduce((a,x,i)=>a+x*v[i],0)/norm(r)/norm(v))*180/Math.PI;
const relative=(id,t,p)=>({r:sub(p.r,moon(id,t)),v:sub(p.v,moonV(id,t))});
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));

// SP-4029 translunar phase. These observations fall before either fitted impulse.
test('CSM separation from S-IVB on the outbound coast',()=>{
  for (const [id,t,h,speed,gamma] of [
    [11,11723,3815.190,24962.5,45.148],
    [17,13347.6,3566.842,25344.9,44.177]
  ]) {
    const {r,v}=state(id,t);
    const radius=norm(r)/Math.hypot(r[0]/6378.137,r[1]/6378.137,r[2]/6356.752);
    near(norm(r)-radius,h*nm,1);
    near(norm(v),speed*ft,.001);
    near(angle(r,v),gamma,.01);
  }
});

// Apollo 11 Mission Report Table 7-II and Apollo 17 Mission Report Table 3-III.
// The fit uses positions. Speed and flight-path angle are separate checks.
test('Reported Earth latitudes fit radial subpoints away from fitted times',()=>{
  for(const [id,t,lat] of [[11,11824.6,31.16],[17,17102.3,-27.91]]) {
    const {r:[x,y,z]}=state(id,t);
    near(Math.atan2(z*(6378.137/6356.752)**2,Math.hypot(x,y))*180/Math.PI,lat,.005);
  }
});

test('Incoming velocity at midcourse and lunar orbit insertion ignition',()=>{
  for (const [id,mSpeed,mAngle,lSpeed,lAngle] of [
    [11,5025,77.05,8250,-9.99],
    [17,4058.1,76.40,8110.2,-9.90]
  ]) {
    const {mid,end,target}=Sky06[id];
    const m=state(id,mid);
    near(norm(m.v),mSpeed*ft,.001);
    near(angle(m.r,m.v),mAngle,.05);
    const l=relative(id,end,state(id,end));
    near(norm(l.v),lSpeed*ft,.001);
    near(angle(l.r,l.v),lAngle,.05);
    near(distance(l.r,target),0,.001); // numerical closure only
  }
});

test('Apollo 17 scientific instrument module door jettison, independent approach epoch',()=>{
  // Table 3-III, 81:32:40. Allow for the choice of lunar reference radius.
  const t=81*3600+32*60+40;
  const {r,v}=relative(17,t,state(17,t));
  near(norm(r)-1737.4,11370.6*nm,5);
  near(norm(v),3774.6*ft,.001);
  near(angle(r,v),-79.90,.05);
});

test('One initial state, continuous positions at impulses, divergent outcomes after the choice',()=>{
  for (const id of [11,17]) {
    const {mid,end}=Sky06[id], {tli}=launch.profile(id);
    const [a,b,c]=legs(id);
    // launch.test.cjs checks the reported C3 and eccentricity of this exact state.
    assert.deepEqual(a[0],{t:tli,...launch.state(id,tli)});
    for (const [p,q] of [[a.at(-1),b[0]],[b.at(-1),c[0]]]) {
      assert.equal(p.t,q.t);
      assert.deepEqual(p.r,q.r);
      assert.ok(distance(p.v,q.v)>.0001);
      near(distance(state(id,p.t).v,p.v),0,1e-10);
      near(distance(state(id,p.t+.001).v,q.v),0,1e-6);
    }
    assert.deepEqual(state(id,mid,false),state(id,mid,true));
    near(distance(state(id,mid+.001,false).v,b.at(-1).v),0,1e-6);
    assert.ok(distance(state(id,end,true).r,state(id,end,false).r)>100);
    for (const corrected of [true,false]) {
      for (let t=end;t>=end-7200;t-=5) {
        assert.ok(distance(state(id,t,corrected).r,moon(id,t))>1737.4);
      }
    }
  }
});

test('Convergence under step halving on both routes, without refitting',()=>{
  for (const id of [11,17]) for (const corrected of [true,false]) {
    const [p,q,r]=[1,.5,.25].map(step=>legs(id,corrected,step).at(-1).at(-1));
    assert.equal(r.t,Sky06[id].end);
    near(distance(p.r,q.r),0,.05);
    near(distance(p.v,q.v),0,.00003);
    assert.ok(distance(q.r,r.r)<distance(p.r,q.r)/8);
  }
});
