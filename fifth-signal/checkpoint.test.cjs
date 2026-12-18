'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {start, act, advance, skip, version} = require('./flight.js');
const {encode, decode} = require('./checkpoint.js');

function roundTrip(state) {
  for (const rate of [1, 3600, 14400]) {
    const code = encode(state, rate);
    assert.equal(encodeURIComponent(code), code);
    const copy = decode(code);
    assert.deepEqual(copy, {state:act(state, 'pause'), rate});
    assert.equal(encode(copy.state, copy.rate), code);
  }
}

test('bookmarks pause a moving flight and preserve decisions at the same instant', () => {
  const ready = start(), launched = act(ready, 'launch'), choice = skip(launched);
  for (const state of [ready, launched, advance(launched, 12345, 1),
    advance(launched, 6000, 14400), act(launched,'pause'), choice]) roundTrip(state);
  for (const route of ['fast', 'coast']) {
    const leg = act(choice, route);
    roundTrip(leg);
    const moving = advance(leg, 1234, 3600);
    roundTrip(moving);
    const {state} = decode(encode(moving, 3600));
    assert.deepEqual(skip(act(state, 'resume')), skip(leg));
  }
});

test('each surface wait, confirmation and depletion replays exactly one delivery', () => {
  const choice = skip(act(start(), 'launch'));
  for (const route of ['fast', 'coast']) {
    let state = skip(act(choice, route));
    const wins = [];
    for (let i=0; state.phase === 'landed'; i++) {
      roundTrip(state);
      const sent = act(state, 'relay');
      if (sent.phase === 'won') {
        wins.push(i);
        roundTrip(sent);
      }
      state = act(state, 'wait');
    }
    assert.deepEqual(wins, route === 'fast' ? [1] : [7,8]);
    assert.equal(state.phase, 'empty');
    roundTrip(state);
  }
});

test('malformed fragments, obsolete versions and impossible histories are rejected', () => {
  const good = version + '~fast~217800000~won~3600';
  assert.equal(decode(good).state.wh, 0.5);
  for (const code of [null, 1, {}, '', 'x'.repeat(10000), '#' + good, good + '\n',
    'old' + good, good + '~100Wh', good.replace('fast', 'coast'),
    good.replace('~3600', '~2'), good.replace('2178','2160'), good.replace('2178','2179'),
    good.replace('2178','02178'), good.replace('217800000','999999999'),
    version + '~out~0~won~1', version + '~out~1~ready~1',
    version + '~fast~0~paused~1', version + '~out~172800000~paused~1']) {
    assert.equal(decode(code), null);
  }
});
