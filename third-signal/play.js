(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const attr = (node, values) => {
    for (const [k,v] of Object.entries(values)) node.setAttribute(k, v);
  };
  const names = {tall:['short','tall'], rear:['front','rear'], left:['right','left']};
  const defaults = {tall:false, rear:false, left:false};
  const log = new Map();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let de = navigator.language.toLowerCase().startsWith('de');
  let parts = {...defaults}, kit = Kit.evaluate(parts), state = 'ready', profile = false;
  let animation, opener;
  const tr = id => Phrases[id][+de];
  const num = (x, digits=1) => x.toFixed(digits).replace('.', de ? ',' : '.');
  const gap = value => (value > 0 ? '+' : '−') + num(Math.abs(value), 2) + ' m';
  const tested = () => state === 'clear' || state === 'blocked';

  // Keep the active control beside the diagram on small screens. Preserve
  // reading order and keep the assembly controls available at every step.
  const compact = matchMedia('(max-width:820px)');
  const test = document.querySelector('.test');
  const view = document.querySelector('.view');
  function layout() {
    const focus = test.contains(document.activeElement);
    if (compact.matches) view.after(test);
    else document.querySelector('.kit').append(test);
    if (focus) $('run').focus({preventScroll:true});
  }
  layout();
  compact.addEventListener('change',layout);

  // 200 diagram units per metre. The hinge is 1 m above the baseline.
  function pose(angle, length) {
    const x = kit.x * 200, sign = parts.left ? -1 : 1;
    const dy = -length * 200 * Math.sin(angle);
    const top = Math.min(-92, 136 + dy - 50);
    $('drawing').setAttribute('viewBox', [-76, top, 812, 403-top].join(' '));
    $('frontHinge').setAttribute('visibility',parts.rear?'hidden':'visible');
    $('rearHinge').setAttribute('visibility',parts.rear?'visible':'hidden');
    $('hinge').setAttribute('transform', 'translate('+x+' 136)');
    const degrees = angle * 180/Math.PI;
    $('rod').setAttribute('transform', 'translate('+x+' 136) rotate('+(parts.left ? 180+degrees : -degrees)+')');
    const end = length * 200;
    $('shaft').setAttribute('d','M0 0H'+end);
    $('core').setAttribute('d','M0 -3H'+end);
    $('sleeves').setAttribute('d',parts.tall ? 'M25 0H'+end : '');
    $('tip').setAttribute('cx',end);
    const r = kit.length*200;
    const arc = 'M'+(x+sign*r)+' 136 A'+r+' '+r+' 0 0 '+(+parts.left)+' '+x+' '+(136-r);
    $('arc').setAttribute('d',state === 'ready' || !kit.fit ? '' : arc);
    const hit = state === 'seat' || state === 'tail' || state === 'canopy';
    $('collision').setAttribute('visibility',hit ? 'visible':'hidden');
    $('obstacle').setAttribute('visibility',hit ? 'visible':'hidden');
    if (hit) {
      const [cx,cy,bx,by,w,h] = {
        seat:[276,136,110,26,166,126], tail:[660,136,660,122,length*200+x-652,28],
        canopy:[354,26,110,0,244,26]
      }[state];
      $('collision').setAttribute('transform','translate('+cx+' '+cy+')');
      attr($('obstacle'),{x:bx,y:by,width:w,height:h});
    }
    $('mark1').style.fill = parts.rear ? '' : '#ffc263';
    $('mark2').style.fill = parts.rear ? '#ffc263' : '';
  }

  // Both masts use the same height scale so the ridge stays put.
  const tallTip = Course.path(210, true).tip;
  function plot() {
    const {tip, relayTip, points, minimumWest, margin} = Course.path(210, parts.tall);
    const floor = Math.min(...points.map(p => p.z));
    const ceiling = Math.max(tallTip, relayTip, ...points.map(p => p.z));
    const x = t => 54+706*t, y = z => 387-(z-floor)*265/(ceiling-floor);
    const t = (210-minimumWest)/294;
    const beam = tip*(1-t) + relayTip*t;
    const path = points.map(p => 'L'+x(p.t)+' '+y(p.z)).join(' ');
    $('terrain').setAttribute('d','M54 410 '+path+' V410 Z');
    $('towers').setAttribute('d','M54 '+y(points[0].z)+'V'+y(tip)+' M760 '+y(points.at(-1).z)+'V'+y(relayTip));
    attr($('beam'),{d:'M54 '+y(tip)+' L760 '+y(relayTip), stroke:margin>0?'#86edcc':'#ff9e7c',
      'stroke-dasharray':margin>0?'none':'10 5'});
    $('gap').setAttribute('d','M'+x(t)+' '+y(beam)+'V'+y(beam-margin));
    attr($('point'),{cx:x(t),cy:y(beam)});
    $('gapLabel').textContent = tr('ridge')+'  '+gap(margin);
  }

  function render() {
    for (const [key, ids] of Object.entries(names)) {
      ids.forEach((id,i) => $(id).setAttribute('aria-pressed',String(i===+parts[key])));
    }
    const up = tested() || state === 'deployed';
    if (state !== 'moving') pose(up || state==='canopy' ? kit.angle : 0, up ? kit.extended : kit.length);
    $('profile').toggleAttribute('hidden',!profile);
    $('drawing').toggleAttribute('hidden',profile);
    $('swap').hidden = !tested();
    $('swap').textContent = tr(profile?'viewKit':'viewPath');
    $('caption').textContent = tr(profile?'plot':state==='ready'||!kit.fit?'caption':'arc');
    $('viewTitle').textContent = tr(profile?'profile':'view');
    $('readout').textContent = profile ? tr(state+'Log') : up
      ? tr('height')+' '+num(1+kit.extended)+' m' : tr('detail')+' '+num(kit.length,2)+' m';
    if (profile) plot();
    const done = {ready:0, seat:0, tail:0, packed:1, moving:1, canopy:1, deployed:2, blocked:2, clear:3}[state];
    const action = {ready:'check', packed:'lift', moving:'moving', deployed:'send'}[state];
    [...$('steps').children].forEach((el,i) => {
      el.className = i<done ? 'pass' : i===done ? (action?'next':'fail') : '';
    });
    $('run').dataset.state = state;
    $('run').setAttribute('aria-disabled',String(state==='moving'));
    $('run').textContent = tr(action || 'again');
    $('status').textContent = tr(state).replace('{gap}',tested()?gap(kit.margin):'')
      .replace('{angle}',num(kit.angle*180/Math.PI));
    $('count').textContent = log.size;
  }

  function finish(outcome) {
    state = outcome;
    profile = tested();
    if (tested() || ['seat','tail','canopy'].includes(state)) {
      const id = Object.keys(names).map(k => +parts[k]).join('');
      log.set(id,{...parts, outcome, margin:kit.margin});
      if ($('log').open && !$('book').hidden) renderLog();
    }
    render();
  }

  function assemble() {
    cancelAnimationFrame(animation);
    kit = Kit.evaluate(parts);
    finish('ready');
  }

  function lift() {
    const result = kit.deploy ? 'deployed' : 'canopy';
    if (motion.matches) return finish(result);
    finish('moving');
    const start = performance.now(), extend = kit.deploy && parts.tall;
    const ease = t => (1-Math.cos(Math.PI*Math.min(1,Math.max(0,t))))/2;
    function frame(t) {
      const ms = t - start;
      if (motion.matches || ms >= (extend ? 1300 : 780)) return finish(result);
      const length = kit.length + (extend ? ease((ms-780)/520)*(kit.extended-kit.length) : 0);
      pose(kit.angle*ease(ms/780),length);
      animation = requestAnimationFrame(frame);
    }
    animation = requestAnimationFrame(frame);
  }

  $('run').onclick = () => {
    switch (state) {
      case 'ready': finish(kit.fit ? 'packed' : kit.reason); break;
      case 'packed': lift(); break;
      case 'moving': return;
      case 'deployed': finish(kit.margin>0?'clear':'blocked'); break;
      default: assemble();
    }
    if (compact.matches) {
      const top = view.getBoundingClientRect().top;
      const bottom = test.getBoundingClientRect().bottom;
      if (top < 0 && bottom-top <= innerHeight) view.scrollIntoView({block:'start'});
      else if (bottom > innerHeight) test.scrollIntoView({block:'nearest'});
    }
  };
  for (const [key,ids] of Object.entries(names)) ids.forEach((id,i) => {
    $(id).onclick = () => {
      if (parts[key] === !!i) return;
      parts[key] = !!i;
      assemble();
    };
  });
  $('swap').onclick = () => { profile = !profile; render(); };
  $('reset').onclick = () => {
    parts = {...defaults};
    log.clear();
    $('rows').replaceChildren();
    assemble();
  };

  function renderLog() {
    $('empty').hidden = log.size > 0;
    $('rows').replaceChildren();
    for (const entry of log.values()) {
      const row = $('rows').insertRow();
      for (const [key, ids] of Object.entries(names)) row.insertCell().textContent = tr(ids[+entry[key]]);
      const result = row.insertCell();
      result.textContent = tr(entry.outcome+'Log')+(entry.margin==null ? '' : ' '+gap(entry.margin));
      if (entry.outcome==='clear') result.className='success';
    }
  }

  function show(button) {
    opener = button;
    const history = button.id === 'history';
    $('dialogTitle').textContent = tr(history?'log':'versions');
    $('book').hidden = !history;
    $('archive').hidden = history;
    if (history) renderLog();
    $('log').showModal();
    $('log').scrollTop = 0;
    $('close').focus();
  }
  for (const id of ['history','versions']) $(id).onclick = () => show($(id));
  $('close').onclick = () => $('log').close();
  $('log').onclose = () => opener.focus();

  function translate() {
    document.documentElement.lang = de ? 'de' : 'en';
    document.title = tr('title')+' · Moon Commons';
    $('language').textContent = de ? 'EN' : 'DE';
    $('language').lang = de ? 'en' : 'de';
    $('language').setAttribute('aria-label',de ? 'English' : 'Deutsch');
    $('versions').setAttribute('aria-label',tr('versions')+' · '+tr('trial')+' 03');
    for (const id of ['reset','close']) $(id).setAttribute('aria-label',tr(id));
    document.querySelectorAll('[data-t]').forEach(el => { el.textContent = tr(el.dataset.t); });
    $('shortLen').textContent = num(1.5)+' m';
    $('tallLen').textContent = num(3.5)+' m';
    $('spanLabel').textContent = num(3.3,2)+' m';
    render();
  }
  $('language').onclick = () => { de = !de; translate(); };
  translate();
})();
