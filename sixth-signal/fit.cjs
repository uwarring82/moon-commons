// Reconstruct one effective velocity change for each of two positional targets.
'use strict';
const assert=require('node:assert/strict');
const Launch=require('./launch.js');
const {moon,sub,add,norm,propagate,fits}=require('./coast.js');
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
function solve(id,start,until,goal) {
  const miss=dv=>sub(propagate(id,{...start,v:add(start.v,dv)},until).at(-1).r,goal);
  let dv=[0,0,0];
  // Differential correction with a finite-difference Jacobian and Cramer's rule.
  for(let n=0;n<16;n++) {
    const e=miss(dv);
    if(norm(e)<0.0001) return dv;
    const delta=1e-7;
    const [a,b,c]=dv.map((x,i)=>sub(miss(dv.map((y,k)=>i===k ? y+delta : y)),e));
    const det=dot(a,cross(b,c));
    const step=[cross(b,c),cross(c,a),cross(a,b)].map(p=>-delta*dot(p,e)/det);
    dv=add(dv,step);
  }
  throw Error('No convergence');
}
for(const id of [11,17]) {
  const {mid,end}=Sky06[id];
  const [lat,lon,h] = id==11?[5.99,-11.16,109475.3]:[-17.04,-22.82,128217.7];
  const {greenwich:gm,tli}=Launch.profile(id);
  const {sep,first,correction}=fits[id];
  // Use the surface latitude of the radial subpoint. See the table checks.
  const w=Math.PI/180, a=6378.137,b=6356.752;
  const f=Math.atan((b/a)**2*Math.tan(w*lat)),c=Math.cos(f),s=Math.sin(f);
  function target(offset) {
    const th=w*(lon+offset+gm)+7.292115e-5*mid;
    return [c*Math.cos(th),c*Math.sin(th),s].map(x=>x*(h*1.852+1/Math.hypot(c/a,s/b)));
  }
  const start=propagate(id,{t:tli,...Launch.state(id,tli)},sep).at(-1);
  const dv0=solve(id,start,mid,target(0));
  const p=propagate(id,{...start,v:add(start.v,dv0)},mid).at(-1);
  const dv1=solve(id,p,end,add(moon(id,end),Sky06[id].target));
  console.log(id, 'modeled impulses (km/s)',dv0,dv1);
  assert(norm(sub(dv0,first))<1e-10 && norm(sub(dv1,correction))<1e-10);
  // Perturb the last printed longitude by half a unit. Omit the second
  // impulse. Count a sphere crossing as the limit of physical interpretation.
  const heights=[-.005,0,.005].map(offset=>{
    const v=add(start.v,solve(id,start,mid,target(offset)));
    const p=propagate(id,{...start,v},mid).at(-1);
    const arc=propagate(id,p,end);
    return arc.some(q=>norm(sub(q.r,moon(id,q.t)))<1737.4)
      ? 'crossing' : (norm(sub(arc.at(-1).r,moon(id,end)))-1737.4).toFixed(1);
  });
  console.log(id, 'omission, longitude offsets −0.005°, 0°, +0.005° (km)',heights);
  if(id===17) assert(heights.includes('crossing') && heights[1]!=='crossing');
}
