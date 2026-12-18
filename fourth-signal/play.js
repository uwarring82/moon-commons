(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const fields = [
    ['tall', 'Mast', 'short', 'fixed', 'telescopic'],
    ['rear', 'Mount', 'socket', 'middle', 'rear'],
    ['left', 'Fold', 'fold', 'tail', 'cab']
  ];
  // Only these histories lead to a handover. The same parts can appear on
  // different shifts, so parts alone cannot restore the number of moves.
  const cards = {'B-21':['rear'], 'B-31':['rear','rear'], 'B-32':['rear','left']};
  let language = /^de/i.test(navigator.language) ? 'de' : 'en';
  let rover = Shift.start(), phase = 'ready', choice = null;
  let locked = false, number = '', copy = {}, feedback = '';
  const say = key => Phrases[language][key];
  const gap = () => (rover.margin > 0 ? '+' : '−') +
    Math.abs(rover.margin).toLocaleString(language, {minimumFractionDigits:2, maximumFractionDigits:2}) + ' m';
  const nextShift = () => Math.min(3, rover.moves.length + 1);
  const progress = () => [say('shift'), nextShift(), say('of'), 3].join(' ');
  const press = (id, on) => $(id).setAttribute('aria-pressed', String(on));
  const cardNumber = () => Object.keys(cards).find(key => cards[key].join() === rover.moves.join());

  function labels() {
    document.documentElement.lang = language;
    document.title = say('title') + ' · Moon Commons';
    document.querySelectorAll('[data-t]').forEach(node => { node.textContent = say(node.dataset.t); });
    $('language').textContent = language === 'de' ? 'EN' : 'DE';
    for (const id of ['reset','close','language']) $(id).setAttribute('aria-label', say(id === 'reset' ? 'restart' : id));
    $('versions').setAttribute('aria-label', say('trial') + ' 04 · ' + say('versions'));
  }

  function describe(parts, prefix) {
    for (const [key, name, , off, on] of fields) {
      $(prefix + name).textContent = say(parts[key] ? on : off);
    }
  }

  function workshop() {
    const ended = rover.outcome !== 'playing';
    const rejected = ['seat','canopy','tail'].includes(phase);
    const proposed = choice ? Shift.test(rover, choice).parts : rover.parts;
    const link = ended ? (phase === 'won' ? 'clear' : 'blocked') :
      rejected ? 'collision' : phase === 'testing' ? 'checking' : choice ? 'folded' : 'blocked';
    $('sceneLabel').textContent = say(ended ? 'result' : rejected ? 'failed' : choice ? 'preview' : 'current');
    $('link').textContent = say(link) + (link === 'blocked' || link === 'clear' ? ' · ' + gap() : '');
    describe(proposed, 'a');
    for (const [key, name, control, off, on] of fields) {
      press(control, key === choice);
      $('a' + name).parentElement.classList.toggle('changed', key === choice);
      $('next' + name).textContent = say(rover.parts[key] ? off : on);
    }
    $('progress').textContent = progress();
    document.querySelectorAll('.meter i').forEach((bar, i) => bar.classList.toggle('lit', i < nextShift()));
    $('turn').textContent = say(ended ? phase : 'action');
    $('options').hidden = ended;
    $('run').disabled = !ended && (phase !== 'selected');
    $('run').textContent = say(ended ? 'playAgain' : phase === 'testing' ? 'checking' : 'test');
    $('status').textContent = ended ? say(phase === 'won' ? 'success' : 'retry') + ' ' + gap() + '.' :
      say(phase === 'tail' ? 'edge' : phase === 'ready' && rover.parts.rear ? 'inherited' : phase);
  }

  function render() {
    document.body.dataset.state = phase;
    document.body.dataset.shift = nextShift();
    $('incoming').hidden = rover.moves.length !== 0 || ['receive','testing'].includes(phase);
    $('game').hidden = phase === 'card' || phase === 'receive';
    $('card').hidden = phase !== 'card';
    $('receive').hidden = phase !== 'receive';
    if (phase === 'card') {
      $('ticket').textContent = cardNumber();
      $('cardTitle').textContent = progress();
      describe(rover.parts, 'c');
      $('receipt').textContent = say('receipt') + ' ' + gap();
    } else if (phase === 'receive') {
      $('ids').hidden = locked;
      $('locked').textContent = locked ? number : '';
      for (const code of Object.keys(cards)) press('pick' + code.slice(2), number === code);
      for (const [key, , , off, on] of fields) {
        press(off, copy[key] === false);
        press(on, copy[key] === true);
      }
      $('match').textContent = feedback ? say(feedback) : '';
    } else workshop();
  }

  // Put the next action within keyboard and D-pad reach, including on a phone.
  function show(next, focus) {
    phase = next;
    render();
    $(focus).focus({preventScroll:true});
    const section = $(focus).closest('section');
    if (next === 'card' && section.getBoundingClientRect().bottom > innerHeight) {
      section.scrollIntoView({block:'start'});
    } else if (section.getBoundingClientRect().top < 0 || $(focus).getBoundingClientRect().bottom > innerHeight) {
      section.scrollIntoView({block:'start'});
      $(focus).scrollIntoView({block:'nearest'});
    }
  }

  function ready() {
    Bench.cancel();
    choice = null;
    locked = false;
    number = feedback = '';
    copy = {};
    Bench.draw(rover.parts, Kit.evaluate(rover.parts), false);
    show('ready', 'short');
  }

  function restart() {
    for (const id of ['ticket','cardTitle','cMast','cMount','cFold','receipt','locked','match']) $(id).textContent = '';
    for (const button of document.querySelectorAll('#receive [aria-pressed]')) press(button.id, false);
    rover = Shift.start();
    $('notes').open = false;
    ready();
  }

  function select(key) {
    Bench.cancel();
    choice = key;
    phase = 'selected';
    const proposal = Shift.test(rover, key);
    Bench.draw(proposal.parts, proposal.kit, false);
    render();
  }

  function run() {
    if (rover.outcome !== 'playing') return restart();
    if (phase !== 'selected') return;
    const proposal = Shift.test(rover, choice);
    phase = 'testing';
    render();
    Bench.draw(proposal.parts, proposal.kit, true, () => {
      if (!proposal.accepted) {
        show(proposal.kit.reason, fields.find(([key]) => key === choice)[2]);
        return;
      }
      rover = proposal.next;
      choice = null;
      if (rover.outcome === 'playing') show('card', 'cardTitle');
      else show(rover.outcome, 'run');
    });
  }

  function receive(sameDevice) {
    locked = sameDevice;
    number = locked ? cardNumber() : '';
    copy = {};
    feedback = '';
    show('receive', locked ? 'fixed' : 'pick21');
  }

  function check() {
    if (!number || fields.some(([key]) => copy[key] === undefined)) {
      feedback = locked ? 'missingParts' : 'missing';
    } else {
      const expected = Shift.resume(cards[number]);
      if (Shift.match(copy, expected.parts)) {
        rover = expected;
        return ready();
      }
      feedback = locked ? 'incorrectParts' : 'incorrect';
    }
    render();
  }

  for (const [key, , control, off, on] of fields) {
    $(control).onclick = () => select(key);
    for (const id of [off, on]) $(id).onclick = () => {
      copy[key] = id === on;
      feedback = '';
      render();
    };
  }
  for (const code of Object.keys(cards)) $('pick' + code.slice(2)).onclick = () => {
    number = code;
    feedback = '';
    render();
  };
  $('run').onclick = run;
  $('reset').onclick = restart;
  $('print').onclick = () => window.print();
  $('solo').onclick = ready;
  $('incoming').onclick = () => receive(false);
  $('handover').onclick = () => receive(true);
  $('check').onclick = check;
  $('back').onclick = () => locked ? show('card', 'cardTitle') : ready();
  $('versions').onclick = () => $('log').showModal();
  $('close').onclick = () => $('log').close();
  $('language').onclick = () => {
    language = language === 'en' ? 'de' : 'en';
    labels();
    render();
  };

  labels();
  render();
  Bench.draw(rover.parts, Kit.evaluate(rover.parts), false);
})();
