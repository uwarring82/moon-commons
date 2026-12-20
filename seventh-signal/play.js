(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const canvas=$('sky'),dialog=$('dialog');
  let ctx;
  try { ctx=canvas.getContext('2d'); } catch { /* The same tasks work in text. */ }
  const stages=['orbit','restart','correction','sight','contact','finish'];
  const times=[45,15,10,0];
  const clock=t=>[t/3600,t/60%60,t%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':');
  let de=/^de/i.test(navigator.language), w, mode, chart=false, manual, measuring=false;
  let real=false, flying=false, frame, last, drag=null, review=null, full;
  const tr=(en,ger)=>de?ger:en;
  const num=(x,n=0)=>x.toLocaleString(de?'de-DE':'en-GB',{minimumFractionDigits:n,maximumFractionDigits:n});
  const km=x=>num(x)+' km', minutes=x=>num(x/60,2)+' min';
  const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'Icon"/></svg>';
  const row=(name,value)=>'<div class="row"><span>'+name+'</span><strong>'+value+'</strong></div>';
  const btn=(id,text,main=false)=>'<button id="'+id+'" class="'+(main?'primary':'soft')+'">'+text+'</button>';
  const actions=(...a)=>'<div class="actions">'+a.join('')+'</div>';
  const note=(s,cls='')=>'<p class="note '+cls+'">'+s+'</p>';
  const title=(role,h,p)=>'<div class="eyebrow">'+role+'</div><h1>'+h+'</h1><p>'+p+'</p>';
  const range=a=>num(a.low)+'–'+km(a.high);
  const earthState=o=>({clear:tr('Clear','Frei'),partial:tr('Partial','Teilweise verdeckt'),hidden:tr('Hidden','Verdeckt')})[o.earthView];
  const course=r=>r?tr('Corrected','Korrigiert'):tr('Skipped','Ausgelassen');
  const status=s=>({sent:tr('Sent · unconfirmed','Gesendet · unbestätigt'),held:tr('Blocked · kept aboard','Blockiert · an Bord'),uncertain:tr('Partial view · kept aboard','Teilweise verdeckt · an Bord')})[s];
  const clipped=()=>tr('Disc clipped','Scheibe angeschnitten');
  const labels=()=>de?['Umlauf','Zündung','Kurs','Messung','Funk','Bilanz']:['Orbit','Restart','Correction','Sighting','Contact','Debrief'];
  const route=()=>review ? review.route : w.route;
  const epoch=()=>review ? w.end-review.before*60 : w.time;
  const obs=()=>Navigation07.observe(w.id,epoch(),route()!==false);
  function put(id,s) {
    const node=$(id);
    node.title=s;
    node.setAttribute('aria-label',s);
    const span=node.querySelector('span');
    if(span)span.textContent=s;
  }
  function pressed(id,yes) {$(id).setAttribute('aria-pressed',String(yes));}
  function labelsUI() {
    document.documentElement.lang=de?'de':'en';
    $('language').textContent=tr('DE','EN');
    put('language',tr('Deutsch','English'));
    $('brandSub').textContent=tr('Trial 07 · Last call','Trial 07 · Letzter Ruf');
    document.title=$('brandSub').textContent+' · Moon Commons';
    $('mission').innerHTML='Apollo '+w.id+icon('down');
    put('mission',tr('Select mission','Mission wählen')+' · Apollo '+w.id);
    put('log',tr('Crew log','Bordbuch'));
    put('reset',tr('Restart mission','Mission neu starten'));
    put('help',tr('Flight guide','Flughilfe'));
    put('window',tr('Window','Fenster'));put('chart',tr('Chart','Karte'));
    put('earth',tr('Earth','Erde'));put('moon',tr('Moon','Mond'));put('look',tr('Look','Blick'));
    put('left',tr('Look left','Nach links'));put('right',tr('Look right','Nach rechts'));
    put('up',tr('Look up','Nach oben'));put('down',tr('Look down','Nach unten'));
    put('close',tr('Close','Schließen'));
    $('clockName').textContent=tr('Mission time','Flugzeit');
    $('about').textContent=tr('Model & sources ↗','Modell & Quellen ↗');
  }
  function paint(fast=false) {
    if(!ctx)return;
    const W=canvas.clientWidth,H=canvas.clientHeight;
    if(!W||!H)return;
    const dpr=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)) {
      canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
    }
    ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
    if(chart)Chart07.draw(ctx,W,H,w.id,epoch(),route(),de);
    else {
      const o=obs();
      const view=manual || Window07.aim(review?Navigation07.observe(w.id,epoch(),true):o,mode);
      Window07.draw(ctx,W,H,w.id,epoch(),o,view,measuring,fast);
    }
    ctx.restore();
  }
  function showView() {
    $('views').hidden=!ctx;
    $('point').hidden=!ctx||chart||!!review;
    $('view').classList.toggle('chart',chart);
    pressed('window',!chart);pressed('chart',chart);
    pressed('earth',!manual&&mode!=='moon');pressed('moon',!manual&&mode==='moon');
    pressed('look',!$('directions').hidden);
    $('focusLabel').hidden=!ctx||chart;
    $('focusLabel').textContent=review?tr('Fixed bearing','Feste Richtung'):manual?tr('Free look','Freier Blick'):
      measuring?tr('60° scope','60° Optik'):mode==='limb'?tr('Horizon lock','Horizont'):mode==='earth'?tr('Earth lock','Erdfokus'):tr('Moon lock','Mondfokus');
    paint();
  }
  function point(name) {
    mode=name;manual=null;measuring=false;drag=null;
    $('directions').hidden=true;
  }
  function pan(dx,dy) {
    if(chart||review||!ctx)return;
    manual=Window07.pan(manual||Window07.aim(obs(),mode),dx,dy);
    measuring=false;
    $('focusLabel').textContent=tr('Free look','Freier Blick');
    pressed('earth',false);pressed('moon',false);
    paint(true);clearTimeout(full);full=setTimeout(()=>paint(),160);
  }
  window.crewPan=pan;
  canvas.onpointerdown=e=>{
    if(chart||review||!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const k=1.48/Math.min(canvas.clientWidth,canvas.clientHeight);
    pan((drag.x-e.clientX)*k,(e.clientY-drag.y)*k);
    drag.x=e.clientX;drag.y=e.clientY;
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  for(const [id,x,y] of [['up',0,1],['down',0,-1],['left',-1,0],['right',1,0]])
    $(id).onclick=()=>pan(x*.15,y*.15);
  $('look').onclick=()=>{
    $('directions').hidden=!$('directions').hidden;
    pressed('look',!$('directions').hidden);
  };
  document.addEventListener('keydown',e=>{
    if(dialog.open||$('directions').hidden)return;
    if(e.key==='Escape'){$('look').click();$('look').focus();return;}
    const direction={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];
    if(direction){e.preventDefault();$(direction).click();}
  });
  for(const id of ['moon','earth']) $(id).onclick=()=>{
    point(id==='earth'&&obs().earth.radius>32?'limb':id);showView();
  };
  for(const id of ['window','chart']) $(id).onclick=()=>{
    chart=id==='chart';$('directions').hidden=true;drag=null;showView();
  };

  function orbitPanel() {
    const question=tr('How many full turns around Earth will we complete before the upper stage fires again?',
      'Wie viele volle Erdumläufe schaffen wir bis zur nächsten Zündung der Oberstufe?');
    return title(tr('01 / Navigator','01 / Navigation'),tr('Count the turns','Umläufe zählen'),question)
      +'<div class="metrics">'+row(tr('Orbit period','Umlaufdauer'),minutes(w.p.period))
      +row(tr('Insertion to restart','Bis zur Zündung ab Eintritt'),minutes(w.p.ignite-w.p.insert))+'</div>'
      +(w.prediction?note((Math.floor(w.turns)===w.prediction?tr('Correct. ','Richtig. '):tr('Check the ratio. ','Prüfe das Verhältnis. '))+
        tr('We expect ','Wir erwarten ')+num(w.turns,2)+tr(' turns. Watch the counter or jump to restart.',' Umläufe. Beobachte den Zähler oder springe zur Zündung.')):
        actions(btn('one',tr('One turn','Ein Umlauf')),btn('two',tr('Two turns','Zwei Umläufe'))));
  }
  function restartPanel() {
    return title(tr('02 / Navigator','02 / Navigation'),tr('Leaving Earth orbit','Abflug zum Mond'),
      tr('The upper stage accelerates us along the departure path. Switch to Chart to follow our flight towards the moving Moon.',
      'Die Oberstufe beschleunigt uns auf der Abflugbahn. Auf der Karte kannst du den Flug zum bewegten Mond verfolgen.'))
      +'<div class="metrics">'+row(tr('Turns at restart','Umläufe bis Zündung'),num(w.turns,2))
      +row(tr('Midcourse decision','Kursentscheidung'),clock(w.mid))+'</div>';
  }
  function correctionPanel() {
    const dv=Coast.norm(Coast.fits[w.id].correction)*1000;
    return title(tr('03 / Commander','03 / Kommando'),tr('Correct the course?','Kurs korrigieren?'),
      tr('Predict how far apart the two paths will end. The fitted burn aims for the planned braking point. Skipping it is a simulation.',
      'Wie weit liegen die Bahnen am Ende auseinander? Die angepasste Zündung zielt auf den geplanten Bremspunkt. Das Auslassen ist simuliert.'))
      +'<div class="metrics">'+row(tr('Fitted Δv','Angepasstes Δv'),num(dv,2)+' m/s')
      +row(tr('Coast after burn','Flug nach Zündung'),clock(w.end-w.mid))+'</div>'
      +(w.route===null?actions(btn('apply',tr('Apply correction','Korrigieren'),true),btn('skip',tr('Skip','Auslassen'))):
        note(course(w.route)+' · '+tr('Only the corrected path changes velocity here. Both positions still coincide. Check again in the final hour.',
        'Nur die korrigierte Bahn ändert hier die Geschwindigkeit. Beide Orte stimmen noch überein. Vergleiche in der letzten Stunde erneut.')));
  }
  function sightPanel() {
    const a=w.reading, valid=w.lastValid, call=w.stage==='contact';
    let html=call ? title(tr('05 / Radio','05 / Funk'),tr('One last call','Letzter Funkspruch'),
      tr('Look back towards Earth. Can a direct signal still get through? Try sending the latest valid reading.',
        'Schau zurück zur Erde. Ist ein direktes Signal noch möglich? Sende den letzten gültigen Messwert.')):
      title(tr('04 / Observer','04 / Beobachtung'),tr('Measure the Moon','Den Mond messen'),
      tr('Send a range interval at most 200 km wide. Waiting improves precision until the disc outgrows the 60° field.',
        'Sende einen Entfernungsbereich von höchstens 200 km Breite. Warten verbessert die Genauigkeit, bis der Mond das 60°-Feld sprengt.'));
    if(a) {
      html+='<div class="metrics">'+row(tr('Sighting','Messung'),clock(a.time)+' · '+(a.angle===null?clipped():a.angle+'°'));
      if(a.angle!==null) html+=row(tr('Centre range','Zum Zentrum'),range(a))+row(tr('Width','Breite'),km(a.width));
      html+='</div>';
      if(a.angle===null)html+=note(tr('Both edges must fit. No new range.','Beide Ränder müssen ins Bild passen. Kein neuer Messwert.'),'warn');
    }
    const lastReport=w.log.findLast(item=>item.type==='report');
    if(!flying && lastReport && lastReport.time===w.time)html+=note(status(lastReport.status)+' · '+clock(lastReport.reading.time),lastReport.status==='sent'?'success':'warn');
    if(valid && (valid.time!==w.time||a!==valid))html+= '<p>'+tr('Stored reading','Gespeicherte Messung')+' · '+clock(valid.time)+' · '+range(valid)+'</p>';
    const controls=[];
    if(flying)return html+note(tr('Pause to take a reading or transmit.','Für Messung oder Funkspruch pausieren.'));
    if(a?.time!==w.time)controls.push(btn('measure',tr('Take sighting','Messen'),!call));
    if(w.canSend)controls.push(btn('send',valid.ready?tr('Send report','Bericht senden'):tr('Send provisional','Vorläufig senden'),valid.ready));
    if(controls.length)html+=actions(...controls);
    if(!valid&&call)html+=note(tr('No valid reading stored. Check the crew log.','Keine gültige Messung gespeichert. Prüfe das Bordbuch.'));
    return html;
  }
  function finishPanel() {
    const first=w.firstReport,offset=Navigation07.targetError(w.id,route());
    const diff=Coast.norm(Coast.sub(Coast.state(w.id,w.end,true).r,Coast.state(w.id,w.end,false).r));
    const linear=Coast.norm(Coast.fits[w.id].correction)*(w.end-w.mid);
    const result=first?tr('Report sent','Bericht gesendet'):tr('No qualifying report','Kein passender Bericht');
    let body=review ? title(tr('06 / Replay','06 / Vergleich'),course(review.route),
      tr('Same time and pointing. Compare Earth’s visibility, then switch to the chart.',
         'Gleiche Zeit und Blickrichtung. Vergleiche die Sicht zur Erde und wechsle dann zur Karte.')) :
      title(tr('06 / Debrief','06 / Auswertung'),result,
      first?tr('The first interval within 200 km left the ship at ','Das erste Intervall bis 200 km Breite ging um ')+clock(first.time)+tr('. Receipt unknown.',' ab. Empfang unbekannt.'):
      tr('Send an interval no wider than 200 km while Earth is clear. Use the log to check the timing.','Sende bei freier Erde ein höchstens 200 km breites Intervall. Prüfe den Zeitpunkt im Bordbuch.'));
    body+='<div class="metrics">'+row(tr('Correction','Korrektur'),course(route()))
      +row(tr('Offset at braking','Zielabstand vor Bremsung'),km(offset))+
      row(tr('Paths apart at braking','Abstand der Bahnen'),km(diff))+'</div>';
    if(!review) body+='<p>'+tr('With equal accelerations the paths would end ','Bei gleicher Beschleunigung lägen die Bahnen am Ende ')+
      km(linear)+tr(' apart. Gravity differs along them. The 3D offset is measured against a fitted target before capture.',
      ' auseinander. Die Schwerkraft unterscheidet sich unterwegs. Der räumliche Zielabstand bezieht sich auf den vorgegebenen Bremspunkt.')+'</p>';
    if(review) body+=note('T−'+review.before+' min · '+tr('Earth','Erde')+' · '+earthState(obs()))
      +actions(btn('swap',review.route?tr('Show skipped','Ohne Korrektur'):tr('Show corrected','Mit Korrektur'),true),
        btn('epoch',tr('Change time','Zeit wechseln')),btn('leave',tr('Exit comparison','Vergleich beenden')));
    else body+=actions(btn('compare',tr('Compare views','Ansichten vergleichen')),btn('retry',tr('Retry from burn','Ab Manöver neu'),true));
    return body;
  }

  function telemetry() {
    const o=obs(),t=epoch(),data=Timeline.observe(w.id,t,route()!==false);
    $('clock').textContent=clock(t);
    const earthRelative=t<w.end-3600;
    let info=earthRelative ? row(tr('Height above Earth','Höhe über Erde'),km(data.earthAlt)) : '';
    if (t<=w.p.ignite) info+=row(tr('Orbits elapsed','Umläufe bisher'),num((t-w.p.insert)/w.p.period,2));
    else if(earthRelative)info+=row(tr('Earth-relative speed','Tempo zur Erde'),num(data.earthSpeed,2)+' km/s');
    else {
      info+=row(tr('Until braking','Bis zum Bremsen'),clock(w.end-t))
        +row(tr('Earth in view','Erde im Blick'),earthState(o)+' · '+num(o.gap,1)+'°');
    }
    $('telemetry').innerHTML=info;
    const visibility=o.moonView==='hidden'?tr('Hidden','Verdeckt'):
      o.moonView==='partial'?tr('Partly hidden','Teilweise verdeckt'):
      o.moon.radius>30?clipped():tr('Fits 60°','Passt in 60°');
    const size=review||w.reading?.time===t ? num(o.moon.radius*2,1)+'° · ' : '';
    $('fallback').innerHTML='<div class="eyebrow">'+tr('Instrument text','Instrumententext')+'</div>'
      +row(tr('Earth to Moon angle','Winkel Erde–Mond'),num(o.separation,1)+'°')
      +row(tr('Moon','Mond'),size+visibility)
      +row(tr('Earth','Erde'),earthState(o));
  }
  function controls() {
    const locked=w.next===null;
    $('transport').hidden=w.stage==='finish'||locked;
    $('rate').textContent=real?'1×':'Auto';
    put('rate',real?tr('Use accelerated flight','Zeitraffer verwenden'):tr('Use real time','Echtzeit verwenden'));
    $('pace').textContent=review?tr('Replay','Vergleich'):flying?(real?'1×':tr('Auto','Auto')):tr('Paused','Pause');
    $('deck').classList.toggle('running',flying);
    $('play').innerHTML=icon(flying?'pause':'play');
    put('play',flying?tr('Pause','Pause'):tr('Play to next stop','Zum nächsten Halt fliegen'));
    const target=w.next;
    const dest=target===w.p.ignite?tr('Go to restart','Zur Zündung'):
      target===w.mid?tr('Go to correction','Zur Korrektur'):
      target===w.end?tr('Debrief','Zur Auswertung'):
      tr('Go to T−','Zu T−')+Math.round((w.end-target)/60)+' min';
    if(!locked)put('next',dest);
    $('count').textContent=w.log.length;
  }
  function panel(focus=false) {
    const stage=w.stage;
    const html={orbit:orbitPanel,restart:restartPanel,correction:correctionPanel,
      sight:sightPanel,contact:sightPanel,finish:finishPanel}[stage]();
    if($('assignment').innerHTML!==html)$('assignment').innerHTML=html;
    const i=stages.indexOf(stage);
    $('track').innerHTML=labels().map((l,k)=>'<li '+(k===i?'aria-current="step" ':'')+'class="'+(k===i?'active':k<i?'done':'')+'">'+l+'</li>').join('');
    controls();telemetry();showView();
    if(focus) {
      // Keep the new instructions visible above the fold after a phone tap.
      if(window.innerWidth<=860 && window.scrollY>60)
        window.scrollTo(0,document.querySelector('header').offsetHeight);
      const next=$('assignment').querySelector('button')||$('next');
      next?.focus({preventScroll:!document.body.matches(':has(:focus-visible)')});
    }
  }
  function stop() {
    cancelAnimationFrame(frame);flying=false;
  }
  function arrive() {
    stop();
    if(w.time===w.mid && mode==='limb' && !manual)point('earth');
    if(w.time===w.end-3600)point('moon');
    if(w.time===w.end-900)point('earth');
    panel(true);
  }
  function advance() {
    if(!w.next)return;
    w.advance(Infinity);measuring=false;arrive();
  }
  function tick(now) {
    if(!flying)return;
    const next=w.next;
    const dt=(now-last)/1000;
    last=now;
    w.tick(dt,real);
    if(w.time===next){arrive();return;}
    if(mode==='limb'&&!manual&&obs().earth.radius<5){point('earth');showView();}
    telemetry();paint(true);
    frame=requestAnimationFrame(tick);
  }
  function begin(id) {
    stop();w=new Watch07(id);review=null;chart=false;real=false;
    point('limb');labelsUI();panel();
  }
  $('play').onclick=()=>{
    if(!w.next)return;
    if(flying){stop();panel();return;}
    measuring=false;flying=true;panel();last=performance.now();
    frame=requestAnimationFrame(tick);
  };
  $('next').onclick=advance;
  $('rate').onclick=()=>{real=!real;controls();};
  function interrupt() {
    if(flying){stop();panel();}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt();});
  addEventListener('blur',interrupt);
  $('assignment').onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    stop();
    switch(button.id) {
      case 'one':case 'two': w.predict(button.id==='one'?1:2);break;
      case 'apply':case 'skip': w.choose(button.id==='apply');break;
      case 'measure': point('moon');measuring=true;w.measure();break;
      case 'send': w.send();break;
      case 'retry': w=w.replay();review=null;point('moon');break;
      case 'compare': chart=false;review={route:w.route,before:15};point('earth');break;
      case 'swap': review.route=!review.route;break;
      case 'epoch': review.before=times[(times.indexOf(review.before)+1)%times.length];
        point(review.before===45||review.before===0?'moon':'earth');break;
      case 'leave': review=null;point('moon');break;
    }
    panel(true);
  };
  function entry(a) {
    if(a.type==='turns')return tr('Predicted full turns','Geschätzte ganze Umläufe')+' · '+a.n;
    if(a.type==='burn')return tr('Correction','Korrektur')+' · '+course(a.corrected);
    if(a.type==='report')return status(a.status)+' · '+tr('reading at ','Messung um ')+clock(a.reading.time);
    if(a.angle===null)return clipped();
    const d=Navigation07.observe(w.id,a.time,w.route).moon.distance;
    return a.angle+'° · '+range(a)+' · '+tr('width ','Breite ')+km(a.width)
      +tr(' · model ',' · Modell ')+km(d);
  }
  function open(page) {
    interrupt();
    let heading='',html='';
    if(page==='log') {
      heading=tr('Crew log','Bordbuch');
      html=w.log.map(a=>row(entry(a),clock(a.time))).join('') || '<p>'+tr('Your watch starts in Earth orbit. Make a prediction to start the log.','Deine Wache beginnt im Erdorbit. Gib eine Schätzung für den ersten Eintrag ab.')+'</p>';
      html+=note(tr('Range is measured to the lunar centre. The model value is for checking your estimate.','Die Entfernung gilt bis zum Mondzentrum. Der Modellwert dient zur Prüfung deiner Schätzung.'));
    } else if(page==='reset'||page==='mission') {
      heading=page==='reset'?tr('Restart this flight?','Flug neu starten?'):tr('Choose a flight','Flug wählen');
      html='<p>'+tr('Starting a flight clears this watch and its log.','Ein neuer Flug löscht die Wache und das Bordbuch.')+'</p>'+
        (page==='reset'?actions(btn('restart',tr('Restart','Neu starten'),true),btn('cancel',tr('Cancel','Abbrechen'))):
        actions(btn('a11','Apollo 11 · 1969'),btn('a17','Apollo 17 · 1972')));
      html+='<h3>'+tr('Other trials on GitHub Pages','Weitere Versuche auf GitHub Pages')+'</h3>';
      for(const [i,n] of ['first','second','third','fourth','fifth','sixth'].entries())
        html+='<a rel="noopener" target="_blank" href="https://uwarring82.github.io/moon-commons/'+n+'-signal/">Trial 0'+(i+1)+'</a>';
    } else {
      heading=tr('Last call','Letzter Ruf');
      html=de?`<p>Du bist Teil der Besatzung. Bestimme in der letzten Stunde vor dem Bremsen die Entfernung zum Mondzentrum und sende einen Bericht, bevor die Erde verschwindet.</p>
        <h3>Eine Wache zu zweit</h3><p>Eine Person beobachtet, die andere liest die Karte und prüft das Bordbuch. Alle Aufgaben gehen auch allein. Wische im Fenster, um dich umzusehen. Unter Blick kannst du Pfeiltasten oder den rechten Stick benutzen. Zurück oder Esc beendet den Blickmodus.</p>
        <p>Die Uhr stoppt an jeder Entscheidung. Auto beschleunigt den Flug, 1× läuft in Echtzeit. Der Pfeil springt zum nächsten Halt. T− ist die Zeit bis zur geplanten Bremszündung. Das Apollo-Menü startet einen neuen Flug.</p>
        <h3>Die Messung</h3><p>Die Optik zentriert die geometrische Mondscheibe samt unbeleuchtetem Rand im 60°-Kreis. Die Schatten sind zur besseren Sicht aufgehellt. Der Winkel ist auf 1° gerundet. Aus beiden Grenzen ergibt sich der Entfernungsbereich. Das Ziel von 200 km Breite ist eine Spielregel. Bei einer Teilverdeckung bleibt der Bericht an Bord.</p>
        <p>Der Winkel neben „Erde im Blick“ misst den Abstand des Erdzentrums vom Mondrand. Ein negativer Wert liegt innerhalb der Scheibe. Freie Sicht allein bestätigt keinen Empfang.</p>`:
        `<p>You are on watch. In the last hour before lunar braking, measure the distance to the Moon’s centre and send your report before Earth disappears.</p>
        <h3>Share the watch</h3><p>One observer looks out while a navigator checks the chart and log. You can play both roles alone. Drag the window to look around. Choose Look to use arrow keys or a controller’s right stick. Back or Escape ends look mode.</p>
        <p>The clock stops at each decision. Auto accelerates the flight, 1× uses real time. Use the arrow to jump to the next stop. T− counts down to planned lunar braking. The Apollo menu starts a fresh flight.</p>
        <h3>Taking a sighting</h3><p>The scope centres the geometric lunar disc in a 60° circle, including the unlit limb. Shading in the window is enhanced for visibility. The angle rounds to the nearest degree. Both rounding limits give a range interval. The 200 km width goal is a game rule. With only partial visibility, the report stays aboard.</p>
        <p>The angle beside “Earth in view” is the gap from Earth’s centre to the lunar edge. Negative means inside the disc. A clear path alone cannot confirm receipt.</p>`;
      html+='<h3>A-06.1 · '+tr('Simulated view','Simulierte Ansicht')+'</h3><p>'+tr(
        'The observer follows reconstructed positions. Pointing, colours, relief, stars, weather and instruments are illustrative. The fitted path ends at the planned point by construction. The alternative is sensitive to rounding. Neither predicts a landing or an impact.',
        'Die Positionen sind rekonstruiert. Blickrichtung, Farben, Relief, Sterne, Wetter und Instrumente sind illustrativ. Der Zielpunkt ist vorgegeben. Die Alternative ist rundungsempfindlich. Keine Bahn sagt eine Landung oder einen Einschlag voraus.')+'</p>'+
        '<a href="https://github.com/uwarring82/moon-commons/blob/820364ac78acf422a82c7601847d117e61346bb4/sixth-signal/README.md" target="_blank" rel="noopener">'+tr('Flight evidence','Flugdaten')+'</a>'+
        '<a href="https://github.com/uwarring82/moon-commons/blob/ad1fbd5fbf3dc6a9aa888a4e000d03a3af8dee63/docs/crew-in-flight.md" target="_blank" rel="noopener">'+tr('Worked example','Rechenbeispiel')+'</a>'+
        actions(btn('restartAsk',tr('Restart flight','Flug neu starten')));
    }
    $('dialogTitle').textContent=heading;$('details').innerHTML=html;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;$('close').focus();
  }
  for(const id of ['help','log','about','reset','mission']) $(id).onclick=()=>open(id);
  $('close').onclick=()=>dialog.close();
  $('details').onclick=e=>{
    const id=e.target.closest('button')?.id;
    if(!id)return;
    if(id==='restartAsk'){open('reset');return;}
    dialog.close();
    if(id!=='cancel')begin(id==='restart'?w.id:id==='a11'?11:17);
  };
  $('language').onclick=()=>{de=!de;labelsUI();panel();};
  $('fallback').hidden=false;
  if(!ctx){canvas.hidden=true;$('view').classList.add('textOnly');}
  else $('fallback').className='sr';
  begin(11);
  new ResizeObserver(()=>paint()).observe(canvas);
})();
