(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const label=(id,s)=>{ if($(id).textContent!==s) $(id).textContent=s; };
  const pressed=(id,b)=>$(id).setAttribute('aria-pressed',String(b));
  const two=x=>String(Math.floor(x)).padStart(2,'0');
  const clock=t=>[t/3600,t%3600/60,t%60].map(two).join(':');
  const frames=['Earth','Side','Transfer','Moon'];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let id=11, t=0, route='open', real=false, running=false, view=-1, last=0;
  let lang=navigator.language.startsWith('de')?'de':'en', l=copy06[lang];
  const num=(x,d=0)=>x.toFixed(d).replace('.',lang==='de'?',':'.');
  const km=x=>num(x).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' km';
  const range=p=>num(p.low,1)+'–'+num(p.high,1)+' km';
  const bearing=p=>num(p.inc,3)+'°';
  function translate() {
    l=copy06[lang];
    document.documentElement.lang=lang;
    document.title=l.title+' · Moon Commons';
    for (const el of document.querySelectorAll('[data-t]')) el.textContent=l[el.dataset.t];
    label('language',lang==='en'?'DE':'EN');
    $('close').setAttribute('aria-label',l.close);
    const rows=[[l.refHeight,range],[l.deg,bearing],[l.period,p=>num(p.period/60,2)+' min'],
      [l.burn,p=>num(p.cutoff-p.ignite,2)+' s'],[l.tli,(p,m)=>num(Coast.norm(Launch.state(m,p.tli).v),3)+' km/s']];
    $('comparison').replaceChildren();
    for(const [key,f] of rows) {
      const row=$('comparison').insertRow();
      row.insertCell().textContent=key;
      for(const m of [11,17]) row.insertCell().textContent=f(Launch.profile(m),m);
    }
    events();
  }
  function events() {
    Timeline.plan(id).forEach((time,i)=>{
      const b=$('e'+i), span=document.createElement('span');
      span.textContent=clock(time);
      b.replaceChildren(l.events[i],span);
    });
  }
  function draw() {
    const p=Launch.profile(id), times=Timeline.plan(id), i=Timeline.phase(id,t);
    const {mid,end,target}=Sky06[id];
    const wait=t===mid && route==='open', done=t===end;
    const lunar=i>=5, skipped=route==='skip', state=Timeline.observe(id,t,!skipped);
    const choice=i===4 && !wait;
    const leaving=i===3 && t<p.tli+650;
    const tail=i===2 && t>=p.cutoff;
    document.body.dataset.phase=i;
    document.body.dataset.route=route;
    label('clock',clock(t));
    $('location').hidden=i>2 && !leaving;
    if(!$('location').hidden) {
      const {latitude:lat,longitude:lon}=state;
      const latStr=num(Math.abs(lat),1)+'° '+(lat<0?'S':'N');
      const lonStr=num(Math.abs(lon),1)+'° '+(lon<0?'W':lang==='de'?'O':'E');
      label('subpoint',latStr+' · '+lonStr);
    }
    const ref=lunar?l.moon:l.earth;
    label('origin',ref+' · '+l.height);
    label('speedTitle',ref+' · '+l.speed);
    label('height',km(lunar?state.moonAlt:state.earthAlt));
    label('speed',num(lunar?state.moonSpeed:state.earthSpeed,3)+' km/s');
    label('turn',done && skipped?l.off:choice?(skipped?l.skipped:l.applied):tail?l.cutoff:l.titles[i]);
    label('status',done && skipped?(id===17?l.uncertain:l.miss):choice?l.afterChoice:tail?l.tail:leaving?l.out:l.guide[i]);
    label('phase','0'+(i+1)+' / 07  ·  Apollo '+id);
    const f=[
      [l.band,range(p)+' · '+bearing(p)],
      [l.turns,num((t-p.insert)/p.period,2)],
      [l.burn,num(p.cutoff-p.ignite,2)+' s'],
      [l.gap,km(Coast.norm(state.q))],
      [l.delta,num(1000*Coast.norm(Coast.fits[id].correction),2)+' m/s'],
      [l.error,km(Coast.norm(Coast.sub(state.q,target)))],
    ];
    const [key,value]=f[done?5:i===5||choice?3:i];
    label('measure',key);label('read',value);
    label('rate',done||wait?'':Timeline.rate(id,t,real)+'×');
    label('play',running?l.pause:t===0?l.play:l.resume);
    $('transport').hidden=done||wait;
    $('routes').hidden=!wait;
    $('retry').hidden=route==='open';
    pressed('auto',!real);pressed('real',real);
    pressed('m11',id===11);pressed('m17',id===17);
    const camera=view>=0?view:lunar?3:t>=p.tli+650?2:0;
    label('projection',l.projections[camera]);
    pressed('follow',view<0);
    frames.forEach((s,j)=>pressed('frame'+s,camera===j));
    times.forEach((_,j)=>{
      $('e'+j).setAttribute('aria-current',j===i?'step':'false');
      $('e'+j).disabled=j>4 && route==='open';
    });
    const leg=Math.min(i,done?5:wait?3:6);
    $('slider').value=Math.round(10000*(t-times[leg])/(times[leg+1]-times[leg]));
    $('slider').setAttribute('aria-valuetext',clock(t));
    Chart06.draw(id,t,camera,route,state,l);
  }
  function reveal() {
    if(innerWidth>820) return;
    const controls=document.querySelector('.controls'), screen=$('screen');
    const top=screen.getBoundingClientRect().top, bottom=controls.getBoundingClientRect().bottom;
    if(bottom-top<innerHeight && (top<0 || bottom>innerHeight)) {
      screen.scrollIntoView({block:'start'});
    } else if(controls.getBoundingClientRect().top<0 || bottom>innerHeight) {
      controls.scrollIntoView({block:'center'});
    }
  }
  function start() {
    running=true; last=performance.now();
    draw(); reveal();
  }
  function animate(now) {
    requestAnimationFrame(animate);
    if(running && now-last>=(reduced.matches?240:30)) {advance(now);draw();}
  }
  function advance(now=performance.now()) {
    if(!running || now<=last) return;
    t=Timeline.tick(id,t,(now-last)/1000,real,route);
    last=now;
    const stop=route==='open'?Sky06[id].mid:Sky06[id].end;
    if(t===stop) {
      running=false;
      const focus=document.activeElement;
      draw();
      if($('transport').contains(focus)) $(route==='open'?'adjust':'retry').focus({preventScroll:true});
      reveal();
    }
  }
  function seek(time) {
    running=false;
    t=time;
    if(t<Sky06[id].mid) route='open';
    draw();
  }
  function select(m) {
    view=m!==id && view===1 ? 1 : -1;id=m;events();seek(0);
  }
  $('m11').onclick=()=>select(11);
  $('m17').onclick=()=>select(17);
  $('reset').onclick=()=>select(id);
  $('language').onclick=()=>{ lang=lang==='en'?'de':'en';translate();draw(); };
  $('versions').onclick=()=>{ advance();running=false;draw();$('log').showModal(); };
  $('close').onclick=()=>$('log').close();
  $('play').onclick=()=>{ if(running) {advance();running=false;draw();} else start(); };
  $('auto').onclick=()=>{advance();real=false;draw();};
  $('real').onclick=()=>{advance();real=true;draw();};
  $('jump').onclick=()=>{
    seek(Timeline.plan(id)[Timeline.phase(id,t)+1]);reveal();
    if($('transport').hidden) $(route==='open'?'adjust':'retry').focus({preventScroll:true});
  };
  for(let i=0;i<7;i++) $('e'+i).onclick=()=>{
    if(i===4) route='open';
    seek(Timeline.plan(id)[i]);reveal();
  };
  let legStart=null;
  const sliderLeg=()=>Math.min(Timeline.phase(id,t),route==='open'?3:5);
  $('slider').onpointerdown=()=>{running=false;legStart=sliderLeg();draw();};
  $('slider').oninput=()=>{
    const a=Timeline.plan(id), i=legStart??sliderLeg();
    seek(a[i]+(a[i+1]-a[i])*(+$('slider').value/10000));
  };
  for(const name of ['pointerup','pointercancel','blur']) $('slider').addEventListener(name,()=>{legStart=null;});
  for(const r of ['adjust','skip']) $(r).onclick=()=>{
    route=r;view=-1;start();$('play').focus({preventScroll:true});
  };
  $('retry').onclick=()=>{route='open';view=-1;seek(Sky06[id].mid);$('adjust').focus({preventScroll:true});};
  frames.forEach((s,j)=>$('frame'+s).onclick=()=>{view=j;draw();});
  $('follow').onclick=()=>{view=-1;draw();};
  document.addEventListener('visibilitychange',()=>{ if(document.hidden){advance();running=false;draw();} });
  addEventListener('resize',draw);
  translate();draw();requestAnimationFrame(animate);
})();
