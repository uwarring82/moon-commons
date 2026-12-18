// One continuous elapsed-time clock. No wall-clock jumps on tab return.
(() => {
  'use strict';
  const launch = typeof module==='undefined' ? Launch : require('./launch.js');
  const coast = typeof module==='undefined' ? Coast : require('./coast.js');
  function plan(id) {
    const {mid,end}=Sky06[id];
    const {insert,ignite,tli}=launch.profile(id);
    return [0,insert,ignite,tli,mid,end-3600,end];
  }
  function phase(id,t) {
    return plan(id).findLastIndex(time=>time<=t);
  }
  function rate(id,t,real) {
    if(real) return 1;
    const {tli}=launch.profile(id);
    return [90,540,36,t<tli+650?90:14400,14400,300,0][phase(id,t)];
  }
  function tick(id,t,dt,real,route) {
    const {end,mid}=Sky06[id];
    const stop=route==='open'?mid:end;
    const steps=[...plan(id),launch.profile(id).tli+650].sort((a,b)=>a-b);
    while(dt>0 && t<stop) {
      const next=steps.find(s=>s>t), speed=rate(id,t,real);
      if (dt<(next-t)/speed) return Math.min(t+speed*dt,next);
      dt-=(next-t)/speed;
      t=next;
    }
    return t;
  }
  function observe(id,t,corrected) {
    const {r,v}=coast.state(id,t,corrected);
    const m=coast.moon(id,t), q=coast.sub(r,m), u=coast.sub(v,coast.moonV(id,t));
    const s=coast.norm(r), phi=Math.asin(r[2]/s);
    const ground=1/Math.hypot(Math.cos(phi)/6378.137,Math.sin(phi)/6356.752);
    const latitude=Math.atan2(r[2]*(6378.137/6356.752)**2,Math.hypot(r[0],r[1]))*180/Math.PI;
    const angle=(Math.atan2(r[1],r[0])-t*7.292115e-5)*180/Math.PI-launch.profile(id).greenwich;
    const longitude=((angle+180)%360+360)%360-180;
    return {r,v,m,q,u,latitude,longitude, earthAlt:s-ground, moonAlt:coast.norm(q)-1737.4,
      earthSpeed:coast.norm(v), moonSpeed:coast.norm(u)};
  }
  const api={plan,phase,rate,tick,observe};
  if(typeof module!=='undefined') module.exports=api;
  else globalThis.Timeline=api;
})();
