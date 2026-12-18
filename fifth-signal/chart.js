// The first two panels are schematic transfers. The radio view alone uses
// the same scale along both axes, with Earth well outside the frame.
(() => {
  'use strict';
  const canvas = document.getElementById('map');
  const c = canvas.getContext('2d');
  if (!c) {
    document.querySelector('.stage').hidden = true;
    globalThis.Chart05 = {draw() {}};
    return;
  }
  const tau = 2*Math.PI, warm = '#ffc66b', cool = '#9bceff', mint = '#80f1cc', coral = '#ff927f';
  const small = () => canvas.clientWidth < 500;
  const ink = '#060e18';
  const line = (points,color,width=2,dash=[]) => {
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    c.setLineDash(dash); c.strokeStyle=color; c.lineWidth=width; c.stroke(); c.setLineDash([]);
  };
  function circle(x,y,r,fill,stroke,width=2) {
    c.beginPath(); c.arc(x,y,r,0,tau);
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  }
  function text(label,x,y,color='#deeaff',align='center') {
    c.save();
    c.font='600 '+(small()?31:21)+'px system-ui, sans-serif';
    c.textAlign=align; c.textBaseline='middle';
    c.strokeStyle=ink; c.lineWidth=6;
    c.strokeText(label,x,y); c.fillStyle=color; c.fillText(label,x,y);
    c.restore();
  }

  // Draw the same star field on every frame.
  const background = document.createElement('canvas');
  background.width=canvas.width; background.height=canvas.height;
  const sky = background.getContext('2d');
  const gradient=sky.createRadialGradient(320,530,0,320,530,1070);
  gradient.addColorStop(0,'#142d4b'); gradient.addColorStop(.63,'#071424'); gradient.addColorStop(1,'#040914');
  sky.fillStyle=gradient; sky.fillRect(0,0,background.width,background.height);
  let seed=5;
  const random=() => (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for (let i=0;i<1900;i++) {
    const r=.4+random()**6*1.7;
    sky.fillStyle='rgba(215,232,255,'+(.18+random()*.72)+')';
    sky.beginPath(); sky.arc(random()*1600,random()*900,r,0,tau); sky.fill();
  }
  for (let x=40;x<960;x+=80) for (let y=30;y<540;y+=80) {
    sky.fillStyle='#aac6ec38';
    sky.fillRect(x*5/3-4,y*5/3,9,1);
    sky.fillRect(x*5/3,y*5/3-4,1,9);
  }
  function vehicle(x,y,angle,scale=1,satellite=false) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(scale,scale);
    const box=(x,y,w,h,fill) => { c.fillStyle=fill; c.fillRect(x,y,w,h); };
    c.shadowColor='#01060f'; c.shadowBlur=10;
    box(-4,-48,8,96,'#8399ad');
    c.shadowBlur=0;
    for (const y of [-69,23]) {
      box(-18,y,36,46,'#bacde2');
      box(-16,y+2,32,42,'#244f9b');
      for (let j=0;j<5;j++) box(-16,y+2+10*j,32,1,'#84addb');
      for (let j=0;j<3;j++) box(-15+14*j,y+2,1,42,'#93b7e9');
      box(-18,y,36,3,'#ecf5ff');
    }
    const foil=c.createLinearGradient(0,-20,0,20);
    for(const [stop,color] of [[0,'#ffecb3'],[.25,'#ffc460'],[.68,'#b36324'],[1,'#613a23']]) foil.addColorStop(stop,color);
    if (!satellite) {
      box(-38,-13,15,26,'#72859a');
      box(-42,-15,6,30,'#c7d8e6');
      box(21,-15,17,30,'#dfe8ef');
      box(21,3,17,12,'#778ea4');
      box(31,-13,4,26,'#435a70');
      line([[37,0],[53,0]],'#cbdcec',3);circle(53,0,4,warm);
    }
    box(-26,-20,52,40,foil);
    for(const i of [-24,15]) box(i,-21,6,42,'#dce4ef');
    box(-12,-13,21,24,'#1c2b43');box(-10,-11,17,20,'#344e68');
    circle(-2,-2,6,'#a8e1ff','#7897ac');
    if(satellite){
      c.beginPath();c.arc(42,0,22,Math.PI/2,1.5*Math.PI);c.fillStyle='#dae7ee';c.fill();
      line([[28,0],[54,0]],'#e4f6ff',3);circle(54,0,4,warm);
    }
    c.restore();
  }

  function transfer(state,t) {
    const near=state.phase==='choice' || !!state.route;
    const project=([x,y])=> near
      ? [680+(x<0 ? -130*Math.log1p(-2*x) : x*96),360-(y>1 ? 96+42*Math.log(y) : 96*y)]
      : [254+(x+216)*2.56,230-y*3.1];
    const path = route=>Flight.track(route).filter(([h])=>near?h>=48:h<=48).map(([,x,y])=>project([x,y]));
    if (!near) {
      circle(161,310,162,null,'#7fa6de4d');
      circle(161,310,180,null,'#769ccd29');
      Planets.earth(c,161,310,131);
      Planets.moon(c,808,267,79);
      circle(808,267,97,null,'#a6c4e848');
      text(t.earth,161,478);
      text(t.moon,808,391);
      const points=path(null);
      line(points,'#95b8d2',3,[7,9]);
      line([points.at(-1),[755,189]],'#95b8d2',3,[7,9]);
      for(const [i,label] of [[4,'24 h'],[8,'48 h']]) {
        const [x,y]=points[i];
        circle(x,y,7,ink,warm,3);
        text(label,x,y+(i===4?86:-82),warm);
      }
    } else {
      circle(680,360,122,null,'#7395bc4a');
      Planets.moon(c,680,360,96);
      text(t.moon,680,485);
      for(const route of ['fast','coast']) {
        const active=state.route===route;
        const color=route==='fast'?warm:cool;
        line(path(route),active?color:state.route?'#576578':color,active?5:3,active?[]:[7,7]);
        if(!state.route || active) {
          const [x,y]=path(route)[2];
          const target=[x,route==='fast'?y+72:y-65];
          line([[x,y],target],color,1.5);
          circle(x,y,5,color);
          text(route==='fast'?'60 h':'72 h',x,target[1]+(route==='fast'?22:-22),color);
        }
      }
      const [x,y]=project(Flight.geometry(state).station);
      circle(x,y,8,ink,mint,4);
      text(t.depot,x+24,y+18,mint,'left');
    }
    const chosen=Flight.track(state.route).filter(([h])=>(near?h>=48:true) && h*3600000<=state.ms);
    const [x,y]=project(Flight.position(state));
    const passed=chosen.map(([,x,y])=>project([x,y]));
    const next=Flight.track(state.route).find(([h])=>h*3600000>state.ms);
    const [dx,dy]=next?project(next.slice(1)):[x+1,y];
    const angle=Math.atan2(dy-passed.at(-1)[1],dx-passed.at(-1)[0]);
    line([...passed,[x,y]],warm,4);
    vehicle(x,y,angle,state.phase==='ready'?1.04:.75);
  }

  function radio(state,t,direct) {
    const g=Flight.geometry(state);
    const cx=557,cy=273,k=105;
    const point=([x,y])=>[cx+k*x,cy-k*y];
    const [x,y]=point(g.relay), depot=point(g.station);
    const [ex,ey]=point(g.earth);
    const start=direct?depot:[x,y];
    const edge=[116,start[1]+(ey-start[1])*(116-start[0])/(ex-start[0])];
    const link=(p,q,clear)=>line([p,q],clear?mint:coral,clear?4:3,clear?[]:[8,7]);
    circle(cx,cy,2*k,null,'#7291b5',1.8);
    // Mark the next half-hour step on this counterclockwise orbit.
    if(state.phase==='landed') {
      const [nx,ny]=point(Flight.geometry({ms:state.ms+1800000}).relay);
      circle(nx,ny,7,ink,'#cfdeef',2);
    }
    Planets.moon(c,cx,cy,k);
    if(!direct) link(depot,[x,y],g.uplink);
    link(start,edge,!direct && g.downlink);
    line([[132,edge[1]-11],edge,[132,edge[1]+11]],!direct && g.downlink?mint:coral,3);
    text('← '+t.earth,66,300,'#e1ebff','left');
    circle(...depot,9,warm,ink,3);
    text(t.depot,634,263,warm,'left');
    vehicle(x,y,Math.PI,.52,true);
    const right=x>=cx;
    text(t.satellite,x+(right?43:-43),y+(right?0:32),cool,right?'left':'right');
    if(state.phase==='won') {
      circle(...depot,19,null,mint,2);
      circle(...depot,30,null,'#80f1cc99',2);
    }
  }

  function draw(state,t,direct) {
    c.setTransform(1,0,0,1,0,0); c.drawImage(background,0,0);
    c.setTransform(canvas.width/960,0,0,canvas.height/540,0,0);
    c.lineJoin='round'; c.lineCap='round';
    if(state.deliveries) radio(state,t,direct);
    else transfer(state,t);
  }
  globalThis.Chart05={draw};
})();
