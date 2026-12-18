const {test} = require('node:test');
const assert = require('node:assert/strict');
require('../first-signal/route.js');
require('../first-signal/model.js');
const {grade, step, guide} = require('./drive.js');
const tick = 1 / 60;

test('pitch matches the drawn chassis and stays inside the guidance bounds', () => {
  // The difference of two shifted, piecewise linear profiles is linear
  // between these knots. Its extrema must be attained at this finite set.
  const positions = [180, 236];
  for (let post = 178; post <= 238; post += 2) {
    positions.push(post - 1.25, post + 1.25);
  }
  for (const west of positions.filter(x => x >= 180 && x <= 236)) {
    assert.ok(grade(west) >= -0.25 && grade(west) <= 0.025);
  }
  assert.ok(Math.abs(grade(220) + 0.1475) < 1e-12);
});

test('projected gravity assists descent, reduced grip limits both directions', () => {
  const start = {west: 220, speed: 0};
  const s = -0.1475;
  for (const sign of [-1, 1]) {
    const standard = step(start, sign, tick);
    const reduced = step(start, sign, tick, 'reduced');
    const a = 1.62 * (0.65 * sign - s) / (1 + s * s);
    assert.ok(Math.abs(standard.speed - a * tick) < 1e-12);
    assert.ok(Math.abs(standard.west - (220 + a * tick ** 2 / 2)) < 1e-12);
    assert.ok(reduced.speed * sign > 0 && reduced.speed * sign < standard.speed * sign);
  }
  assert.ok(step(start, 1, tick).speed > -step(start, -1, tick).speed);
  assert.deepEqual(start, {west: 220, speed: 0});
});

test('brake for the part of the step needed to stop, then stay parked', () => {
  const state = {west: 220, speed: 0.01};
  const deceleration = 1.62 * (0.85 - 0.1475) / (1 + 0.1475 ** 2);
  const stopped = step(state, 0, tick);
  assert.ok(Math.abs(stopped.west - 220 - 0.01 ** 2 / (2 * deceleration)) < 1e-12);
  assert.equal(stopped.speed, 0);
  assert.deepEqual(step(stopped, 0, tick, 'reduced'), stopped);
});

test('release at 3 m/s, same track position, two directions and two grips', () => {
  function distance(sign, grip, hz) {
    let state = {west: 220, speed: 3 * sign};
    for (let i = 0; i < 6 * hz && state.speed; i++) {
      state = step(state, 0, 1 / hz, grip);
      assert.ok(state.speed * sign >= 0);
    }
    assert.equal(state.speed, 0);
    return (state.west - 220) * sign;
  }
  for (const [grip, sign, metres] of [
    ['standard', 1, 4.079], ['standard', -1, 2.856],
    ['reduced', 1, 6.431], ['reduced', -1, 3.827],
  ]) {
    const result = distance(sign, grip, 60);
    assert.ok(Math.abs(result - metres) < 0.0005);
    assert.ok(Math.abs(result - distance(sign, grip, 240)) < 0.001);
  }
});

test('speed, boundaries, step size and unknown inputs', () => {
  const start = {west: 210, speed: 0};
  for (const sign of [-1, 1]) {
    let rover = start;
    for (let i = 0; i < 6 * 60; i++) rover = step(rover, sign, tick);
    assert.equal(rover.speed, 4 * sign);
    for (let i = 0; i < 6 * 60; i++) rover = step(rover, sign, tick);
    assert.deepEqual(rover, {west: sign > 0 ? 236 : 180, speed: 0});
  }
  for (const dt of [-1, NaN, 1 / 30]) {
    assert.throws(() => step(start, 0, dt), RangeError);
    assert.throws(() => guide(start, 180, dt), RangeError);
  }
  assert.throws(() => guide(start, 179, tick), RangeError);
  assert.throws(() => step(start, 0, tick, 'unknown'), RangeError);
  assert.throws(() => step(start, 2, tick), RangeError);
  assert.deepEqual(guide(start, 180, 0), start);
});

test('guided legs reach the marker at rest within force and time limits', () => {
  for (const [grip, drive, brake] of [['standard', 0.65, 0.85], ['reduced', 0.46, 0.60]]) {
    for (const hz of [60, 120]) for (const target of [180, 210, 236]) {
      for (const start of [180, 196.3, 209.999, 210, 210.001, 234.8, 236]) {
        const sign = Math.sign(target - start);
        const limit = Math.abs(target - start) <= 30 ? 17 : 25;
        let rover = {west: start, speed: 0};
        for (let n = 0; n < limit * hz && rover.west !== target; n++) {
          const next = guide(rover, target, 1 / hz, grip);
          const s = grade(rover.west);
          const a = (next.speed - rover.speed) * hz;
          const effort = sign * (a * (1 + s * s) / 1.62 + s);
          assert.ok(effort >= -brake - 1e-6 && effort <= drive + 1e-6);
          assert.ok(sign * next.speed >= 0 && sign * next.speed <= 4);
          assert.ok(sign * (target - next.west) >= 0);
          rover = next;
        }
        assert.deepEqual(rover, {west: target, speed: 0});
      }
    }
  }
});
