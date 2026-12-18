// The same 3D trajectory in four orthographic views. No axis warping.
(() => {
  'use strict';
  const canvas=document.getElementById('map'), c=canvas.getContext('2d');
  if(!c) {
    document.getElementById('maps').hidden=true;
    globalThis.Chart06={draw(){}};
    return;
  }
  const tau=Math.PI*2, gold='#ffcb74', green='#82f2d0', ice='#9ccfff', coral='#ff987c';
  const {norm,sub,add,moon,state}=Coast;
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  const unit=a=>a.map(x=>x/norm(a));
  const vertical=(x,direction)=>unit(add(direction,x,-dot(x,direction)));
  const points=(a,b,n,fn)=>Array.from({length:n+1},(_,i)=>fn(i===n?b:a+(b-a)*i/n));
  const small=()=>canvas.clientWidth<510;
  function line(path,color,width=4,dash=[]) {
    c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.beginPath();
    for(const [x,y] of path) c.lineTo(x,y);
    c.stroke(); c.setLineDash([]);
  }
  function dotAt([x,y],r,ink,border,width=3) {
    c.beginPath();c.arc(x,y,r,0,tau);
    if(ink) { c.fillStyle=ink;c.fill(); }
    if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke();}
  }
  function print(s,x,y,ink='#edf6ff',align='center',size=27) {
    c.font='600 '+(small()?Math.max(42,size):size)+'px system-ui, sans-serif';
    c.textAlign=align;c.textBaseline='middle';
    c.lineWidth=7;c.strokeStyle='#071122';c.strokeText(s,x,y);
    c.fillStyle=ink;c.fillText(s,x,y);
  }
  function scale(k,d) {
    line([[41,727],[41,744],[41+k*d,744],[41+k*d,727]],'#c5ddf5',3);
    print(d.toLocaleString('fr-FR')+' km',41,694,'#d1e5fa','left',24);
  }
  function ship([x,y],[x2,y2],color=gold) {
    c.save();c.translate(x,y);c.rotate(Math.atan2(y2-y,x2-x));
    if(small()) c.scale(1.34,1.34);
    dotAt([0,0],31,'#031327b3',color,2);
    c.beginPath();c.moveTo(24,0);c.lineTo(-16,-15);c.lineTo(-9,0);c.lineTo(-16,15);
    c.closePath();c.fillStyle=color;c.fill();c.restore();
  }
  const background=document.createElement('canvas');
  background.width=1440;background.height=800;
  const bg=background.getContext('2d');
  const g=bg.createRadialGradient(400,410,80,540,370,890);
  g.addColorStop(0,'#1b3859');g.addColorStop(.71,'#081529');g.addColorStop(1,'#060d19');
  bg.fillStyle=g;bg.fillRect(0,0,1440,800);
  let seed=8731;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<1650;i++){
    bg.fillStyle='rgba(195,220,255,'+(.15+random()*.65)+')';
    bg.beginPath();bg.arc(random()*1440,random()*800,.4+random()**5*1.6,0,tau);bg.fill();
  }
  for(let i=60;i<1440;i+=120) for(let j=40;j<800;j+=120){
    bg.fillStyle='#bad8ff38';bg.fillRect(i-6,j,13,1);bg.fillRect(i,j-6,1,13);
  }

  // Prepare the projected tracks once per flight, including the two alternatives.
  const cache=new Map();
  function track(id,view,corrected) {
    const key=[id,view,corrected].join('/');
    if(cache.has(key)) return cache.get(key);
    const p=Launch.profile(id), {end,target}=Sky06[id];
    let x,y,k,ox,oy,start=0,stop=end;
    if(view===0){
      const a=state(id,p.ignite);
      const radial=unit(a.r), forward=vertical(radial,a.v);
      const theta=.53;
      x=add(radial.map(q=>q*Math.cos(theta)), forward,Math.sin(theta));
      y=add(forward.map(q=>q*Math.cos(theta)),radial,-Math.sin(theta));
      ox=446;oy=392;k=.046;stop=p.tli+650;
    } else if(view===1){
      // Look along the ascending node so inclination is a true angle.
      const {r,v}=state(id,p.insert);
      const node=unit(sub(r.map(a=>a*v[2]),v.map(a=>a*r[2])));
      x=[-node[1],node[0],0];
      y=[0,0,1];ox=702;oy=400;k=.053;stop=p.tli+650;
    } else if(view===2){
      const a=moon(id,0),b=moon(id,end);
      x=unit(add(a,b));y=vertical(x,b);
      k=Math.min(1060/dot(x,b),607/dot(y,sub(b,a)));oy=400;ox=(1440-k*dot(x,b))/2;
    } else {
      start=end-3600;
      const {u}=Timeline.observe(id,end,true);
      y=unit(target);x=vertical(y,u);
      ox=1033;oy=440;k=.126;
    }
    const project=r=>[ox+k*dot(x,r),oy-k*dot(y,r)];
    const sample=t=>{
      const r=state(id,t,corrected).r;
      return {t,xy:project(view===3?sub(r,moon(id,t)):r)};
    };
    const path=view<=1 ? [...points(0,p.insert,96,sample),...points(p.insert,p.ignite,620,sample),
      ...points(p.ignite,p.tli,100,sample),...points(p.tli,stop,100,sample)] :
      view===2 ? [...points(0,p.tli,350,sample),...points(p.tli,p.tli+7200,170,sample),
        ...points(p.tli+7200,end,420,sample)] : points(start,end,210,sample);
    const result={p,project,path,ox,oy,k,start,stop,sample};
    cache.set(key,result);
    return result;
  }

  function profile(id,t,l,p) {
    // Time series use independent axes and stay separate from the spatial plot.
    const burn=t>=p.ignite, parking=!burn && t>=p.insert;
    const from=burn?p.ignite:parking?p.insert:0, to=burn?p.tli:parking?p.ignite:p.insert;
    const min=parking?160:0, max=burn?400:parking?205:200;
    const place=sec=>{
      const {earthAlt}=Timeline.observe(id,sec,true);
      return [955+390*(sec-from)/(to-from),510-237*(earthAlt-min)/(max-min)];
    };
    const key='height'+id+from;
    if(!cache.has(key)) cache.set(key,points(from,to,100,place));
    print(l.earth+' · '+l.height,955,176,ice,'left',31);
    print(max+' km',955,235,'#cbdef5','left',24);
    for(const n of [0,.5,1])line([[955,510-n*237],[1345,510-n*237]],'#9ac5fa75',2,n===0?[]:[7,7]);
    line(cache.get(key),green,5);
    print(parking?'160 km':'0',955,554,ice,'left');
    print(parking?'+'+Math.round((to-from)/60)+' min':'+'+Math.round(to-from)+' s',1345,554,ice,'right');
    print(parking?l.events[1]:burn?l.events[2]+' → '+l.events[3]:l.events[0]+' → '+l.park,955,635,'#e1edff','left');
    dotAt(place(Math.min(to,t)),11,gold,'#071323',4);
  }
  function draw(id,t,view,route,s,l) {
    const correct=route!=='skip';
    const {p,project,path,ox,oy,k,start,stop,sample}=track(id,view,correct);
    const {end,target}=Sky06[id];
    const on=t>=start && t<=stop;
    const r=view===3?s.q:s.r,v=view===3?s.u:s.v;
    const a=project(r);
    c.drawImage(background,0,0);
    if(view<=1){
      Planets.earth(c,ox,oy,6378.137*k);
      if(view===0){
        profile(id,t,l,p);
        const [px,py]=sample(p.ignite).xy;
        line([[px,py],[px+56,py+57],[px+139,py+57]],gold,2);
        print(l.ignition,px+60,py+108,gold);
        dotAt([px,py],12,'#071124',gold,4);
      } else {
        dotAt([ox,oy],6378*k,'#03163366');
        line([[113,oy],[1327,oy]],ice,3,[13,9]);
        print(l.equator,1294,oy+48,ice,'right');
        const inc=p.inc*Math.PI/180;
        line([[ox+503*Math.cos(inc),oy-503*Math.sin(inc)],[ox-503*Math.cos(inc),oy+503*Math.sin(inc)]],green,3,[10,10]);
        line(points(0,inc,40,x=>[ox+438*Math.cos(x),oy-438*Math.sin(x)]),gold,5);
        print(p.inc.toFixed(2).replace('.',l===copy06.de?',':'.')+'°',ox+515,oy-130,gold);
      }
    } else if(view===2) {
      const m=project(s.m), b=project(moon(id,end));
      line(points(0,end,160,j=>project(moon(id,j))),ice,3,[12,9]);
      Planets.earth(c,ox,oy,6378.137*k);
      dotAt([ox,oy],6378.137*k+9,null,ice,2);
      print(l.earth,ox,oy+68,ice);
      dotAt(b,20,null,green,4);
      print(l.later,b[0],b[1]-51,green);
      dotAt(m,1737.4*k,'#fff');
      dotAt(m,13,null,ice,3);
      if(Math.hypot(m[0]-b[0],m[1]-b[1])>59) print(l.now,m[0],m[1]+50,ice);
    } else {
      Planets.moon(c,ox,oy,1737.4*k);
      const q=project(target);
      if(route!=='open') {
        const alt=track(id,view,!correct).path;
        line(alt.map(p=>p.xy),correct?coral:green,4,[6,9]);
        dotAt(alt.at(-1).xy,10,correct?coral:green);
      }
      dotAt(q,20,null,green,3);
      print(l.target,q[0],q[1]-55,green);
      print(l.moon,ox,oy+17);
    }
    const color=view===3&&!correct?coral:green;
    line(path.map(p=>p.xy),color,4,[11,9]);
    if(view<=1) line(path.filter(e=>e.t>=p.ignite && e.t<=p.tli).map(e=>e.xy),gold,7);
    if(t>=start){
      const flown=path.filter(e=>e.t<=t).map(e=>e.xy);
      if(on) flown.push(a);
      line(flown,'#020c17bb',9);
      line(flown,view===3?color:gold,5);
    }
    if(on) ship(a,project(add(r,v)),view===3&&!correct?coral:gold);
    else print(t<start?l.events[5]:l.fixed,45,65,ice,'left',26);
    scale(k,view===3?1000:view===2?50000:3000);
  }
  globalThis.Chart06={draw};
})();
