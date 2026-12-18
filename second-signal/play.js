(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const buttons = [...document.querySelectorAll('[data-west]')];
  const stops = {180:'A',210:'B',236:'C'};
  const singleKeys = {'1':'stopA','2':'stopB','3':'stopC',m:'mast',p:'send',r:'inspect'};
  let shortcuts = true;
  const modal = $('manual');
  const padHints = document.querySelectorAll('.padHint');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = $('scene').getContext('2d') ? practiceScene($('scene')) : null;
  if (!scene) {
    document.body.classList.add('textOnly');
    $('groundInfo').classList.remove('sr');
  }
  let german = navigator.language.toLowerCase().startsWith('de');
  const tr = key => Phrases[key][+german];
  const num = (x, digits=1) => x.toFixed(digits).replace('.', german ? ',' : '.');
  const depth = x => (x && Math.abs(x)<.005 ? '<'+num(.01,2) : num(Math.abs(x),2)) + ' m';
  const signed = x => x && Math.abs(x)<.005 ? depth(x)
    : (x>0 ? '+' : x<0 ? '−' : '') + depth(x);
  const gripLabel = () => tr(grip === 'reduced' ? 'grip' : 'standard');
  const color = x => x > 0 ? '#82f3cb' : '#ff987c';
  let rover, fitted, raised, wheel, pulse, target, phase, results, grip;
  let keys = 0, pointer = 0, tapped = 0, pointerId, pad = 0, padReady = false, previous = [];
  let active = true, lastTime, opener, audio, bump = false, lastLink;
  const stop = () => stops[rover.west];

  function goal() {
    if (!fitted) return 'start';
    if (phase===1 && !stop() && !target && !rover.speed && Math.abs(210-rover.west)<2) return 'exact';
    if (phase === 1) {
      if (stop() !== 'B') return 'toB';
      if (results.B[+raised] != null) return 'change';
      return results.B[+!raised] != null ? 'again' : 'atB';
    }
    if (phase === 2) return stop() === 'C' ? 'atC' : 'toC';
    if (phase === 3) return raised ? 'recover' : 'retryTall';
    return 'finish';
  }

  function render() {
    const {west,speed} = rover;
    const ray = Course.path(west,raised), clear = ray.margin > 0;
    const tint = fitted ? color(ray.margin) : '#ffc265';
    $('phase').dataset.step = phase;
    $('phase').textContent = tr(['','one','two','three'][phase] || 'done');
    document.querySelectorAll('.stages i').forEach((el,i) => el.classList.toggle('lit',phase==='done'||i<phase));
    $('goal').textContent = tr(goal());
    $('position').textContent = num(west)+' m W';
    $('groundInfo').textContent = tr('terrain')+' '+num(Course.ground(west))+' m.';
    $('speed').textContent = num(Math.abs(speed))+' m/s';
    $('height').textContent = fitted ? num(raised ? 3.5 : 1.5)+' m' : '—';
    $('link').textContent = tr(!fitted ? 'none' : clear ? 'clear' : 'blocked');
    $('link').style.color = $('margin').style.color = tint;
    $('margin').textContent = fitted ? signed(ray.margin) : '—';
    $('mast').querySelector('span').textContent = tr(!fitted ? 'fit' : raised ? 'lower' : 'raise');
    $('send').disabled = !fitted;
    $('cursor').style.left = (236-west)/56*100+'%';
    for (const b of buttons) {
      b.setAttribute('aria-current',String(+b.dataset.west === west));
      b.classList.toggle('target',+b.dataset.west === target);
    }
    $('west').classList.toggle('held',speed>0);
    $('east').classList.toggle('held',speed<0);
    $('scale').textContent = num(Math.hypot(west+84,12),0)+' m'+(scene ? ' · '+tr('scale') : '');
    const contact = clear ? '' : tr('firstHit')+' '+num(west-ray.hitWest)+' m '+tr('eastOf')+' ';
    const point = west === ray.minimumWest ? tr('atRover') : num(west-ray.minimumWest)+' '+tr('offset');
    let note = contact;
    if (stop()==='C' && !raised) note += tr('suspect')+' ';
    note += tr(clear ? 'above' : 'deepest')+' '+depth(ray.margin)+' ('+point+').';
    if (Math.abs(ray.margin)<1) note += ' '+tr('uncertain');
    $('explanation').textContent = fitted ? note : tr('before');
    scene?.draw({west,fitted,raised,extension:+raised,wheel,pulse,color:tint,profile:false});
    drawSection($('section'),west,ray,fitted,pulse);
    if (fitted && lastLink !== clear && speed) speak();
    lastLink = clear;
  }

  function speak() {
    $('live').textContent = [$('notice').textContent,stop(),$('position').textContent,$('groundInfo').textContent,
      tr('mast'),$('height').textContent,$('link').textContent,$('explanation').textContent,
      $('goal').textContent].filter(Boolean).join(' ');
  }
  function notice(text) {
    $('notice').textContent = text;
    speak();
  }
  function parked() {
    notice([tr('parked'), stop(), gripLabel()].filter(Boolean).join(' · '));
  }
  function release() {
    keys = pointer = tapped = pad = 0;
    pointerId = target = null;
    padReady = false;
  }
  function park() {
    release();
    rover.speed = 0;
    pulse = -1;
  }
  function reset() {
    rover = {west:180, speed:0};
    park();
    fitted = raised = bump = false;
    wheel = 0;
    phase = 1;
    results = {A:[null,null],B:[null,null],C:[null,null]};
    grip = 'standard';
    $('grip').setAttribute('aria-pressed','false');
    $('audio').setAttribute('aria-pressed','false');
    render();
    notice(tr('hint'));
  }

  function tone(hz,delay=0) {
    if (!audio || $('audio').getAttribute('aria-pressed') !== 'true') return;
    const t = audio.currentTime + delay;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.frequency.value = hz;
    osc.connect(gain); gain.connect(audio.destination);
    gain.gain.setValueAtTime(.05,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.22);
    osc.start(t); osc.stop(t+.23);
  }
  $('audio').onclick = () => {
    if (!window.AudioContext) return notice(tr('noAudio'));
    audio ??= new AudioContext();
    audio.resume();
    const on = $('audio').getAttribute('aria-pressed') !== 'true';
    $('audio').setAttribute('aria-pressed',String(on));
    if (on) tone(680);
    notice(tr('sound')+' '+tr(on ? 'on' : 'off'));
  };

  function mast() {
    if (fitted) raised = !raised;
    fitted = true;
    pulse = -1;
    tone(raised ? 840 : 480);
    render();
    notice(tr('mast')+' '+$('height').textContent+' · '+$('link').textContent);
  }
  function testPulse() {
    if (!fitted) return;
    park();
    const ray = Course.path(rover.west,raised);
    const clear = ray.margin > 0;
    const here = stop();
    if (here) results[here][+raised] = ray.margin;
    // A matched pair at the same stop, followed by two tests at the same height.
    if (phase === 1 && here==='B' && results.B[0] !== null && results.B[0] <= 0 && results.B[1] > 0) phase = 2;
    else if (phase === 2 && here==='C' && raised && !clear) phase = 3;
    else if (phase === 3 && raised && clear) phase = 'done';
    if (!reduce.matches) pulse = 0;
    tone(790); tone(clear ? 1140 : 210, .26);
    render();
    const extra = phase===1 && here==='B' ? ' '+tr('tryAgain') : '';
    notice(tr('sim')+' · '+tr(clear ? 'reply' : 'fail')+extra);
  }
  function navigate(west) {
    park();
    if (rover.west === west) { render(); parked(); return; }
    target = west;
    render();
    notice(tr('driving')+' '+stops[west]+' · '+gripLabel());
  }
  $('mast').onclick = mast;
  $('send').onclick = testPulse;
  $('reset').onclick = reset;
  for (const b of buttons) b.onclick = () => navigate(+b.dataset.west);

  function comparison() {
    const ray = Course.path(210,true,bump);
    $('bump').setAttribute('aria-pressed',String(bump));
    $('counter').textContent = [tr(bump ? 'altered' : 'base'),signed(ray.margin),
      tr(ray.margin>0 ? 'clear' : 'blocked')].join(' · ');
    drawSection($('comparison'),210,ray,true);
  }
  function log() {
    $('low').textContent = num(1.5)+' m';
    $('high').textContent = num(3.5)+' m';
    $('results').replaceChildren();
    for (const [stopName,values] of Object.entries(results)) {
      const row = $('results').insertRow();
      const head = document.createElement('th');
      head.scope = 'row'; head.textContent = stopName; row.append(head);
      for (const value of values) {
        const cell = row.insertCell();
        const label = document.createElement('span');
        label.textContent = tr(value == null ? 'untested' : value > 0 ? 'clear' : 'blocked');
        cell.append(label);
        if (value != null) {
          cell.append(' '+signed(value));
          cell.style.color = color(value);
        }
      }
    }
    bump = false;
    comparison();
  }
  function show(id,section,title) {
    opener = $(id);
    park(); render(); parked();
    for (const name of ['instructions','evidence','archive']) $(name).hidden = name !== section;
    $('manualTitle').textContent = tr(title);
    modal.showModal();
    if (section==='evidence') log();
    modal.scrollTop = 0;
    $('close').focus();
  }
  function renderShortcuts() {
    $('shortcuts').setAttribute('aria-pressed',String(shortcuts));
    for (const [key,id] of Object.entries(singleKeys)) {
      if (shortcuts) $(id).setAttribute('aria-keyshortcuts',key.toUpperCase());
      else $(id).removeAttribute('aria-keyshortcuts');
    }
  }
  $('shortcuts').onclick = () => {
    shortcuts = !shortcuts;
    renderShortcuts();
  };
  renderShortcuts();
  $('grip').onclick = () => {
    grip = grip==='standard' ? 'reduced' : 'standard';
    $('grip').setAttribute('aria-pressed',String(grip==='reduced'));
  };
  $('inspect').onclick = () => show('inspect','evidence','log');
  $('bump').onclick = () => { bump = !bump; comparison(); };
  $('notes').onclick = () => show('notes','instructions','help');
  $('versions').onclick = () => show('versions','archive','versions');
  $('close').onclick = $('resume').onclick = () => modal.close();
  modal.onclose = () => { opener.focus(); parked(); };

  function translate() {
    document.documentElement.lang = german ? 'de' : 'en';
    document.title = tr('title')+' · Moon Commons';
    $('language').textContent = german ? 'EN' : 'DE';
    $('language').lang = german ? 'en' : 'de';
    $('language').setAttribute('aria-label',german ? 'English' : 'Deutsch');
    for (const node of document.querySelectorAll('[data-t]')) node.textContent = tr(node.dataset.t);
    for (const node of document.querySelectorAll('[data-label]')) {
      node.setAttribute('aria-label',tr(node.dataset.label));
      node.title = tr(node.dataset.label);
    }
    $('versions').setAttribute('aria-label',tr('versions')+' · '+tr('trial')+' 02');
    for (const b of buttons) {
      const w = b.dataset.west;
      b.setAttribute('aria-label',stops[w]+' · '+b.querySelector('span').textContent+' · '+w+' m West');
    }
  }
  $('language').onclick = () => {
    german = !german;
    park(); translate(); render(); parked();
  };

  function manualDrive() {
    target = null;
    pulse = -1;
    notice(gripLabel());
  }
  for (const [id,sign] of [['west',1],['east',-1]]) {
    const b = $(id);
    b.onpointerdown = e => {
      if (e.button!==0 || !e.isPrimary) return;
      b.setPointerCapture(e.pointerId);
      pointerId = e.pointerId;
      pointer = sign;
      tapped = .35;
      manualDrive();
    };
    b.onpointerup = e => {
      if (e.pointerId === pointerId) {
        pointerId = null;
        if (!tapped) pointer = 0;
      }
    };
    b.onpointercancel = b.onlostpointercapture = e => {
      if (e.pointerId === pointerId) { pointerId = null; pointer = tapped = 0; }
    };
    b.onclick = e => {
      if (e.detail === 0) { pointer = sign; tapped = .6; manualDrive(); }
    };
  }
  document.addEventListener('keydown', e => {
    if (modal.open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (['ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault();
    if (e.repeat) return;
    const key = e.key.toLowerCase();
    if (!shortcuts && Object.hasOwn(singleKeys,key)) return;
    switch (key) {
      case 'arrowleft': case 'arrowright':
        keys = e.key==='ArrowLeft' ? 1 : -1;
        manualDrive(); break;
      case 'm': mast(); break;
      case 'p': testPulse(); break;
      case '1': case '2': case '3': navigate([180,210,236][+e.key-1]); break;
      case 'r': $('inspect').click(); break;
      case 'escape': interrupt(); break;
    }
  });
  document.addEventListener('keyup', e => {
    if ((e.key==='ArrowLeft' && keys===1) || (e.key==='ArrowRight' && keys===-1)) keys = 0;
  });
  function interrupt() {
    park(); render(); parked();
  }
  addEventListener('blur', () => { active = false; interrupt(); });
  addEventListener('focus', () => { active = true; lastTime = undefined; });
  document.addEventListener('visibilitychange', () => {
    active = !document.hidden && document.hasFocus();
    interrupt();
  });
  addEventListener('gamepaddisconnected',interrupt);
  let padInDialog = false, padIndex, padId;
  function readPad(dt) {
    let device;
    try { device = Array.from(navigator.getGamepads?.() || []).find(p => p?.mapping === 'standard'); }
    catch { /* Treat unavailable access as a disconnected controller. */ }
    if (padIndex !== device?.index || padId !== device?.id) {
      padIndex = device?.index;
      padId = device?.id;
      pad = 0;
      padReady = false;
      for (const hint of padHints) hint.hidden = !device;
    }
    if (!device) { pad = 0; padReady = false; return; }
    // The dialog close event runs asynchronously. Check the mode before
    // using a shared button, including after Escape or a pointer close.
    if (padInDialog !== modal.open) {
      padInDialog = modal.open;
      padReady = false;
    }
    const axis = device.axes[0] || 0;
    const scroll = Math.abs(device.axes[3]) > .35 ? device.axes[3] : 0;
    const pressed = device.buttons.map(b => b.pressed);
    const edge = i => pressed[i] && !previous[i];
    if (!padReady) {
      padReady = Math.abs(axis)<=.35 && !scroll && ![0,1,2,12,13,14,15].some(i => pressed[i]);
    } else if (modal.open) {
      if (edge(1) || edge(2)) modal.close();
      else if (edge(0)) {
        $('bump').click();
        $('counter').scrollIntoView({block:'end'});
      } else if (pressed[13] || pressed[12] || scroll) {
        const direction = (Number(pressed[13]) - Number(pressed[12])) || scroll;
        modal.scrollTop += direction * 360 * dt;
      }
    } else if (edge(2)) {
      $('inspect').click();
    } else {
      if (scroll) window.scrollBy(0, scroll * 360 * dt);
      const input = Math.abs(axis)>.35 ? -Math.sign(axis) : 0;
      if (input && input!==pad) manualDrive();
      pad = input;
      if (edge(0)) mast();
      if (edge(1)) testPulse();
      else if (edge(14)) navigate(236);
      else if (edge(13)) navigate(210);
      else if (edge(15)) navigate(180);
    }
    previous = pressed;
  }

  function frame(t) {
    let dt = Math.max(0,Math.min(.1,(t-(lastTime ?? t))/1000));
    lastTime = t;
    const running = active && !document.hidden;
    if (running && (!modal.open || !$('evidence').hidden)) readPad(dt);
    if (running && !modal.open) {
      let changed = false, arrived = false;
      while (dt > 0) {
        const part = Math.min(dt,1/60);
        dt -= part;
        if (pulse >= 0) {
          pulse += part*1.35;
          if (pulse >= 1) pulse = -1;
          changed = true;
        }
        tapped = Math.max(0,tapped-part);
        if (!tapped && pointerId===null) pointer = 0;
        const input = keys || pointer || pad;
        if (target===null && !input && !rover.speed) continue;
        const before = rover;
        rover = target===null ? Drive.step(rover,input,part,grip) : Drive.guide(rover,target,part,grip);
        if (target!==null && target===rover.west && rover.speed===0) {
          target = null;
          arrived = true;
        }
        if (target===null && before.speed && !rover.speed) arrived = true;
        wheel += (before.west-rover.west)*Math.hypot(1,Drive.grade(before.west))/.37;
        changed = true;
      }
      if (changed) render();
      if (arrived) parked();
    }
    requestAnimationFrame(frame);
  }
  function resize() {
    // A rotating or hidden browser can transiently report a 1 px viewport.
    if ($('scene').clientWidth < 16 || $('scene').clientHeight < 16) return;
    scene?.resize();
    render();
    if (modal.open && !$('evidence').hidden) comparison();
  }
  translate();
  reset();
  resize();
  new ResizeObserver(resize).observe($('scene'));
  requestAnimationFrame(frame);
})();
