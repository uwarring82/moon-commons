'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const audit = require('../docs/checks/ray-audit.json');
require('../second-signal/fan.js');
require('../second-signal/section.js');
require('../third-signal/kit.js');
const Shift = require('./shift.js');

const keys = ['tall','rear','left'];
const code = parts => keys.map(k => Number(parts[k])).join('');
const gapAtB = tall => audit.paths.find(p =>
  p.stop === 'B' && p.tip_m === (tall ? 3.5 : 1.5)).methods.bilinear.clearance_m;

test('all paths at B, including rejected attempts and both ways to run out of shifts', () => {
  // Independent outcomes from the Trial 03 facilitator key. Each triple
  // gives the result of flipping tall, rear and left in that order.
  const table = {
    '000':['canopy','010','seat'],
    '010':['tail','000','011'],
    '011':['111','seat','010']
  };
  const ended = [];
  function visit(state) {
    const before = structuredClone(state);
    assert.deepEqual(Shift.resume([...state.moves]), state);
    assert.ok(Math.abs(state.margin - gapAtB(state.parts.tall)) < 5.01e-7);
    if (state.moves.length === 3) {
      const outcome = code(state.parts) === '111' ? 'won' : 'exhausted';
      assert.equal(state.outcome, outcome);
      ended.push([state.moves, outcome]);
      for (const key of keys) {
        assert.throws(() => Shift.test(state, key), RangeError);
        assert.throws(() => Shift.resume([...state.moves, key]), RangeError);
      }
      return;
    }
    assert.equal(state.outcome, 'playing');
    for (const [i,key] of keys.entries()) {
      const expected = table[code(state.parts)][i];
      const result = Shift.test(state, key);
      assert.deepEqual(result.parts, {...state.parts, [key]:!state.parts[key]});
      assert.equal(result.accepted, /^[01]{3}$/.test(expected));
      if (result.accepted) {
        assert.equal(code(result.next.parts), expected);
        assert.deepEqual(result.next.moves, [...state.moves, key]);
        assert.equal(result.next.margin, result.kit.margin);
        assert.ok(result.kit.fit && result.kit.deploy);
        visit(result.next);
      } else {
        assert.equal(result.kit.reason, expected);
        assert.equal(result.kit.margin, null);
        assert.equal(result.next, state);
        assert.throws(() => Shift.resume([...state.moves, key]), RangeError);
      }
      assert.deepEqual(state, before);
    }
  }
  visit(Shift.start());
  assert.deepEqual(ended, [
    [['rear','rear','rear'], 'exhausted'],
    [['rear','left','tall'], 'won'],
    [['rear','left','left'], 'exhausted']
  ]);
});

test('a rebuilt handover must match all three choices, not just the gap', () => {
  const prior = Shift.resume(['rear']);
  const handover = Shift.test(prior, 'left').next;
  assert.equal(prior.margin, handover.margin);
  assert.equal(Shift.match(prior.parts, handover.parts), false);
  for (const tall of [false,true]) for (const rear of [false,true]) for (const left of [false,true]) {
    const copy = {tall, rear, left};
    assert.equal(Shift.match(copy, handover.parts), !tall && rear && left);
  }
  const rebuilt = Shift.resume(JSON.parse(JSON.stringify(handover.moves)));
  assert.ok(Shift.match(rebuilt.parts, handover.parts));
  assert.equal(Shift.test(rebuilt,'tall').next.outcome, 'won');
  for (const bad of [null, {}, {...prior.parts, tall:0}, {...prior.parts, rear:'yes'}, {tall:true,rear:true}]) {
    assert.throws(() => Shift.match(bad, handover.parts), TypeError);
    assert.throws(() => Shift.match(handover.parts, bad), TypeError);
  }
});

test('snapshots are immutable and inconsistent or unsafe histories are rejected', () => {
  assert.equal(Shift, globalThis.Shift);
  const moves = ['rear','left'];
  const state = Shift.resume(moves);
  moves.length = 0;
  assert.equal(state.moves.length, 2);
  assert.throws(() => { state.parts.left = false; }, TypeError);
  assert.throws(() => { state.moves.push('tall'); }, TypeError);
  assert.throws(() => { state.outcome = 'won'; }, TypeError);
  for (const bad of [null, 'rear', {}, ['__proto__'], ['constructor'], ['Rear'], [1], [null], Array(1)]) {
    assert.throws(() => Shift.resume(bad), TypeError);
  }
  assert.throws(() => Shift.test(state,'toString'), TypeError);
  for (const changed of [{margin:1}, {parts:Shift.start().parts}, {outcome:'won'}, {moves:['rear']}]) {
    assert.throws(() => Shift.test({...state, ...changed}, 'tall'), RangeError);
  }
});
