(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const scene = practiceScene(byId('scene'));
  const stops = [...document.querySelectorAll('[data-west]')];
  const manual = byId('manual');
  const mast = byId('mast'), send = byId('send');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const sound = byId('audio');
  let rover, fitted, raised, extension, target, stage, pulse, wheel, lastStatus, lastTime;
  let pad = 0, held = 0, keys = 0, touchUntil = 0, previousButtons = [false,false];
  let dirty = true, audio, profile = false;
  let padReady = false, pointerHeld = false;
  let active = true;
  const profileButton = byId('profile');
  profileButton.onclick = () => {
    profile = !profile;
    profileButton.setAttribute('aria-pressed',String(profile));
    byId('scene').parentElement.classList.toggle('profile',profile);
    dirty = true;
    announce(profile ? 'Track profile. Vertical scale varies. The relay is beyond the right edge.' :
      'Close view. Hold West or East to drive.');
  };

  function tone(frequency, delay = 0) {
    if (!audio || sound.getAttribute('aria-pressed') !== 'true') return;
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    const t = audio.currentTime + delay;
    oscillator.frequency.value = frequency;
    oscillator.connect(gain); gain.connect(audio.destination);
    gain.gain.setValueAtTime(.052,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.22);
    oscillator.start(t); oscillator.stop(t+.23);
  }
  sound.onclick = () => {
    if (!window.AudioContext) return announce('Audio is unavailable in this browser.');
    audio ??= new AudioContext();
    audio.resume();
    const on = sound.getAttribute('aria-pressed') !== 'true';
    sound.setAttribute('aria-pressed',String(on));
    if(on) tone(680);
    announce(on ? 'Sound on.' : 'Sound off.');
  };

  function stopInputs() {
    target = null;
    padReady = pointerHeld = false;
    held = keys = pad = touchUntil = 0;
    rover.speed = 0;
    dirty = true;
  }
  function announce(message) {
    byId('notice').textContent=message;
    byId('live').textContent=message+' '+byId('goal').textContent;
  }
  function instructions() {
    if (!fitted) return 'Fit the mast to contact a relay beyond the ridge.';
    if (stage===0) return near(210) ? 'Get a reply here at B. Try a test pulse.' :
      'Drive to B and get a reply from midway down the wall.';
    if (stage===1) return near(236) ? 'Test the link here on the lower wall.' :
      'You reached the relay! Now test from C, lower down.';
    if (stage===2) return 'Can you get a reply again? Find a place with a clear path.';
    return 'Challenge complete. You used both height and position.';
  }
  function near(w) { return Math.abs(w-rover.west)<=2 }
  function reset() {
    rover={west:180,speed:0};
    profile = false;
    profileButton.setAttribute('aria-pressed','false');
    byId('scene').parentElement.classList.remove('profile');
    stopInputs();
    fitted = raised = false;
    stage = wheel = extension = 0;
    pulse = -1;
    lastStatus = '';
    render();
    announce('Choose a stop to drive there, or hold West or East.');
  }
  byId('resetRun').onclick = reset;

  function switchMast() {
    if(manual.open || extension!==Number(raised)) return;
    if(fitted) raised = !raised;
    else fitted = true;
    pulse=-1;
    if(reduce.matches) extension=Number(raised);
    dirty = true;
    tone(raised?830:480);
    render();
    if (extension===Number(raised)) describe();
    else announce(raised?'Raising the mast…':'Lowering the mast…');
  }
  function describe() {
    const status = fitted ? (raised?'3.5 m mast. ':'1.5 m mast. ')+byId('link').textContent+
      ' path, '+byId('margin').textContent+' clearance.' : 'Mast not fitted.';
    announce(byId('position').textContent+'. '+status);
  }
  function transmit() {
    if (manual.open || !fitted || extension!==Number(raised)) return;
    stopInputs();
    const clear=Course.path(rover.west,raised).margin>0;
    if (stage===0 && near(210) && clear && raised) stage=1;
    else if (stage===1 && near(236) && !clear) stage=2;
    else if (stage===2 && clear) stage=3;
    pulse = reduce.matches ? -1 : 0;
    tone(790);
    tone(clear ? 1140 : 210, .26);
    render();
    const hit = Course.path(rover.west,raised).hitWest;
    announce(clear ? 'Reply received. The simulated signal cleared the ridge.' :
      'No reply. Ridge blocks the path '+(rover.west-hit).toFixed(1)+' m east. Try the ridge profile.');
  }
  mast.onclick = switchMast;
  send.onclick = transmit;

  function navigate(west) {
    stopInputs();
    if (Math.abs(rover.west-west)<.01) return describe();
    target=west;
    pulse=-1;
    announce('Driving to '+west+' m west. Manual controls take over at any time.');
  }
  for(const button of stops) button.onclick=()=>navigate(+button.dataset.west);
  for(const [id,sign] of [['west',1],['east',-1]]) {
    const button=byId(id);
    button.onpointerdown = e => {
      if(e.button!==0) return;
      button.setPointerCapture(e.pointerId);
      pointerHeld=true; target=null; held=sign; touchUntil=performance.now()+360; pulse=-1;
    };
    button.onpointerup = () => {
      if(held===sign) {
        pointerHeld=false;
        if(performance.now()>=touchUntil) held=0;
      }
    };
    button.onpointercancel = () => { pointerHeld=false; held=0 };
    button.onclick = e => {
      // Keyboard, switch control and assistive technologies can issue clicks alone.
      if(e.detail===0) { pointerHeld=false; held=sign; touchUntil=performance.now()+630; target=null; }
    };
  }
  document.addEventListener('keydown', e => {
    if(manual.open || e.ctrlKey || e.metaKey || e.altKey) return;
    const driving = e.key==='ArrowLeft' || e.key==='ArrowRight';
    if (driving) e.preventDefault();
    // Require a fresh press after parking or selecting a guided stop.
    if (e.repeat) return;
    if (driving) {
      target=null; keys=e.key==='ArrowLeft'?1:-1; pulse=-1;
      return;
    }
    if(e.key.toLowerCase()==='r') profileButton.click();
    if(e.key.toLowerCase()==='m') switchMast();
    if(e.key.toLowerCase()==='p') transmit();
    if(['1','2','3'].includes(e.key)) navigate([180,210,236][+e.key-1]);
    if(e.key==='Escape') { stopInputs(); render(); describe(); }
  });
  document.addEventListener('keyup', e => {
    if ((e.key==='ArrowLeft' && keys===1)||(e.key==='ArrowRight' && keys===-1)) keys=0;
  });
  function interrupt() {
    stopInputs();
    render();
    describe();
  }
  addEventListener('blur',()=>{active=false; interrupt();});
  addEventListener('focus',()=>{active=true; lastTime=undefined;});
  document.addEventListener('visibilitychange',()=>{
    active=!document.hidden && document.hasFocus();
    interrupt();
  });
  addEventListener('gamepaddisconnected',interrupt);
  byId('notes').onclick=() => {
    stopInputs();
    render();
    manual.showModal(); manual.scrollTop=0; byId('close').focus();
  };
  byId('close').onclick=()=>manual.close();
  manual.onclose=()=>{ byId('notes').focus(); describe(); };
  function readPad() {
    let device;
    try { device = Array.from(navigator.getGamepads?.() || []).find(Boolean) } catch { return }
    if (!device) { pad=0; previousButtons=[false,false]; return; }
    const axis=device.axes[0] || 0;
    const pressed=[0,1].map(i=>!!device.buttons[i]?.pressed);
    if (!padReady) {
      padReady=Math.abs(axis)<=.35 && !pressed.some(Boolean);
      previousButtons=pressed;
      return;
    }
    pad = Math.abs(axis)>.35 ? -Math.sign(axis) : 0;
    if(pad) target=null;
    if(pressed[0] && !previousButtons[0]) switchMast();
    if(pressed[1] && !previousButtons[1]) transmit();
    previousButtons=pressed;
  }
  function render() {
    const {west,speed}=rover;
    const ray=Course.path(west,raised);
    const movingMast=extension!==Number(raised);
    const status=!fitted?'No mast':movingMast?'Moving':ray.margin>0?'Clear':'Blocked';
    const color=!fitted||movingMast?'#ffd27d':ray.margin>0?'#84f6cb':'#ff997f';
    byId('goal').textContent=instructions();
    byId('position').textContent=west.toFixed(1)+' m W';
    byId('speed').textContent=Math.abs(speed).toFixed(1)+' m/s';
    byId('link').textContent=status;
    byId('link').style.color=color;
    byId('margin').textContent=!fitted||movingMast?'—':
      (ray.margin>=0?'+':'−')+Math.abs(ray.margin).toFixed(2)+' m';
    byId('cursor').style.left=((236-west)/56*100)+'%';
    for (const b of stops) {
      b.setAttribute('aria-current',String(near(+b.dataset.west)));
      b.classList.toggle('target',target===+b.dataset.west);
    }
    byId('west').classList.toggle('held',speed>0);
    byId('east').classList.toggle('held',speed<0);
    mast.querySelector('span').textContent=!fitted?'Fit mast':raised?'Lower mast':'Raise mast';
    mast.setAttribute('aria-disabled',String(movingMast));
    send.disabled=movingMast||!fitted;
    scene.draw({west, fitted, raised, extension, wheel, pulse, color, profile});
    if (fitted && status!==lastStatus && !movingMast) describe();
    lastStatus=status;
    dirty=false;
  }
  function advance(dt) {
    if (extension!==Number(raised)) {
      extension=raised?Math.min(1,extension+dt*2):Math.max(0,extension-dt*2);
      dirty=true;
    }
    if(pulse>=0) { pulse+=dt*1.6; if(pulse>=1) pulse=-1; dirty=true; }
    let input=keys||held||pad;
    if(target!==null) {
      const remaining=target-rover.west;
      // The guide brakes early, then approaches the marker at low speed.
      const maxSpeed=Math.sqrt(2*.98*Math.abs(remaining));
      input=rover.speed*Math.sign(remaining)>maxSpeed ? 0 : Math.sign(remaining);
    }
    if(!input && !rover.speed && target===null) return;
    const before=rover;
    rover=Course.step(rover,input,dt);
    if(target!==null && (Math.abs(rover.west-target)<.003 ||
        (target-before.west)*(target-rover.west)<=0)) {
      rover={west:target,speed:0};
      target=null;
    }
    wheel+=(before.west-rover.west)/.37;
    dirty=true;
    if (rover.speed===0 && target===null && before.speed!==0) { render(); describe(); }
  }
  function frame(t) {
    let dt=Math.min(.1,(t-(lastTime??t))/1000);
    lastTime=t;
    if(active && !manual.open && !document.hidden) {
      readPad();
      if (held && t>=touchUntil && !pointerHeld) held=0;
      while(dt>0) {
        const part=Math.min(dt,1/60);
        advance(part); dt-=part;
      }
    }
    if(dirty) render();
    requestAnimationFrame(frame);
  }
  function resize() { scene.resize(); dirty=true; }
  resize(); reset();
  new ResizeObserver(resize).observe(byId('scene'));
  requestAnimationFrame(frame);
})();
