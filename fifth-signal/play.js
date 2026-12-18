(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const speeds = {real:1,hour:3600,rapid:14400};
  const actions = {ready:'launch',flying:'pause',paused:'resume',won:'again',empty:'again'};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stamp = () => Math.floor(performance.now());
  const clock = ms => [3600000,60000,1000].map((scale,i)=>
    String(Math.floor(ms/scale) % (i ? 60 : 100)).padStart(2,'0')).join(':');
  let language = /^de/i.test(navigator.language) ? 'de' : 'en';
  let t = Phrases[language];
  let state = Flight.start(), rate = speeds.rapid, feedback = '', checkpoint = '', savedTime;
  let last, frame, lastPaint;
  const energy = wh => wh.toLocaleString(language,{maximumFractionDigits:1}) + ' Wh';
  const set = (id, value) => {
    if ($(id).textContent !== value) $(id).textContent = value;
  };

  function translate() {
    t = Phrases[language];
    document.documentElement.lang = language;
    document.title = t.title + ' · Moon Commons';
    document.querySelectorAll('[data-t]').forEach(node => { node.textContent = t[node.dataset.t]; });
    set('language', language === 'en' ? 'DE' : 'EN');
    for (const id of ['reset','language','close','speed','versions']) {
      const key = {reset:'restart',speed:'playback'}[id] || id;
      $(id).setAttribute('aria-label', id==='versions' ? t.trial+' 05 · '+t.versions : t[key]);
    }
    set('cost', '−'+energy(1.5));
  }

  function log() {
    const rows = state.events.map(event => {
      const row = document.createElement('li');
      row.dataset.event = event.id;
      const time = document.createElement('time');
      time.dateTime = 'PT' + event.ms/1000 + 'S';
      time.textContent = clock(event.ms);
      const label = document.createElement('span');
      label.textContent = t.events[event.id];
      const wh = document.createElement('b');
      wh.textContent = energy(event.wh);
      row.append(time,label,wh);
      return row;
    });
    $('events').replaceChildren(...rows);
    set('count', String(rows.length).padStart(2,'0'));
    $('noEvents').hidden = !!rows.length;
    $('bookmark').hidden = checkpoint !== 'saved';
    if (checkpoint === 'saved') set('bookmark',t.open+' · '+clock(savedTime)+' ↗');
    set('restore', checkpoint ? t[checkpoint] : '');
  }

  function telemetry() {
    set('clock',clock(state.ms));
    set('power',energy(state.wh));
    if (state.phase==='choice') {
      set('nextStop',t.when);
      set('eta',t.reserve);
    } else if (state.deliveries) {
      set('nextStop', state.phase==='won'?t.received:t.required);
      set('eta', state.phase==='won'?clock(state.ms):energy(16));
    } else {
      const stop=Flight.track(state.route).at(-1)[0]*3600000;
      const start=state.route?48*3600000:0;
      const playMs=Math.ceil((stop-state.ms)/(rate*1000))*1000;
      set('nextStop',state.route?t.untilLanding:t.untilChoice);
      set('eta',clock(playMs));
      $('elapsed').style.width=(state.ms-start)/(stop-start)*100+'%';
    }
    $('cell').style.width = state.wh+'%';
    $('cell').style.background = state.wh<16 ? 'var(--red)' : state.wh<20 ? 'var(--gold)' : 'var(--mint)';
  }

  function paint() {
    Chart05.draw(state,t,feedback==='directFail');
    lastPaint = state.ms;
  }

  function render() {
    const {phase,route,deliveries} = state;
    const g = Flight.geometry(state);
    const contact = g.uplink && g.downlink;
    const stage = deliveries ? 3 : route || phase==='choice' ? 2 : 1;
    document.body.dataset.state = phase;
    document.body.dataset.contact = String(contact && phase==='landed');
    set('step',[t.step,stage,t.of,3].join(' '));
    document.querySelectorAll('.meter i').forEach((el,i) => el.classList.toggle('lit',i<stage));
    set('turn',phase==='flying' && route ? t.final : t[phase]);
    $('game').dataset.stage=stage;
    $('bar').hidden = !!deliveries || phase==='choice';
    set('chart',deliveries ? (feedback==='directFail'?t.straight:t.view) : stage===2?t.approach:t.transfer);
    set('chartNote', !deliveries?t.schematic:feedback==='directFail'?t.hidden:phase==='landed'?t.next:t.signals);
    set('cargo', deliveries ? t.delivered : phase==='ready' ? t.packed : t.outbound);
    const hints = {
      ready:'brief', flying:route==='fast'?'flyingFast':route?'flyingCoast':'flyingHelp',
      paused:'pauseHelp', choice:'compare', landed:!contact?'seek':state.wh<17.5?'last':'contact',
      won:'complete', empty:'depleted'
    };
    set('status',t[feedback || hints[phase]]);
    $('paths').hidden = !deliveries;
    for (const [id,clear] of [['up',g.uplink],['down',g.downlink]]) {
      set(id,clear?'✓ '+t.clear:'× '+t.blocked);
      $(id).classList.toggle('clear',clear);
    }
    $('rates').hidden = !!deliveries;
    for (const [id,speed] of Object.entries(speeds)) {
      $(id).setAttribute('aria-pressed',String(rate===speed));
      if (rate===speed) set('pace',t[id]);
    }
    $('action').hidden = !actions[phase];
    if (actions[phase]) set('action',t[actions[phase]]);
    $('jump').hidden = !['flying','paused'].includes(phase);
    $('routes').hidden = phase!=='choice';
    $('signals').hidden = phase!=='landed';
    telemetry();
    paint();
    log();
  }

  function focusPanel() {
    const target = state.phase==='choice'?'fast':state.phase==='landed'?'wait':'action';
    $(target).focus({preventScroll:true});
    const area = $('game').getBoundingClientRect();
    if (area.top<0 || area.bottom>innerHeight) {
      $('game').scrollIntoView({block:'start'});
      document.querySelector('.actions').scrollIntoView({block:'nearest'});
    }
  }

  // Account for elapsed time at the old rate before changing it. The model
  // clips overshoots at the next decision and discards all unused time.
  function sample() {
    if (state.phase!=='flying') return;
    const now = stamp();
    const before = state;
    state = Flight.advance(state, now-last, rate);
    last = now;
    if (state.phase!=='flying') {
      render();
      if ($('game').contains(document.activeElement) || document.activeElement===document.body) focusPanel();
    } else {
      telemetry();
      if (before.events !== state.events) log();
      if (!reduced.matches || before.events !== state.events || state.ms-lastPaint>=3600000) paint();
    }
  }
  function tick() {
    sample();
    if (state.phase==='flying') frame = requestAnimationFrame(tick);
  }
  function apply(action) {
    const initial = state.phase;
    if (action!=='again') sample();
    if (state.phase!==initial) return;
    cancelAnimationFrame(frame);
    feedback = '';
    if (action==='again') {
      state = Flight.start();
      rate = speeds.rapid;
      checkpoint = '';
      $('bookmark').removeAttribute('href');
      $('record').open = $('notes').open = false;
      if (location.hash) history.replaceState(null,'',location.href.split('#')[0]);
    } else if (action==='jump') {
      state = Flight.skip(state);
    } else {
      state = Flight.act(state, action);
      if (state.phase==='landed' && action==='direct') feedback='directFail';
      if (state.phase==='landed' && action==='relay') feedback=Flight.geometry(state).uplink?'secondFail':'firstFail';
    }
    render();
    if (state.phase==='flying') {
      last = stamp();
      frame = requestAnimationFrame(tick);
    }
    if (['again','fast','coast','jump'].includes(action) || ['won','empty'].includes(state.phase)) focusPanel();
  }

  for (const [id,speed] of Object.entries(speeds)) $(id).onclick = () => {
    sample();
    rate=speed;
    render();
  };
  for (const id of ['fast','coast','wait','direct','relay','jump']) $(id).onclick = () => apply(id);
  $('action').onclick = () => apply(actions[state.phase]);
  $('reset').onclick = () => apply('again');
  $('language').onclick = () => {
    language = language==='en'?'de':'en';
    translate();
    render();
  };
  const pause = () => { if (state.phase==='flying') apply('pause'); };
  $('versions').onclick = () => { pause(); $('log').showModal(); };
  $('close').onclick = () => $('log').close();
  $('save').onclick = () => {
    pause();
    $('bookmark').href = '#' + Checkpoint.encode(state,rate);
    savedTime = state.ms;
    checkpoint = 'saved';
    log();
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  addEventListener('pagehide',pause);
  addEventListener('resize',paint);
  // Opening a different captured moment in this tab must also stop the
  // old animation. Replaying a checkpoint never changes any other session.
  function openFlight() {
    cancelAnimationFrame(frame);
    const restored = Checkpoint.decode(location.hash.slice(1));
    state = restored?.state ?? Flight.start();
    rate = restored?.rate ?? speeds.rapid;
    feedback = '';
    checkpoint = location.hash && !restored ? 'invalid' : '';
    $('bookmark').removeAttribute('href');
    $('record').open = checkpoint==='invalid';
    $('notes').open = false;
    render();
  }
  addEventListener('hashchange', openFlight);
  addEventListener('keydown', event => {
    if (event.repeat && (event.key==='Enter' || event.key===' ') && event.target.matches('button')) {
      event.preventDefault();
    }
  });
  translate();
  openFlight();
})();
