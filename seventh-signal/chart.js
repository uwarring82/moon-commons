// Orthographic charts. Each uses one fixed pair of orthonormal axes per
// mission and one scale on both axes. Both course choices use the same maps.
(() => {
  'use strict';
  const {norm, sub, add, state, moon} = Coast;
  const dot = (a,b) => a.reduce((v,x,i) => v+x*b[i],0);
  const unit = a => a.map(x => x/norm(a));
  const across = (x,r) => unit(add(r,x,-dot(x,r)));
  const samples = (a,b,n,fn) => Array.from({length:n+1}, (_,i) => fn(i===n ? b : a+(b-a)*i/n));
  const ice='#a2dcff', gold='#ffb456', white='#f4fbff', grid='#6299b9', tau=2*Math.PI;
  const cache = new Map();

  function trajectory(id, phase, corrected) {
    const key = [id,phase,corrected].join('/');
    if (cache.has(key)) return cache.get(key);
    const p=Launch.profile(id), {end,target,mid}=Sky06[id];
    let x,y,bounds,times,mark;
    if (phase===0) {
      // Parking plane at restart, including the first minutes of departure.
      const {r,v} = state(id,p.ignite);
      x=unit(r); y=across(x,v);
      bounds=[-7000,7000,-7000,8800];
      times=[p.insert,p.ignite,p.tli+650];
      mark=r;
    } else if (phase===1) {
      // Earth-centred, in the plane of the opening and closing lunar radii.
      x=unit(moon(id,end)); y=across(x,moon(id,p.tli));
      bounds=[-12000,405000,-16000,dot(y,moon(id,p.tli))];
      times=[p.tli,p.tli+7200,mid,end];
      mark=state(id,mid).r;
    } else {
      // Moon-centred. Use the nominal braking radius and inbound velocity.
      y=unit(target); x=across(y,Timeline.observe(id,end,true).u);
      bounds=[-7000,2100,-1900,2600];
      times=[end-3600,end];
      mark=target;
    }
    const project=r=>[dot(x,r),dot(y,r)];
    const position=t=>{
      const r=state(id,t,corrected).r;
      return project(phase===2?sub(r,moon(id,t)):r);
    };
    const path=times.slice(1).flatMap((b,i)=>samples(times[i],b,300,t=>({t,xy:position(t)})));
    const orbit=phase===1 ? samples(p.tli,end,128,t=>project(moon(id,t))) : [];
    const result={bounds,path,project,orbit,mark:project(mark)};
    cache.set(key,result);
    return result;
  }

  function draw(c,w,h,id,t,route,de) {
    if (!c || w<1 || h<1) return;
    const profile=Launch.profile(id), {end}=Sky06[id];
    const phase=t<profile.tli+650 ? 0 : t<end-3600 ? 1 : 2;
    const corrected=route!==false;
    const {bounds:[left,right,low,high],path,project,orbit,mark}=trajectory(id,phase,corrected);
    const {r,v,q,u,m}=Timeline.observe(id,t,corrected);
    const small=w<500 || h<430, pad=small?14:24, size=small?11:12;
    const top=60+pad, bottom=h-65-pad;
    const k=Math.max(.000001,Math.min((w-2*pad-30)/(right-left),
      (bottom-top-58)/(high-low)));
    const ox=w/2-(left+right)*k/2, oy=(top+bottom+(low+high)*k)/2;
    const pixel=([x,y])=>[ox+x*k,oy-y*k];
    const ship=pixel(project(phase===2?q:r));
    const [vx,vy]=project(phase===2?u:v);
    const pivot=pixel(mark);
    const step=[5000,100000,2000][phase];
    c.save();
    c.font='500 '+size+'px ui-monospace, SFMono-Regular, Consolas, monospace';
    c.textBaseline='middle';
    c.lineJoin='round';
    function line(points,color,width=1,dash=[]) {
      c.beginPath();
      for (const [x,y] of points) c.lineTo(x,y);
      c.strokeStyle=color; c.lineWidth=width; c.setLineDash(dash); c.stroke(); c.setLineDash([]);
    }
    function circle([x,y],radius,fill,edge,width=1) {
      c.beginPath(); c.arc(x,y,radius,0,tau);
      if (fill) { c.fillStyle=fill; c.fill(); }
      if (edge) { c.strokeStyle=edge; c.lineWidth=width; c.stroke(); }
    }
    function label(str,x,y,align='left',color=white) {
      c.textAlign=align;
      c.strokeStyle='#070d15d9'; c.lineWidth=4; c.strokeText(str,x,y);
      c.fillStyle=color; c.fillText(str,x,y);
    }

    // One grid cell measures one scale bar, fixed throughout each leg.
    const sky=c.createRadialGradient(ox,oy,0,ox,oy,Math.max(w,h)*.82);
    sky.addColorStop(0,'#102637'); sky.addColorStop(1,'#070d15');
    c.fillStyle=sky; c.fillRect(0,0,w,h);
    const cell=step*k;
    if (cell>=10) {
      const px=ox%cell,py=oy%cell;
      for(let x=px;x<w;x+=cell) {
        line([[x,0],[x,h]],grid+'30');
        for(let y=py;y<h;y+=cell) {
          line([[x-3,y],[x+3,y]],ice+'44');
          line([[x,y-3],[x,y+3]],ice+'44');
        }
      }
      for(let y=py;y<h;y+=cell) line([[0,y],[w,y]],grid+'30');
    }

    function body(p,radius,earth) {
      const [x,y]=p;
      const fill=c.createRadialGradient(x-.32*radius,y-.42*radius,0,x,y,radius);
      fill.addColorStop(0,earth?'#204f70':'#404f60');
      fill.addColorStop(.85,earth?'#0c2539':'#192637');
      fill.addColorStop(1,earth?'#183a50':'#273747');
      circle(p,radius,fill,ice+'b0');
      if (radius<15) return;
      // Wireframe symbols only. No land, surface landmarks or attitude.
      c.save(); c.translate(x,y); c.rotate(earth?-.32:.18);
      for (const f of [.26,.5,.71,.87,.97]) {
        c.beginPath(); c.ellipse(0,0,radius*f,radius,0,0,tau);
        c.strokeStyle=ice+'33'; c.stroke();
      }
      for (let i=-5;i<=5;i++) {
        const a=i*tau/24;
        const dx=radius*Math.cos(a),dy=radius*Math.sin(a);
        line([[-dx,dy],[dx,dy]],ice+'33');
      }
      line([[0,-radius],[0,radius]],ice+'33');
      c.restore();
    }

    const earth=de?'Erde':'Earth', lunar=de?'Mond':'Moon';
    if (phase===1) {
      line(orbit.map(pixel),ice+'96',1,[2,4]);
      const location=pixel(project(m));
      body(location,1737.4*k,false);
      body([ox,oy],6378*k,true);
      circle([ox,oy],6378*k+5,null,ice+'77');
      circle(location,1737.4*k+5,null,ice+'77');
      circle(pixel(orbit.at(-1)),4,null,ice);
      label(earth,ox,oy-6378*k-30,'center',ice);
      label(lunar,location[0]-15,Math.max(top+17,location[1]-22),'right',ice);
    } else {
      const radius=k*(phase===2?1737.4:6378);
      for(let i=1;i<=5;i++) circle([ox,oy],radius+cell*i/2,null,ice+'16');
      const ticks=phase===0?72:36;
      for(let i=0;i<ticks;i++) {
        const a=i*tau/ticks;
        const at=d=>[ox+d*Math.cos(a),oy+d*Math.sin(a)];
        line([at(radius+9),at(radius+(i%6?12:17))],ice+(i%6?'45':'88'));
      }
      body([ox,oy],radius,phase===0);
      label(phase===0?earth:lunar,ox,oy,'center');
    }

    const [a,b]=pivot;
    const name=de?['Zündung','Kurskorrektur','Ziel'][phase]:['Restart','Correction','Target'][phase];
    if (phase===1) {
      line([pivot,[a,b+21]],ice+'99');
      label(name,a,b+29,'center',ice);
    } else {
      const dir=a+c.measureText(name).width+29>w-pad?-1:1;
      const offset=phase===0?21:-21;
      line([pivot,[a+dir*14,b+offset],[a+dir*21,b+offset]],ice+'99');
      label(name,a+dir*25,b+offset,dir>0?'left':'right',ice);
    }

    // Retraced parking laps would draw interfering dashed lines.
    const forecast=phase===0 ? path.filter(p=>p.t>=profile.ignite-profile.period) : path;
    line(forecast.map(p=>pixel(p.xy)),ice+'ca',1.5,[5,5]);
    const trail=path.filter(p=>p.t<t).map(p=>pixel(p.xy));
    trail.push(ship);
    if (trail.length>1) {
      line(trail,'#09131fbb',4);
      line(trail,gold,2);
    }
    circle(pivot,4,'#0e2031',ice,1.4);
    c.save(); c.translate(...ship); c.rotate(Math.atan2(-vy,vx));
    circle([0,0],12,'#071323e3',gold,1.2);
    c.beginPath(); c.moveTo(8,0); c.lineTo(-5,-5); c.lineTo(-3,0); c.lineTo(-5,5);
    c.closePath(); c.fillStyle=white; c.fill(); c.restore();

    const title=de?['Erdorbit','Transfer','Mondanflug']:['Earth orbit','Transfer','Lunar approach'];
    label('SIM  /  '+title[phase].toUpperCase(),pad,top,'left',ice);
    label(de?'ORTHOGRAFISCH':'ORTHOGRAPHIC',w-pad,top,'right',ice);
    line([[pad,bottom-5],[pad,bottom],[pad+cell,bottom],[pad+cell,bottom-5]],white);
    label(step.toLocaleString('fr-FR')+' km',pad,bottom-13);
    const legend=de?'Prognose':'Forecast';
    const x=w-pad-c.measureText(legend).width;
    line([[x-38,bottom-3],[x-8,bottom-3]],ice,1.5,[5,5]);
    label(legend,x,bottom-3,'left',ice);
    c.restore();
  }
  globalThis.Chart07=Object.freeze({draw});
})();
