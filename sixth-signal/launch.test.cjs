'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {profile,state}=require('./launch.js');
const norm=r=>Math.hypot(...r);
const dot=(r,v)=>r.reduce((n,x,i)=>n+x*v[i],0);
const rad=Math.PI/180, nm=1.852, ft=.0003048, mu=398600.435507;
const height=r=>norm(r)*(1-1/Math.hypot(r[0]/6378.137,r[1]/6378.137,r[2]/6356.752));
const near=(x,y,tol)=>assert.ok(Math.abs(x-y)<=tol,`${x} differs from ${y} by more than ${tol}`);

// Recover osculating elements directly from energy and angular momentum.
function elements({r,v}) {
  const h=r.map((_,i)=>r[(i+1)%3]*v[(i+2)%3]-r[(i+2)%3]*v[(i+1)%3]);
  const c3=dot(v,v)-2*mu/norm(r), a=-mu/c3;
  const e=Math.sqrt(1-dot(h,h)/(mu*a));
  return {c3,e,inc:Math.acos(h[2]/norm(h))/rad,period:2*Math.PI*Math.sqrt(a**3/mu),
    low:a*(1-e)-3443.934*nm, high:a*(1+e)-3443.934*nm};
}

test('Launch pad to insertion, including an unused ascent observation',()=>{
  // The Mach 1 point is absent from both sets of interpolation knots.
  for (const [id,t,h,speed] of [[11,66.3,4.236,2023.9],[17,67.5,4.315,2085.8]]) {
    const {r,v}=state(id,t);
    near(height(r),h*nm,.12);
    near(norm(v),speed*ft,.006);
    for (let t=0;t<profile(id).insert;t+=.25) assert.ok(height(state(id,t).r)>0);
  }
});

test('Published parking elements and accumulated angle around Earth',()=>{
  for (const [id,expected] of [[11,1.73],[17,2.06]]) {
    const flight=profile(id), {insert,ignite}=flight;
    const orbit=elements(state(id,insert));
    near(orbit.period,flight.period,.4);
    near(orbit.low,flight.low,.2);
    near(orbit.high,flight.high,.2);
    near(orbit.inc,flight.inc,.001);
    let angle=0, prev=state(id,insert).r;
    for (let t=insert;t<ignite;t+=5) {
      const {r,v}=state(id,Math.min(t+5,ignite));
      assert.ok(height(r)>150 && height(r)<210 && norm(v)>7.7 && norm(v)<7.9);
      angle+=Math.acos(dot(r,prev)/(norm(r)*norm(prev)));
      prev=r;
    }
    near(angle/(2*Math.PI),expected,.005);
  }
});

test('Parking drift fitted to altitude also recovers Apollo 11 restart longitude and speed',()=>{
  const t=profile(11).ignite;
  const {r,v}=state(11,t);
  const lon=(Math.atan2(r[1],r[0])/rad-137.211789986-t*7.292115e-5/rad+360)%360;
  near(lon,172.55,.02);
  near(norm(v),25562*ft,.001);
  near(height(r),105.8*nm,.05);
  near(height(state(17,profile(17).ignite).r),96.417*nm,.05);
});

test('Resolved second burn, cutoff and reference injection ten seconds later',()=>{
  for (const [id,duration,cutoffFt,c3,e,inc] of [
    [11,346.83,35568.3,-14979133,.97696,31.383],
    [17,351.04,35579.5,-18152226,.9722,28.466]
  ]) {
    const {ignite,cutoff,tli}=profile(id);
    near(cutoff-ignite,duration,1e-8);
    near(tli-cutoff,10,1e-8);
    let previous=norm(state(id,ignite).v);
    for (let t=ignite+1;t<=cutoff;t++) {
      const speed=norm(state(id,t).v);
      assert.ok(speed>previous && speed-previous<.015);
      previous=speed;
    }
    near(norm(state(id,cutoff).v),cutoffFt*ft,.005);
    const orbit=elements(state(id,tli));
    near(orbit.inc,inc,.001);
    near(orbit.e,e,.00005);
    near(orbit.c3,c3*ft**2,.0002);
  }
});

test('Velocity differentiates the curve at every join, query order cannot alter the track',()=>{
  for (const id of [11,17]) {
    const {insert,ignite,cutoff,tli}=profile(id);
    const stop=state(id,tli);
    for (const t of [.63,42,insert-10,insert,insert+500,ignite-578,ignite,ignite+120,cutoff]) {
      const dt=.001, low=state(id,t-dt), high=state(id,t+dt);
      const {v}=state(id,t);
      v.forEach((speed,i)=>near((high.r[i]-low.r[i])/(2*dt),speed,1e-5));
    }
    state(id,tli).r.fill(0);
    assert.deepEqual(state(id,tli),stop);
    for (const t of [-1,NaN,tli+.001]) assert.throws(()=>state(id,t),RangeError);
  }
});

test('Apollo 11 postflight samples in another inertial frame, compare norms',()=>{
  // NASA-CR-102306 Tables B-II and B-VI. GET seconds, km, m/s.
  for (const [t,x,y,z,vx,vy,vz] of [
    [300,6494.283,55.667,591.205,27.7,110.4,3679.1],
    [9856.2,2101.402,-126.878,-6228.459,7382.8,84,2486.5],
    [9920,2576.767,-121.260,-6047.667,7523.4,94.2,3192.4],
    [10000,3185.600,-112.461,-5755.411,7710.8,130.6,4127],
    [10100,3971.845,-95.138,-5280.488,8021.4,226.9,5384.8],
    [10180,4625.041,-72.069,-4806.779,8317.4,359.6,6479],
    [10203.03,4817.664,-63.226,-4653.589,8413,408.5,6825.5],
    [10213.03,4901.502,-59.131,-4585.002,8351.7,410,6889.3]
  ]) {
    const {r,v}=state(11,t);
    near(norm(r),Math.hypot(x,y,z),t===300?4.1:1);
    near(1000*norm(v),Math.hypot(vx,vy,vz),22);
  }
});
