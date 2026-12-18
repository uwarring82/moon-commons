// A restricted Earth–Moon–Sun coast in the launch frame. See README for the fit.
(() => {
  'use strict';
  const launch = typeof module === 'undefined' ? globalThis.Launch : require('./launch.js');
  if (typeof module !== 'undefined') require('./sky.js');
  const sky = globalThis.Sky06;
  const norm = a => Math.hypot(...a);
  const add = (a,b,f=1) => a.map((x,i) => x+f*b[i]);
  const sub = (a,b) => add(a,b,-1);
  function bodies(id,t) {
    const x=t/10800, j=Math.floor(x), u=x-j;
    const k=sky[id].knots;
    // Local four-point Lagrange interpolation, one ghost knot on either side.
    const a=-u*(u-1)*(u-2)/6, b=(u+1)*(u-1)*(u-2)/2;
    const c=-(u+1)*u*(u-2)/2, d=(u+1)*u*(u-1)/6;
    return k[j].map((p,i) => a*p+b*k[j+1][i]+c*k[j+2][i]+d*k[j+3][i]);
  }
  const moon = (id,t) => bodies(id,t).slice(0,3);
  const moonV = (id,t) => sub(moon(id,t+1),moon(id,Math.max(0,t-1))).map(x=>x/Math.min(2,t+1));
  function gravity(id,t,r) {
    const R=norm(r), z=r[2]/R;
    const j=1.5*0.00108263*(6378.137/R)**2;
    const g=r.map((x,i)=>-398600.435507*x/R**3*(1+j*((i===2?3:1)-5*z*z)));
    const s=bodies(id,t);
    function tide(body,mu) {
      const q=sub(body,r);
      const f=mu/norm(q)**3, h=mu/norm(body)**3;
      for(let i=0;i<3;i++) g[i]+=q[i]*f-body[i]*h;
    }
    tide(s.slice(0,3),4902.800118);
    tide(s.slice(3),132712440041.27942);
    return g;
  }
  function step(id,{t,r,v},h) {
    const a=gravity(id,t,r);
    const v2=add(v,a,h/2), b=gravity(id,t+h/2,add(r,v,h/2));
    const v3=add(v,b,h/2), c=gravity(id,t+h/2,add(r,v2,h/2));
    const v4=add(v,c,h), d=gravity(id,t+h,add(r,v3,h));
    const integrate=(x,k,l,m,n)=>x.map((y,i)=>y+h*(k[i]+2*l[i]+2*m[i]+n[i])/6);
    return {t:t+h, r:integrate(r,v,v2,v3,v4), v:integrate(v,a,b,c,d)};
  }
  function propagate(id,start,end,factor=1) {
    const samples=[start];
    let p=start;
    while(p.t<end) {
      const dt=norm(p.r)<25000 || norm(sub(p.r,moon(id,p.t)))<12000 ? 10 : 120;
      p=step(id,p,Math.min(end-p.t,dt*factor));
      samples.push(p);
    }
    return samples;
  }
  // Effective impulses reconstructed offline by fit.cjs, in km/s.
  const fits = {
    11: {sep:16801.72, first:[.001684071548,-.003147709808,-.004954998556],
      correction:[.004624897952,-.004063965493,-.000008609905]},
    17: {sep:17102.3, first:[-.000406693308,.000374116387,-.000011906465],
      correction:[.001307930775,-.002099592489,-.001960151289]},
  };
  function legs(id,corrected=true,factor=1) {
    if (!(factor>0 && Number.isFinite(factor))) throw RangeError('Bad integration step');
    const {sep,first,correction}=fits[id], {mid,end}=sky[id];
    const t=launch.profile(id).tli;
    const run=(p,dv,until)=>propagate(id,{...p,v:add(p.v,dv)},until,factor);
    const a=propagate(id,{t,...launch.state(id,t)},sep,factor);
    const b=run(a.at(-1),first,mid);
    const c=run(b.at(-1),corrected ? correction : [0,0,0],end);
    return [a,b,c];
  }
  const cache=new Map();
  function state(id,t,corrected=true) {
    if (!Number.isFinite(t) || t<0 || t>sky[id].end) throw RangeError('Outside flight');
    if (t<=launch.profile(id).tli) return launch.state(id,t);
    const key=id+':'+corrected;
    if (!cache.has(key)) cache.set(key,legs(id,corrected));
    // Never smooth across impulses. Report the incoming velocity at each event.
    const arc=cache.get(key).find(samples=>t<=samples.at(-1).t);
    let lo=0, hi=arc.length-1;
    while(hi-lo>1) {
      const i=(hi+lo)>>1;
      if(arc[i].t<=t) lo=i;
      else hi=i;
    }
    return launch.between(arc[lo],arc[hi],t);
  }
  const api={moon,moonV,legs,state,sub,add,norm,propagate,fits};
  if(typeof module!=='undefined') module.exports=api;
  else globalThis.Coast=api;
})();
