// Apollo 11 / 17 launch reconstruction. See LAUNCH.md for source selection.
// GET seconds, km, km/s. Equator and equinox frozen at range zero.
(() => {
  'use strict';
  const rad = Math.PI/180, nm = 1.852, ft = .0003048, spin = 7.292115e-5;
  const a = 6378.137, b = 6356.752;
  // NASA SP-4029. Ascent rows: GET, nmi, geocentric latitude and east
  // longitude (deg), inertial ft/s, flight-path and heading angles (deg).
  // The final TLI row uses altitude in feet instead of nautical miles.
  const data = {
    11: {
      greenwich:137.21178998597767,
      drift:.88e-6, orbit:[98.9,100.4,88.18,32.521], ignite:9856.20, cutoff:10203.03,
      ascent:[
        [.63,.032,28.4470,-80.6041,1340.7,.06,90],
        [83,7.326,28.4624,-80.5499,2671.9,29.23,82.41],
        [161.63,35.701,28.7007,-79.6908,9068.6,19.114,75.439],
        [460.62,97.280,30.9513,-69.4309,18725.5,.897,79.646],
        [548.22,101.142,31.7089,-64.1983,22690.8,.619,82.396],
        [699.33,103.202,32.4865,-53.4588,25561.6,.011,88.414],
        [709.33,103.176,32.5027,-52.6941,25567.9,.012,88.848]
      ],
      injection:[10213.03,1097229,9.9204,-164.8373,35545.6,7.367,60.073]
    },
    17: {
      greenwich:159.33987291495342,
      drift:.61e-6, orbit:[90,90.3,87.83,28.526], ignite:11556.60, cutoff:11907.64,
      ascent:[
        [.63,.060,28.4470,-80.6041,1340.6,.05,90],
        [82.5,6.992,28.4457,-80.5460,2650.5,28.89,91.04],
        [161.20,35.900,28.4211,-79.6741,9012.1,20.4285,91.718],
        [461.21,93.420,27.5754,-69.4919,18439.6,-.058,97.647],
        [559.66,93.182,26.7251,-63.8908,22933.5,.254,100.395],
        [702.65,92.082,24.7139,-54.4952,25598,.00118,104.718],
        [712.65,92.057,24.5384,-53.8107,25603.9,.003,105.021]
      ],
      injection:[11917.64,1029299,4.6824,-53.1190,35555.3,7.379,118.110]
    }
  };

  function profile(id) {
    const {orbit:[low,high,period,inc],ascent,ignite,cutoff,injection} = data[id];
    return {greenwich:data[id].greenwich, insert:ascent.at(-1)[0], ignite, cutoff, tli:injection[0],
      low:low*nm, high:high*nm, period:period*60, inc};
  }

  function vector(id, [t,h,lat,lon,u,fpa,head], unit) {
    const phi=lat*rad, theta=(lon+data[id].greenwich)*rad+spin*t;
    const c=Math.cos(phi), s=Math.sin(phi), x=Math.cos(theta), y=Math.sin(theta);
    const radius=1/Math.hypot(c/a,s/b)+h*unit;
    const up=[c*x,c*y,s], north=[-s*x,-s*y,c], east=[-y,x,0];
    const vertical=Math.sin(fpa*rad), horizontal=Math.cos(fpa*rad);
    return {t, r:up.map(q=>q*radius), v:up.map((q,i)=>u*ft*(vertical*q+
      horizontal*(Math.cos(head*rad)*north[i]+Math.sin(head*rad)*east[i])))};
  }

  // Earth monopole and J2 term, with optional empirical parking drift.
  function gravity([x,y,z]) {
    const d2=x*x+y*y+z*z, q=-398600.435507/(d2*Math.sqrt(d2));
    const j=1.5*.00108263*a*a/d2, k=1+j*(1-5*z*z/d2);
    return [q*x*k, q*y*k, q*z*(k+2*j)];
  }
  function advance(p,dt,gain=0) {
    const accel=({r,v})=>gravity(r).map((g,i)=>g+gain*v[i]/Math.hypot(...v));
    const add=(arr,delta,h)=>arr.map((x,i)=>x+delta[i]*h);
    const step=(v,g,h)=>({r:add(p.r,v,h), v:add(p.v,g,h)});
    const g=accel(p), q=step(p.v,g,dt/2);
    const g2=accel(q), u=step(q.v,g2,dt/2);
    const g3=accel(u), w=step(u.v,g3,dt), g4=accel(w);
    const sum=(v1,v2,v3,v4)=>v1.map((x,i)=>(x+2*v2[i]+2*v3[i]+v4[i])/6);
    return {t:p.t+dt,...step(sum(p.v,q.v,u.v,w.v),sum(g,g2,g3,g4),dt)};
  }

  // Cubic Hermite with a quartic correction for the first ascent leg.
  function between(p,q,t,firstRise=false) {
    const dt=q.t-p.t, s=(t-p.t)/dt;
    const r=[], v=[];
    for (let i=0;i<3;i++) {
      const slope=(q.r[i]-p.r[i])/dt;
      const b=3*slope-2*p.v[i]-q.v[i], c=p.v[i]+q.v[i]-2*slope;
      // Near the pad, constrain initial acceleration to a vertical rise
      // and retain both endpoint states.
      const d=firstRise ? dt*.001*p.r[i]/Math.hypot(...p.r)-b : 0;
      r.push(p.r[i]+dt*s*(p.v[i]+s*(b+c*s+d*(1-s)**2)));
      v.push(p.v[i]+s*(2*b+3*c*s+2*d*(1-s)*(1-2*s)));
    }
    return {r,v};
  }

  const cache = new Map();
  function track(id) {
    if (cache.has(id)) return cache.get(id);
    const {ignite,cutoff}=profile(id);
    const samples=data[id].ascent.map(row=>vector(id,row,nm));
    const first=samples[0];
    samples.unshift({t:0,r:first.r.map((x,i)=>x-first.t*first.v[i]),v:first.v});
    let last=samples.at(-1);
    // Empirical along-track acceleration until restart preparations.
    const start=last.t, stop=ignite-578;
    while (last.t < ignite) {
      const dt=Math.min(10,(last.t<stop ? stop : ignite)-last.t);
      const u=(last.t+dt/2-start)/(stop-start);
      last=advance(last,dt,u<1 ? data[id].drift*(1.9-1.8*u) : 0);
      samples.push(last);
    }
    const end=vector(id,data[id].injection,ft);
    samples.push(advance(end,cutoff-end.t),end);
    cache.set(id,samples);
    return samples;
  }

  function state(id,t) {
    const samples=track(id);
    let lo=0, hi=samples.length-1;
    if (!Number.isFinite(t) || t<0 || t>samples[hi].t) throw new RangeError('Outside launch');
    while (hi-lo>1) {
      const mid=(lo+hi)>>1;
      if (samples[mid].t<=t) lo=mid;
      else hi=mid;
    }
    return between(samples[lo],samples[hi],t,lo===1);
  }

  const api=Object.freeze({profile,state,between});
  if (typeof module!=='undefined') module.exports=api;
  else globalThis.Launch=api;
})();
